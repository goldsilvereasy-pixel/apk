import { getItemById } from '../data/itemsAndRecipes';
import { getBottleneckRule, getQiRequiredForLevel, REALMS } from '../data/realms';
import { getTechniqueById } from '../data/techniques';
import { GameState, Injury } from '../types/game';
import { computeDerivedStats } from './characterGen';
import { removeItemFromInventory } from './economy';

export function getQiPerClick(state: GameState): number {
  const { player, techniques, calendar } = state;
  const rootBase = player.root.qiPerClickBase;
  const talentMult = 0.8 + player.talent.score / 100;

  let respMult = 1.0;
  for (const lt of techniques) {
    const def = getTechniqueById(lt.techniqueId);
    if (def?.category === 'respiration') {
      respMult = Math.max(respMult, def.power * (1 + lt.mastery / 250));
    }
  }

  // Pénalité des méridiens endommagés
  const meridianPenalty = Math.min(
    0.75,
    player.injuries.reduce((acc, i) => acc + i.qiPenalty, 0)
  );
  const rankBonus =
    player.rank === 'direct'
      ? 1.5
      : player.rank === 'interne'
        ? 1.25
        : player.rank === 'exterieur'
          ? 1.1
          : 1.0;

  // Petit bonus d'âge/maturité spirituelle
  const realmScale = 1 + player.realmIndex * 0.65;
  const sanctionPenalty = player.sanctionDaysRemaining > 0 ? 0.6 : 1.0;
  const nightBonus = calendar.hour >= 22 || calendar.hour <= 4 ? 1.12 : 1.0;

  const raw =
    rootBase *
    talentMult *
    respMult *
    rankBonus *
    realmScale *
    nightBonus *
    sanctionPenalty *
    (1 - meridianPenalty);
  return Math.max(0.25, Number(raw.toFixed(2)));
}

export function performQiClick(state: GameState): {
  state: GameState;
  gained: number;
} {
  if (!state.player.alive) return { state, gained: 0 };
  const gained = getQiPerClick(state);
  const req = getQiRequiredForLevel(state.player.realmIndex, state.player.realmLevel);
  const nextCultQi = Math.min(req * 1.25, Number((state.player.cultivationQi + gained).toFixed(2)));
  const restoredCombatQi = Math.min(
    state.player.stats.maxQi,
    state.player.stats.qi + Math.max(1, Math.round(gained * 0.8))
  );

  return {
    gained,
    state: {
      ...state,
      player: {
        ...state.player,
        cultivationQi: nextCultQi,
        stats: {
          ...state.player.stats,
          qi: restoredCombatQi,
        },
      },
    },
  };
}

export function getBreakthroughSuccessChance(state: GameState, useProtectionPill: boolean): {
  chance: number;
  missingRequirements: string[];
  tribulations: number;
} {
  const { player, inventory } = state;
  const req = getQiRequiredForLevel(player.realmIndex, player.realmLevel);
  const bottleneck = getBottleneckRule(player.realmIndex, player.realmLevel);
  const missingRequirements: string[] = [];

  if (player.cultivationQi < req) {
    missingRequirements.push(`Qi insuffisant (${Math.floor(player.cultivationQi)} / ${req})`);
  }
  if (bottleneck.requiredMinControl && player.stats.qiControl < bottleneck.requiredMinControl) {
    missingRequirements.push(
      `Contrôle du Qi requis : ${bottleneck.requiredMinControl} (actuel : ${player.stats.qiControl})`
    );
  }
  if (bottleneck.requiredPillId) {
    const count = inventory
      .filter((i) => i.itemId === bottleneck.requiredPillId)
      .reduce((a, b) => a + b.quantity, 0);
    if (count < 1) {
      const pill = getItemById(bottleneck.requiredPillId);
      missingRequirements.push(`Requiert : 1× ${pill?.name || bottleneck.requiredPillId}`);
    }
  }
  if (player.injuries.some((i) => i.type === 'meridien_endommage')) {
    missingRequirements.push('Méridiens endommagés : guérison ou pilule de purification conseillée');
  }

  // Tribulations pour atteindre les royaumes 7, 8, 9, 10 (index 6, 7, 8, 9)
  const isRealmUp = player.realmLevel === 9 && player.realmIndex < REALMS.length - 1;
  const nextRealm = isRealmUp ? REALMS[player.realmIndex + 1] : null;
  const tribulations = nextRealm ? nextRealm.tribulationsRequired : 0;

  let shieldBonus = 0;
  for (const entry of inventory) {
    if (!entry.equipped) continue;
    const def = getItemById(entry.itemId);
    if (def?.stats?.tribulationShield) shieldBonus += def.stats.tribulationShield;
  }
  if (
    inventory.some(
      (i) => i.itemId === 'talisman_protection_foudre' && i.quantity > 0
    )
  ) {
    shieldBonus += 0.12;
  }

  const meridianPenalty = player.injuries.some((i) => i.type === 'meridien_endommage') ? 0.25 : 0;
  const demonicPenalty = player.pathId === 'demoniaque' && tribulations > 0 ? 0.08 : 0;
  const bodyBonus = player.pathId === 'corps' && tribulations > 0 ? 0.1 : 0;
  const pillBoost = useProtectionPill ? 0.18 : 0;

  const chance = Math.min(
    0.98,
    Math.max(
      0.15,
      bottleneck.baseSuccessRate +
        player.root.breakthroughBonus +
        player.talent.breakthroughBonus +
        shieldBonus +
        bodyBonus +
        pillBoost -
        meridianPenalty -
        demonicPenalty
    )
  );

  return { chance, missingRequirements, tribulations };
}

export function attemptBreakthrough(
  state: GameState,
  useProtectionPill = false
): {
  state: GameState;
  success: boolean;
  message: string;
  tribulationReport?: string;
} {
  const { player, inventory } = state;
  const req = getQiRequiredForLevel(player.realmIndex, player.realmLevel);
  const bottleneck = getBottleneckRule(player.realmIndex, player.realmLevel);
  const evalResult = getBreakthroughSuccessChance(state, useProtectionPill);

  if (player.cultivationQi < req) {
    return {
      state,
      success: false,
      message: `Qi insuffisant pour tenter la percée (${Math.floor(player.cultivationQi)} / ${req}).`,
    };
  }
  if (bottleneck.requiredMinControl && player.stats.qiControl < bottleneck.requiredMinControl) {
    return {
      state,
      success: false,
      message: `Votre Contrôle du Qi (${player.stats.qiControl}) est trop faible (requis : ${bottleneck.requiredMinControl}).`,
    };
  }
  if (bottleneck.requiredPillId) {
    const hasPill = inventory.some((i) => i.itemId === bottleneck.requiredPillId && i.quantity > 0);
    if (!hasPill) {
      const pill = getItemById(bottleneck.requiredPillId);
      return {
        state,
        success: false,
        message: `Il vous faut 1× ${pill?.name} pour stabiliser ce goulot d'étranglement.`,
      };
    }
  }

  let nextInv = inventory;
  if (bottleneck.requiredPillId) {
    nextInv = removeItemFromInventory(nextInv, bottleneck.requiredPillId, 1) || nextInv;
  }
  if (useProtectionPill) {
    nextInv = removeItemFromInventory(nextInv, 'pilule_protection_meridiens', 1) || nextInv;
  }

  // Résolution des Tribulations Célestes si passage vers royaumes 7..10
  let tribulationLog = '';
  if (evalResult.tribulations > 0) {
    // Consomme un talisman paratonnerre si disponible
    if (nextInv.some((i) => i.itemId === 'talisman_protection_foudre' && i.quantity > 0)) {
      nextInv = removeItemFromInventory(nextInv, 'talisman_protection_foudre', 1) || nextInv;
    }
    let strikesPassed = 0;
    for (let s = 1; s <= evalResult.tribulations; s++) {
      if (Math.random() <= evalResult.chance) {
        strikesPassed++;
      } else {
        break;
      }
    }
    if (strikesPassed < evalResult.tribulations) {
      // Échec de tribulation céleste !
      const hasResurrection = nextInv.some(
        (i) => i.itemId === 'pilule_resurrection' && i.quantity > 0
      );
      const severeRoll = Math.random();
      if (severeRoll < 0.35) {
        if (hasResurrection) {
          nextInv = removeItemFromInventory(nextInv, 'pilule_resurrection', 1) || nextInv;
          const healedStats = computeDerivedStats({
            pathId: player.pathId,
            realmIndex: player.realmIndex,
            realmLevel: player.realmLevel,
            root: player.root,
            talent: player.talent,
            inventory: nextInv,
            techniques: state.techniques,
            injuries: player.injuries,
            bonusPhysicalTraining: player.bonusPhysicalTraining ?? 0,
            bonusSwordTraining: player.bonusSwordTraining ?? 0,
          });
          return {
            success: false,
            tribulationReport: `La ${strikesPassed + 1}e foudre céleste vous a terrassé, mais votre Pilule de Résurrection Céleste vous a ramené à la vie !`,
            message: 'Tribulation échouée — sauvé in extremis par la Pilule de Résurrection !',
            state: {
              ...state,
              inventory: nextInv,
              player: {
                ...player,
                cultivationQi: Math.floor(req * 0.4),
                resurrectedCount: player.resurrectedCount + 1,
                stats: healedStats,
              },
            },
          };
        }
        return {
          success: false,
          tribulationReport: `Foudroyé par la ${strikesPassed + 1}e tribulation céleste sur ${evalResult.tribulations}. Votre chemin s'achève ici.`,
          message: 'Mort définitive sous la Tribulation Céleste.',
          state: {
            ...state,
            phase: 'DEAD',
            inventory: nextInv,
            player: {
              ...player,
              alive: false,
              stats: { ...player.stats, hp: 0 },
            },
          },
        };
      }

      // Blessure grave ou perte de cultivation
      const newInjury: Injury = {
        id: `inj_trib_${Date.now()}`,
        type: 'meridien_endommage',
        label: 'Méridiens calcinés par la Tribulation',
        severity: 3,
        daysRemaining: 90,
        permanent: false,
        qiPenalty: 0.35,
        combatPenalty: 0.25,
      };
      const injuries = [...player.injuries, newInjury];
      const nextStats = computeDerivedStats({
        pathId: player.pathId,
        realmIndex: player.realmIndex,
        realmLevel: player.realmLevel,
        root: player.root,
        talent: player.talent,
        inventory: nextInv,
        techniques: state.techniques,
        injuries,
        prevHp: Math.max(10, Math.floor(player.stats.hp * 0.25)),
        prevQi: 0,
        bonusPhysicalTraining: player.bonusPhysicalTraining ?? 0,
        bonusSwordTraining: player.bonusSwordTraining ?? 0,
      });
      return {
        success: false,
        tribulationReport: `Échec à la ${strikesPassed + 1}e foudre sur ${evalResult.tribulations}. Vos méridiens sont gravement endommagés.`,
        message: 'La Tribulation Céleste vous a repoussé avec de graves séquelles.',
        state: {
          ...state,
          inventory: nextInv,
          player: {
            ...player,
            cultivationQi: Math.floor(req * 0.35),
            injuries,
            stats: nextStats,
          },
        },
      };
    }
    tribulationLog = `Vous avez résisté aux ${evalResult.tribulations} foudre(s) céleste(s) !`;
  }

  // Test standard de percée
  const rolled = Math.random();
  if (rolled > evalResult.chance && evalResult.tribulations === 0) {
    const injury: Injury = {
      id: `inj_break_${Date.now()}`,
      type: 'interne',
      label: 'Reflux de Qi lors de la percée',
      severity: 1,
      daysRemaining: 30,
      permanent: false,
      qiPenalty: 0.15,
      combatPenalty: 0.12,
    };
    const injuries = [...player.injuries, injury];
    const nextStats = computeDerivedStats({
      pathId: player.pathId,
      realmIndex: player.realmIndex,
      realmLevel: player.realmLevel,
      root: player.root,
      talent: player.talent,
      inventory: nextInv,
      techniques: state.techniques,
      injuries,
      prevHp: Math.max(15, Math.floor(player.stats.hp * 0.55)),
      prevQi: 0,
      bonusPhysicalTraining: player.bonusPhysicalTraining ?? 0,
      bonusSwordTraining: player.bonusSwordTraining ?? 0,
    });
    return {
      success: false,
      message: 'Percée échouée : le Qi a reflué et causé une blessure interne (30 % de Qi conservé).',
      state: {
        ...state,
        inventory: nextInv,
        player: {
          ...player,
          cultivationQi: Math.floor(req * 0.5),
          injuries,
          stats: nextStats,
        },
      },
    };
  }

  // Succès !
  let nextRealmIndex = player.realmIndex;
  let nextRealmLevel = player.realmLevel + 1;
  if (nextRealmLevel > 9) {
    if (nextRealmIndex < REALMS.length - 1) {
      nextRealmIndex += 1;
      nextRealmLevel = 1;
    } else {
      nextRealmLevel = 9;
    }
  }
  const newRealm = REALMS[nextRealmIndex];
  const nextStats = computeDerivedStats({
    pathId: player.pathId,
    realmIndex: nextRealmIndex,
    realmLevel: nextRealmLevel,
    root: player.root,
    talent: player.talent,
    inventory: nextInv,
    techniques: state.techniques,
    injuries: player.injuries,
    bonusPhysicalTraining: player.bonusPhysicalTraining ?? 0,
    bonusSwordTraining: player.bonusSwordTraining ?? 0,
  });

  return {
    success: true,
    tribulationReport: tribulationLog || undefined,
    message: `Percée accomplie ! Vous atteignez ${newRealm.name} — Niveau ${nextRealmLevel}.`,
    state: {
      ...state,
      inventory: nextInv,
      player: {
        ...player,
        realmIndex: nextRealmIndex,
        realmLevel: nextRealmLevel,
        cultivationQi: Math.max(0, player.cultivationQi - req),
        maxLifespanYears: Math.max(player.maxLifespanYears, newRealm.lifespanYears),
        reputation: player.reputation + (nextRealmLevel === 1 ? 25 : 4),
        stats: nextStats,
      },
      journal: [
        {
          id: `j_perc_${Date.now()}`,
          day: state.calendar.totalDaysElapsed,
          hour: state.calendar.hour,
          category: 'cultivation' as const,
          text: `Percée vers ${newRealm.name} Niveau ${nextRealmLevel}. ${tribulationLog}`,
        },
        ...state.journal,
      ].slice(0, 120),
    },
  };
}
