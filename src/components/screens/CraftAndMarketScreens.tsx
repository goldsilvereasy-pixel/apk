import React, { useRef, useState } from 'react';
import {
  Check,
  Coins,
  Download,
  Flame,
  Hammer,
  Save,
  ScrollText,
  Upload,
} from 'lucide-react';
import { CRAFT_RANK_LABELS } from '../../data/config';
import { ITEMS, RECIPES, getItemById } from '../../data/itemsAndRecipes';
import { SPIRIT_MOUNTS } from '../../data/worldRegions';
import { audioEngine } from '../../systems/audio';
import {
  canCraftRecipe,
  executeCraft,
  learnCraftRecipe,
} from '../../systems/crafting';
import {
  buyItemFromMarket,
  formatStonesValue,
  getMarketPrice,
  sellItemToMarket,
  toInferiorTotal,
} from '../../systems/economy';
import {
  exportSaveAsJson,
  parseImportedSaveJson,
} from '../../systems/saveDb';
import {
  buySpiritMount,
  useInventoryItemOutOfCombat,
} from '../../systems/worldSim';
import { CraftDiscipline, GameState } from '../../types/game';
import { ItemArtwork2D } from '../illustrations/SceneArtwork2D';

interface CraftMarketProps {
  state: GameState;
  onUpdateState: (next: GameState, notice?: string) => void;
  onManualSave?: (slotKey: string, label: string) => Promise<void>;
}

export const InventaireScreen: React.FC<CraftMarketProps> = ({
  state,
  onUpdateState,
}) => {
  return (
    <div className="space-y-4">
      {/* Montures spirituelles */}
      <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#12181A] p-4">
        <h3 className="font-display text-base font-bold text-[#F2EFE9]">
          Montures Spirituelles (Rang Fixe)
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {SPIRIT_MOUNTS.map((m) => {
            const owned = state.player.ownedMountIds.includes(m.id);
            const active = state.player.activeMountId === m.id;
            return (
              <div
                key={m.id}
                className="flex flex-col justify-between rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-3"
              >
                <div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-bold text-[#F2EFE9]">{m.name}</span>
                    <span className="text-[11px] text-[#D4AF37]">{m.rank}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#9CA6A8]">{m.description}</p>
                  <p className="font-mono-tabular mt-1.5 text-[11px] text-[#2DD4BF]">
                    Vitesse ×{m.speedMultiplier}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (active) {
                      onUpdateState(
                        {
                          ...state,
                          player: { ...state.player, activeMountId: null },
                        },
                        'Vous descendez de votre monture.'
                      );
                      return;
                    }
                    const res = buySpiritMount(state, m.id);
                    onUpdateState(res.state, res.message);
                  }}
                  className="mt-3 min-h-[44px] rounded-xl border border-[#2DD4BF]/40 bg-[#102629] px-3 text-xs font-semibold text-[#2DD4BF]"
                >
                  {active
                    ? 'Descendre de la Monture'
                    : owned
                      ? 'Équiper la Monture'
                      : `Apprivoiser (${formatStonesValue(m.priceInferior)})`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Objets en inventaire avec illustrations */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {state.inventory.map((entry) => {
          const def = getItemById(entry.itemId);
          if (!def) return null;
          const isEquippable = ['arme', 'armure', 'bouclier', 'anneau', 'accessoire'].includes(def.category);
          const isUsable = Boolean(def.pillEffect) || def.talismanEffect?.subtype === 'teleportation';

          return (
            <div
              key={`${entry.itemId}_${entry.quality || 'base'}`}
              className="flex items-center gap-3 rounded-2xl border border-[#F2EFE9]/12 bg-[#12181A] p-3.5"
            >
              <ItemArtwork2D
                category={def.category}
                name={def.name}
                className="h-14 w-14 shrink-0 rounded-xl"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="truncate text-sm font-bold text-[#F2EFE9]">{def.name}</span>
                  <span className="font-mono-tabular text-xs text-[#D4AF37]">
                    ×{entry.quantity}
                  </span>
                  {entry.equipped && (
                    <span className="text-[11px] font-bold text-[#2DD4BF]">· Équipé</span>
                  )}
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs text-[#9CA6A8]">{def.description}</p>
              </div>

              {(isEquippable || isUsable) && (
                <button
                  type="button"
                  onClick={() => {
                    const res = useInventoryItemOutOfCombat(state, def.id);
                    onUpdateState(res.state, res.message);
                  }}
                  className="min-h-[44px] shrink-0 rounded-xl border border-[#D4AF37]/45 bg-[#1C1A12] px-3.5 text-xs font-semibold text-[#D4AF37] active:scale-[0.97]"
                >
                  {isEquippable ? (entry.equipped ? 'Retirer' : 'Équiper') : 'Utiliser'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const MarcheScreen: React.FC<CraftMarketProps> = ({ state, onUpdateState }) => {
  const [blackMarket, setBlackMarket] = useState(false);

  const catalog = ITEMS.filter((i) => (blackMarket ? true : !i.blackMarketOnly));

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#12181A] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Coins className="h-4 w-4 text-[#D4AF37]" />
            <span className="text-sm font-bold text-[#F2EFE9]">
              Bourse Spirituelle (100 : 1)
            </span>
          </div>
          <span className="font-mono-tabular text-xs text-[#9CA6A8]">
            Volatilité ×{state.marketVolatility.toFixed(2)} · Total : {toInferiorTotal(state.wallet)} Inf.
          </span>
        </div>

        <div className="font-mono-tabular mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
          <div className="rounded-xl bg-[#0A0D0E] p-2.5">
            <div className="text-[#9CA6A8]">Inférieures</div>
            <div className="font-bold text-[#F2EFE9]">{state.wallet.inferieure}</div>
          </div>
          <div className="rounded-xl bg-[#0A0D0E] p-2.5">
            <div className="text-[#9CA6A8]">Moyennes (100)</div>
            <div className="font-bold text-[#2DD4BF]">{state.wallet.moyenne}</div>
          </div>
          <div className="rounded-xl bg-[#0A0D0E] p-2.5">
            <div className="text-[#9CA6A8]">Supérieures</div>
            <div className="font-bold text-[#D4AF37]">{state.wallet.superieure}</div>
          </div>
          <div className="rounded-xl bg-[#0A0D0E] p-2.5">
            <div className="text-[#9CA6A8]">Célestes</div>
            <div className="font-bold text-[#F97316]">{state.wallet.celeste}</div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setBlackMarket(false)}
            className={`min-h-[44px] flex-1 rounded-xl border px-4 text-xs font-semibold ${
              !blackMarket
                ? 'border-[#2DD4BF] bg-[#102629] text-[#2DD4BF]'
                : 'border-[#F2EFE9]/15 bg-[#0A0D0E] text-[#9CA6A8]'
            }`}
          >
            Bourse Officielle
          </button>
          <button
            type="button"
            onClick={() => setBlackMarket(true)}
            className={`min-h-[44px] flex-1 rounded-xl border px-4 text-xs font-semibold ${
              blackMarket
                ? 'border-[#DC2626] bg-[#261013] text-[#FCA5A5]'
                : 'border-[#F2EFE9]/15 bg-[#0A0D0E] text-[#9CA6A8]'
            }`}
          >
            Marché Noir (+25 %)
          </button>
        </div>
      </div>

      {/* Catalogue d'achat + revente avec illustrations */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {catalog.map((item) => {
          const buyPrice = getMarketPrice(
            item.baseValueInferior,
            state.marketVolatility,
            blackMarket,
            'buy'
          );
          const sellPrice = getMarketPrice(
            item.baseValueInferior,
            state.marketVolatility,
            false,
            'sell'
          );
          const owned = state.inventory
            .filter((e) => e.itemId === item.id)
            .reduce((a, b) => a + b.quantity, 0);

          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[#F2EFE9]/12 bg-[#12181A] p-3.5"
            >
              <div className="flex items-start gap-3">
                <ItemArtwork2D
                  category={item.category}
                  name={item.name}
                  className="h-14 w-14 shrink-0 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-bold text-[#F2EFE9]">{item.name}</span>
                    <span className="font-mono-tabular shrink-0 text-xs text-[#9CA6A8]">
                      Possédé : {owned}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#9CA6A8]">{item.description}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 border-t border-[#F2EFE9]/10 pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const res = buyItemFromMarket(state, item.id, blackMarket);
                    onUpdateState(res.state, res.message);
                  }}
                  className="min-h-[44px] rounded-xl border border-[#D4AF37]/50 bg-[#1D1B12] px-3.5 text-xs font-semibold text-[#D4AF37] active:scale-[0.98]"
                >
                  Acheter ({formatStonesValue(buyPrice)})
                </button>
                {owned > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const res = sellItemToMarket(state, item.id);
                      onUpdateState(res.state, res.message);
                    }}
                    className="min-h-[44px] rounded-xl border border-[#2DD4BF]/40 bg-[#102629] px-3.5 text-xs text-[#2DD4BF] active:scale-[0.98]"
                  >
                    Vendre (+{formatStonesValue(sellPrice)})
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ArtisanatScreen: React.FC<
  CraftMarketProps & { discipline: CraftDiscipline }
> = ({ state, discipline, onUpdateState }) => {
  const [flameStability, setFlameStability] = useState(80);
  const progress = state.crafts[discipline];
  const recipes = RECIPES.filter((r) => r.discipline === discipline);
  const fireScore = 0.85 + Math.max(0, 1 - Math.abs(flameStability - 78) / 60) * 0.3;

  const title =
    discipline === 'alchimie'
      ? 'Alchimie — Raffinage de Pilules'
      : discipline === 'forge'
        ? 'Forge — Armes, Armures & Artefacts'
        : 'Talismans — Calligraphie Spirituelle';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/30 bg-[#12181A] p-4">
        <div className="flex items-center gap-2.5">
          {discipline === 'alchimie' ? (
            <Flame className="h-5 w-5 shrink-0 text-[#F97316]" />
          ) : discipline === 'forge' ? (
            <Hammer className="h-5 w-5 shrink-0 text-[#D4AF37]" />
          ) : (
            <ScrollText className="h-5 w-5 shrink-0 text-[#2DD4BF]" />
          )}
          <div>
            <h3 className="font-display text-base font-bold text-[#F2EFE9]">{title}</h3>
            <p className="font-mono-tabular text-xs text-[#9CA6A8]">
              Rang : {CRAFT_RANK_LABELS[progress.rank]} · XP {progress.xp} · Contrôle Qi : {state.player.stats.qiControl}
            </p>
          </div>
        </div>

        <div className="w-full max-w-xs">
          <div className="font-mono-tabular mb-1 flex justify-between text-xs text-[#F2EFE9]">
            <span>Stabilité Flamme / Qi</span>
            <span className="text-[#2DD4BF]">{flameStability}% (~78%)</span>
          </div>
          <input
            type="range"
            min={30}
            max={100}
            value={flameStability}
            onChange={(e) => setFlameStability(Number(e.target.value))}
            className="h-8 w-full accent-[#2DD4BF]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {recipes.map((rec) => {
          const learned = progress.learnedRecipeIds.includes(rec.id);
          const check = canCraftRecipe(state, rec.id);
          const outputDef = getItemById(rec.outputItemId);

          return (
            <div
              key={rec.id}
              className="flex flex-col justify-between rounded-2xl border border-[#F2EFE9]/12 bg-[#12181A] p-4"
            >
              <div>
                <div className="flex items-start gap-3">
                  <ItemArtwork2D
                    category={outputDef?.category || 'pilule'}
                    name={rec.name}
                    className="h-12 w-12 shrink-0 rounded-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-display truncate text-sm font-bold text-[#F2EFE9]">
                        {rec.name}
                      </h4>
                      <span className="font-mono-tabular shrink-0 text-xs text-[#D4AF37]">
                        Rang {rec.grade}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#9CA6A8]">
                      {CRAFT_RANK_LABELS[rec.minRank]} · Contrôle Qi min : {rec.minQiControl}
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 space-y-1 text-xs text-[#9CA6A8]">
                  <div>
                    Ingrédients :{' '}
                    {rec.ingredients
                      .map((ing) => `${ing.quantity}× ${getItemById(ing.itemId)?.name || ing.itemId}`)
                      .join(' · ')}
                  </div>
                  <div className="font-mono-tabular text-[#F2EFE9]">
                    Taux estimé : {Math.round(Math.min(0.98, check.successChance * fireScore) * 100)} %
                  </div>
                </div>

                {learned && !check.ok && (
                  <ul className="mt-2 space-y-0.5 text-[11px] text-[#FCA5A5]">
                    {check.reasons.map((r) => (
                      <li key={r}>· {r}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-3 border-t border-[#F2EFE9]/10 pt-3">
                {learned ? (
                  <button
                    type="button"
                    disabled={!check.ok}
                    onClick={() => {
                      const res = executeCraft(state, rec.id, fireScore);
                      audioEngine.playCraftPulse(res.success);
                      onUpdateState(res.state, res.message);
                    }}
                    className="min-h-[44px] w-full rounded-xl border border-[#2DD4BF]/50 bg-[#102629] px-4 text-xs font-semibold text-[#2DD4BF] disabled:opacity-40 sm:w-auto"
                  >
                    Fabriquer (Ingrédients consumés si échec)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const res = learnCraftRecipe(state, rec.id);
                      onUpdateState(res.state, res.message);
                    }}
                    className="min-h-[44px] w-full rounded-xl border border-[#D4AF37]/50 bg-[#1D1B12] px-4 text-xs font-semibold text-[#D4AF37] sm:w-auto"
                  >
                    Apprendre la Recette ({formatStonesValue(rec.priceInferior)})
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const JournalScreen: React.FC<CraftMarketProps> = ({
  state,
  onUpdateState,
  onManualSave,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [catFilter, setCatFilter] = useState<string>('all');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const entries = state.journal.filter((j) =>
    catFilter === 'all' ? true : j.category === catFilter
  );

  const handleExport = () => {
    const json = exportSaveAsJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cultivation_${state.player.name.replace(/\s+/g, '_')}_an${state.calendar.year}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Fichier JSON exporté localement.');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseImportedSaveJson(String(reader.result || ''));
      if (!parsed.valid || !parsed.state) {
        setStatusMsg(parsed.error || 'Importation échouée.');
      } else {
        onUpdateState(parsed.state, 'Sauvegarde JSON importée et restaurée.');
        setStatusMsg('Sauvegarde importée avec succès.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/25 bg-[#12181A] p-4">
        <div>
          <h3 className="font-display text-base font-bold text-[#F2EFE9]">
            Chronique & Sauvegardes Locales
          </h3>
          <p className="text-xs text-[#9CA6A8]">
            Sauvegarde automatique IndexedDB · Export & Import JSON hors-ligne
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {onManualSave && (
            <button
              type="button"
              onClick={async () => {
                await onManualSave('autosave', 'Sauvegarde Automatique');
                setStatusMsg('Partie enregistrée dans IndexedDB.');
              }}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#2DD4BF]/50 bg-[#102629] px-3.5 text-xs font-semibold text-[#2DD4BF]"
            >
              <Save className="h-4 w-4" />
              <span>Sauvegarder</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleExport}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/50 bg-[#1D1B12] px-3.5 text-xs font-semibold text-[#D4AF37]"
          >
            <Download className="h-4 w-4" />
            <span>Exporter JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#F2EFE9]/20 bg-[#0A0D0E] px-3.5 text-xs text-[#F2EFE9]"
          >
            <Upload className="h-4 w-4" />
            <span>Importer JSON</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImport}
            className="hidden"
          />
        </div>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-[#2DD4BF]/40 bg-[#0F2426] px-3.5 py-2.5 text-xs text-[#2DD4BF]">
          <Check className="h-4 w-4" />
          <span>{statusMsg}</span>
        </div>
      )}

      <div className="flex gap-1.5 overflow-x-auto pb-1 xianxia-scroll">
        {['all', 'cultivation', 'combat', 'secte', 'metier', 'monde', 'opportunite', 'crime'].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCatFilter(c)}
            className={`min-h-[44px] shrink-0 rounded-xl border px-3 text-xs capitalize ${
              catFilter === c
                ? 'border-[#D4AF37] bg-[#1D1B12] text-[#D4AF37]'
                : 'border-[#F2EFE9]/12 bg-[#12181A] text-[#9CA6A8]'
            }`}
          >
            {c === 'all' ? 'Tout' : c}
          </button>
        ))}
      </div>

      <div className="max-h-[420px] space-y-2 overflow-y-auto xianxia-scroll">
        {entries.map((j) => (
          <div
            key={j.id}
            className="rounded-xl border border-[#F2EFE9]/10 bg-[#12181A] px-3.5 py-2.5 text-xs"
          >
            <span className="font-mono-tabular mr-2 text-[#D4AF37]">
              [J{j.day} · {String(j.hour).padStart(2, '0')}h]
            </span>
            <span className="mr-2 uppercase text-[#2DD4BF]">{j.category} ·</span>
            <span className="text-[#F2EFE9]">{j.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
