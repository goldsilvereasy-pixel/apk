import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  Lock,
  ShieldAlert,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  DISCIPLE_RANK_LABELS,
  ELEMENT_COLORS,
  ELEMENT_LABELS,
} from '../../data/config';
import { getItemById } from '../../data/itemsAndRecipes';
import { getPathById, getSectById } from '../../data/pathsAndSects';
import {
  getBottleneckRule,
  getQiRequiredForLevel,
  REALMS,
} from '../../data/realms';
import {
  TECHNIQUE_CATEGORY_LABELS,
  TECHNIQUES,
  getTechniqueById,
} from '../../data/techniques';
import { SPIRIT_MOUNTS, getRegionById } from '../../data/worldRegions';
import { audioEngine } from '../../systems/audio';
import {
  attemptBreakthrough,
  getBreakthroughSuccessChance,
  getQiPerClick,
  performQiClick,
} from '../../systems/cultivation';
import { formatWalletCompact } from '../../systems/economy';
import {
  advanceGameTime,
  learnTechnique,
  trainTechnique,
} from '../../systems/worldSim';
import { GameScreenTab, GameState, ItemCategory, TechniqueCategory } from '../../types/game';
import {
  ItemArtwork2D,
  PortraitArtwork2D,
  SceneArtwork2D,
} from '../illustrations/SceneArtwork2D';

interface ScreenProps {
  state: GameState;
  onUpdateState: (next: GameState, notice?: string) => void;
  onNavigateTab?: (tab: GameScreenTab) => void;
  onlyAccessibleRealm?: boolean;
}

export const AccueilScreen: React.FC<ScreenProps> = ({
  state,
  onUpdateState,
  onNavigateTab,
}) => {
  const realm = REALMS[state.player.realmIndex];
  const sect = getSectById(state.player.sectId);
  const path = getPathById(state.player.pathId);
  const region = getRegionById(state.currentRegionId);
  const qiReq = getQiRequiredForLevel(state.player.realmIndex, state.player.realmLevel);

  const runTimeBlock = (
    hours: number,
    opts: { meditateDuringTime?: boolean; workChores?: boolean },
    label: string
  ) => {
    const next = advanceGameTime(state, hours, opts);
    audioEngine.playQiChime();
    onUpdateState(next, `${label} terminé (+${hours}h simulées).`);
  };

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-[#0A0D0E]">
        <div className="relative h-48 w-full sm:h-52">
          <SceneArtwork2D
            sceneId={state.currentSectLocationId || 'chambre_cultivation'}
            alt={region.name}
            priority
            className="h-full w-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0D0E] via-[#0A0D0E]/65 to-[#0A0D0E]/30 sm:bg-gradient-to-r sm:from-[#0A0D0E]/92 sm:via-[#0A0D0E]/65 sm:to-[#0A0D0E]/35" />
          <div className="relative z-10 flex h-full flex-col justify-between p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
                {sect.name} · {DISCIPLE_RANK_LABELS[state.player.rank]}
              </span>
              {onNavigateTab && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('carte')}
                    className="min-h-[44px] rounded-xl border border-[#D4AF37]/60 bg-[#0A0D0E]/90 px-3 text-xs font-semibold text-[#D4AF37] hover:bg-[#1D1B12]"
                  >
                    Carte
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('personnage')}
                    className="min-h-[44px] rounded-xl border border-[#2DD4BF]/50 bg-[#0D2124]/90 px-3 text-xs font-semibold text-[#2DD4BF] hover:bg-[#133136]"
                  >
                    Personnage
                  </button>
                </div>
              )}
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#F2EFE9] sm:text-3xl">
                {state.player.name}
              </h2>
              <p className="mt-0.5 text-xs text-[#9CA6A8]">
                {path.name} · {realm.name} (Niv.{state.player.realmLevel}/9)
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#12181A] p-4 md:col-span-2">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
            Destinée Actuelle
          </p>
          <h3 className="font-display mt-1 text-xl font-bold text-[#F2EFE9] sm:text-2xl">
            {state.player.name}
          </h3>
          <p className="mt-1 text-xs text-[#9CA6A8]">
            {path.name} · {sect.name} · {DISCIPLE_RANK_LABELS[state.player.rank]}
          </p>

          <div className="font-mono-tabular mt-4 grid grid-cols-2 gap-3 border-t border-[#F2EFE9]/10 pt-3 text-xs sm:grid-cols-4">
            <div>
              <div className="text-[#9CA6A8]">Royaume</div>
              <div className="font-semibold text-[#2DD4BF]">
                {realm.shortName} Niv.{state.player.realmLevel}
              </div>
            </div>
            <div>
              <div className="text-[#9CA6A8]">Âge / Longévité</div>
              <div className="font-semibold text-[#F2EFE9]">
                {state.player.ageYears} / {state.player.maxLifespanYears} ans
              </div>
            </div>
            <div>
              <div className="text-[#9CA6A8]">Progression Qi</div>
              <div className="font-semibold text-[#D4AF37]">
                {Math.floor(state.player.cultivationQi)} / {qiReq}
              </div>
            </div>
            <div>
              <div className="text-[#9CA6A8]">Mérite · Réput.</div>
              <div className="font-semibold text-[#F2EFE9]">
                {state.player.meritPoints} · {state.player.reputation}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#F2EFE9]/12 bg-[#12181A] p-4">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#2DD4BF]">
            Position & Ressources
          </p>
          <div className="mt-2 text-sm font-semibold text-[#F2EFE9]">{region.name}</div>
          <p className="mt-1 text-xs text-[#9CA6A8]">{region.description}</p>
          <div className="font-mono-tabular mt-3 border-t border-[#F2EFE9]/10 pt-2.5 text-xs text-[#D4AF37]">
            Bourse : {formatWalletCompact(state.wallet)}
          </div>
        </div>
      </div>

      {/* Actions temporelles */}
      <div className="rounded-2xl border border-[#F2EFE9]/10 bg-[#12181A] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#D4AF37]" />
            <h4 className="text-sm font-bold text-[#F2EFE9]">
              Cycles d’Activité & Gestion du Temps
            </h4>
          </div>
          <span className="font-mono-tabular text-xs text-[#9CA6A8]">
            An {state.calendar.year}, M{state.calendar.month} J{state.calendar.day} ({String(state.calendar.hour).padStart(2, '0')}h)
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => runTimeBlock(2, { meditateDuringTime: true }, 'Méditation 2h')}
            className="min-h-[52px] rounded-xl border border-[#2DD4BF]/40 bg-[#102629] px-3.5 py-2.5 text-left text-xs transition active:scale-[0.98] hover:bg-[#17363A]"
          >
            <div className="font-bold text-[#2DD4BF]">Méditer (2 heures)</div>
            <div className="text-[#9CA6A8]">Absorbe du Qi spirituel</div>
          </button>

          <button
            type="button"
            onClick={() => runTimeBlock(6, { workChores: true }, 'Corvées de secte 6h')}
            className="min-h-[52px] rounded-xl border border-[#D4AF37]/40 bg-[#1D1B12] px-3.5 py-2.5 text-left text-xs transition active:scale-[0.98] hover:bg-[#2A2618]"
          >
            <div className="font-bold text-[#D4AF37]">Corvées de Secte (6h)</div>
            <div className="text-[#9CA6A8]">+Mérite et pierres inférieures</div>
          </button>

          <button
            type="button"
            onClick={() => runTimeBlock(8, {}, 'Repos nocturne 8h')}
            className="min-h-[52px] rounded-xl border border-[#F2EFE9]/20 bg-[#182023] px-3.5 py-2.5 text-left text-xs transition active:scale-[0.98] hover:border-[#F2EFE9]/40"
          >
            <div className="font-bold text-[#F2EFE9]">Repos (8 heures)</div>
            <div className="text-[#9CA6A8]">Restaure PV, Qi et guérison</div>
          </button>

          <button
            type="button"
            onClick={() => runTimeBlock(720, { meditateDuringTime: true }, 'Retraite fermée 1 mois')}
            className="min-h-[52px] rounded-xl border border-[#2DD4BF]/30 bg-[#0D1A1C] px-3.5 py-2.5 text-left text-xs transition active:scale-[0.98] hover:border-[#2DD4BF]"
          >
            <div className="font-bold text-[#F2EFE9]">Retraite Fermée (1 mois)</div>
            <div className="text-[#9CA6A8]">Fait avancer monde, PNJ & Qi</div>
          </button>
        </div>
      </div>

      {state.player.sanctionDaysRemaining > 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#DC2626]/50 bg-[#261013] p-3.5 text-xs text-[#FCA5A5]">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <span>
            Sanction disciplinaire active : {state.player.sanctionDaysRemaining} jour(s) restants à la Falaise de Méditation Punitive (-40 % vitesse de cultivation, sortie hors secte bloquée).
          </span>
        </div>
      )}
    </div>
  );
};

export const CultivationScreen: React.FC<ScreenProps> = ({ state, onUpdateState }) => {
  const [useProtectionPill, setUseProtectionPill] = useState(false);
  const [lastReport, setLastReport] = useState<string | null>(null);

  const realm = REALMS[state.player.realmIndex];
  const req = getQiRequiredForLevel(state.player.realmIndex, state.player.realmLevel);
  const pct = Math.min(100, Math.round((state.player.cultivationQi / req) * 100));
  const qiPerClick = getQiPerClick(state);
  const bottleneck = getBottleneckRule(state.player.realmIndex, state.player.realmLevel);
  const evalBreak = getBreakthroughSuccessChance(state, useProtectionPill);
  const hasProtPill = state.inventory.some(
    (i) => i.itemId === 'pilule_protection_meridiens' && i.quantity > 0
  );

  const handleClickQi = () => {
    const res = performQiClick(state);
    audioEngine.playQiChime();
    onUpdateState(res.state);
  };

  const handleBreakthrough = () => {
    const res = attemptBreakthrough(state, useProtectionPill);
    if (res.tribulationReport) {
      audioEngine.playTribulationThunder();
      setLastReport(res.tribulationReport);
    } else if (res.success) {
      audioEngine.playBreakthroughGong();
      setLastReport(res.message);
    } else {
      setLastReport(res.message);
    }
    onUpdateState(res.state, res.message);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Zone méditation & absorption active */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#2DD4BF]/30 bg-[#12181A] p-4 sm:p-5 lg:col-span-7">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#2DD4BF]">
            Dantian & Méridiens
          </p>
          <h3 className="font-display mt-1 text-xl font-bold text-[#F2EFE9]">
            {realm.name} — Niveau {state.player.realmLevel} / 9
          </h3>
          <p className="mt-1 text-xs text-[#9CA6A8]">{realm.description}</p>

          <div className="mt-4">
            <div className="font-mono-tabular mb-1.5 flex items-baseline justify-between text-xs">
              <span className="text-[#9CA6A8]">Condensation du Qi</span>
              <span className="font-bold text-[#F2EFE9]">
                {Math.floor(state.player.cultivationQi)} / {req} ({pct}%)
              </span>
            </div>
            <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#0A0D0E]">
              <div
                className="h-full bg-[#2DD4BF] transition-all duration-150"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="font-mono-tabular mt-4 grid grid-cols-1 gap-2 rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-3 text-xs sm:grid-cols-2">
            <div>
              <span className="text-[#9CA6A8]">Absorption par clic :</span>{' '}
              <span className="font-bold text-[#2DD4BF]">+{qiPerClick} Qi</span>
            </div>
            <div>
              <span className="text-[#9CA6A8]">Racine :</span>{' '}
              <span className="font-semibold text-[#D4AF37]">{state.player.root.name}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClickQi}
          className="mt-5 flex min-h-[60px] items-center justify-center gap-3 rounded-2xl border border-[#2DD4BF] bg-[#102E32] px-6 py-4 text-base font-bold text-[#F2EFE9] transition active:scale-[0.98] hover:bg-[#164046]"
        >
          <Sparkles className="h-5 w-5 text-[#2DD4BF]" />
          <span>Absorber le Qi Spirituel (+{qiPerClick})</span>
        </button>
      </div>

      {/* Zone percée & tribulation céleste */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#D4AF37]/30 bg-[#12181A] p-4 sm:p-5 lg:col-span-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
            Percée & Tribulations
          </p>
          <h4 className="font-display mt-1 text-lg font-bold text-[#F2EFE9]">
            {bottleneck.isBottleneck ? bottleneck.label : 'Passage de Niveau'}
          </h4>

          <div className="font-mono-tabular mt-3 space-y-2 rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-3 text-xs">
            <div className="flex justify-between">
              <span className="text-[#9CA6A8]">Taux de réussite estimé</span>
              <span className="font-bold text-[#D4AF37]">
                {Math.round(evalBreak.chance * 100)} %
              </span>
            </div>
            {evalBreak.tribulations > 0 && (
              <div className="flex justify-between text-[#FCA5A5]">
                <span>Tribulations Célestes</span>
                <span className="font-bold">{evalBreak.tribulations} foudre(s)</span>
              </div>
            )}
          </div>

          {evalBreak.missingRequirements.length > 0 && (
            <ul className="mt-3 space-y-1 text-xs text-[#FCA5A5]">
              {evalBreak.missingRequirements.map((r) => (
                <li key={r}>· {r}</li>
              ))}
            </ul>
          )}

          {hasProtPill && (
            <label className="mt-4 flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#F2EFE9]/15 bg-[#0A0D0E] px-3 text-xs text-[#F2EFE9]">
              <input
                type="checkbox"
                checked={useProtectionPill}
                onChange={(e) => setUseProtectionPill(e.target.checked)}
                className="h-4 w-4 accent-[#2DD4BF]"
              />
              <span>Utiliser Pilule de Protection des Méridiens (+18 %)</span>
            </label>
          )}

          {lastReport && (
            <div className="mt-3 rounded-xl border border-[#D4AF37]/35 bg-[#1B1911] p-3 text-xs text-[#F2EFE9]">
              {lastReport}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleBreakthrough}
          disabled={state.player.cultivationQi < req}
          className="mt-5 flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-[#D4AF37] bg-[#D4AF37] px-4 text-sm font-bold text-[#0A0D0E] transition active:scale-[0.98] hover:bg-[#E3C152] disabled:opacity-40"
        >
          <Zap className="h-4 w-4" />
          <span>
            {evalBreak.tribulations > 0
              ? `Affronter la Tribulation (${evalBreak.tribulations}×)`
              : 'Tenter la Percée'}
          </span>
        </button>
      </div>
    </div>
  );
};

export const PersonnageScreen: React.FC<ScreenProps> = ({ state, onNavigateTab }) => {
  const { player } = state;
  const s = player.stats;
  const realm = REALMS[player.realmIndex];
  const path = getPathById(player.pathId);
  const sect = getSectById(player.sectId);
  const qiReq = getQiRequiredForLevel(player.realmIndex, player.realmLevel);
  const qiPct = Math.min(100, Math.round((player.cultivationQi / qiReq) * 100));
  const gender = player.gender || 'homme';
  const qualityLabels: Record<string, string> = {
    inferieure: 'Inférieure',
    moyenne: 'Moyenne',
    superieure: 'Supérieure',
    celeste: 'Céleste',
  };

  const equippedByCategory = (cats: ItemCategory[]) => {
    const found = state.inventory.find((entry) => {
      if (!entry.equipped) return false;
      const def = getItemById(entry.itemId);
      return def ? cats.includes(def.category) : false;
    });
    return found ? getItemById(found.itemId) || null : null;
  };

  const activeMount = player.activeMountId
    ? SPIRIT_MOUNTS.find((m) => m.id === player.activeMountId) || null
    : null;

  const equipmentSlots: {
    label: string;
    category: ItemCategory;
    item: { name: string; description: string } | null;
  }[] = [
    { label: 'Arme', category: 'arme', item: equippedByCategory(['arme']) },
    { label: 'Armure', category: 'armure', item: equippedByCategory(['armure']) },
    { label: 'Accessoire', category: 'accessoire', item: equippedByCategory(['accessoire']) },
    { label: 'Bouclier', category: 'bouclier', item: equippedByCategory(['bouclier']) },
    { label: 'Anneau de stockage', category: 'anneau', item: equippedByCategory(['anneau']) },
    {
      label: 'Monture spirituelle',
      category: 'accessoire',
      item: activeMount
        ? { name: activeMount.name, description: `${activeMount.rank} · Vitesse ×${activeMount.speedMultiplier}` }
        : null,
    },
  ];

  const statRows: [string, string | number][] = [
    ['Points de Vie (PV)', `${s.hp} / ${s.maxHp}`],
    ['Qi Spirituel', `${s.qi} / ${s.maxQi}`],
    ['Attaque', s.attack],
    ['Défense', s.defense],
    ['Force Physique', s.physicalStrength],
    ['Résistance Corporelle', s.bodyResistance],
    ['Vitesse', s.speed],
    ['Réflexes', s.reflexes],
    ['Ouïe Spirituelle', s.hearing],
    ['Contrôle du Qi', s.qiControl],
    ['Maîtrise des Éléments', s.elementMastery],
    ['Chance', s.luck],
    ['Compréhension / Techniques', s.techniqueMastery],
    ['Maîtrise des Métiers', s.craftMastery],
    ['Espérance de vie', `${player.ageYears} / ${player.maxLifespanYears} ans`],
  ];

  return (
    <div className="space-y-4">
      {/* 1. IDENTITÉ COMPLÈTE + PORTRAIT */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#D4AF37]/30 bg-[#12181A] p-4 lg:grid-cols-12">
        <div className="flex items-center justify-center lg:col-span-3">
          <PortraitArtwork2D
            gender={gender}
            name={player.name}
            accentColor={sect.accentColor}
            className="h-44 w-44 rounded-2xl border-2 sm:h-52 sm:w-52"
          />
        </div>

        <div className="flex flex-col justify-between lg:col-span-9">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#D4AF37]">
              Identité du Cultivateur
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold text-[#F2EFE9] sm:text-3xl">
              {player.name}
            </h2>
            <p className="mt-1 text-xs text-[#9CA6A8]">
              {path.subtitle} · {sect.motto}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
            <div className="rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-2.5">
              <div className="text-[#9CA6A8]">Âge</div>
              <div className="font-mono-tabular mt-0.5 font-bold text-[#F2EFE9]">
                {player.ageYears} ans
              </div>
            </div>
            <div className="rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-2.5">
              <div className="text-[#9CA6A8]">Sexe</div>
              <div className="mt-0.5 font-bold capitalize text-[#F2EFE9]">
                {gender === 'femme' ? 'Femme' : 'Homme'}
              </div>
            </div>
            <div className="rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-2.5">
              <div className="text-[#9CA6A8]">Voie de Cultivation</div>
              <div className="mt-0.5 font-bold text-[#2DD4BF]">{path.name}</div>
            </div>
            <div className="rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-2.5">
              <div className="text-[#9CA6A8]">Secte</div>
              <div className="mt-0.5 font-bold text-[#D4AF37]">{sect.name}</div>
            </div>
            <div className="rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-2.5">
              <div className="text-[#9CA6A8]">Rang dans la Secte</div>
              <div className="mt-0.5 font-bold text-[#F2EFE9]">
                {DISCIPLE_RANK_LABELS[player.rank]}
              </div>
            </div>
            <div className="rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-2.5">
              <div className="text-[#9CA6A8]">Royaume Actuel</div>
              <div className="mt-0.5 font-bold" style={{ color: realm.color }}>
                {realm.name}
              </div>
            </div>
            <div className="rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-2.5">
              <div className="text-[#9CA6A8]">Niveau Actuel</div>
              <div className="font-mono-tabular mt-0.5 font-bold text-[#F2EFE9]">
                Niveau {player.realmLevel} / 9
              </div>
            </div>
            <div className="rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-2.5">
              <div className="text-[#9CA6A8]">Mérite · Réputation</div>
              <div className="font-mono-tabular mt-0.5 font-bold text-[#D4AF37]">
                {player.meritPoints} · {player.reputation}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. INFORMATIONS SPIRITUELLES & STATISTIQUES */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#2DD4BF]/25 bg-[#12181A] p-4 lg:col-span-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#2DD4BF]">
              Informations Spirituelles
            </p>
            <h3 className="font-display mt-1 text-lg font-bold text-[#F2EFE9]">
              {player.root.name}
            </h3>
            <p className="mt-1 text-xs text-[#9CA6A8]">{player.root.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-2.5">
              <div className="text-[#9CA6A8]">Qualité de Racine</div>
              <div className="mt-0.5 font-bold text-[#D4AF37]">
                {qualityLabels[player.root.quality] || player.root.quality}
              </div>
            </div>
            <div className="rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-2.5">
              <div className="text-[#9CA6A8]">Éléments Associés</div>
              <div className="mt-0.5 flex flex-wrap gap-1.5 font-semibold">
                {player.root.elements.map((el) => (
                  <span key={el} style={{ color: ELEMENT_COLORS[el] }}>
                    {ELEMENT_LABELS[el]}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-2.5">
              <div className="text-[#9CA6A8]">Talent Naturel</div>
              <div className="mt-0.5 font-bold text-[#F2EFE9]">
                {player.talent.label} ({player.talent.score}/100)
              </div>
            </div>
            <div className="rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-2.5">
              <div className="text-[#9CA6A8]">Compréhension Techniques</div>
              <div className="font-mono-tabular mt-0.5 font-bold text-[#2DD4BF]">
                {s.techniqueMastery} ({state.techniques.length} apprise{state.techniques.length > 1 ? 's' : ''})
              </div>
            </div>
          </div>

          <div>
            <div className="font-mono-tabular mb-1 flex justify-between text-xs">
              <span className="text-[#9CA6A8]">Progression de Cultivation</span>
              <span className="font-bold text-[#2DD4BF]">
                {Math.floor(player.cultivationQi)} / {qiReq} ({qiPct}%)
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0A0D0E]">
              <div className="h-full bg-[#2DD4BF]" style={{ width: `${qiPct}%` }} />
            </div>
          </div>

          <div className="border-t border-[#F2EFE9]/10 pt-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#9CA6A8]">
              Blessures & Méridiens ({player.injuries.length})
            </h4>
            {player.injuries.length === 0 ? (
              <p className="mt-1.5 text-xs text-[#2DD4BF]">
                Corps sain · Aucun méridien endommagé.
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {player.injuries.map((inj) => (
                  <li
                    key={inj.id}
                    className="rounded-xl border border-[#DC2626]/40 bg-[#211013] p-2.5 text-xs text-[#FCA5A5]"
                  >
                    <div className="font-bold">{inj.label}</div>
                    <div className="font-mono-tabular mt-0.5 text-[11px]">
                      Guérison :{' '}
                      {inj.permanent
                        ? 'Permanente (Pilule de Purification requise)'
                        : `${inj.daysRemaining} jours restants`}{' '}
                      · -{Math.round(inj.qiPenalty * 100)}% Qi
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Statistiques Complètes */}
        <div className="rounded-2xl border border-[#F2EFE9]/10 bg-[#12181A] p-4 lg:col-span-7">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
            Statistiques Complètes
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {statRows.map(([label, val]) => (
              <div
                key={String(label)}
                className="flex items-center justify-between rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] px-3 py-2.5 text-xs"
              >
                <span className="text-[#9CA6A8]">{label}</span>
                <span className="font-mono-tabular font-bold text-[#F2EFE9]">{val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. ÉQUIPEMENT PORTÉ AVEC ILLUSTRATIONS */}
      <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#12181A] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
              Équipement & Artefacts
            </p>
            <h3 className="font-display text-base font-bold text-[#F2EFE9]">
              Équipement Actif
            </h3>
          </div>
          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab('inventaire')}
              className="min-h-[44px] rounded-xl border border-[#D4AF37]/50 bg-[#1D1B12] px-3.5 text-xs font-semibold text-[#D4AF37]"
            >
              Gérer l’Inventaire →
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {equipmentSlots.map((slot) => (
            <div
              key={slot.label}
              className="flex items-center gap-3 rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-3 text-xs"
            >
              <ItemArtwork2D
                category={slot.category}
                name={slot.label}
                className={`h-11 w-11 shrink-0 rounded-xl ${slot.item ? 'opacity-100' : 'opacity-30'}`}
              />
              <div className="min-w-0 flex-1">
                <div className="text-[10px] uppercase tracking-wider text-[#9CA6A8]">
                  {slot.label}
                </div>
                {slot.item ? (
                  <>
                    <div className="truncate font-bold text-[#2DD4BF]">{slot.item.name}</div>
                    <div className="truncate text-[11px] text-[#9CA6A8]">
                      {slot.item.description}
                    </div>
                  </>
                ) : (
                  <div className="italic text-[#64748B]">Emplacement vide</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. TECHNIQUES APPRISES */}
      <div className="rounded-2xl border border-[#2DD4BF]/25 bg-[#12181A] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#2DD4BF]">
              Arts Martiaux & Respiration
            </p>
            <h3 className="font-display text-base font-bold text-[#F2EFE9]">
              Techniques Apprises ({state.techniques.length})
            </h3>
          </div>
          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab('techniques')}
              className="min-h-[44px] rounded-xl border border-[#2DD4BF]/50 bg-[#102629] px-3.5 text-xs font-semibold text-[#2DD4BF]"
            >
              Voir toutes les Techniques →
            </button>
          )}
        </div>

        {state.techniques.length === 0 ? (
          <p className="text-xs text-[#9CA6A8]">Aucune technique apprise pour l’instant.</p>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {state.techniques.map((lt) => {
              const def = getTechniqueById(lt.techniqueId);
              if (!def) return null;
              return (
                <div
                  key={lt.techniqueId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="truncate font-bold text-[#F2EFE9]">{def.name}</div>
                    <div className="text-[11px] text-[#9CA6A8]">
                      {TECHNIQUE_CATEGORY_LABELS[def.category]} · {def.effectsSummary}
                    </div>
                  </div>
                  <span className="font-mono-tabular shrink-0 font-bold text-[#D4AF37]">
                    {lt.mastery}%
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export const TechniquesScreen: React.FC<ScreenProps> = ({
  state,
  onUpdateState,
  onlyAccessibleRealm = false,
}) => {
  const [catFilter, setCatFilter] = useState<TechniqueCategory | 'all'>('all');

  const categories = Object.keys(TECHNIQUE_CATEGORY_LABELS) as TechniqueCategory[];
  const filtered = TECHNIQUES.filter((t) => {
    const catOk = catFilter === 'all' ? true : t.category === catFilter;
    const realmOk = onlyAccessibleRealm ? state.player.realmIndex >= t.minRealmIndex : true;
    return catOk && realmOk;
  });

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 overflow-x-auto pb-1 xianxia-scroll">
        <button
          type="button"
          onClick={() => setCatFilter('all')}
          className={`min-h-[44px] shrink-0 rounded-xl border px-3 text-xs whitespace-nowrap ${
            catFilter === 'all'
              ? 'border-[#D4AF37] bg-[#252114] text-[#D4AF37]'
              : 'border-[#F2EFE9]/15 bg-[#12181A] text-[#9CA6A8]'
          }`}
        >
          Toutes (11)
        </button>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCatFilter(c)}
            className={`min-h-[44px] shrink-0 rounded-xl border px-3 text-xs whitespace-nowrap ${
              catFilter === c
                ? 'border-[#2DD4BF] bg-[#10282B] text-[#2DD4BF]'
                : 'border-[#F2EFE9]/15 bg-[#12181A] text-[#9CA6A8]'
            }`}
          >
            {TECHNIQUE_CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {filtered.map((tech) => {
          const learned = state.techniques.find((lt) => lt.techniqueId === tech.id);
          const cost = tech.grade * 45;
          const realmOk = state.player.realmIndex >= tech.minRealmIndex;

          return (
            <div
              key={tech.id}
              className="flex flex-col justify-between rounded-2xl border border-[#F2EFE9]/12 bg-[#12181A] p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-[#2DD4BF]">
                      {TECHNIQUE_CATEGORY_LABELS[tech.category]} · Rang {tech.grade}
                    </span>
                    <h4 className="font-display text-base font-bold text-[#F2EFE9]">
                      {tech.name}
                    </h4>
                  </div>
                  {learned && (
                    <span className="font-mono-tabular flex items-center gap-1 text-xs font-bold text-[#D4AF37]">
                      <Check className="h-3.5 w-3.5" />
                      {learned.mastery}%
                    </span>
                  )}
                </div>

                <p className="mt-1.5 text-xs text-[#9CA6A8]">{tech.description}</p>
                <p className="font-mono-tabular mt-2 text-xs text-[#F2EFE9]">
                  {tech.effectsSummary} · Coût {tech.qiCost} Qi · Req. {REALMS[tech.minRealmIndex].shortName}
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[#F2EFE9]/10 pt-3">
                {learned ? (
                  <button
                    type="button"
                    disabled={learned.mastery >= 100}
                    onClick={() => {
                      const next = trainTechnique(state, tech.id);
                      audioEngine.playQiChime();
                      onUpdateState(next, `Entraînement à ${tech.name} (+Maîtrise, +2h).`);
                    }}
                    className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#2DD4BF]/50 bg-[#102629] px-3.5 text-xs font-semibold text-[#2DD4BF] disabled:opacity-40"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{learned.mastery >= 100 ? 'Maîtrise Parfaite' : 'S’entraîner (2h)'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!realmOk}
                    onClick={() => {
                      const res = learnTechnique(state, tech.id, cost);
                      if (res.success) audioEngine.playBreakthroughGong();
                      onUpdateState(res.state, res.message);
                    }}
                    className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/50 bg-[#1F1C13] px-3.5 text-xs font-semibold text-[#D4AF37] disabled:opacity-40"
                  >
                    {!realmOk && <Lock className="h-3.5 w-3.5" />}
                    <span className="font-mono-tabular">
                      Apprendre ({cost} pierres inf.)
                    </span>
                  </button>
                )}

                {learned && getTechniqueById(learned.techniqueId)?.category === 'vol_epee' && (
                  <span className="text-[11px] text-[#D4AF37]">Vol à l’épée débloqué</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
