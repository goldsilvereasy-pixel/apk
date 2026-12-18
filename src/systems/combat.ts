import { ELEMENT_COUNTERS, INJURY_BASE_DAYS } from '../data/config';
import { getItemById } from '../data/itemsAndRecipes';
import { ENEMY_TEMPLATES } from '../data/npcsAndEvents';
import { REALMS } from '../data/realms';
import { getTechniqueById } from '../data/techniques';
import {
  CombatCue,
  CombatantSnapshot,
  CombatSession,
  GameState,
  Injury,
  InjuryType,
  NPC,
} from '../types/game';
import { computeDerivedStats } from './characterGen';
import { addItemToInventory, addStones, removeItemFromInventory, spendStones } from './economy';

export type CombatActionType =
  | { type: 'attaquer' }
  | { type: 'defendre' }
  | { type: 'esquiver' }
  | { type: 'fuir' }
  | { type: 'technique'; techniqueId: string }
  | { type: 'pilule'; itemId: string }
  | { type: 'talisman'; itemId: string };

export function createEnemyFromTemplate(templateId: string): CombatantSnapshot {
  const t = ENEMY_TEMPLATES[templateId] || ENEMY_TEMPLATES.loup_ombre;
  const realm = REALMS[t.realmIndex];
  const mult = realm.statMultiplier * (1 + (t.realmLevel - 1) * 0.14);
  return {
    id: t.id,
    name: t.name,
    realmIndex: t.realmIndex,
    realmLevel: t.realmLevel,
    hp: Math.round(135 * mult),
    maxHp: Math.round(135 * mult),
    qi: Math.round(100 * mult),
    maxQi: Math.round(100 * mult),
    attack: Math.round(17 * mult),
    defense: Math.round(13 * mult),
    speed: Math.round(12 * mult),
    reflexes: Math.round(12 * mult),
    element: t.element,
    defending: false,
    dodging: false,
    cloneCharges: 0,
    robeColor: t.robeColor,
    isBeast: t.isBeast,
  };
}

export function createEnemyFromNPC(npc: NPC): CombatantSnapshot {
  const realm = REALMS[Math.min(REALMS.length - 1, npc.realmIndex)];
  const mult = realm.statMultiplier * (1 + (npc.realmLevel - 1) * 0.14);
  return {
    id: npc.id,
    name: npc.name,
    realmIndex: npc.realmIndex,
    realmLevel: npc.realmLevel,
    hp: Math.round(145 * mult),
    maxHp: Math.round(145 * mult),
    qi: Math.round(115 * mult),
    maxQi: Math.round(115 * mult),
    attack: Math.round(19 * mult),
    defense: Math.round(15 * mult),
    speed: Math.round(13 * mult),
    reflexes: Math.round(13 * mult),
    element: npc.element,
    defending: false,
    dodging: false,
    cloneCharges: 0,
    robeColor: npc.robeColor,
    isBeast: npc.role === 'bete',
    isNpcId: npc.id,
  };
}

export function startCombatSession(
  state: GameState,
  params: {
    enemy: CombatantSnapshot;
    context: CombatSession['context'];
    betInferior?: number;
    missionId?: string;
    regionEnemyNodeId?: string;
  }
): { state: GameState; message: string; started: boolean } {
  if (!state.player.alive) return { state, message: 'Votre personnage est mort.', started: false };
  const bet = Math.max(0, Math.floor(params.betInferior ?? 0));
  let wallet = state.wallet;
  if (bet > 0) {
    const spent = spendStones(wallet, bet);
    if (!spent) {
      return { state, message: 'Pierres spirituelles insuffisantes pour cette mise.', started: false };
    }
    wallet = spent;
  }

  const session: CombatSession = {
    id: `cbt_${Date.now()}`,
    context: params.context,
    turn: 1,
    playerDefending: false,
    playerDodging: false,
    playerCloneCharges: 0,
    enemy: params.enemy,
    betInferior: bet,
    logs: [
      `Combat engagé contre ${params.enemy.name} (${REALMS[params.enemy.realmIndex].name} Niv.${params.enemy.realmLevel}).`,
    ],
    finished: false,
    missionId: params.missionId,
    regionEnemyNodeId: params.regionEnemyNodeId,
  };

  return {
    started: true,
    message: 'Le combat commence !',
    state: {
      ...state,
      wallet,
      combat: session,
      player: { ...state.player, meditating: false, swordFlightActive: false },
    },
  };
}

function getElementMultiplier(atkElem: string, defElem: string): number {
  const counters = ELEMENT_COUNTERS[atkElem] || [];
  if (counters.includes(defElem)) return 1.25;
  const reverse = ELEMENT_COUNTERS[defElem] || [];
  if (reverse.includes(atkElem)) return 0.82;
  return 1.0;
}

function getRealmAdvantageFactor(atkRealm: number, atkLvl: number, defRealm: number, defLvl: number): number {
  const diff = (atkRealm * 9 + atkLvl) - (defRealm * 9 + defLvl);
  if (diff >= 9) return 1.45;
  if (diff <= -9) return 0.55;
  return Math.max(0.65, Math.min(1.4, 1 + diff * 0.04));
}

function rollCombatInjury(isCriticalDefeat: boolean): Injury {
  const roll = Math.random();
  let type: InjuryType = 'externe';
  let label = 'Lacération externe';
  let severity = 1;
  let qiPenalty = 0.05;
  let combatPenalty = 0.06;

  if (isCriticalDefeat && roll > 0.65) {
    type = 'meridien_endommage';
    label = 'Méridiens fissurés par un choc de Qi';
    severity = 3;
    qiPenalty = 0.32;
    combatPenalty = 0.22;
  } else if (roll > 0.62) {
    type = 'interne';
    label = 'Lésion interne des organes';
    severity = 2;
    qiPenalty = 0.14;
    combatPenalty = 0.14;
  } else if (roll > 0.38) {
    type = 'fracture';
    label = 'Fracture osseuse';
    severity = 2;
    qiPenalty = 0.04;
    combatPenalty = 0.15;
  }

  return {
    id: `inj_${Date.now()}_${Math.floor(Math.random() * 999)}`,
    type,
    label,
    severity,
    daysRemaining: INJURY_BASE_DAYS[type] * severity,
    permanent: false,
    qiPenalty,
    combatPenalty,
  };
}

export function resolveCombatTurn(
  state: GameState,
  action: CombatActionType
): {
  state: GameState;
  playerPose: CombatCue;
  enemyPose: CombatCue;
} {
  const combat = state.combat;
  if (!combat || combat.finished) {
    return { state, playerPose: 'idle', enemyPose: 'idle' };
  }

  const player = state.player;
  const stats = { ...player.stats };
  let inventory = [...state.inventory];
  let techniques = [...state.techniques];
  let playerDefending = false;
  let playerDodging = false;
  let playerCloneCharges = combat.playerCloneCharges;
  const enemy = { ...combat.enemy, defending: false, dodging: false };
  const logs = [...combat.logs];

  let playerPose: CombatCue = 'idle';
  let enemyPose: CombatCue = 'idle';

  const playerElement = player.root.elements[0] || 'eau';
  const realmAdv = getRealmAdvantageFactor(
    player.realmIndex,
    player.realmLevel,
    enemy.realmIndex,
    enemy.realmLevel
  );

  // 1. Action du joueur
  if (action.type === 'attaquer') {
    playerPose = 'attack';
    const elemMult = getElementMultiplier(playerElement, enemy.element);
    const crit = Math.random() < 0.12 + stats.reflexes * 0.001 ? 1.45 : 1.0;
    const raw = stats.attack * 1.15 * realmAdv * elemMult * crit - enemy.defense * 0.45;
    const dmg = Math.max(4, Math.round(raw * (enemy.defending ? 0.5 : 1)));
    enemy.hp = Math.max(0, enemy.hp - dmg);
    logs.push(
      `[Tour ${combat.turn}] Vous frappez ${enemy.name} pour ${dmg} dégâts${crit > 1 ? ' (Coup critique !)' : ''}.`
    );
  } else if (action.type === 'defendre') {
    playerPose = 'defend';
    playerDefending = true;
    stats.qi = Math.min(stats.maxQi, stats.qi + Math.round(stats.maxQi * 0.08));
    logs.push(`[Tour ${combat.turn}] Vous adoptez une garde ferme et récupérez un peu de Qi.`);
  } else if (action.type === 'esquiver') {
    playerPose = 'dodge';
    playerDodging = true;
    logs.push(`[Tour ${combat.turn}] Vous préparez une esquive rapide grâce à vos réflexes.`);
  } else if (action.type === 'fuir') {
    playerPose = 'dodge';
    const hasEscapeTech = techniques.some((t) => {
      const def = getTechniqueById(t.techniqueId);
      return def?.category === 'fuite';
    });
    const speedRatio = stats.speed / Math.max(1, enemy.speed);
    const fleeChance = Math.min(0.95, (hasEscapeTech ? 0.72 : 0.42) * speedRatio);
    if (Math.random() <= fleeChance) {
      logs.push(`[Tour ${combat.turn}] Vous rompez l’engagement et prenez la fuite avec succès !`);
      return {
        playerPose: 'dodge',
        enemyPose: 'idle',
        state: {
          ...state,
          player: { ...player, stats },
          combat: { ...combat, finished: true, victory: false, fled: true, logs },
        },
      };
    }
    logs.push(`[Tour ${combat.turn}] Échec de la fuite : ${enemy.name} vous coupe la retraite !`);
  } else if (action.type === 'technique') {
    const tech = getTechniqueById(action.techniqueId);
    const learnedIdx = techniques.findIndex((t) => t.techniqueId === action.techniqueId);
    if (!tech || learnedIdx < 0) {
      logs.push('Technique indisponible.');
    } else if (stats.qi < tech.qiCost) {
      logs.push(`Qi insuffisant pour lancer ${tech.name} (${tech.qiCost} Qi requis).`);
      return { state, playerPose: 'idle', enemyPose: 'idle' };
    } else {
      stats.qi -= tech.qiCost;
      // Progression de maîtrise à l'usage
      techniques[learnedIdx] = {
        ...techniques[learnedIdx],
        mastery: Math.min(100, techniques[learnedIdx].mastery + 2),
      };
      const masteryMult = 1 + techniques[learnedIdx].mastery * 0.004;

      if (tech.category === 'defense') {
        playerPose = 'defend';
        playerDefending = true;
        logs.push(`[Tour ${combat.turn}] Vous activez ${tech.name} !`);
      } else if (tech.category === 'clonage') {
        playerPose = 'technique';
        playerCloneCharges += 2;
        logs.push(`[Tour ${combat.turn}] ${tech.name} déploie 2 doubles illusoires !`);
      } else if (tech.category === 'fuite') {
        playerPose = 'dodge';
        logs.push(`[Tour ${combat.turn}] ${tech.name} vous permet de fuir sans encombre !`);
        return {
          playerPose: 'dodge',
          enemyPose: 'idle',
          state: {
            ...state,
            techniques,
            player: { ...player, stats },
            combat: { ...combat, finished: true, victory: false, fled: true, logs },
          },
        };
      } else {
        playerPose = 'technique';
        const elem = tech.element || playerElement;
        const elemMult = getElementMultiplier(elem, enemy.element);
        const dmg = Math.max(
          8,
          Math.round((stats.attack * tech.power * masteryMult * realmAdv * elemMult) - enemy.defense * 0.35)
        );
        enemy.hp = Math.max(0, enemy.hp - dmg);
        if (tech.id === 'griffe_sang_ombre') {
          const heal = Math.round(dmg * 0.15);
          stats.hp = Math.min(stats.maxHp, stats.hp + heal);
        }
        logs.push(`[Tour ${combat.turn}] ${tech.name} frappe ${enemy.name} pour ${dmg} dégâts !`);
      }
    }
  } else if (action.type === 'pilule') {
    const def = getItemById(action.itemId);
    const updatedInv = removeItemFromInventory(inventory, action.itemId, 1);
    if (!def?.pillEffect || !updatedInv) {
      logs.push('Pilule inutilisable.');
      return { state, playerPose: 'idle', enemyPose: 'idle' };
    }
    inventory = updatedInv;
    playerPose = 'meditate';
    if (def.pillEffect.restoreHp) {
      stats.hp = Math.min(stats.maxHp, stats.hp + def.pillEffect.restoreHp);
    }
    if (def.pillEffect.restoreQi) {
      stats.qi = Math.min(stats.maxQi, stats.qi + def.pillEffect.restoreQi);
    }
    logs.push(`[Tour ${combat.turn}] Vous consommez ${def.name} et restaurez vos forces.`);
  } else if (action.type === 'talisman') {
    const def = getItemById(action.itemId);
    const updatedInv = removeItemFromInventory(inventory, action.itemId, 1);
    if (!def?.talismanEffect || !updatedInv) {
      logs.push('Talisman indisponible.');
      return { state, playerPose: 'idle', enemyPose: 'idle' };
    }
    inventory = updatedInv;
    if (def.talismanEffect.subtype === 'offensif') {
      playerPose = 'technique';
      const dmg = Math.round(def.talismanEffect.power * realmAdv);
      enemy.hp = Math.max(0, enemy.hp - dmg);
      logs.push(`[Tour ${combat.turn}] Votre ${def.name} explose sur ${enemy.name} (${dmg} dégâts) !`);
    } else if (def.talismanEffect.subtype === 'defensif') {
      playerPose = 'defend';
      playerDefending = true;
      logs.push(`[Tour ${combat.turn}] Votre ${def.name} dresse une barrière de jade.`);
    } else if (def.talismanEffect.subtype === 'fuite') {
      logs.push(`[Tour ${combat.turn}] ${def.name} vous téléporte hors du combat !`);
      return {
        playerPose: 'dodge',
        enemyPose: 'idle',
        state: {
          ...state,
          inventory,
          player: { ...player, stats },
          combat: { ...combat, finished: true, victory: false, fled: true, logs },
        },
      };
    }
  }

  // Vérifier victoire joueur
  if (enemy.hp <= 0) {
    logs.push(`Victoire ! ${enemy.name} est vaincu.`);
    let nextWallet = state.wallet;
    let nextInventory = inventory;
    let nextMerit = player.meritPoints;
    let nextRep = player.reputation + 5;
    let nextRegions = state.regions;
    let nextNpcs = state.npcs;

    if (combat.betInferior > 0) {
      nextWallet = addStones(nextWallet, combat.betInferior * 2);
      logs.push(`Gains de pari d’arène : +${combat.betInferior * 2} pierres inférieures !`);
    }
    const tpl = ENEMY_TEMPLATES[enemy.id];
    if (tpl) {
      nextWallet = addStones(nextWallet, tpl.rewardStones);
      if (tpl.lootItemId) {
        nextInventory = addItemToInventory(nextInventory, tpl.lootItemId, 1);
      }
    } else {
      nextWallet = addStones(nextWallet, 25 + enemy.realmIndex * 50);
    }
    if (combat.context === 'arene') nextMerit += 12;

    if (combat.regionEnemyNodeId) {
      const reg = state.regions[state.currentRegionId];
      if (reg && !reg.defeatedEnemyIds.includes(combat.regionEnemyNodeId)) {
        nextRegions = {
          ...state.regions,
          [state.currentRegionId]: {
            ...reg,
            defeatedEnemyIds: [...reg.defeatedEnemyIds, combat.regionEnemyNodeId],
          },
        };
      }
    }

    if (enemy.isNpcId) {
      nextNpcs = state.npcs.map((n) =>
        n.id === enemy.isNpcId
          ? {
              ...n,
              relations: {
                ...n.relations,
                respect: Math.min(100, n.relations.respect + 10),
                crainte: Math.min(100, n.relations.crainte + 12),
                rivalite: Math.min(100, n.relations.rivalite + 10),
              },
            }
          : n
      );
    }

    return {
      playerPose,
      enemyPose: 'dodge',
      state: {
        ...state,
        wallet: nextWallet,
        inventory: nextInventory,
        techniques,
        regions: nextRegions,
        npcs: nextNpcs,
        player: {
          ...player,
          meritPoints: nextMerit,
          reputation: nextRep,
          stats,
        },
        combat: { ...combat, enemy, finished: true, victory: true, logs },
        journal: [
          {
            id: `j_cbt_w_${Date.now()}`,
            day: state.calendar.totalDaysElapsed,
            hour: state.calendar.hour,
            category: 'combat' as const,
            text: `Victoire contre ${enemy.name} (${combat.context}).`,
          },
          ...state.journal,
        ].slice(0, 120),
      },
    };
  }

  // 2. Riposte de l'ennemi
  const enemyAdv = getRealmAdvantageFactor(
    enemy.realmIndex,
    enemy.realmLevel,
    player.realmIndex,
    player.realmLevel
  );
  const enemyElemMult = getElementMultiplier(enemy.element, playerElement);
  const enemySkillRoll = Math.random();

  if (enemy.qi >= 25 && enemySkillRoll < 0.35) {
    enemyPose = 'technique';
    enemy.qi -= 25;
  } else if (enemy.hp < enemy.maxHp * 0.25 && enemySkillRoll > 0.78) {
    enemyPose = 'defend';
    enemy.defending = true;
    logs.push(`[Tour ${combat.turn}] ${enemy.name} adopte une posture défensive.`);
  } else {
    enemyPose = 'attack';
  }

  if (enemyPose === 'attack' || enemyPose === 'technique') {
    if (playerCloneCharges > 0) {
      playerCloneCharges -= 1;
      logs.push(`[Tour ${combat.turn}] Un clone illusoire absorbe l’attaque de ${enemy.name} !`);
    } else {
      const dodgeChance = playerDodging
        ? Math.min(0.82, 0.45 + (stats.reflexes - enemy.reflexes) * 0.008)
        : Math.min(0.2, Math.max(0.02, (stats.speed - enemy.speed) * 0.004));

      if (Math.random() < dodgeChance) {
        playerPose = 'dodge';
        logs.push(`[Tour ${combat.turn}] Vous esquivez agilement l’assaut de ${enemy.name} !`);
      } else {
        const skillMult = enemyPose === 'technique' ? 1.45 : 1.0;
        const rawEnemy =
          enemy.attack * skillMult * enemyAdv * enemyElemMult - stats.defense * 0.45;
        const finalDmg = Math.max(3, Math.round(rawEnemy * (playerDefending ? 0.38 : 1)));
        stats.hp = Math.max(0, stats.hp - finalDmg);
        logs.push(
          `[Tour ${combat.turn}] ${enemy.name} riposte${enemyPose === 'technique' ? ' avec une technique' : ''} : -${finalDmg} PV.`
        );
      }
    }
  }

  // 3. Vérifier défaite du joueur / Blessures / Mort définitive / Résurrection
  if (stats.hp <= 0) {
    const isLethalContext =
      combat.context === 'exploration' ||
      combat.context === 'duel_sauvage' ||
      (combat.context === 'mission' && Math.random() < 0.45);

    if (isLethalContext) {
      const hasResurrection = inventory.some(
        (i) => i.itemId === 'pilule_resurrection' && i.quantity > 0
      );
      if (hasResurrection) {
        const nextInv = removeItemFromInventory(inventory, 'pilule_resurrection', 1) || inventory;
        const revivedStats = computeDerivedStats({
          pathId: player.pathId,
          realmIndex: player.realmIndex,
          realmLevel: player.realmLevel,
          root: player.root,
          talent: player.talent,
          inventory: nextInv,
          techniques,
          injuries: player.injuries,
          bonusPhysicalTraining: player.bonusPhysicalTraining ?? 0,
          bonusSwordTraining: player.bonusSwordTraining ?? 0,
        });
        logs.push('Votre Pilule de Résurrection Céleste s’illumine et vous arrache à la mort !');
        return {
          playerPose: 'meditate',
          enemyPose,
          state: {
            ...state,
            inventory: nextInv,
            techniques,
            player: {
              ...player,
              resurrectedCount: player.resurrectedCount + 1,
              stats: revivedStats,
            },
            combat: {
              ...combat,
              enemy,
              finished: true,
              victory: false,
              logs,
            },
          },
        };
      }

      logs.push(`Vous succombez face à ${enemy.name}. Votre destinée s’éteint.`);
      return {
        playerPose: 'idle',
        enemyPose,
        state: {
          ...state,
          phase: 'DEAD',
          inventory,
          techniques,
          player: { ...player, alive: false, stats: { ...stats, hp: 0 } },
          combat: { ...combat, enemy, finished: true, victory: false, logs },
        },
      };
    }

    // Défaite non létale (Arène / Tournoi) -> blessures
    const injury = rollCombatInjury(true);
    const injuries = [...player.injuries, injury];
    const postStats = computeDerivedStats({
      pathId: player.pathId,
      realmIndex: player.realmIndex,
      realmLevel: player.realmLevel,
      root: player.root,
      talent: player.talent,
      inventory,
      techniques,
      injuries,
      prevHp: Math.max(10, Math.round(stats.maxHp * 0.2)),
      prevQi: 10,
      bonusPhysicalTraining: player.bonusPhysicalTraining ?? 0,
      bonusSwordTraining: player.bonusSwordTraining ?? 0,
    });
    logs.push(`Défaite ! Vous subissez : ${injury.label} (${injury.daysRemaining} jours de guérison).`);
    return {
      playerPose: 'dodge',
      enemyPose,
      state: {
        ...state,
        inventory,
        techniques,
        player: { ...player, injuries, stats: postStats },
        combat: { ...combat, enemy, finished: true, victory: false, logs },
      },
    };
  }

  return {
    playerPose,
    enemyPose,
    state: {
      ...state,
      inventory,
      techniques,
      player: { ...player, stats },
      combat: {
        ...combat,
        turn: combat.turn + 1,
        playerDefending,
        playerDodging,
        playerCloneCharges,
        enemy,
        logs,
      },
    },
  };
}
