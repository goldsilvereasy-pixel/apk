import React from 'react';
import {
  Footprints,
  FlaskConical,
  ScrollText,
  Shield,
  Sparkles,
  Swords,
  Wind,
} from 'lucide-react';
import { ELEMENT_COLORS, ELEMENT_LABELS } from '../data/config';
import { getItemById } from '../data/itemsAndRecipes';
import { REALMS } from '../data/realms';
import { getTechniqueById } from '../data/techniques';
import { CombatActionType } from '../systems/combat';
import { CombatCue, GameState } from '../types/game';
import {
  EnemyArtwork2D,
  PortraitArtwork2D,
  SceneArtwork2D,
} from './illustrations/SceneArtwork2D';

interface Combat2DModalProps {
  state: GameState;
  lastPlayerCue: CombatCue;
  lastEnemyCue: CombatCue;
  onCombatAction: (action: CombatActionType) => void;
  onCloseFinishedCombat: () => void;
}

export const Combat2DModal: React.FC<Combat2DModalProps> = ({
  state,
  lastPlayerCue,
  lastEnemyCue,
  onCombatAction,
  onCloseFinishedCombat,
}) => {
  const combat = state.combat;
  if (!combat) return null;

  const playerRealm = REALMS[state.player.realmIndex];
  const enemyRealm = REALMS[combat.enemy.realmIndex];
  const pHpPct = Math.max(
    0,
    Math.min(100, Math.round((state.player.stats.hp / state.player.stats.maxHp) * 100))
  );
  const pQiPct = Math.max(
    0,
    Math.min(100, Math.round((state.player.stats.qi / state.player.stats.maxQi) * 100))
  );
  const eHpPct = Math.max(
    0,
    Math.min(100, Math.round((combat.enemy.hp / combat.enemy.maxHp) * 100))
  );

  const playerMotionClass =
    lastPlayerCue === 'attack' || lastPlayerCue === 'technique'
      ? 'translate-x-1.5 border-[#D4AF37]'
      : lastPlayerCue === 'defend'
        ? 'border-[#2DD4BF]'
        : lastPlayerCue === 'dodge'
          ? '-translate-x-1.5 border-[#38BDF8]'
          : 'border-[#F2EFE9]/20';

  const enemyMotionClass =
    lastEnemyCue === 'attack' || lastEnemyCue === 'technique'
      ? '-translate-x-1.5 border-[#DC2626]'
      : lastEnemyCue === 'defend'
        ? 'border-[#D4AF37]'
        : 'border-[#F2EFE9]/20';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#060809]/92 p-0 sm:items-center sm:p-5">
      <div className="flex max-h-[96dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl border border-[#D4AF37]/40 bg-[#0A0D0E] sm:rounded-2xl">
        {/* Scène de combat 2D illustrée */}
        <div className="relative w-full shrink-0 overflow-hidden border-b border-[#D4AF37]/25">
          <SceneArtwork2D
            sceneId={state.currentRegionId === 'secte_principal' ? 'terrain_entrainement' : state.currentRegionId}
            alt="Arène de combat 2D"
            priority
            className="absolute inset-0 h-full w-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0D0E] via-[#0A0D0E]/60 to-[#0A0D0E]/45" />

          <div className="relative z-10 flex flex-col justify-between p-3.5 sm:p-5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono-tabular font-semibold uppercase tracking-[0.18em] text-[#FCA5A5]">
                Combat · Tour {combat.turn}
              </span>
              <span className="font-medium text-[#D4AF37]">
                {combat.context === 'arene'
                  ? 'Arène Officielle'
                  : combat.context === 'mission'
                    ? 'Combat de Mission'
                    : 'Rencontre Sauvage'}
              </span>
            </div>

            {/* Face-à-face Joueur vs Adversaire */}
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-4">
              {/* Joueur */}
              <div
                className={`flex items-center gap-3 rounded-2xl border bg-[#0A0D0E]/90 p-2.5 transition-transform duration-200 sm:p-3 ${playerMotionClass}`}
              >
                <PortraitArtwork2D
                  gender={state.player.gender || 'homme'}
                  name={state.player.name}
                  accentColor="#2DD4BF"
                  className="h-14 w-14 shrink-0 rounded-xl border sm:h-16 sm:w-16"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-display truncate text-sm font-bold text-[#F2EFE9]">
                      {state.player.name}
                    </h4>
                    <span className="shrink-0 text-[11px] font-semibold text-[#2DD4BF]">
                      {playerRealm.shortName} Niv.{state.player.realmLevel}
                    </span>
                  </div>
                  <div className="mt-1.5 space-y-1">
                    <div>
                      <div className="font-mono-tabular flex justify-between text-[11px] text-[#FCA5A5]">
                        <span>PV</span>
                        <span>
                          {state.player.stats.hp} / {state.player.stats.maxHp}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#182023]">
                        <div
                          className="h-full bg-[#DC2626] transition-all duration-200"
                          style={{ width: `${pHpPct}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="font-mono-tabular flex justify-between text-[11px] text-[#2DD4BF]">
                        <span>Qi</span>
                        <span>
                          {state.player.stats.qi} / {state.player.stats.maxQi}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#182023]">
                        <div
                          className="h-full bg-[#2DD4BF] transition-all duration-200"
                          style={{ width: `${pQiPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Adversaire avec illustration monstre ou rival */}
              <div
                className={`flex items-center gap-3 rounded-2xl border bg-[#0A0D0E]/90 p-2.5 transition-transform duration-200 sm:p-3 ${enemyMotionClass}`}
              >
                <EnemyArtwork2D
                  name={combat.enemy.name}
                  isNpc={Boolean(combat.enemy.isNpcId)}
                  realmIndex={combat.enemy.realmIndex}
                  accentColor={combat.enemy.robeColor || '#DC2626'}
                  className="h-14 w-14 shrink-0 rounded-xl sm:h-16 sm:w-16"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-display truncate text-sm font-bold text-[#F2EFE9]">
                      {combat.enemy.name}
                    </h4>
                    <span className="shrink-0 text-[11px] font-semibold text-[#D4AF37]">
                      {enemyRealm.shortName} Niv.{combat.enemy.realmLevel}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px]" style={{ color: ELEMENT_COLORS[combat.enemy.element] }}>
                    Élément : {ELEMENT_LABELS[combat.enemy.element]}
                  </div>
                  <div className="mt-1.5">
                    <div className="font-mono-tabular flex justify-between text-[11px] text-[#FCA5A5]">
                      <span>PV Ennemi</span>
                      <span>
                        {combat.enemy.hp} / {combat.enemy.maxHp}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#182023]">
                      <div
                        className="h-full bg-[#D97706] transition-all duration-200"
                        style={{ width: `${eHpPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Journal + Contrôles tactiles en zone pouce */}
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-3.5 pb-safe xianxia-scroll sm:p-4">
          <div className="max-h-28 overflow-y-auto rounded-xl border border-[#F2EFE9]/10 bg-[#12181A] p-3 text-xs leading-relaxed text-[#9CA6A8] xianxia-scroll">
            {combat.logs.slice(-6).map((line, i, arr) => (
              <div key={i} className={i === arr.length - 1 ? 'font-medium text-[#F2EFE9]' : ''}>
                {line}
              </div>
            ))}
          </div>

          {combat.finished ? (
            <div className="flex flex-col gap-3 rounded-2xl border border-[#D4AF37]/30 bg-[#12181A] p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-semibold text-[#D4AF37]">
                {combat.victory
                  ? 'Victoire ! Les récompenses ont été ajoutées.'
                  : combat.fled
                    ? 'Vous avez rompu le combat.'
                    : 'Combat terminé.'}
              </span>
              <button
                type="button"
                onClick={onCloseFinishedCombat}
                className="min-h-[48px] rounded-xl border border-[#D4AF37] bg-[#D4AF37] px-5 text-xs font-bold text-[#0A0D0E] active:scale-[0.98]"
              >
                Fermer & Continuer
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <button
                  type="button"
                  onClick={() => onCombatAction({ type: 'attaquer' })}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#DC2626]/65 bg-[#2A1114] px-3 text-xs font-semibold text-[#F2EFE9] active:scale-[0.97] hover:bg-[#3F181C]"
                >
                  <Swords className="h-4 w-4 text-[#FCA5A5]" />
                  <span>Attaquer</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCombatAction({ type: 'defendre' })}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#2DD4BF]/50 bg-[#102629] px-3 text-xs font-semibold text-[#F2EFE9] active:scale-[0.97] hover:bg-[#17363A]"
                >
                  <Shield className="h-4 w-4 text-[#2DD4BF]" />
                  <span>Défendre</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCombatAction({ type: 'esquiver' })}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/45 bg-[#1A1A14] px-3 text-xs font-semibold text-[#F2EFE9] active:scale-[0.97] hover:bg-[#29271C]"
                >
                  <Wind className="h-4 w-4 text-[#D4AF37]" />
                  <span>Esquiver</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCombatAction({ type: 'fuir' })}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#F2EFE9]/20 bg-[#12181A] px-3 text-xs font-semibold text-[#9CA6A8] active:scale-[0.97] hover:text-[#F2EFE9]"
                >
                  <Footprints className="h-4 w-4" />
                  <span>Fuir</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {state.techniques
                  .map((lt) => getTechniqueById(lt.techniqueId))
                  .filter(
                    (t) =>
                      t &&
                      t.category !== 'respiration' &&
                      t.category !== 'detection' &&
                      t.category !== 'dissimulation' &&
                      t.category !== 'renforcement' &&
                      t.category !== 'vol_epee'
                  )
                  .slice(0, 4)
                  .map((tech) => (
                    <button
                      key={tech!.id}
                      type="button"
                      disabled={state.player.stats.qi < tech!.qiCost}
                      onClick={() =>
                        onCombatAction({ type: 'technique', techniqueId: tech!.id })
                      }
                      className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#2DD4BF]/35 bg-[#0D1E21] px-3 text-xs text-[#2DD4BF] active:scale-[0.97] disabled:opacity-40"
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      <span className="whitespace-nowrap">
                        {tech!.name} ({tech!.qiCost} Qi)
                      </span>
                    </button>
                  ))}

                {state.inventory
                  .filter((e) => {
                    const def = getItemById(e.itemId);
                    return (
                      def &&
                      ((def.pillEffect && (def.pillEffect.restoreHp || def.pillEffect.restoreQi)) ||
                        (def.talismanEffect &&
                          ['offensif', 'defensif', 'fuite'].includes(def.talismanEffect.subtype)))
                    );
                  })
                  .slice(0, 4)
                  .map((entry) => {
                    const def = getItemById(entry.itemId)!;
                    const isPill = Boolean(def.pillEffect);
                    return (
                      <button
                        key={`${entry.itemId}_${entry.quality}`}
                        type="button"
                        onClick={() =>
                          onCombatAction(
                            isPill
                              ? { type: 'pilule', itemId: def.id }
                              : { type: 'talisman', itemId: def.id }
                          )
                        }
                        className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/35 bg-[#1C1A12] px-3 text-xs text-[#D4AF37] active:scale-[0.97]"
                      >
                        {isPill ? (
                          <FlaskConical className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <ScrollText className="h-3.5 w-3.5 shrink-0" />
                        )}
                        <span className="whitespace-nowrap">
                          {def.name} ×{entry.quantity}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
