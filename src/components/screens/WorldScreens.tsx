import React, { useState } from 'react';
import {
  AlertTriangle,
  Compass,
  Flame,
  MapPin,
  Shield,
  Swords,
  Trophy,
  Users,
} from 'lucide-react';
import { DISCIPLE_RANK_LABELS } from '../../data/config';
import { getItemById } from '../../data/itemsAndRecipes';
import { ENEMY_TEMPLATES, MISSIONS } from '../../data/npcsAndEvents';
import { SECTS, getSectById } from '../../data/pathsAndSects';
import { REALMS } from '../../data/realms';
import { WORLD_REGIONS, getRegionById } from '../../data/worldRegions';
import {
  createEnemyFromNPC,
  createEnemyFromTemplate,
  startCombatSession,
} from '../../systems/combat';
import { formatStonesValue } from '../../systems/economy';
import {
  commitCrimeAgainstNpc,
  completeMission,
  enterAnnualTournament,
  harvestRegionNode,
  promoteDiscipleRank,
  travelToRegion,
} from '../../systems/worldSim';
import { DiscipleRank, GameState, RegionId } from '../../types/game';
import {
  EnemyArtwork2D,
  NpcPortrait2D,
  SceneArtwork2D,
} from '../illustrations/SceneArtwork2D';

interface WorldScreenProps {
  state: GameState;
  onUpdateState: (next: GameState, notice?: string) => void;
  onCloseCodex: () => void;
}

export const MissionsScreen: React.FC<WorldScreenProps> = ({
  state,
  onUpdateState,
  onCloseCodex,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D4AF37]/20 bg-[#12181A] px-4 py-3 text-xs">
        <span className="text-[#F2EFE9]">
          Rang : <strong className="text-[#D4AF37]">{DISCIPLE_RANK_LABELS[state.player.rank]}</strong> · Mérite :{' '}
          <strong className="font-mono-tabular text-[#2DD4BF]">{state.player.meritPoints}</strong>
        </span>
        <span className="font-mono-tabular text-[#9CA6A8]">
          Accomplies : {state.completedMissionCount}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {MISSIONS.map((m) => {
          const rankOrder: DiscipleRank[] = ['corveable', 'exterieur', 'interne', 'direct'];
          const rankOk =
            rankOrder.indexOf(state.player.rank) >= rankOrder.indexOf(m.minRank);
          const realmOk = state.player.realmIndex >= m.minRealmIndex;
          const locked = !rankOk || !realmOk;

          return (
            <div
              key={m.id}
              className="flex flex-col justify-between rounded-2xl border border-[#F2EFE9]/12 bg-[#12181A] p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-display text-sm font-bold text-[#F2EFE9]">
                    {m.title}
                  </h4>
                  <span className="font-mono-tabular shrink-0 text-[11px] text-[#D4AF37]">
                    Danger {m.dangerLevel}/5
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#9CA6A8]">{m.description}</p>
                <div className="font-mono-tabular mt-2.5 text-xs text-[#F2EFE9]">
                  +{m.meritReward} Mérite · +{formatStonesValue(m.stonesInferiorReward)} · {m.durationHours}h
                </div>
                <div className="mt-1 text-[11px] text-[#9CA6A8]">
                  Requis : {DISCIPLE_RANK_LABELS[m.minRank]} · {REALMS[m.minRealmIndex].shortName}
                </div>
              </div>

              <div className="mt-3 border-t border-[#F2EFE9]/10 pt-3">
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    if (m.combatEnemyId) {
                      const enemy = createEnemyFromTemplate(m.combatEnemyId);
                      const cbt = startCombatSession(state, {
                        enemy,
                        context: 'mission',
                        missionId: m.id,
                      });
                      onUpdateState(cbt.state, cbt.message);
                      if (cbt.started) onCloseCodex();
                      return;
                    }
                    const res = completeMission(state, m.id);
                    onUpdateState(res.state, res.message);
                  }}
                  className="min-h-[44px] w-full rounded-xl border border-[#2DD4BF]/50 bg-[#102629] px-4 text-xs font-semibold text-[#2DD4BF] hover:bg-[#17363A] disabled:opacity-40 sm:w-auto"
                >
                  {m.combatEnemyId ? 'Engager la Mission (Combat)' : 'Accomplir la Mission'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const SecteScreen: React.FC<WorldScreenProps> = ({ state, onUpdateState }) => {
  const playerSect = getSectById(state.player.sectId);
  const rankOrder: DiscipleRank[] = ['corveable', 'exterieur', 'interne', 'direct'];
  const currentRankIdx = rankOrder.indexOf(state.player.rank);
  const nextRank = currentRankIdx < 3 ? rankOrder[currentRankIdx + 1] : null;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#12181A] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
              Votre Secte Fondatrice
            </p>
            <h3 className="font-display mt-1 text-xl font-bold text-[#F2EFE9]">
              {playerSect.name}
            </h3>
            <p className="mt-1 text-xs italic text-[#2DD4BF]">« {playerSect.motto} »</p>
            <p className="mt-1.5 text-xs text-[#9CA6A8]">{playerSect.history}</p>
          </div>

          <div className="flex flex-col gap-2 sm:shrink-0">
            {nextRank && (
              <button
                type="button"
                onClick={() => {
                  const res = promoteDiscipleRank(state, nextRank);
                  onUpdateState(res.state, res.message);
                }}
                className="min-h-[46px] rounded-xl border border-[#D4AF37] bg-[#D4AF37] px-4 text-xs font-bold text-[#0A0D0E]"
              >
                Promouvoir : {DISCIPLE_RANK_LABELS[nextRank]}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const res = enterAnnualTournament(state);
                onUpdateState(res.state, res.message);
              }}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#2DD4BF]/50 bg-[#102629] px-4 text-xs font-semibold text-[#2DD4BF]"
            >
              <Trophy className="h-4 w-4" />
              <span>Tournoi Annuel</span>
            </button>
          </div>
        </div>

        <div className="font-mono-tabular mt-4 grid grid-cols-2 gap-2 border-t border-[#F2EFE9]/10 pt-3 text-xs sm:grid-cols-4">
          <div className="rounded-xl bg-[#0A0D0E] p-2.5">
            <div className="text-[#9CA6A8]">Corvéables</div>
            <div className="font-bold text-[#F2EFE9]">{playerSect.members.corveable}</div>
          </div>
          <div className="rounded-xl bg-[#0A0D0E] p-2.5">
            <div className="text-[#9CA6A8]">Extérieurs</div>
            <div className="font-bold text-[#F2EFE9]">{playerSect.members.exterieur}</div>
          </div>
          <div className="rounded-xl bg-[#0A0D0E] p-2.5">
            <div className="text-[#9CA6A8]">Internes</div>
            <div className="font-bold text-[#2DD4BF]">{playerSect.members.interne}</div>
          </div>
          <div className="rounded-xl bg-[#0A0D0E] p-2.5">
            <div className="text-[#9CA6A8]">Directs</div>
            <div className="font-bold text-[#D4AF37]">{playerSect.members.direct}</div>
          </div>
        </div>
      </div>

      <div>
        <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#9CA6A8]">
          Les Sept Pics de la Secte & Maîtres
        </h4>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {playerSect.peaks.map((pk) => (
            <div key={pk.id} className="rounded-2xl border border-[#F2EFE9]/10 bg-[#12181A] p-3.5">
              <div className="flex items-baseline justify-between gap-2">
                <h5 className="font-display text-sm font-bold text-[#F2EFE9]">{pk.name}</h5>
                <span className="text-[11px] text-[#D4AF37]">{pk.masterName}</span>
              </div>
              <p className="mt-0.5 text-[11px] text-[#2DD4BF]">{pk.role} · {pk.masterTitle}</p>
              <p className="mt-1 text-xs text-[#9CA6A8]">{pk.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#F2EFE9]/10 bg-[#12181A] p-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FCA5A5]">
          <Flame className="h-4 w-4" />
          <span>Conflits & Guerres des Cinq Sectes</span>
        </div>
        <div className="space-y-2">
          {state.wars.map((w) => (
            <div key={w.id} className="rounded-xl border border-[#DC2626]/30 bg-[#1C0F12] p-3 text-xs">
              <div className="font-bold text-[#F2EFE9]">
                {getSectById(w.attackerSectId).name} vs {getSectById(w.defenderSectId).name}
              </div>
              <div className="mt-1 text-[#9CA6A8]">
                Motif : {w.reason} · Intensité {w.intensity}/5 · {w.daysActive} jours actifs
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-5">
          {SECTS.map((s) => (
            <div key={s.id} className="rounded-xl border border-[#F2EFE9]/10 bg-[#0A0D0E] p-2.5 text-xs">
              <div className="font-bold" style={{ color: s.accentColor }}>
                {s.name}
              </div>
              <div className="mt-0.5 text-[11px] text-[#9CA6A8]">5 000 membres · 7 pics</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const RelationsScreen: React.FC<WorldScreenProps> = ({
  state,
  onUpdateState,
  onCloseCodex,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 rounded-2xl border border-[#F2EFE9]/10 bg-[#12181A] px-4 py-3 text-xs text-[#9CA6A8]">
        <Users className="h-4 w-4 shrink-0 text-[#2DD4BF]" />
        <span>
          Les PNJ évoluent et cultivent de manière autonome. Toute agression ou vol détecté déclenche une sanction du Pic de la Discipline.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {state.npcs.map((npc) => {
          const r = npc.relations;
          return (
            <div key={npc.id} className="rounded-2xl border border-[#F2EFE9]/12 bg-[#12181A] p-4">
              <div className="flex items-center gap-3">
                <NpcPortrait2D
                  name={npc.name}
                  title={npc.title}
                  realmIndex={npc.realmIndex}
                  className="h-14 w-14 shrink-0 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-display truncate text-sm font-bold text-[#F2EFE9]">
                      {npc.name}
                    </h4>
                    <span className="shrink-0 text-[11px] capitalize text-[#9CA6A8]">
                      {npc.personality}
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-[#2DD4BF]">
                    {npc.title} · {REALMS[npc.realmIndex].shortName} Niv.{npc.realmLevel}
                  </p>
                </div>
              </div>

              <div className="font-mono-tabular mt-3 grid grid-cols-4 gap-1.5 rounded-xl bg-[#0A0D0E] p-2.5 text-[11px] text-[#9CA6A8]">
                <span>Amitié {r.amitie}</span>
                <span>Confiance {r.confiance}</span>
                <span>Respect {r.respect}</span>
                <span>Rivalité {r.rivalite}</span>
                <span>Loyauté {r.loyaute}</span>
                <span>Crainte {r.crainte}</span>
                <span>Haine {r.haine}</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const nextNpcs = state.npcs.map((n) =>
                      n.id === npc.id
                        ? {
                            ...n,
                            relations: {
                              ...n.relations,
                              amitie: Math.min(100, n.relations.amitie + 6),
                              confiance: Math.min(100, n.relations.confiance + 4),
                            },
                          }
                        : n
                    );
                    onUpdateState({ ...state, npcs: nextNpcs }, `Entretien amical avec ${npc.name}.`);
                  }}
                  className="min-h-[44px] rounded-xl border border-[#2DD4BF]/40 bg-[#102629] px-3.5 text-xs text-[#2DD4BF]"
                >
                  Discuter
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const enemy = createEnemyFromNPC(npc);
                    const cbt = startCombatSession(state, {
                      enemy,
                      context: 'arene',
                    });
                    onUpdateState(cbt.state, cbt.message);
                    if (cbt.started) onCloseCodex();
                  }}
                  className="min-h-[44px] rounded-xl border border-[#D4AF37]/40 bg-[#1D1B12] px-3.5 text-xs text-[#D4AF37]"
                >
                  Défier en Duel
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const res = commitCrimeAgainstNpc(state, npc.id, 'vol');
                    onUpdateState(res.state, res.message);
                  }}
                  className="flex min-h-[44px] items-center gap-1 rounded-xl border border-[#DC2626]/40 bg-[#211013] px-3.5 text-xs text-[#FCA5A5]"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Voler</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const REGION_HARVEST_NODES: Record<RegionId, { nodeId: string; itemId: string }[]> = {
  secte_principal: [],
  secte_alchimie: [{ nodeId: 'node_alc_herbe', itemId: 'herbe_esprit_bleue' }],
  secte_forge: [{ nodeId: 'node_forg_fer', itemId: 'fer_spirituel' }],
  secte_talismans: [{ nodeId: 'node_tal_pap', itemId: 'papier_spirituel' }],
  secte_techniques: [],
  secte_discipline: [],
  secte_betes: [{ nodeId: 'node_bet_herbe', itemId: 'herbe_esprit_bleue' }],
  village_vallee: [{ nodeId: 'node_vil_herbe', itemId: 'herbe_esprit_bleue' }],
  cite_jade: [],
  montagne_brume: [
    { nodeId: 'node_mnt_lotus', itemId: 'lotus_rosée_matinale' },
    { nodeId: 'node_mnt_herbe', itemId: 'herbe_esprit_bleue' },
  ],
  foret_bambous: [
    { nodeId: 'node_for_ginseng', itemId: 'ginseng_sang_centenaire' },
    { nodeId: 'node_for_herbe', itemId: 'herbe_esprit_bleue' },
  ],
  grotte_cristal: [
    { nodeId: 'node_grt_jade', itemId: 'jade_stellaire' },
    { nodeId: 'node_grt_fer', itemId: 'fer_spirituel' },
  ],
  mine_spirituelle: [
    { nodeId: 'node_min_fer', itemId: 'fer_spirituel' },
    { nodeId: 'node_min_jade', itemId: 'jade_stellaire' },
  ],
  territoire_interdit: [
    { nodeId: 'node_int_acier', itemId: 'acier_foudre_celeste' },
    { nodeId: 'node_int_ginseng', itemId: 'ginseng_sang_centenaire' },
  ],
  royaume_givre: [
    { nodeId: 'node_rg_fruit', itemId: 'fruit_immortel_givre' },
    { nodeId: 'node_rg_lotus', itemId: 'lotus_rosée_matinale' },
  ],
  royaume_epee: [
    { nodeId: 'node_re_jade', itemId: 'jade_stellaire' },
    { nodeId: 'node_re_acier', itemId: 'acier_foudre_celeste' },
  ],
  royaume_brasier: [
    { nodeId: 'node_rb_acier', itemId: 'acier_foudre_celeste' },
    { nodeId: 'node_rb_ginseng', itemId: 'ginseng_sang_centenaire' },
  ],
};

export const ExplorationScreen: React.FC<WorldScreenProps> = ({
  state,
  onUpdateState,
  onCloseCodex,
}) => {
  const activeRegion = getRegionById(state.currentRegionId);
  const activeRegState = state.regions[state.currentRegionId];
  const nodes = REGION_HARVEST_NODES[state.currentRegionId] || [];
  const enemyTemplateId =
    activeRegion.dangerLevel >= 6
      ? 'spectre_ancien'
      : activeRegion.dangerLevel >= 4
        ? 'golem_cristal'
        : activeRegion.dangerLevel >= 3
          ? 'sanglier_obsidienne'
          : 'loup_ombre';

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-[#2DD4BF]/35 bg-[#12181A]">
        <div className="relative h-48 w-full sm:h-56">
          <SceneArtwork2D
            sceneId={activeRegion.id}
            alt={activeRegion.name}
            priority
            className="h-full w-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0D0E] via-[#0A0D0E]/45 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#2DD4BF]">
              Zone Actuelle · Danger {activeRegion.dangerLevel}/10
            </span>
            <h3 className="font-display text-xl font-bold text-[#F2EFE9]">
              {activeRegion.name}
            </h3>
            <p className="mt-0.5 line-clamp-2 max-w-2xl text-xs text-[#D7DEDC]">
              {activeRegion.description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 border-t border-[#F2EFE9]/10 p-3.5">
          {nodes.map((node) => {
            const harvested = activeRegState?.harvestedNodeIds.includes(node.nodeId);
            const item = getItemById(node.itemId);
            return (
              <button
                key={node.nodeId}
                type="button"
                disabled={harvested}
                onClick={() => {
                  const res = harvestRegionNode(
                    state,
                    state.currentRegionId,
                    node.nodeId,
                    node.itemId
                  );
                  onUpdateState(res.state, res.message);
                }}
                className="min-h-[44px] rounded-xl border border-[#2DD4BF]/45 bg-[#0F2426] px-3.5 text-xs font-semibold text-[#2DD4BF] disabled:opacity-40"
              >
                {harvested
                  ? `Récolté : ${item?.name || node.itemId}`
                  : `Récolter : ${item?.name || node.itemId}`}
              </button>
            );
          })}

          {activeRegion.biome !== 'secte' && (
            <button
              type="button"
              onClick={() => {
                const enemy = createEnemyFromTemplate(enemyTemplateId);
                const cbt = startCombatSession(state, {
                  enemy,
                  context: 'exploration',
                });
                onUpdateState(cbt.state, cbt.message);
                if (cbt.started) onCloseCodex();
              }}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DC2626]/55 bg-[#251114] px-3.5 text-xs font-semibold text-[#FCA5A5]"
            >
              <Swords className="h-3.5 w-3.5" />
              <span>Explorer & Combattre</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-[#2DD4BF]/25 bg-[#12181A] px-4 py-3 text-xs text-[#F2EFE9]">
        <Compass className="h-4 w-4 shrink-0 text-[#2DD4BF]" />
        <span>
          Chaque région et Royaume Secret conserve sa découverte et l’état de vos récoltes dans IndexedDB.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {WORLD_REGIONS.map((reg) => {
          const isCurrent = state.currentRegionId === reg.id;
          const regState = state.regions[reg.id];
          const locked = state.player.realmIndex < reg.minRealmIndex;

          return (
            <div
              key={reg.id}
              className={`flex flex-col justify-between rounded-2xl border p-4 ${
                isCurrent
                  ? 'border-[#2DD4BF] bg-[#102427]'
                  : 'border-[#F2EFE9]/12 bg-[#12181A]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-[#D4AF37]">
                      {reg.isSecretRealm ? 'Royaume Secret' : reg.biome} · Danger {reg.dangerLevel}/10
                    </span>
                    <h4 className="font-display text-sm font-bold text-[#F2EFE9]">
                      {reg.name}
                    </h4>
                  </div>
                  {isCurrent && (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-[#2DD4BF]">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>Ici</span>
                    </span>
                  )}
                </div>

                <p className="mt-1.5 text-xs text-[#9CA6A8]">{reg.description}</p>
                <div className="font-mono-tabular mt-2 text-[11px] text-[#9CA6A8]">
                  Requis : {REALMS[reg.minRealmIndex].shortName} · Visites : {regState?.visitCount || 0} · Récoltes : {regState?.harvestedNodeIds.length || 0}
                </div>
              </div>

              <div className="mt-3 border-t border-[#F2EFE9]/10 pt-3">
                <button
                  type="button"
                  disabled={locked || isCurrent}
                  onClick={() => {
                    const res = travelToRegion(state, reg.id as RegionId);
                    onUpdateState(res.state, res.message);
                  }}
                  className="min-h-[44px] w-full rounded-xl border border-[#D4AF37]/50 bg-[#1D1B12] px-4 text-xs font-semibold text-[#D4AF37] hover:bg-[#2A2618] disabled:opacity-40 sm:w-auto"
                >
                  {isCurrent
                    ? 'Région Actuelle'
                    : locked
                      ? `Requiert ${REALMS[reg.minRealmIndex].shortName}`
                      : 'Voyager vers cette Région'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AreneScreen: React.FC<WorldScreenProps> = ({
  state,
  onUpdateState,
  onCloseCodex,
}) => {
  const [bet, setBet] = useState(25);
  const arenaOpponents = Object.values(ENEMY_TEMPLATES);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/25 bg-[#12181A] p-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
            Arène de la Secte & Paris
          </p>
          <h3 className="font-display text-lg font-bold text-[#F2EFE9]">
            Duels Classés et Tournois
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="arena-bet" className="text-xs text-[#9CA6A8]">
            Mise :
          </label>
          <input
            id="arena-bet"
            type="number"
            min={0}
            max={5000}
            value={bet}
            onChange={(e) => setBet(Math.max(0, Number(e.target.value)))}
            className="font-mono-tabular min-h-[44px] w-24 rounded-xl border border-[#F2EFE9]/20 bg-[#0A0D0E] px-2.5 py-2 text-xs text-[#D4AF37]"
          />
          <button
            type="button"
            onClick={() => {
              const res = enterAnnualTournament(state);
              onUpdateState(res.state, res.message);
            }}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D4AF37] bg-[#D4AF37] px-3.5 text-xs font-bold text-[#0A0D0E]"
          >
            <Trophy className="h-4 w-4" />
            <span>Tournoi</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {arenaOpponents.map((tpl) => (
          <div
            key={tpl.id}
            className="flex items-center justify-between gap-3 rounded-2xl border border-[#F2EFE9]/12 bg-[#12181A] p-3.5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <EnemyArtwork2D
                name={tpl.name}
                realmIndex={tpl.realmIndex}
                className="h-14 w-14 shrink-0 rounded-xl"
              />
              <div className="min-w-0">
                <h4 className="font-display truncate text-sm font-bold text-[#F2EFE9]">
                  {tpl.name}
                </h4>
                <p className="font-mono-tabular mt-0.5 text-xs text-[#2DD4BF]">
                  {REALMS[tpl.realmIndex].shortName} Niv.{tpl.realmLevel} · +{tpl.rewardStones} pierres
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const enemy = createEnemyFromTemplate(tpl.id);
                const cbt = startCombatSession(state, {
                  enemy,
                  context: 'arene',
                  betInferior: bet,
                });
                onUpdateState(cbt.state, cbt.message);
                if (cbt.started) onCloseCodex();
              }}
              className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-[#DC2626]/60 bg-[#261114] px-3.5 text-xs font-semibold text-[#FCA5A5] active:scale-[0.97] hover:bg-[#3A181D]"
            >
              <Swords className="h-3.5 w-3.5" />
              <span>Défier</span>
            </button>
          </div>
        ))}
      </div>

      {state.tournaments.titlesWon.length > 0 && (
        <div className="rounded-2xl border border-[#F2EFE9]/10 bg-[#12181A] p-4">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#D4AF37]">
            <Shield className="h-4 w-4" />
            <span>Palmarès des Tournois</span>
          </div>
          <ul className="space-y-1 text-xs text-[#F2EFE9]">
            {state.tournaments.titlesWon.map((t) => (
              <li key={t}>· {t}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
