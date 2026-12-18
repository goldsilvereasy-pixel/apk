import React, { useEffect, useState } from 'react';
import { Download, RotateCcw, Save, ShieldAlert, Skull, Trash2 } from 'lucide-react';
import { REALMS } from '../data/realms';
import {
  deleteSaveSlot,
  exportSaveAsJson,
  listSaveSlots,
  SaveSlotRecord,
} from '../systems/saveDb';
import { GameState, NarrativeChoice, NarrativeEvent, NPC } from '../types/game';
import { OfflineIndicator } from './OfflineIndicator';
import { PWAInstallButton } from './PWAInstallButton';
import { NpcPortrait2D } from './illustrations/SceneArtwork2D';

interface NarrativeModalProps {
  state: GameState;
  pauseOpen: boolean;
  selectedNpc: NPC | null;
  onClosePause: () => void;
  onResolveEvent: (choice: NarrativeChoice) => void;
  onCloseNpcDialog: () => void;
  onNpcAction: (npcId: string, action: 'discuter' | 'cadeau' | 'duel' | 'vol' | 'agression') => void;
  onManualSave: (slotKey: string, label: string) => Promise<void>;
  onLoadSlot: (slotKey: string) => Promise<void>;
  onReturnToTitle: () => void;
}

export const NarrativeModal: React.FC<NarrativeModalProps> = ({
  state,
  pauseOpen,
  selectedNpc,
  onClosePause,
  onResolveEvent,
  onCloseNpcDialog,
  onNpcAction,
  onManualSave,
  onLoadSlot,
  onReturnToTitle,
}) => {
  const [slots, setSlots] = useState<SaveSlotRecord[]>([]);
  const [slotNotice, setSlotNotice] = useState<string | null>(null);

  useEffect(() => {
    if (pauseOpen) {
      listSaveSlots().then(setSlots);
    }
  }, [pauseOpen]);

  const handleExport = () => {
    const json = exportSaveAsJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cultivation_${state.player.name.replace(/\s+/g, '_')}_an${state.calendar.year}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSlotNotice('Sauvegarde JSON téléchargée localement.');
  };

  // 1. Écran de Mort Définitive
  if (state.phase === 'DEAD' || !state.player.alive) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060809]/92 p-4">
        <div className="w-full max-w-md rounded-2xl border border-[#DC2626]/60 bg-[#0A0D0E] p-6 text-center">
          <Skull className="mx-auto mb-3 h-10 w-10 text-[#DC2626]" />
          <h2 className="font-display text-2xl font-bold text-[#F2EFE9]">
            Le Fil du Dao s’est Rompu
          </h2>
          <p className="mt-2 text-sm text-[#9CA6A8]">
            {state.player.name} s’est éteint à l’âge de {state.player.ageYears} ans au royaume{' '}
            {REALMS[state.player.realmIndex].name}. Sans Pilule de Résurrection Céleste, cette destinée est définitive.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onReturnToTitle}
              className="min-h-[48px] rounded-xl border border-[#D4AF37] bg-[#D4AF37] px-5 text-sm font-bold text-[#0A0D0E]"
            >
              Retour à l’Écran Titre (Nouvelle Vie)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Événement narratif interactif
  if (state.pendingEvent) {
    const evt: NarrativeEvent = state.pendingEvent;
    return (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#060809]/85 p-0 sm:items-center sm:p-4">
        <div className="w-full max-w-lg rounded-t-3xl border border-[#D4AF37]/40 bg-[#0A0D0E] p-5 pb-safe sm:rounded-2xl sm:p-6">
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#F2EFE9]/20 sm:hidden" />
          <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
            Événement · {evt.speaker}
          </p>
          <h2 className="font-display mt-1 text-xl font-bold text-[#F2EFE9]">
            {evt.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#9CA6A8]">
            {evt.description}
          </p>
          <div className="mt-5 flex flex-col gap-2.5">
            {evt.choices.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onResolveEvent(c)}
                className="min-h-[48px] rounded-xl border border-[#F2EFE9]/15 bg-[#12181A] px-4 py-2.5 text-left text-sm text-[#F2EFE9] transition active:scale-[0.99] hover:border-[#2DD4BF] hover:bg-[#14292B]"
              >
                <span className="font-mono-tabular mr-2 text-[#D4AF37]">{idx + 1}.</span>
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 3. Dialogue & Interactions directes avec un PNJ illustré
  if (selectedNpc) {
    const npcRealm = REALMS[selectedNpc.realmIndex];
    return (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#060809]/82 p-0 sm:items-center sm:p-4">
        <div className="w-full max-w-lg rounded-t-3xl border border-[#2DD4BF]/40 bg-[#0A0D0E] p-5 pb-safe animate-sheet-up sm:rounded-2xl sm:p-6">
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#F2EFE9]/20 sm:hidden" />
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <NpcPortrait2D
                name={selectedNpc.name}
                title={selectedNpc.title}
                realmIndex={selectedNpc.realmIndex}
                className="h-16 w-16 shrink-0 rounded-2xl"
              />
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#2DD4BF]">
                  {selectedNpc.title}
                </p>
                <h2 className="font-display mt-0.5 text-xl font-bold text-[#F2EFE9]">
                  {selectedNpc.name}
                </h2>
                <p className="mt-0.5 text-xs text-[#9CA6A8]">
                  {npcRealm.name} Niv.{selectedNpc.realmLevel} · {selectedNpc.personality}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onCloseNpcDialog}
              className="min-h-[44px] rounded-xl border border-[#F2EFE9]/20 bg-[#12181A] px-3.5 text-xs text-[#9CA6A8] hover:text-[#F2EFE9]"
            >
              Fermer
            </button>
          </div>

          <div className="font-mono-tabular mt-4 grid grid-cols-2 gap-2 rounded-xl border border-[#F2EFE9]/10 bg-[#12181A] p-3 text-xs sm:grid-cols-4">
            <div>Amitié : {selectedNpc.relations.amitie}</div>
            <div>Confiance : {selectedNpc.relations.confiance}</div>
            <div>Respect : {selectedNpc.relations.respect}</div>
            <div>Rivalité : {selectedNpc.relations.rivalite}</div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onNpcAction(selectedNpc.id, 'discuter')}
              className="min-h-[48px] rounded-xl border border-[#2DD4BF]/40 bg-[#102629] px-3 text-xs font-semibold text-[#F2EFE9] active:scale-[0.98] hover:bg-[#17363A]"
            >
              Échanger sur le Dao (+Amitié)
            </button>
            <button
              type="button"
              onClick={() => onNpcAction(selectedNpc.id, 'cadeau')}
              className="min-h-[48px] rounded-xl border border-[#D4AF37]/40 bg-[#1C1A12] px-3 text-xs font-semibold text-[#D4AF37] active:scale-[0.98] hover:bg-[#292517]"
            >
              Offrir 20 pierres (+Confiance)
            </button>
            <button
              type="button"
              onClick={() => onNpcAction(selectedNpc.id, 'duel')}
              className="min-h-[48px] rounded-xl border border-[#F2EFE9]/20 bg-[#12181A] px-3 text-xs font-semibold text-[#F2EFE9] active:scale-[0.98] hover:border-[#D4AF37]"
            >
              Proposer un Duel
            </button>
            <button
              type="button"
              onClick={() => onNpcAction(selectedNpc.id, 'vol')}
              className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-[#DC2626]/40 bg-[#211013] px-3 text-xs font-semibold text-[#FCA5A5] active:scale-[0.98] hover:bg-[#321519]"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Tenter un Vol Discret</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. Menu Pause & Gestion des Sauvegardes IndexedDB / JSON / PWA
  if (pauseOpen) {
    return (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#060809]/88 p-0 sm:items-center sm:p-4">
        <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-[#D4AF37]/35 bg-[#0A0D0E] p-5 pb-safe xianxia-scroll animate-sheet-up sm:rounded-2xl sm:p-6">
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#F2EFE9]/20 sm:hidden" />
          <div className="flex items-center justify-between gap-2 border-b border-[#F2EFE9]/10 pb-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
                Pause & Persistance Locale
              </p>
              <h2 className="font-display text-lg font-bold text-[#F2EFE9] sm:text-xl">
                Sauvegardes & Export JSON
              </h2>
            </div>
            <button
              type="button"
              onClick={onClosePause}
              className="min-h-[44px] rounded-xl border border-[#F2EFE9]/20 bg-[#12181A] px-4 text-xs font-semibold text-[#F2EFE9]"
            >
              Reprendre
            </button>
          </div>

          <OfflineIndicator className="mt-3 rounded-xl" />

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                const key = `slot_${Date.now()}`;
                await onManualSave(key, `${state.player.name} · An ${state.calendar.year}`);
                setSlots(await listSaveSlots());
                setSlotNotice('Nouvelle sauvegarde enregistrée dans IndexedDB.');
              }}
              className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#2DD4BF]/50 bg-[#102629] px-4 text-xs font-semibold text-[#2DD4BF]"
            >
              <Save className="h-4 w-4 shrink-0" />
              <span>Créer Sauvegarde</span>
            </button>

            <button
              type="button"
              onClick={handleExport}
              className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/50 bg-[#1C1A12] px-4 text-xs font-semibold text-[#D4AF37]"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span>Exporter JSON</span>
            </button>

            <PWAInstallButton className="rounded-xl" />

            <button
              type="button"
              onClick={onReturnToTitle}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#F2EFE9]/20 bg-[#12181A] px-4 text-xs text-[#9CA6A8] hover:text-[#F2EFE9]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Écran Titre</span>
            </button>
          </div>

          {slotNotice && (
            <p className="mt-3 text-xs text-[#2DD4BF]">{slotNotice}</p>
          )}

          <div className="mt-4 max-h-60 space-y-2 overflow-y-auto xianxia-scroll">
            {slots.length === 0 ? (
              <p className="text-xs text-[#9CA6A8]">Aucune sauvegarde enregistrée.</p>
            ) : (
              slots.map((s) => (
                <div
                  key={s.key}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F2EFE9]/10 bg-[#12181A] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-[#F2EFE9]">{s.label}</div>
                    <div className="font-mono-tabular text-[11px] text-[#9CA6A8]">
                      {s.playerName} · {s.realmName} · {new Date(s.savedAt).toLocaleString('fr-FR')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadSlot(s.key)}
                      className="min-h-[44px] rounded-xl border border-[#2DD4BF]/40 bg-[#0D1E21] px-3.5 text-xs font-semibold text-[#2DD4BF]"
                    >
                      Charger
                    </button>
                    {s.key !== 'autosave' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteSaveSlot(s.key);
                          setSlots(await listSaveSlots());
                        }}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DC2626]/40 bg-[#211013] text-[#FCA5A5]"
                        aria-label="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
};
