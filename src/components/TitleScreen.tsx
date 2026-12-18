import React, { useRef, useState } from 'react';
import { Play, Sparkles, Upload, Volume2, VolumeX } from 'lucide-react';
import { SaveSlotRecord } from '../systems/saveDb';
import { OfflineIndicator } from './OfflineIndicator';
import { PWAInstallButton } from './PWAInstallButton';
import { SceneArtwork2D } from './illustrations/SceneArtwork2D';

interface TitleScreenProps {
  autosave: SaveSlotRecord | null;
  muted: boolean;
  onToggleMute: () => void;
  onStartNew: () => void;
  onResumeAutosave: () => void;
  onImportJson: (jsonText: string) => string | null;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  autosave,
  muted,
  onToggleMute,
  onStartNew,
  onResumeAutosave,
  onImportJson,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const err = onImportJson(String(reader.result || ''));
      setImportError(err);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="relative flex min-h-dvh w-full flex-col justify-between overflow-hidden bg-[#0A0D0E] px-4 py-5 pt-safe pb-safe sm:p-8">
      <SceneArtwork2D
        sceneId="secte_map"
        alt="Montagnes de la Secte Immortelle"
        priority
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />
      <div className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#0A0D0E]/90 via-[#0A0D0E]/80 to-[#0A0D0E]/96 sm:bg-gradient-to-r sm:from-[#0A0D0E]/95 sm:via-[#0A0D0E]/82 sm:to-[#0A0D0E]/55" />

      {/* Barre supérieure mobile-first */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#D4AF37]">
          Chroniques Xianxia · Hors-Ligne
        </span>
        <div className="flex items-center gap-2">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={onToggleMute}
            className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#F2EFE9]/15 bg-[#0A0D0E]/90 px-3 text-xs font-medium text-[#F2EFE9] transition hover:border-[#D4AF37]/50"
            aria-label={muted ? 'Activer le son' : 'Couper le son'}
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-[#9CA6A8]" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#2DD4BF]" />
            )}
            <span className="hidden whitespace-nowrap sm:inline">
              {muted ? 'Son coupé' : 'Son actif'}
            </span>
          </button>
        </div>
      </div>

      {/* Bloc central */}
      <div className="relative z-10 my-auto w-full max-w-xl py-6">
        <OfflineIndicator className="mb-4 rounded-xl" />

        <div className="mb-4 flex items-center gap-3.5">
          <svg viewBox="0 0 64 64" className="h-14 w-14 shrink-0" aria-hidden="true">
            <circle cx="32" cy="32" r="29" fill="#0A0D0E" stroke="#D4AF37" strokeWidth="1.5" />
            <circle
              cx="32"
              cy="32"
              r="22"
              fill="none"
              stroke="#2DD4BF"
              strokeWidth="1"
              strokeDasharray="4 3"
            />
            <path
              d="M32 14 L32 50 M18 26 L46 26 M22 38 Q32 30 42 38"
              stroke="#F2EFE9"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
              Cinq Voies · Dix Royaumes · Douze Lieux
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold tracking-wide text-[#F2EFE9] sm:text-5xl">
              Monde de la Cultivation
            </h1>
          </div>
        </div>

        <p className="mb-6 max-w-lg text-sm leading-relaxed text-[#D0D7D5] sm:text-base">
          Explorez la carte illustrée de votre secte sur mobile ou ordinateur, cultivez votre Qi, forgez vos artefacts et affrontez les tribulations célestes même sans connexion.
        </p>

        <div className="flex flex-col gap-3 sm:max-w-sm">
          {autosave && (
            <button
              type="button"
              onClick={onResumeAutosave}
              className="flex min-h-[54px] items-center justify-between rounded-2xl border border-[#2DD4BF]/55 bg-[#0F2426]/95 px-5 py-3 text-left text-[#F2EFE9] transition active:scale-[0.99] hover:border-[#2DD4BF] hover:bg-[#133134]"
            >
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-[#2DD4BF]">
                  <Play className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap">Reprendre la Cultivation</span>
                </div>
                <p className="font-mono-tabular mt-0.5 text-xs text-[#9CA6A8]">
                  {autosave.playerName} · {autosave.realmName}
                </p>
              </div>
            </button>
          )}

          <button
            type="button"
            onClick={onStartNew}
            className="flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl border border-[#D4AF37]/60 bg-[#D4AF37] px-5 py-3 text-sm font-bold tracking-wide text-[#0A0D0E] transition active:scale-[0.99] hover:bg-[#E2C04F]"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">Nouvelle Destinée</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-[#F2EFE9]/20 bg-[#12181A]/95 px-4 py-2.5 text-xs font-medium text-[#F2EFE9] transition active:scale-[0.99] hover:border-[#D4AF37]/50"
          >
            <Upload className="h-4 w-4 shrink-0 text-[#D4AF37]" />
            <span className="whitespace-nowrap">Importer Sauvegarde JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />

          {importError && (
            <p className="rounded-xl border border-[#DC2626]/50 bg-[#2A0E12]/95 px-3 py-2 text-xs text-[#FCA5A5]">
              {importError}
            </p>
          )}
        </div>
      </div>

      {/* Pied de page */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9CA6A8]">
        <span>Navigation tactile 2D · Zéro latence</span>
        <span className="font-mono-tabular">PWA Hors-Ligne · IndexedDB</span>
      </div>
    </div>
  );
};
