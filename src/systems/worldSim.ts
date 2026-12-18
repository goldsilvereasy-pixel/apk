import {
  DISCIPLE_RANK_LABELS,
  GAME_VERSION,
  OPPORTUNITY_WEIGHTS,
} from '../data/config';
import { getItemById } from '../data/itemsAndRecipes';
import { createInitialNPCs, MISSIONS, NARRATIVE_EVENTS } from '../data/npcsAndEvents';
import { getPathById, getSectById, SECTS } from '../data/pathsAndSects';
import { getQiRequiredForLevel, REALMS } from '../data/realms';
import { getTechniqueById } from '../data/techniques';
import { getRegionById, SPIRIT_MOUNTS, WORLD_REGIONS } from '../data/worldRegions';
import {
  CultivationPathId,
  DiscipleRank,
  GameState,
  GenderType,
  NarrativeChoice,
  PersistedRegionState,
  RegionId,
  SectLocationId,
  SpiritualRoot,
  TalentInfo,
} from '../types/game';
import { computeDerivedStats } from './characterGen';
import { getQiPerClick } from './cultivation';
import {
  addItemToInventory,
  addStones,
  formatStonesValue,
  removeItemFromInventory,
  spendStones,
} from './economy';

export function createNewGameState(params: {
  name: string;
  gender?: GenderType;
  pathId: CultivationPathId;
  root: SpiritualRoot;
  talent: TalentInfo;
}): GameState {
  const path = getPathById(params.pathId);
  const sect = getSectById(path.sectId);
  const initialInventory = [
    { itemId: path.starterWeaponId, quantity: 1, equipped: true },
    { itemId: 'pilule_recuperation_qi', quantity: 2, equipped: false },
    { itemId: 'pilule_guerison', quantity: 1, equipped: false },
    { itemId: 'herbe_esprit_bleue', quantity: 2, equipped: false },
  ];
  const initialTechniques = [
    { techniqueId: sect.starterTechniqueId, mastery: 15, equipped: true },
  ];
  const stats = computeDerivedStats({
    pathId: params.pathId,
    realmIndex: 0,
    realmLevel: 1,
    root: params.root,
    talent: params.talent,
    inventory: initialInventory,
    techniques: initialTechniques,
    injuries: [],
  });

  const regions = {} as Record<RegionId, PersistedRegionState>;
  for (const r of WORLD_REGIONS) {
    regions[r.id] = {
      regionId: r.id,
      seed: r.seed,
      discovered: r.id.startsWith('secte_') || r.id === 'village_vallee' || r.id === 'cite_jade',
      harvestedNodeIds: [],
      defeatedEnemyIds: [],
      openedChestIds: [],
      visitCount: r.id === 'secte_principal' ? 1 : 0,
    };
  }

  return {
    version: GAME_VERSION,
    saveId: `save_${Date.now()}`,
    lastRealTimestamp: Date.now(),
    phase: 'PLAYING',
    player: {
      name: params.name.trim() || 'Lin Feng',
      gender: params.gender || 'homme',
      pathId: params.pathId,
      sectId: sect.id,
      peakId: 'principal',
      rank: 'corveable',
      masterNpcId: null,
      realmIndex: 0,
      realmLevel: 1,
      cultivationQi: 0,
      ageYears: 16,
      maxLifespanYears: REALMS[0].lifespanYears,
      root: params.root,
      talent: params.talent,
      stats,
      injuries: [],
      meritPoints: 0,
      reputation: 0,
      crimeRecord: 0,
      sanctionDaysRemaining: 0,
      activeMountId: null,
      ownedMountIds: [],
      meditating: true,
      swordFlightActive: false,
      resurrectedCount: 0,
      bonusPhysicalTraining: 0,
      bonusSwordTraining: 0,
      alive: true,
    },
    wallet: {
      inferieure: 18,
      moyenne: 0,
      superieure: 0,
      celeste: 0,
    },
    inventory: initialInventory,
    techniques: initialTechniques,
    crafts: {
      alchimie: { rank: 'apprenti', xp: 0, learnedRecipeIds: ['rec_pilule_raffinement'] },
      forge: { rank: 'apprenti', xp: 0, learnedRecipeIds: ['rec_epee_fer_spirituel'] },
      talismans: { rank: 'apprenti', xp: 0, learnedRecipeIds: ['rec_tal_flamme'] },
    },
    activeMission: null,
    completedMissionCount: 0,
    npcs: createInitialNPCs(sect.id),
    wars: [
      {
        id: 'war_init_1',
        attackerSectId: 'secte_lune_sang',
        defenderSectId: 'secte_nuage_azur',
        reason: 'Contrôle d’une veine de Jade Stellaire aux Montagnes des Mille Cascades',
        intensity: 2,
        daysActive: 12,
        active: true,
      },
    ],
    regions,
    currentRegionId: 'secte_principal',
    currentSectLocationId: 'chambre_cultivation',
    calendar: {
      year: 1,
      month: 1,
      day: 1,
      hour: 8,
      minuteRemainder: 0,
      totalDaysElapsed: 0,
    },
    tournaments: {
      lastTournamentYear: 0,
      titlesWon: [],
    },
    marketVolatility: 1.0,
    pendingEvent: null,
    combat: null,
    journal: [
      {
        id: 'j_start',
        day: 0,
        hour: 8,
        category: 'secte',
        text: `Vous rejoignez la ${sect.name} comme disciple corvéable avec ${params.root.name} et un ${params.talent.label}.`,
      },
    ],
  };
}

/**
 * Avance l'horloge du jeu (heures simulées), guérit les blessures, fait évoluer les PNJ autonomes,
 * déclenche les tournois annuels et tire les opportunités rares.
 */
export function advanceGameTime(
  state: GameState,
  hoursToAdvance: number,
  options?: { meditateDuringTime?: boolean; workChores?: boolean }
): GameState {
  if (!state.player.alive || hoursToAdvance <= 0) return state;

  let next = { ...state };
  const prevTotalHours = next.calendar.totalDaysElapsed * 24 + next.calendar.hour;
  const newTotalHours = prevTotalHours + Math.floor(hoursToAdvance);
  const daysPassed = Math.floor(newTotalHours / 24) - next.calendar.totalDaysElapsed;

  const totalDays = next.calendar.totalDaysElapsed + daysPassed;
  const year = 1 + Math.floor(totalDays / 360);
  const dayOfYear = totalDays % 360;
  const month = 1 + Math.floor(dayOfYear / 30);
  const day = 1 + (dayOfYear % 30);
  const hour = newTotalHours % 24;

  const newJournal = [...next.journal];

  // Gain passif de Qi si méditation simulée
  let cultivationQi = next.player.cultivationQi;
  const req = getQiRequiredForLevel(next.player.realmIndex, next.player.realmLevel);
  if (options?.meditateDuringTime) {
    const perHour = getQiPerClick(next) * 8;
    cultivationQi = Math.min(req * 1.2, Number((cultivationQi + perHour * hoursToAdvance).toFixed(2)));
  }

  // Guérison & sanctions & vieillissement sur les jours écoulés
  let injuries = next.player.injuries.map((inj) => ({
    ...inj,
    daysRemaining: inj.permanent ? inj.daysRemaining : Math.max(0, inj.daysRemaining - daysPassed),
  }));
  const healed = injuries.filter((i) => !i.permanent && i.daysRemaining === 0);
  injuries = injuries.filter((i) => i.permanent || i.daysRemaining > 0);
  for (const h of healed) {
    newJournal.unshift({
      id: `j_heal_${Date.now()}_${h.id}`,
      day: totalDays,
      hour,
      category: 'cultivation',
      text: `Blessure guérie : ${h.label}.`,
    });
  }

  const sanctionDaysRemaining = Math.max(0, next.player.sanctionDaysRemaining - daysPassed);
  const ageYears = 16 + Math.floor(totalDays / 360);

  // Vérifier espérance de vie
  let alive = next.player.alive;
  let phase = next.phase;
  if (ageYears >= next.player.maxLifespanYears) {
    const hasRes = next.inventory.some((i) => i.itemId === 'pilule_resurrection' && i.quantity > 0);
    if (hasRes) {
      next.inventory = removeItemFromInventory(next.inventory, 'pilule_resurrection', 1) || next.inventory;
      next.player.maxLifespanYears += 30;
      newJournal.unshift({
        id: `j_lifespan_res_${Date.now()}`,
        day: totalDays,
        hour,
        category: 'cultivation',
        text: 'Votre durée de vie touchait à sa fin, mais une Pilule de Résurrection prolonge votre souffle de 30 ans.',
      });
    } else {
      alive = false;
      phase = 'DEAD';
      newJournal.unshift({
        id: `j_age_dead_${Date.now()}`,
        day: totalDays,
        hour,
        category: 'cultivation',
        text: `Votre espérance de vie (${next.player.maxLifespanYears} ans) est arrivée à terme.`,
      });
    }
  }

  // Corvée mensuelle ou travail simulé
  let meritPoints = next.player.meritPoints;
  let wallet = next.wallet;
  if (options?.workChores) {
    meritPoints += Math.max(1, Math.round(hoursToAdvance * 0.4));
    wallet = addStones(wallet, Math.max(2, Math.round(hoursToAdvance * 1.5)));
  }

  // Évolution autonome des PNJ & Guerres quand au moins 1 jour passe
  let npcs = next.npcs;
  let wars = next.wars;
  let marketVolatility = next.marketVolatility;
  if (daysPassed > 0) {
    marketVolatility = Number((0.85 + Math.random() * 0.4).toFixed(2));
    npcs = next.npcs.map((npc) => {
      if (!npc.alive || npc.role === 'maitre') return npc;
      const roll = Math.random();
      if (roll < 0.015 * Math.min(5, daysPassed) && npc.realmIndex < 4) {
        let lvl = npc.realmLevel + 1;
        let rIdx = npc.realmIndex;
        if (lvl > 9) {
          rIdx += 1;
          lvl = 1;
        }
        let nextRank = npc.rank;
        if (npc.rank === 'corveable' && rIdx === 0 && lvl >= 5) nextRank = 'exterieur';
        if (npc.rank === 'exterieur' && rIdx >= 1) nextRank = 'interne';
        if (npc.id === 'npc_zhao_feng' || npc.id === 'npc_han_li') {
          newJournal.unshift({
            id: `j_npc_${Date.now()}_${npc.id}`,
            day: totalDays,
            hour,
            category: 'monde',
            text: `${npc.name} a progressé vers ${REALMS[rIdx].name} Niv.${lvl} (${DISCIPLE_RANK_LABELS[nextRank] || nextRank}).`,
          });
        }
        return {
          ...npc,
          realmIndex: rIdx,
          realmLevel: lvl,
          rank: nextRank,
          powerScore: 100 + rIdx * 500 + lvl * 35,
        };
      }
      // Trahison potentielle d'un ami fourbe
      if (
        npc.personality === 'fourbe' &&
        npc.relations.amitie > 20 &&
        Math.random() < 0.008 * daysPassed
      ) {
        newJournal.unshift({
          id: `j_betray_${Date.now()}`,
          day: totalDays,
          hour,
          category: 'relation',
          text: `Rumeur : ${npc.name} intrigue dans votre dos pour s’emparer de ressources.`,
        });
        return {
          ...npc,
          relations: {
            ...npc.relations,
            confiance: Math.max(0, npc.relations.confiance - 25),
            rivalite: Math.min(100, npc.relations.rivalite + 15),
          },
        };
      }
      return npc;
    });

    // Guerres de sectes
    wars = next.wars.map((w) => ({ ...w, daysActive: w.daysActive + daysPassed }));
    if (Math.random() < 0.05 * Math.min(3, daysPassed)) {
      const s1 = SECTS[Math.floor(Math.random() * SECTS.length)];
      const s2 = SECTS[Math.floor(Math.random() * SECTS.length)];
      if (s1.id !== s2.id) {
        newJournal.unshift({
          id: `j_war_${Date.now()}`,
          day: totalDays,
          hour,
          category: 'monde',
          text: `Escarmouche frontalière entre ${s1.name} et ${s2.name} près des mines spirituelles.`,
        });
      }
    }
  }

  // Tirage d'opportunité rare (1/10000 pour héritage céleste, modulé par la Chance)
  let inventory = next.inventory;
  const luckMult = 1 + next.player.stats.luck / 100;
  if (hoursToAdvance >= 2 && Math.random() < OPPORTUNITY_WEIGHTS.heritageCeleste * luckMult * hoursToAdvance) {
    inventory = addItemToInventory(inventory, 'pilule_resurrection', 1, 'celeste');
    newJournal.unshift({
      id: `j_opp_cel_${Date.now()}`,
      day: totalDays,
      hour,
      category: 'opportunite',
      text: 'Opportunité miraculeuse (1/10 000) ! Vous découvrez une Pilule de Résurrection Céleste cachée dans une faille ancienne !',
    });
  } else if (
    hoursToAdvance >= 2 &&
    Math.random() < OPPORTUNITY_WEIGHTS.herbeRare * luckMult
  ) {
    inventory = addItemToInventory(inventory, 'lotus_rosée_matinale', 1, 'moyenne');
    newJournal.unshift({
      id: `j_opp_herb_${Date.now()}`,
      day: totalDays,
      hour,
      category: 'opportunite',
      text: 'Opportunité : vous trouvez un Lotus de Rosée Matinale au détour d’un sentier.',
    });
  }

  // Événement narratif occasionnel à 3 choix
  let pendingEvent = next.pendingEvent;
  if (!pendingEvent && hoursToAdvance >= 4 && Math.random() < 0.22) {
    pendingEvent = NARRATIVE_EVENTS[Math.floor(Math.random() * NARRATIVE_EVENTS.length)];
  }

  const stats = computeDerivedStats({
    pathId: next.player.pathId,
    realmIndex: next.player.realmIndex,
    realmLevel: next.player.realmLevel,
    root: next.player.root,
    talent: next.player.talent,
    inventory,
    techniques: next.techniques,
    injuries,
    prevHp: Math.min(
      next.player.stats.maxHp,
      next.player.stats.hp + Math.round(hoursToAdvance * 6)
    ),
    prevQi: Math.min(
      next.player.stats.maxQi,
      next.player.stats.qi + Math.round(hoursToAdvance * 10)
    ),
    bonusPhysicalTraining: next.player.bonusPhysicalTraining ?? 0,
    bonusSwordTraining: next.player.bonusSwordTraining ?? 0,
  });

  return {
    ...next,
    phase,
    wallet,
    inventory,
    npcs,
    wars,
    marketVolatility,
    pendingEvent,
    player: {
      ...next.player,
      alive,
      ageYears,
      cultivationQi,
      injuries,
      meritPoints,
      sanctionDaysRemaining,
      stats,
    },
    calendar: {
      ...next.calendar,
      year,
      month,
      day,
      hour,
      totalDaysElapsed: totalDays,
    },
    journal: newJournal.slice(0, 120),
  };
}

export function resolveNarrativeChoice(
  state: GameState,
  choice: NarrativeChoice
): { state: GameState; summary: string } {
  const eff = choice.effects;
  let wallet = state.wallet;
  if (eff.stonesInferiorDelta) {
    if (eff.stonesInferiorDelta > 0) {
      wallet = addStones(wallet, eff.stonesInferiorDelta);
    } else {
      wallet = spendStones(wallet, Math.abs(eff.stonesInferiorDelta)) || wallet;
    }
  }
  let inventory = state.inventory;
  if (eff.grantItemId) {
    inventory = addItemToInventory(inventory, eff.grantItemId, 1);
  }
  const req = getQiRequiredForLevel(state.player.realmIndex, state.player.realmLevel);
  const nextQi = Math.min(req * 1.2, state.player.cultivationQi + (eff.qiDelta ?? 0));

  let npcs = state.npcs;
  if (eff.relationDelta && state.pendingEvent?.npcId) {
    npcs = npcs.map((n) =>
      n.id === state.pendingEvent?.npcId
        ? {
            ...n,
            relations: {
              ...n.relations,
              amitie: Math.max(-100, Math.min(100, n.relations.amitie + (eff.relationDelta?.amitie ?? 0))),
              confiance: Math.max(0, Math.min(100, n.relations.confiance + (eff.relationDelta?.confiance ?? 0))),
              rivalite: Math.max(0, Math.min(100, n.relations.rivalite + (eff.relationDelta?.rivalite ?? 0))),
              respect: Math.max(0, Math.min(100, n.relations.respect + (eff.relationDelta?.respect ?? 0))),
              crainte: Math.max(0, Math.min(100, n.relations.crainte + (eff.relationDelta?.crainte ?? 0))),
              loyaute: Math.max(0, Math.min(100, n.relations.loyaute + (eff.relationDelta?.loyaute ?? 0))),
            },
          }
        : n
    );
  }

  return {
    summary: choice.outcomeSummary,
    state: {
      ...state,
      wallet,
      inventory,
      npcs,
      pendingEvent: null,
      player: {
        ...state.player,
        cultivationQi: nextQi,
        reputation: state.player.reputation + (eff.reputationDelta ?? 0),
        meritPoints: Math.max(0, state.player.meritPoints + (eff.meritDelta ?? 0)),
        sanctionDaysRemaining: state.player.sanctionDaysRemaining + (eff.sanctionDays ?? 0),
        crimeRecord: state.player.crimeRecord + (eff.crimePoints ?? 0),
      },
      journal: [
        {
          id: `j_evt_${Date.now()}`,
          day: state.calendar.totalDaysElapsed,
          hour: state.calendar.hour,
          category: 'monde' as const,
          text: `${state.pendingEvent?.title} — ${choice.outcomeSummary}`,
        },
        ...state.journal,
      ].slice(0, 120),
    },
  };
}

export function completeMission(
  state: GameState,
  missionId: string
): { state: GameState; message: string; success: boolean } {
  const mission = MISSIONS.find((m) => m.id === missionId);
  if (!mission) return { state, message: 'Mission introuvable.', success: false };

  const rankOrder: DiscipleRank[] = ['corveable', 'exterieur', 'interne', 'direct'];
  if (rankOrder.indexOf(state.player.rank) < rankOrder.indexOf(mission.minRank)) {
    return {
      state,
      message: `Rang requis : ${DISCIPLE_RANK_LABELS[mission.minRank]}.`,
      success: false,
    };
  }
  if (state.player.realmIndex < mission.minRealmIndex) {
    return {
      state,
      message: `Royaume requis : ${REALMS[mission.minRealmIndex].name}.`,
      success: false,
    };
  }

  let next = advanceGameTime(state, mission.durationHours);
  let inventory = next.inventory;
  if (mission.itemRewards) {
    for (const r of mission.itemRewards) {
      inventory = addItemToInventory(inventory, r.itemId, r.quantity);
    }
  }
  const wallet = addStones(next.wallet, mission.stonesInferiorReward);
  const meritPoints = next.player.meritPoints + mission.meritReward;

  return {
    success: true,
    message: `Mission accomplie : +${mission.meritReward} Mérite, +${formatStonesValue(mission.stonesInferiorReward)}.`,
    state: {
      ...next,
      wallet,
      inventory,
      completedMissionCount: next.completedMissionCount + 1,
      player: {
        ...next.player,
        meritPoints,
        reputation: next.player.reputation + mission.dangerLevel * 2,
      },
      journal: [
        {
          id: `j_miss_${Date.now()}`,
          day: next.calendar.totalDaysElapsed,
          hour: next.calendar.hour,
          category: 'secte' as const,
          text: `Mission « ${mission.title} » achevée (+${mission.meritReward} Mérite).`,
        },
        ...next.journal,
      ].slice(0, 120),
    },
  };
}

export function promoteDiscipleRank(
  state: GameState,
  targetRank: DiscipleRank
): { state: GameState; message: string; success: boolean } {
  const costs: Record<DiscipleRank, { merit: number; realm: number }> = {
    corveable: { merit: 0, realm: 0 },
    exterieur: { merit: 30, realm: 0 },
    interne: { merit: 120, realm: 1 },
    direct: { merit: 350, realm: 2 },
  };
  const req = costs[targetRank];
  if (state.player.meritPoints < req.merit) {
    return { state, message: `Requiert ${req.merit} points de mérite.`, success: false };
  }
  if (state.player.realmIndex < req.realm) {
    return {
      state,
      message: `Requiert d’atteindre ${REALMS[req.realm].name}.`,
      success: false,
    };
  }
  return {
    success: true,
    message: `Félicitations ! Vous êtes promu ${DISCIPLE_RANK_LABELS[targetRank]}.`,
    state: {
      ...state,
      player: {
        ...state.player,
        rank: targetRank,
        meritPoints: state.player.meritPoints - req.merit,
        reputation: state.player.reputation + 20,
      },
      journal: [
        {
          id: `j_promo_${Date.now()}`,
          day: state.calendar.totalDaysElapsed,
          hour: state.calendar.hour,
          category: 'secte' as const,
          text: `Promotion officielle au rang de ${DISCIPLE_RANK_LABELS[targetRank]}.`,
        },
        ...state.journal,
      ].slice(0, 120),
    },
  };
}

export function learnTechnique(
  state: GameState,
  techniqueId: string,
  costInferior: number
): { state: GameState; message: string; success: boolean } {
  const def = getTechniqueById(techniqueId);
  if (!def) return { state, message: 'Technique inconnue.', success: false };
  if (state.techniques.some((t) => t.techniqueId === techniqueId)) {
    return { state, message: 'Vous maîtrisez déjà cette technique.', success: false };
  }
  if (state.player.realmIndex < def.minRealmIndex) {
    return {
      state,
      message: `Requiert le royaume ${REALMS[def.minRealmIndex].name}.`,
      success: false,
    };
  }
  const nextWallet = spendStones(state.wallet, costInferior);
  if (!nextWallet) {
    return { state, message: 'Pierres spirituelles insuffisantes.', success: false };
  }

  const nextTechs = [...state.techniques, { techniqueId, mastery: 10, equipped: true }];
  const stats = computeDerivedStats({
    pathId: state.player.pathId,
    realmIndex: state.player.realmIndex,
    realmLevel: state.player.realmLevel,
    root: state.player.root,
    talent: state.player.talent,
    inventory: state.inventory,
    techniques: nextTechs,
    injuries: state.player.injuries,
    prevHp: state.player.stats.hp,
    prevQi: state.player.stats.qi,
    bonusPhysicalTraining: state.player.bonusPhysicalTraining ?? 0,
    bonusSwordTraining: state.player.bonusSwordTraining ?? 0,
  });

  return {
    success: true,
    message: `Technique apprise : ${def.name}.`,
    state: {
      ...state,
      wallet: nextWallet,
      techniques: nextTechs,
      player: { ...state.player, stats },
    },
  };
}

export function trainTechnique(state: GameState, techniqueId: string): GameState {
  const idx = state.techniques.findIndex((t) => t.techniqueId === techniqueId);
  if (idx < 0) return state;
  const gain = Math.max(2, Math.round(4 * state.player.talent.learningSpeed));
  const nextTechs = [...state.techniques];
  nextTechs[idx] = {
    ...nextTechs[idx],
    mastery: Math.min(100, nextTechs[idx].mastery + gain),
  };
  const next = advanceGameTime(state, 2);
  const stats = computeDerivedStats({
    pathId: next.player.pathId,
    realmIndex: next.player.realmIndex,
    realmLevel: next.player.realmLevel,
    root: next.player.root,
    talent: next.player.talent,
    inventory: next.inventory,
    techniques: nextTechs,
    injuries: next.player.injuries,
    prevHp: next.player.stats.hp,
    prevQi: next.player.stats.qi,
    bonusPhysicalTraining: next.player.bonusPhysicalTraining ?? 0,
    bonusSwordTraining: next.player.bonusSwordTraining ?? 0,
  });
  return {
    ...next,
    techniques: nextTechs,
    player: { ...next.player, stats },
  };
}

export function useInventoryItemOutOfCombat(
  state: GameState,
  itemId: string
): { state: GameState; message: string; success: boolean } {
  const def = getItemById(itemId);
  if (!def) return { state, message: 'Objet inconnu.', success: false };

  // Équipement (Armes, Armures, Boucliers, Anneaux, Accessoires)
  if (
    def.category === 'arme' ||
    def.category === 'armure' ||
    def.category === 'bouclier' ||
    def.category === 'anneau' ||
    def.category === 'accessoire'
  ) {
    const nextInv = state.inventory.map((e) => {
      const eDef = getItemById(e.itemId);
      if (e.itemId === itemId) return { ...e, equipped: !e.equipped };
      if (eDef?.category === def.category) return { ...e, equipped: false };
      return e;
    });
    const stats = computeDerivedStats({
      pathId: state.player.pathId,
      realmIndex: state.player.realmIndex,
      realmLevel: state.player.realmLevel,
      root: state.player.root,
      talent: state.player.talent,
      inventory: nextInv,
      techniques: state.techniques,
      injuries: state.player.injuries,
      prevHp: state.player.stats.hp,
      prevQi: state.player.stats.qi,
      bonusPhysicalTraining: state.player.bonusPhysicalTraining ?? 0,
      bonusSwordTraining: state.player.bonusSwordTraining ?? 0,
    });
    return {
      success: true,
      message: `${def.name} équipé / rangé.`,
      state: { ...state, inventory: nextInv, player: { ...state.player, stats } },
    };
  }

  // Pilules
  if (def.pillEffect) {
    if (def.pillEffect.resurrection) {
      return {
        state,
        success: false,
        message: 'La Pilule de Résurrection s’active automatiquement en cas de mort fatale.',
      };
    }
    const nextInv = removeItemFromInventory(state.inventory, itemId, 1);
    if (!nextInv) return { state, message: 'Quantité insuffisante.', success: false };

    let nextPlayer = { ...state.player };
    if (def.pillEffect.grantCultivationQi) {
      nextPlayer.cultivationQi += def.pillEffect.grantCultivationQi;
    }
    if (def.pillEffect.healInjuries) {
      nextPlayer.injuries = nextPlayer.injuries.filter((i) => i.type === 'meridien_endommage');
    }
    if (def.pillEffect.purifyMeridians) {
      nextPlayer.injuries = [];
    }
    if (def.pillEffect.talentBoost) {
      nextPlayer.talent = {
        ...nextPlayer.talent,
        score: Math.min(100, nextPlayer.talent.score + def.pillEffect.talentBoost),
      };
    }
    if (def.pillEffect.lifespanYears) {
      nextPlayer.maxLifespanYears += def.pillEffect.lifespanYears;
    }
    const bonusStr = def.pillEffect.bodyStrengthen ?? 0;
    nextPlayer.stats = computeDerivedStats({
      pathId: nextPlayer.pathId,
      realmIndex: nextPlayer.realmIndex,
      realmLevel: nextPlayer.realmLevel,
      root: nextPlayer.root,
      talent: nextPlayer.talent,
      inventory: nextInv,
      techniques: state.techniques,
      injuries: nextPlayer.injuries,
      prevHp:
        nextPlayer.stats.hp + (def.pillEffect.restoreHp ?? 0),
      prevQi:
        nextPlayer.stats.qi + (def.pillEffect.restoreQi ?? 0),
      bonusBodyStrength: bonusStr,
      bonusPhysicalTraining: nextPlayer.bonusPhysicalTraining ?? 0,
      bonusSwordTraining: nextPlayer.bonusSwordTraining ?? 0,
    });

    return {
      success: true,
      message: `${def.name} consommée avec succès.`,
      state: { ...state, inventory: nextInv, player: nextPlayer },
    };
  }

  // Talismans utilitaires hors combat
  if (def.talismanEffect?.subtype === 'teleportation') {
    const nextInv = removeItemFromInventory(state.inventory, itemId, 1);
    if (!nextInv) return { state, message: 'Quantité insuffisante.', success: false };
    return {
      success: true,
      message: 'Téléportation instantanée au Pic Principal de la secte !',
      state: {
        ...state,
        inventory: nextInv,
        currentRegionId: 'secte_principal',
        currentSectLocationId: 'pic_principal',
      },
    };
  }

  return { state, message: 'Cet objet s’utilise en artisanat ou en combat.', success: false };
}

export function harvestRegionNode(
  state: GameState,
  regionId: RegionId,
  nodeId: string,
  rewardItemId: string
): { state: GameState; message: string } {
  const regState = state.regions[regionId];
  if (regState?.harvestedNodeIds.includes(nodeId)) {
    return { state, message: 'Ce gisement a déjà été récolté.' };
  }
  const item = getItemById(rewardItemId);
  const nextInv = addItemToInventory(state.inventory, rewardItemId, 1);
  return {
    message: `Récolté : 1× ${item?.name || rewardItemId}`,
    state: {
      ...state,
      inventory: nextInv,
      regions: {
        ...state.regions,
        [regionId]: {
          ...regState,
          discovered: true,
          harvestedNodeIds: [...(regState?.harvestedNodeIds || []), nodeId],
        },
      },
    },
  };
}

export function travelToRegion(
  state: GameState,
  regionId: RegionId
): { state: GameState; message: string; allowed: boolean } {
  const desc = getRegionById(regionId);
  if (state.player.realmIndex < desc.minRealmIndex) {
    return {
      allowed: false,
      message: `Zone trop périlleuse ! Requiert le royaume ${REALMS[desc.minRealmIndex].name}.`,
      state,
    };
  }
  if (state.player.sanctionDaysRemaining > 0 && !regionId.startsWith('secte_')) {
    return {
      allowed: false,
      message: `Vous êtes sous sanction disciplinaire (${state.player.sanctionDaysRemaining} jours restants).`,
      state,
    };
  }

  const prevReg = state.regions[regionId];
  return {
    allowed: true,
    message: `Arrivée à : ${desc.name}.`,
    state: {
      ...state,
      currentRegionId: regionId,
      regions: {
        ...state.regions,
        [regionId]: {
          ...prevReg,
          discovered: true,
          visitCount: (prevReg?.visitCount || 0) + 1,
        },
      },
    },
  };
}

export function buySpiritMount(
  state: GameState,
  mountId: string
): { state: GameState; message: string; success: boolean } {
  const mount = SPIRIT_MOUNTS.find((m) => m.id === mountId);
  if (!mount) return { state, message: 'Monture introuvable.', success: false };
  if (state.player.ownedMountIds.includes(mountId)) {
    return {
      success: true,
      message: `Vous chevauchez maintenant : ${mount.name}.`,
      state: {
        ...state,
        player: { ...state.player, activeMountId: mountId, swordFlightActive: false },
      },
    };
  }
  const nextWallet = spendStones(state.wallet, mount.priceInferior);
  if (!nextWallet) {
    return { state, message: 'Pierres spirituelles insuffisantes.', success: false };
  }
  return {
    success: true,
    message: `Monture apprivoisée : ${mount.name} (Rang ${mount.rank}) !`,
    state: {
      ...state,
      wallet: nextWallet,
      player: {
        ...state.player,
        ownedMountIds: [...state.player.ownedMountIds, mountId],
        activeMountId: mountId,
        swordFlightActive: false,
      },
    },
  };
}

export function commitCrimeAgainstNpc(
  state: GameState,
  npcId: string,
  crimeType: 'vol' | 'agression'
): { state: GameState; message: string } {
  const npc = state.npcs.find((n) => n.id === npcId);
  if (!npc) return { state, message: 'Cible introuvable.' };

  const hasStealth = state.techniques.some((t) => t.techniqueId === 'voile_souffle_cache');
  const detectChance = Math.max(0.15, 0.7 - state.player.stats.luck * 0.005 - (hasStealth ? 0.3 : 0));
  const caught = Math.random() < detectChance;

  if (crimeType === 'vol' && !caught) {
    const stolen = 35 + npc.realmIndex * 40;
    return {
      message: `Vol discret réussi sur ${npc.name} (+${formatStonesValue(stolen)}).`,
      state: {
        ...state,
        wallet: addStones(state.wallet, stolen),
        player: { ...state.player, crimeRecord: state.player.crimeRecord + 1 },
      },
    };
  }

  // Pris sur le fait -> sanction du Pic de la Discipline
  const fine = Math.min(200, 40 + state.player.crimeRecord * 25);
  const nextWallet = spendStones(state.wallet, fine) || {
    inferieure: 0,
    moyenne: 0,
    superieure: 0,
    celeste: 0,
  };
  const sanctionDays = crimeType === 'agression' ? 15 : 7;

  return {
    message: `Pris en flagrant délit ! Condamné à ${sanctionDays} jours de méditation punitive à la Falaise et amende de ${fine} pierres.`,
    state: {
      ...state,
      wallet: nextWallet,
      currentRegionId: 'secte_discipline',
      currentSectLocationId: 'falaise_punitive',
      npcs: state.npcs.map((n) =>
        n.id === npcId
          ? {
              ...n,
              relations: {
                ...n.relations,
                amitie: Math.max(-100, n.relations.amitie - 35),
                haine: Math.min(100, n.relations.haine + 30),
                confiance: 0,
              },
            }
          : n
      ),
      player: {
        ...state.player,
        crimeRecord: state.player.crimeRecord + 2,
        reputation: state.player.reputation - 18,
        sanctionDaysRemaining: state.player.sanctionDaysRemaining + sanctionDays,
      },
      journal: [
        {
          id: `j_crime_${Date.now()}`,
          day: state.calendar.totalDaysElapsed,
          hour: state.calendar.hour,
          category: 'crime' as const,
          text: `Sanctionné par le Pic de la Discipline (${sanctionDays}j à la Falaise) pour ${crimeType} contre ${npc.name}.`,
        },
        ...state.journal,
      ].slice(0, 120),
    },
  };
}

export function enterAnnualTournament(
  state: GameState
): { state: GameState; message: string; won: boolean } {
  const rank = state.player.rank;
  const power =
    state.player.stats.attack +
    state.player.stats.defense +
    state.player.stats.speed +
    state.player.realmIndex * 220;

  const threshold =
    rank === 'corveable'
      ? 95
      : rank === 'exterieur'
        ? 260
        : rank === 'interne'
          ? 650
          : 1500;

  const won = power * (0.85 + Math.random() * 0.35) >= threshold;
  let next = advanceGameTime(state, 12);

  if (!won) {
    return {
      won: false,
      message: `Vous êtes éliminé en phase finale du Tournoi des ${DISCIPLE_RANK_LABELS[rank]} (+10 Mérite).`,
      state: {
        ...next,
        player: { ...next.player, meritPoints: next.player.meritPoints + 10 },
      },
    };
  }

  const nextRank: DiscipleRank =
    rank === 'corveable'
      ? 'exterieur'
      : rank === 'exterieur'
        ? 'interne'
        : rank;
  const prizeStones = rank === 'corveable' ? 120 : rank === 'exterieur' ? 400 : 1200;
  const titleLabel = `Top 10 — Tournoi ${DISCIPLE_RANK_LABELS[rank]} (An ${next.calendar.year})`;

  return {
    won: true,
    message: `Triomphe au Tournoi ! Vous êtes classé dans le Top 10 (+${formatStonesValue(prizeStones)})${nextRank !== rank ? ` et promu ${DISCIPLE_RANK_LABELS[nextRank]} !` : ' !'}`,
    state: {
      ...next,
      wallet: addStones(next.wallet, prizeStones),
      tournaments: {
        lastTournamentYear: next.calendar.year,
        titlesWon: [titleLabel, ...next.tournaments.titlesWon],
      },
      player: {
        ...next.player,
        rank: nextRank,
        meritPoints: next.player.meritPoints + 65,
        reputation: next.player.reputation + 35,
      },
      journal: [
        {
          id: `j_tourn_${Date.now()}`,
          day: next.calendar.totalDaysElapsed,
          hour: next.calendar.hour,
          category: 'secte' as const,
          text: titleLabel,
        },
        ...next.journal,
      ].slice(0, 120),
    },
  };
}

export function enterSectLocation(
  state: GameState,
  locationId: SectLocationId,
  linkedRegionId: RegionId
): GameState {
  const prevReg = state.regions[linkedRegionId];
  return {
    ...state,
    currentSectLocationId: locationId,
    currentRegionId: linkedRegionId,
    regions: {
      ...state.regions,
      [linkedRegionId]: prevReg
        ? {
            ...prevReg,
            discovered: true,
            visitCount: prevReg.visitCount + 1,
          }
        : state.regions[linkedRegionId],
    },
  };
}

export function performPhysicalTraining(state: GameState): {
  state: GameState;
  message: string;
} {
  const gain = state.player.pathId === 'corps' ? 2 : 1;
  const nextBonus = (state.player.bonusPhysicalTraining ?? 0) + gain;
  const advanced = advanceGameTime(
    {
      ...state,
      player: {
        ...state.player,
        bonusPhysicalTraining: nextBonus,
      },
    },
    3
  );
  return {
    message: `Entraînement physique intensif (+${gain} Force & Résistance corporelle, +3h).`,
    state: {
      ...advanced,
      journal: [
        {
          id: `j_phys_${Date.now()}`,
          day: advanced.calendar.totalDaysElapsed,
          hour: advanced.calendar.hour,
          category: 'cultivation' as const,
          text: `Entraînement physique au Terrain d’Entraînement (+${gain} Force & Résistance).`,
        },
        ...advanced.journal,
      ].slice(0, 120),
    },
  };
}

export function performSwordTraining(state: GameState): {
  state: GameState;
  message: string;
} {
  const gain = state.player.pathId === 'epee' ? 2 : 1;
  const nextBonus = (state.player.bonusSwordTraining ?? 0) + gain;
  const advanced = advanceGameTime(
    {
      ...state,
      player: {
        ...state.player,
        bonusSwordTraining: nextBonus,
      },
    },
    3
  );
  return {
    message: `Entraînement au maniement de l’épée (+${gain} Attaque & Maîtrise technique, +3h).`,
    state: {
      ...advanced,
      journal: [
        {
          id: `j_sword_${Date.now()}`,
          day: advanced.calendar.totalDaysElapsed,
          hour: advanced.calendar.hour,
          category: 'cultivation' as const,
          text: `Séance de lame au Terrain d’Entraînement (+${gain} Attaque, Vitesse & Maîtrise).`,
        },
        ...advanced.journal,
      ].slice(0, 120),
    },
  };
}
