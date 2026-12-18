import { STONE_CONVERSION_RATIO } from '../data/config';
import { getItemById } from '../data/itemsAndRecipes';
import { GameState, InventoryEntry, ItemQuality, StoneWallet } from '../types/game';

export function toInferiorTotal(w: StoneWallet): number {
  const r = STONE_CONVERSION_RATIO;
  return (
    Math.max(0, Math.floor(w.inferieure)) +
    Math.max(0, Math.floor(w.moyenne)) * r +
    Math.max(0, Math.floor(w.superieure)) * r * r +
    Math.max(0, Math.floor(w.celeste)) * r * r * r
  );
}

export function normalizeWallet(totalInferior: number): StoneWallet {
  const clamped = Math.max(0, Math.floor(totalInferior));
  const r = STONE_CONVERSION_RATIO;
  const celeste = Math.floor(clamped / (r * r * r));
  const rem1 = clamped % (r * r * r);
  const superieure = Math.floor(rem1 / (r * r));
  const rem2 = rem1 % (r * r);
  const moyenne = Math.floor(rem2 / r);
  const inferieure = rem2 % r;
  return { inferieure, moyenne, superieure, celeste };
}

export function canAfford(wallet: StoneWallet, costInferior: number): boolean {
  return toInferiorTotal(wallet) >= Math.max(0, Math.ceil(costInferior));
}

export function spendStones(wallet: StoneWallet, costInferior: number): StoneWallet | null {
  const total = toInferiorTotal(wallet);
  const cost = Math.max(0, Math.ceil(costInferior));
  if (total < cost) return null;
  return normalizeWallet(total - cost);
}

export function addStones(wallet: StoneWallet, gainInferior: number): StoneWallet {
  const total = toInferiorTotal(wallet);
  return normalizeWallet(total + Math.max(0, Math.floor(gainInferior)));
}

export function formatWalletCompact(w: StoneWallet): string {
  const parts: string[] = [];
  if (w.celeste > 0) parts.push(`${w.celeste} Cél.`);
  if (w.superieure > 0) parts.push(`${w.superieure} Sup.`);
  if (w.moyenne > 0) parts.push(`${w.moyenne} Moy.`);
  parts.push(`${w.inferieure} Inf.`);
  return parts.join(' · ');
}

export function formatStonesValue(inferiorValue: number): string {
  const w = normalizeWallet(inferiorValue);
  return formatWalletCompact(w);
}

export function addItemToInventory(
  inventory: InventoryEntry[],
  itemId: string,
  quantity: number,
  quality?: ItemQuality
): InventoryEntry[] {
  if (quantity <= 0) return inventory;
  const item = getItemById(itemId);
  if (!item) return inventory;
  const q = quality ?? item.quality;
  const next = inventory.map((e) => ({ ...e }));
  const existing = next.find((e) => e.itemId === itemId && (e.quality ?? item.quality) === q);
  if (existing) {
    existing.quantity += quantity;
  } else {
    next.push({ itemId, quantity, quality: q, equipped: false });
  }
  return next;
}

export function removeItemFromInventory(
  inventory: InventoryEntry[],
  itemId: string,
  quantity: number,
  quality?: ItemQuality
): InventoryEntry[] | null {
  if (quantity <= 0) return inventory;
  const next = inventory.map((e) => ({ ...e }));
  let remaining = quantity;
  for (const entry of next) {
    if (entry.itemId !== itemId) continue;
    if (quality && entry.quality && entry.quality !== quality) continue;
    const take = Math.min(entry.quantity, remaining);
    entry.quantity -= take;
    remaining -= take;
    if (remaining <= 0) break;
  }
  if (remaining > 0) return null;
  return next.filter((e) => e.quantity > 0);
}

export function getItemCount(inventory: InventoryEntry[], itemId: string): number {
  return inventory
    .filter((e) => e.itemId === itemId)
    .reduce((acc, e) => acc + e.quantity, 0);
}

export function getMarketPrice(
  baseValueInferior: number,
  volatility: number,
  isBlackMarket: boolean,
  mode: 'buy' | 'sell'
): number {
  const multiplier = isBlackMarket ? 1.25 : 1.0;
  const raw = Math.round(baseValueInferior * volatility * multiplier);
  return mode === 'buy' ? Math.max(1, raw) : Math.max(1, Math.floor(raw * 0.55));
}

export function buyItemFromMarket(
  state: GameState,
  itemId: string,
  isBlackMarket: boolean
): { state: GameState; message: string; success: boolean } {
  const def = getItemById(itemId);
  if (!def) return { state, message: 'Objet introuvable.', success: false };
  if (def.blackMarketOnly && !isBlackMarket) {
    return { state, message: 'Cet objet n’est vendu qu’au Marché Noir.', success: false };
  }
  const price = getMarketPrice(def.baseValueInferior, state.marketVolatility, isBlackMarket, 'buy');
  const nextWallet = spendStones(state.wallet, price);
  if (!nextWallet) {
    return { state, message: 'Pierres spirituelles insuffisantes.', success: false };
  }
  return {
    success: true,
    message: `Achat réussi : ${def.name} (-${formatStonesValue(price)}).`,
    state: {
      ...state,
      wallet: nextWallet,
      inventory: addItemToInventory(state.inventory, def.id, 1, def.quality),
    },
  };
}

export function sellItemToMarket(
  state: GameState,
  itemId: string,
  quality?: ItemQuality
): { state: GameState; message: string; success: boolean } {
  const def = getItemById(itemId);
  if (!def) return { state, message: 'Objet introuvable.', success: false };
  const updatedInv = removeItemFromInventory(state.inventory, itemId, 1, quality);
  if (!updatedInv) {
    return { state, message: 'Quantité insuffisante dans votre inventaire.', success: false };
  }
  const qBonus =
    quality === 'celeste' ? 2.5 : quality === 'superieure' ? 1.5 : quality === 'moyenne' ? 1.15 : 1;
  const sellPrice = getMarketPrice(
    Math.round(def.baseValueInferior * qBonus),
    state.marketVolatility,
    false,
    'sell'
  );
  return {
    success: true,
    message: `Vendu : ${def.name} (+${formatStonesValue(sellPrice)}).`,
    state: {
      ...state,
      wallet: addStones(state.wallet, sellPrice),
      inventory: updatedInv,
    },
  };
}
