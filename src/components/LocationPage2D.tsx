import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Dumbbell,
  Flame,
  FlaskConical,
  Map as MapIcon,
  ScrollText,
  Sparkles,
  Swords,
  Users,
  Zap,
} from 'lucide-react';
import { DISCIPLE_RANK_LABELS } from '../data/config';
import { ENEMY_TEMPLATES } from '../data/npcsAndEvents';
import { getSectById } from '../data/pathsAndSects';
import { getQiRequiredForLevel, REALMS } from '../data/realms';
import { getSectLocationById } from '../data/sectLocations';
import { audioEngine } from '../systems/audio';
import { createEnemyFromTemplate, startCombatSession } from '../systems/combat';
import {
  attemptBreakthrough,
  getQiPerClick,
  performQiClick,
} from '../systems/cultivation';
import {
  advanceGameTime,
  performPhysicalTraining,
  performSwordTraining,
} from '../systems/worldSim';
import { GameScreenTab, GameState, NPC, SectLocationId } from '../types/game';
import { NpcPortrait2D, SceneArtwork2D } from './illustrations/SceneArtwork2D';
import { ArtisanatScreen, InventaireScreen, MarcheScreen } from './screens/CraftAndMarketScreens';
import { CultivationScreen, TechniquesScreen } from './screens/CultivationScreens';
import { AreneScreen, MissionsScreen, SecteScreen } from './screens/WorldScreens';

interface LocationPage2DProps {
  state: GameState;
  locationId: SectLocationId;
  onReturnToMap: () => void;
  onNavigateTab: (tab: GameScreenTab) => void;
  onUpdateState: (next: GameState, notice?: string) => void;
  onSelectNpc: (npc: NPC) => void;
}

export const LocationPage2D: React.FC<LocationPage2DProps> = ({
  state,
  locationId,
  onReturnToMap,
  onNavigateTab,
  onUpdateState,
  onSelectNpc,
}) => {
  const [libraryFilterRealm, setLibraryFilterRealm] = useState(false);

  const loc = getSectLocationById(locationId);
  const sect = getSectById(state.player.sectId);
  const peak = sect.peaks.find((p) => p.id === loc.linkedPeakId);
  const localNpcs = state.npcs.filter(
    (n) => n.alive && n.regionId === loc.linkedRegionId
  );

  const qiPerClick = getQiPerClick(state);
  const qiReq = getQiRequiredForLevel(state.player.realmIndex, state.player.realmLevel);
  const cultPct = Math.min(100, Math.round((state.player.cultivationQi / qiReq) * 100));

  const sparringOpponents = Object.values(ENEMY_TEMPLATES).slice(0, 3);

  return (
    <div className="space-y-4">
      {/* Bannière illustrée du lieu */}
      <div className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/35 bg-[#0A0D0E]">
        <div className="relative h-56 w-full sm:h-72">
          <SceneArtwork2D
            sceneId={loc.id}
            alt={loc.name}
            priority
            className="h-full w-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0D0E] via-[#0A0D0E]/55 to-[#0A0D0E]/30" />

          <div className="absolute left-3 top-3">
            <button
              type="button"
              onClick={onReturnToMap}
              className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4AF37]/55 bg-[#0A0D0E]/92 px-3.5 text-xs font-semibold text-[#F2EFE9] transition active:scale-[0.98] hover:border-[#2DD4BF] hover:text-[#2DD4BF]"
            >
              <ArrowLeft className="h-4 w-4" />
              <MapIcon className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>Carte</span>
            </button>
          </div>

          <div className="absolute bottom-3 left-3.5 right-3.5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
                {sect.name} · {loc.categoryLabel}
              </p>
              <h2 className="font-display mt-0.5 text-xl font-bold text-[#F2EFE9] sm:text-3xl">
                {loc.name}
              </h2>
              <p className="mt-1 line-clamp-2 max-w-2xl text-xs leading-relaxed text-[#D7DEDC] sm:line-clamp-none sm:text-sm">
                {loc.description}
              </p>
            </div>
            {peak && (
              <div className="self-start rounded-xl border border-[#F2EFE9]/15 bg-[#0A0D0E]/90 px-3 py-1.5 text-left text-xs sm:self-end sm:text-right">
                <div className="text-[10px] text-[#9CA6A8]">Responsable du Pic</div>
                <div className="font-bold text-[#D4AF37]">{peak.masterName}</div>
                <div className="text-[11px] text-[#2DD4BF]">{peak.masterTitle}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Interactions propres au lieu */}
      {loc.id === 'chambre_cultivation' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            <button
              type="button"
              onClick={() => {
                const res = performQiClick(state);
                audioEngine.playQiChime();
                onUpdateState(res.state);
              }}
              className="flex min-h-[54px] items-center gap-3 rounded-2xl border border-[#2DD4BF] bg-[#102E32] px-4 py-3 text-left text-xs font-bold text-[#F2EFE9] transition active:scale-[0.98] hover:bg-[#174046]"
            >
              <Sparkles className="h-5 w-5 shrink-0 text-[#2DD4BF]" />
              <div>
                <div>Cultiver son Qi</div>
                <div className="font-mono-tabular text-[11px] font-normal text-[#2DD4BF]">
                  +{qiPerClick} Qi · {cultPct}%
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                const next = advanceGameTime(state, 2, { meditateDuringTime: true });
                audioEngine.playQiChime();
                onUpdateState(next, 'Méditation profonde de 2h achevée.');
              }}
              className="flex min-h-[54px] items-center gap-3 rounded-2xl border border-[#2DD4BF]/40 bg-[#12181A] px-4 py-3 text-left text-xs font-semibold text-[#F2EFE9] transition active:scale-[0.98] hover:border-[#2DD4BF]"
            >
              <Clock className="h-5 w-5 shrink-0 text-[#2DD4BF]" />
              <div>
                <div>Méditer (2 heures)</div>
                <div className="text-[11px] font-normal text-[#9CA6A8]">Absorbe Qi et repose</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                const next = advanceGameTime(state, 720, { meditateDuringTime: true });
                audioEngine.playBreakthroughGong();
                onUpdateState(next, 'Retraite fermée d’un mois terminée.');
              }}
              className="flex min-h-[54px] items-center gap-3 rounded-2xl border border-[#D4AF37]/40 bg-[#12181A] px-4 py-3 text-left text-xs font-semibold text-[#F2EFE9] transition active:scale-[0.98] hover:border-[#D4AF37]"
            >
              <Flame className="h-5 w-5 shrink-0 text-[#D4AF37]" />
              <div>
                <div>Retraite (1 mois)</div>
                <div className="text-[11px] font-normal text-[#9CA6A8]">Cultivation & temps</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('inventaire')}
              className="flex min-h-[54px] items-center gap-3 rounded-2xl border border-[#F2EFE9]/20 bg-[#12181A] px-4 py-3 text-left text-xs font-semibold text-[#F2EFE9] transition active:scale-[0.98] hover:border-[#D4AF37]"
            >
              <FlaskConical className="h-5 w-5 shrink-0 text-[#D4AF37]" />
              <div>
                <div>Utiliser une Pilule</div>
                <div className="text-[11px] font-normal text-[#9CA6A8]">Ouvrir l’inventaire</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                const res = attemptBreakthrough(state, false);
                if (res.success) audioEngine.playBreakthroughGong();
                onUpdateState(res.state, res.message);
              }}
              disabled={state.player.cultivationQi < qiReq}
              className="flex min-h-[54px] items-center gap-3 rounded-2xl border border-[#D4AF37] bg-[#D4AF37] px-4 py-3 text-left text-xs font-bold text-[#0A0D0E] transition active:scale-[0.98] disabled:opacity-45"
            >
              <Zap className="h-5 w-5 shrink-0" />
              <div>
                <div>Tenter une Percée</div>
                <div className="font-mono-tabular text-[11px] font-medium">
                  {Math.floor(state.player.cultivationQi)}/{qiReq} Qi
                </div>
              </div>
            </button>
          </div>

          <CultivationScreen state={state} onUpdateState={onUpdateState} />
        </div>
      )}

      {loc.id === 'terrain_entrainement' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => {
                const res = performPhysicalTraining(state);
                audioEngine.playSwordSlash();
                onUpdateState(res.state, res.message);
              }}
              className="flex min-h-[58px] items-center gap-3 rounded-2xl border border-[#D4AF37]/50 bg-[#1B1912] px-4 py-3 text-left text-xs transition active:scale-[0.98] hover:bg-[#272318]"
            >
              <Dumbbell className="h-5 w-5 shrink-0 text-[#D4AF37]" />
              <div>
                <div className="font-bold text-[#F2EFE9]">Entraînement Physique (+3h)</div>
                <div className="text-[#9CA6A8]">Renforce Force & Résistance</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                const res = performSwordTraining(state);
                audioEngine.playSwordSlash();
                onUpdateState(res.state, res.message);
              }}
              className="flex min-h-[58px] items-center gap-3 rounded-2xl border border-[#2DD4BF]/50 bg-[#102629] px-4 py-3 text-left text-xs transition active:scale-[0.98] hover:bg-[#17363A]"
            >
              <Swords className="h-5 w-5 shrink-0 text-[#2DD4BF]" />
              <div>
                <div className="font-bold text-[#F2EFE9]">Entraînement à l’Épée (+3h)</div>
                <div className="text-[#9CA6A8]">Améliore Attaque, Vitesse & Maîtrise</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('techniques')}
              className="flex min-h-[58px] items-center gap-3 rounded-2xl border border-[#F2EFE9]/20 bg-[#12181A] px-4 py-3 text-left text-xs transition active:scale-[0.98] hover:border-[#2DD4BF]"
            >
              <BookOpen className="h-5 w-5 shrink-0 text-[#2DD4BF]" />
              <div>
                <div className="font-bold text-[#F2EFE9]">Pratiquer vos Techniques</div>
                <div className="text-[#9CA6A8]">Gagner en maîtrise (+2h)</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                const enemy = createEnemyFromTemplate(sparringOpponents[0].id);
                const cbt = startCombatSession(state, { enemy, context: 'arene' });
                onUpdateState(cbt.state, cbt.message);
              }}
              className="flex min-h-[58px] items-center gap-3 rounded-2xl border border-[#DC2626]/55 bg-[#251114] px-4 py-3 text-left text-xs transition active:scale-[0.98] hover:bg-[#38181D]"
            >
              <Swords className="h-5 w-5 shrink-0 text-[#FCA5A5]" />
              <div>
                <div className="font-bold text-[#F2EFE9]">Combat d’Entraînement</div>
                <div className="text-[#FCA5A5]">Lancer un duel illustré 2D</div>
              </div>
            </button>
          </div>

          <AreneScreen
            state={state}
            onUpdateState={onUpdateState}
            onCloseCodex={() => {}}
          />
        </div>
      )}

      {(loc.id === 'bibliotheque' || loc.id === 'pavillon_techniques') && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/25 bg-[#12181A] px-4 py-3 text-xs">
            <div className="flex items-center gap-2 text-[#F2EFE9]">
              <BookOpen className="h-4 w-4 shrink-0 text-[#D4AF37]" />
              <span>
                {loc.id === 'bibliotheque'
                  ? 'Archives de la Secte — Consultez les techniques et recettes accessibles à votre royaume.'
                  : 'Stèles des Techniques — Apprenez et perfectionnez vos arts martiaux et de respiration.'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setLibraryFilterRealm((v) => !v)}
                className={`min-h-[44px] rounded-xl border px-3 text-xs font-semibold ${
                  libraryFilterRealm
                    ? 'border-[#2DD4BF] bg-[#102629] text-[#2DD4BF]'
                    : 'border-[#F2EFE9]/15 bg-[#0A0D0E] text-[#9CA6A8]'
                }`}
              >
                {libraryFilterRealm
                  ? `Filtré : ${REALMS[state.player.realmIndex].shortName}`
                  : 'Filtrer selon Royaume'}
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('alchimie')}
                className="min-h-[44px] rounded-xl border border-[#D4AF37]/40 bg-[#1D1B12] px-3 text-xs text-[#D4AF37]"
              >
                Manuels & Recettes
              </button>
            </div>
          </div>

          <TechniquesScreen
            state={state}
            onUpdateState={onUpdateState}
            onlyAccessibleRealm={libraryFilterRealm}
          />
        </div>
      )}

      {loc.id === 'pavillon_alchimie' && (
        <ArtisanatScreen state={state} discipline="alchimie" onUpdateState={onUpdateState} />
      )}

      {loc.id === 'forge' && (
        <ArtisanatScreen state={state} discipline="forge" onUpdateState={onUpdateState} />
      )}

      {loc.id === 'pavillon_talismans' && (
        <ArtisanatScreen state={state} discipline="talismans" onUpdateState={onUpdateState} />
      )}

      {loc.id === 'marche' && (
        <MarcheScreen state={state} onUpdateState={onUpdateState} />
      )}

      {loc.id === 'jardin_betes' && (
        <InventaireScreen state={state} onUpdateState={onUpdateState} />
      )}

      {(loc.id === 'pic_principal' ||
        loc.id === 'falaise_punitive' ||
        loc.id === 'residence_anciens') && (
        <div className="space-y-4">
          {loc.id === 'falaise_punitive' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DC2626]/45 bg-[#221013] p-4 text-xs">
              <div>
                <div className="font-bold text-[#FCA5A5]">
                  Falaise de Méditation Punitive
                </div>
                <p className="mt-0.5 text-[#9CA6A8]">
                  {state.player.sanctionDaysRemaining > 0
                    ? `Vous purgez actuellement ${state.player.sanctionDaysRemaining} jour(s) de sanction. Méditer ici réduit votre peine jour après jour.`
                    : 'Votre casier est actuellement vierge de sanction active. Le vent glacial aiguise néanmoins la volonté.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = advanceGameTime(state, 24, { meditateDuringTime: true });
                  onUpdateState(next, '24h de méditation austère accomplies à la Falaise.');
                }}
                className="min-h-[44px] rounded-xl border border-[#DC2626] bg-[#36161B] px-4 font-semibold text-[#F2EFE9]"
              >
                Méditer 1 Jour (Expiation)
              </button>
            </div>
          )}

          {loc.id === 'pic_principal' ? (
            <div className="space-y-4">
              <SecteScreen
                state={state}
                onUpdateState={onUpdateState}
                onCloseCodex={() => {}}
              />
              <div>
                <h3 className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
                  <ScrollText className="h-4 w-4" />
                  <span>Tableau des Missions de la Secte</span>
                </h3>
                <MissionsScreen
                  state={state}
                  onUpdateState={onUpdateState}
                  onCloseCodex={() => {}}
                />
              </div>
            </div>
          ) : (
            <SecteScreen
              state={state}
              onUpdateState={onUpdateState}
              onCloseCodex={() => {}}
            />
          )}
        </div>
      )}

      {/* PNJ présents dans ce lieu */}
      <div className="rounded-2xl border border-[#F2EFE9]/12 bg-[#12181A] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#2DD4BF]" />
            <h3 className="font-display text-base font-bold text-[#F2EFE9]">
              Personnages Présents ({localNpcs.length})
            </h3>
          </div>
          <span className="text-xs text-[#9CA6A8]">
            Touchez un personnage pour interagir.
          </span>
        </div>

        {localNpcs.length === 0 ? (
          <p className="text-xs text-[#9CA6A8]">
            Aucun disciple ou ancien n’est actuellement posté dans cette enceinte.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {localNpcs.map((npc) => (
              <button
                key={npc.id}
                type="button"
                onClick={() => onSelectNpc(npc)}
                className="flex min-h-[72px] items-center gap-3 rounded-xl border border-[#F2EFE9]/12 bg-[#0A0D0E] px-3 py-2.5 text-left transition active:scale-[0.99] hover:border-[#2DD4BF]"
              >
                <NpcPortrait2D
                  name={npc.name}
                  title={npc.title}
                  realmIndex={npc.realmIndex}
                  className="h-12 w-12 shrink-0 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-[#F2EFE9]">{npc.name}</div>
                  <div className="truncate text-[11px] text-[#2DD4BF]">{npc.title}</div>
                  <div className="font-mono-tabular mt-0.5 truncate text-[11px] text-[#9CA6A8]">
                    {REALMS[npc.realmIndex].shortName} Niv.{npc.realmLevel} ·{' '}
                    {DISCIPLE_RANK_LABELS[npc.rank] || npc.rank}
                  </div>
                </div>
                <span className="shrink-0 text-xs font-semibold text-[#D4AF37]">
                  Parler →
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
