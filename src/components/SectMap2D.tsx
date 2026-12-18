import React from 'react';
import { Compass, MapPin, Users } from 'lucide-react';
import { SECT_LOCATIONS, SectLocationDef } from '../data/sectLocations';
import { getSectById } from '../data/pathsAndSects';
import { GameState, SectLocationId } from '../types/game';
import { SceneArtwork2D } from './illustrations/SceneArtwork2D';

interface SectMap2DProps {
  state: GameState;
  onSelectLocation: (loc: SectLocationDef) => void;
}

export const SectMap2D: React.FC<SectMap2DProps> = ({ state, onSelectLocation }) => {
  const sect = getSectById(state.player.sectId);
  const activeLocId: SectLocationId = state.currentSectLocationId || 'chambre_cultivation';

  const countNpcsForLocation = (loc: SectLocationDef): number =>
    state.npcs.filter((n) => n.alive && n.regionId === loc.linkedRegionId).length;

  return (
    <div className="space-y-4">
      {/* En-tête de la carte de secte */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#D4AF37]/25 bg-[#12181A] px-4 py-3">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
            Carte Générale de la Secte
          </p>
          <h2 className="font-display truncate text-lg font-bold text-[#F2EFE9] sm:text-2xl">
            {sect.name}
          </h2>
          <p className="mt-0.5 text-xs text-[#9CA6A8]">
            Touchez un repère ou une carte illustrée pour explorer un lieu.
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-xl border border-[#2DD4BF]/35 bg-[#0D2124] px-3 py-2 text-xs font-medium text-[#2DD4BF]">
          <Compass className="h-4 w-4 shrink-0" />
          <span>12 Lieux</span>
        </div>
      </div>

      {/* Carte illustrée interactive mobile & desktop */}
      <div className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/35 bg-[#0A0D0E]">
        <div className="relative aspect-[4/3] min-h-[260px] w-full sm:aspect-[16/9]">
          <SceneArtwork2D
            sceneId="secte_map"
            alt={`Carte générale de ${sect.name}`}
            priority
            className="h-full w-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0D0E]/85 via-[#0A0D0E]/20 to-[#0A0D0E]/45" />

          {/* Marqueurs tactiles sur la carte */}
          {SECT_LOCATIONS.map((loc) => {
            const isCurrent = loc.id === activeLocId;
            const npcCount = countNpcsForLocation(loc);

            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => onSelectLocation(loc)}
                aria-label={`Aller à ${loc.name}`}
                style={{
                  left: `${loc.mapCoords.x}%`,
                  top: `${loc.mapCoords.y}%`,
                }}
                className={`group absolute flex min-h-[44px] min-w-[44px] -translate-x-1/2 -translate-y-1/2 items-center justify-center transition-transform active:scale-95 hover:z-20 hover:scale-105 ${
                  isCurrent ? 'z-20' : 'z-10'
                }`}
              >
                <div
                  className={`flex items-center gap-1 rounded-xl border px-2 py-1 text-left shadow-lg transition ${
                    isCurrent
                      ? 'border-[#2DD4BF] bg-[#0D2A2E]/95 text-[#2DD4BF]'
                      : 'border-[#D4AF37]/65 bg-[#0A0D0E]/90 text-[#F2EFE9] group-hover:border-[#D4AF37] group-hover:bg-[#191E20]'
                  }`}
                >
                  <MapPin
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isCurrent ? 'text-[#2DD4BF]' : 'text-[#D4AF37]'
                    }`}
                  />
                  <span className="hidden whitespace-nowrap text-[11px] font-semibold md:inline">
                    {loc.name}
                  </span>
                  {npcCount > 0 && (
                    <span className="font-mono-tabular hidden text-[10px] text-[#9CA6A8] lg:inline">
                      · {npcCount}
                    </span>
                  )}
                </div>
              </button>
            );
          })}

          <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-[#D7DEDC] sm:hidden">
            <span>Position : {SECT_LOCATIONS.find((l) => l.id === activeLocId)?.name}</span>
            <span className="text-[#D4AF37]">Touchez un pic ↑</span>
          </div>
        </div>
      </div>

      {/* Cartes illustrées de tous les lieux pour accès tactile rapide */}
      <div>
        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#9CA6A8]">
          Lieux de la Secte
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SECT_LOCATIONS.map((loc) => {
            const isCurrent = loc.id === activeLocId;
            const npcCount = countNpcsForLocation(loc);

            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => onSelectLocation(loc)}
                className={`flex min-h-[104px] overflow-hidden rounded-2xl border text-left transition active:scale-[0.99] ${
                  isCurrent
                    ? 'border-[#2DD4BF] bg-[#102629]'
                    : 'border-[#F2EFE9]/12 bg-[#12181A] hover:border-[#D4AF37]/60 hover:bg-[#171E21]'
                }`}
              >
                <SceneArtwork2D
                  sceneId={loc.id}
                  alt={loc.name}
                  className="h-auto w-24 shrink-0 border-r border-[#F2EFE9]/10 sm:w-28"
                />

                <div className="flex min-w-0 flex-1 flex-col justify-between p-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                        {loc.categoryLabel}
                      </span>
                      {isCurrent && (
                        <span className="shrink-0 text-[10px] font-bold text-[#2DD4BF]">
                          Ici
                        </span>
                      )}
                    </div>
                    <h4 className="font-display mt-0.5 truncate text-sm font-bold text-[#F2EFE9]">
                      {loc.name}
                    </h4>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#9CA6A8]">{loc.subtitle}</p>
                  </div>

                  <div className="mt-2 flex items-center justify-between border-t border-[#F2EFE9]/10 pt-1.5 text-[11px] text-[#9CA6A8]">
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3 text-[#2DD4BF]" />
                      <span className="font-mono-tabular">
                        {npcCount} PNJ
                      </span>
                    </span>
                    <span className="font-semibold text-[#D4AF37]">Entrer →</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
