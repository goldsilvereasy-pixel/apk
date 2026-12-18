import { CRAFT_RANK_LABELS, CRAFT_RANK_ORDER } from '../data/config';
import { getItemById, getRecipeById } from '../data/itemsAndRecipes';
import { CraftDiscipline, CraftRank, GameState, ItemQuality } from '../types/game';
import { addItemToInventory, getItemCount, removeItemFromInventory, spendStones } from './economy';

function rankIndex(rank: CraftRank): number {
  return CRAFT_RANK_ORDER.indexOf(rank);
}

export function learnCraftRecipe(
  state: GameState,
  recipeId: string
): { state: GameState; success: boolean; message: string } {
  const recipe = getRecipeById(recipeId);
  if (!recipe) return { state, success: false, message: 'Recette inconnue.' };
  const craft = state.crafts[recipe.discipline];
  if (craft.learnedRecipeIds.includes(recipeId)) {
    return { state, success: false, message: 'Vous connaissez déjà cette recette.' };
  }
  const nextWallet = spendStones(state.wallet, recipe.priceInferior);
  if (!nextWallet) {
    return { state, success: false, message: 'Pierres spirituelles insuffisantes.' };
  }

  return {
    success: true,
    message: `Recette apprise : ${recipe.name}.`,
    state: {
      ...state,
      wallet: nextWallet,
      crafts: {
        ...state.crafts,
        [recipe.discipline]: {
          ...craft,
          learnedRecipeIds: [...craft.learnedRecipeIds, recipeId],
        },
      },
    },
  };
}

export function canCraftRecipe(
  state: GameState,
  recipeId: string
): { ok: boolean; reasons: string[]; successChance: number } {
  const recipe = getRecipeById(recipeId);
  if (!recipe) return { ok: false, reasons: ['Recette introuvable.'], successChance: 0 };

  const reasons: string[] = [];
  const craft = state.crafts[recipe.discipline];

  if (!craft.learnedRecipeIds.includes(recipeId)) {
    reasons.push('Recette non apprise');
  }
  if (rankIndex(craft.rank) < rankIndex(recipe.minRank)) {
    reasons.push(`Maîtrise requise : ${CRAFT_RANK_LABELS[recipe.minRank]}`);
  }
  if (state.player.stats.qiControl < recipe.minQiControl) {
    reasons.push(`Contrôle du Qi requis : ${recipe.minQiControl}`);
  }
  if (
    recipe.requiresFireAffinity &&
    !state.player.root.elements.includes('feu') &&
    !state.player.root.elements.includes('foudre')
  ) {
    reasons.push('Affinité Feu (ou Foudre) requise');
  }
  if (recipe.discipline === 'alchimie') {
    const hasFurnace =
      getItemCount(state.inventory, 'four_bronze_alchimie') > 0 ||
      getItemCount(state.inventory, 'four_dragon_celeste') > 0;
    if (!hasFurnace) {
      reasons.push('Un four d’alchimie est nécessaire');
    }
  }
  for (const ing of recipe.ingredients) {
    const owned = getItemCount(state.inventory, ing.itemId);
    if (owned < ing.quantity) {
      const item = getItemById(ing.itemId);
      reasons.push(`Manque ${ing.quantity - owned}× ${item?.name || ing.itemId}`);
    }
  }

  let furnaceBonus = 0;
  if (recipe.discipline === 'alchimie') {
    if (getItemCount(state.inventory, 'four_dragon_celeste') > 0) furnaceBonus = 0.25;
    else if (getItemCount(state.inventory, 'four_bronze_alchimie') > 0) furnaceBonus = 0.1;
  }

  const rankDiffBonus = Math.max(0, rankIndex(craft.rank) - rankIndex(recipe.minRank)) * 0.08;
  const successChance = Math.min(
    0.96,
    Math.max(
      0.15,
      recipe.baseSuccessChance +
        state.player.talent.craftBonus +
        state.player.root.craftFireBonus +
        furnaceBonus +
        rankDiffBonus +
        (state.player.stats.qiControl - recipe.minQiControl) * 0.004
    )
  );

  return { ok: reasons.length === 0, reasons, successChance };
}

export function executeCraft(
  state: GameState,
  recipeId: string,
  fireControlScore = 1.0 // 0.8..1.15 issu du réglage de flamme/Qi
): { state: GameState; success: boolean; message: string; producedQuality?: ItemQuality } {
  const recipe = getRecipeById(recipeId);
  if (!recipe) return { state, success: false, message: 'Recette inconnue.' };
  const check = canCraftRecipe(state, recipeId);
  if (!check.ok) {
    return { state, success: false, message: check.reasons[0] };
  }

  // Consommer les ingrédients (perdus même en cas d'échec, conformément au cahier des charges)
  let nextInv = state.inventory;
  for (const ing of recipe.ingredients) {
    const updated = removeItemFromInventory(nextInv, ing.itemId, ing.quantity);
    if (!updated) {
      return { state, success: false, message: 'Ingrédients manquants.' };
    }
    nextInv = updated;
  }

  const craft = state.crafts[recipe.discipline];
  const finalChance = Math.min(0.98, check.successChance * fireControlScore);
  const succeeded = Math.random() <= finalChance;

  const xpGain = succeeded ? 28 * recipe.grade : 10 * recipe.grade;
  const nextXp = craft.xp + xpGain;
  const currentIdx = rankIndex(craft.rank);
  const xpThreshold = (currentIdx + 1) * 120;
  let nextRank = craft.rank;
  let finalXp = nextXp;
  if (nextXp >= xpThreshold && currentIdx < CRAFT_RANK_ORDER.length - 1) {
    nextRank = CRAFT_RANK_ORDER[currentIdx + 1];
    finalXp = nextXp - xpThreshold;
  }

  if (!succeeded) {
    return {
      success: false,
      message: `La fabrication de ${recipe.name} a échoué ! Les ingrédients ont été consumés (+${xpGain} XP d’artisanat).`,
      state: {
        ...state,
        inventory: nextInv,
        crafts: {
          ...state.crafts,
          [recipe.discipline]: {
            ...craft,
            xp: finalXp,
            rank: nextRank,
          },
        },
      },
    };
  }

  const qualRoll = Math.random() + (fireControlScore - 1) + state.player.talent.craftBonus;
  const producedQuality: ItemQuality =
    qualRoll > 0.92 ? 'superieure' : qualRoll > 0.45 ? 'moyenne' : 'inferieure';

  const outputItem = getItemById(recipe.outputItemId);
  nextInv = addItemToInventory(nextInv, recipe.outputItemId, 1, producedQuality);

  return {
    success: true,
    producedQuality,
    message: `Fabrication réussie : ${outputItem?.name} (${producedQuality}) !`,
    state: {
      ...state,
      inventory: nextInv,
      crafts: {
        ...state.crafts,
        [recipe.discipline]: {
          ...craft,
          xp: finalXp,
          rank: nextRank,
        },
      },
      journal: [
        {
          id: `j_craft_${Date.now()}`,
          day: state.calendar.totalDaysElapsed,
          hour: state.calendar.hour,
          category: 'metier' as const,
          text: `${CRAFT_RANK_LABELS[nextRank]} en ${recipe.discipline} : fabriqué ${outputItem?.name} (${producedQuality}).`,
        },
        ...state.journal,
      ].slice(0, 120),
    },
  };
}

export function getCraftRankLabel(discipline: CraftDiscipline, state: GameState): string {
  return CRAFT_RANK_LABELS[state.crafts[discipline].rank];
}
