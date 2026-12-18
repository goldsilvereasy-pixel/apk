import React, { useState } from 'react';
import { ArrowLeft, Compass, RefreshCw, Sparkles, User } from 'lucide-react';
import { ELEMENT_COLORS, ELEMENT_LABELS } from '../data/config';
import { CULTIVATION_PATHS, getSectById } from '../data/pathsAndSects';
import {
  generateRandomSpiritualRoot,
  generateRandomTalent,
} from '../systems/characterGen';
import {
  CultivationPathId,
  GenderType,
  SpiritualRoot,
  TalentInfo,
} from '../types/game';
import { PortraitArtwork2D, SceneArtwork2D } from './illustrations/SceneArtwork2D';

interface CharacterCreationProps {
  onBack: () => void;
  onConfirm: (params: {
    name: string;
    gender: GenderType;
    pathId: CultivationPathId;
    root: SpiritualRoot;
    talent: TalentInfo;
  }) => void;
}

export const CharacterCreation: React.FC<CharacterCreationProps> = ({
  onBack,
  onConfirm,
}) => {
  const [name, setName] = useState('Lin Feng');
  const [gender, setGender] = useState<GenderType>('homme');
  const [pathId, setPathId] = useState<CultivationPathId>('taoiste');
  const [root, setRoot] = useState<SpiritualRoot>(() => generateRandomSpiritualRoot());
  const [talent, setTalent] = useState<TalentInfo>(() => generateRandomTalent());

  const selectedPath =
    CULTIVATION_PATHS.find((p) => p.id === pathId) || CULTIVATION_PATHS[1];
  const sect = getSectById(selectedPath.sectId);

  return (
    <div className="relative min-h-dvh w-full bg-[#0A0D0E] px-3 py-4 pt-safe pb-24 sm:p-6">
      <SceneArtwork2D
        sceneId="chambre_cultivation"
        alt="Chambre de Cultivation"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-25"
      />
      <div className="pointer-events-none fixed inset-0 z-0 bg-[#0A0D0E]/75" />

      <div className="relative z-10 mx-auto max-w-5xl space-y-4">
        {/* En-tête */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/25 bg-[#0A0D0E]/95 px-3.5 py-2.5">
          <button
            type="button"
            onClick={onBack}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#F2EFE9]/15 bg-[#12181A] px-3 text-xs font-medium text-[#F2EFE9] transition hover:border-[#D4AF37]/50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Retour</span>
          </button>
          <div className="min-w-0 flex-1 text-right sm:text-left">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
              Éveil Spirituel
            </p>
            <h2 className="font-display truncate text-base font-bold text-[#F2EFE9] sm:text-xl">
              Forger Votre Destinée
            </h2>
          </div>
        </div>

        {/* Aperçu portrait en tête sur mobile, colonne droite sur desktop */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl border border-[#D4AF37]/25 bg-[#0A0D0E]/95 p-4 lg:order-2 lg:col-span-4">
            <div className="flex items-center gap-4 lg:block lg:space-y-3">
              <PortraitArtwork2D
                gender={gender}
                name={name || 'Lin Feng'}
                accentColor={sect.accentColor}
                className="h-24 w-24 shrink-0 rounded-2xl border-2 lg:mx-auto lg:h-auto lg:aspect-square lg:w-full lg:max-w-[240px]"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1 font-semibold text-[#D4AF37]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Portrait du Disciple</span>
                  </span>
                  <span className="capitalize text-[#9CA6A8]">
                    {gender === 'femme' ? 'Femme' : 'Homme'}
                  </span>
                </div>
                <div className="font-display mt-1 truncate text-lg font-bold text-[#F2EFE9]">
                  {name.trim() || 'Lin Feng'}
                </div>
                <div className="text-xs font-medium text-[#2DD4BF]">{sect.name}</div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9CA6A8]">
                  {selectedPath.visualIdentity}
                </p>
              </div>
            </div>
            <div className="mt-3 border-t border-[#F2EFE9]/10 pt-2.5 text-[11px] text-[#9CA6A8]">
              16 ans · Corvéable · Condensation du Qi (Niv.1)
            </div>
          </div>

          {/* Formulaire principal */}
          <div className="flex flex-col gap-4 rounded-2xl border border-[#D4AF37]/25 bg-[#0A0D0E]/95 p-4 sm:p-5 lg:order-1 lg:col-span-8">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <label
                  htmlFor="cultivator-name"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9CA6A8]"
                >
                  Nom du Cultivateur
                </label>
                <input
                  id="cultivator-name"
                  type="text"
                  maxLength={24}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Entrez votre nom taoïste..."
                  className="min-h-[46px] w-full rounded-xl border border-[#F2EFE9]/20 bg-[#12181A] px-3.5 py-2.5 text-sm text-[#F2EFE9] outline-none transition focus:border-[#2DD4BF]"
                />
              </div>

              <div className="sm:col-span-5">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9CA6A8]">
                  Sexe & Portrait
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGender('homme')}
                    className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition ${
                      gender === 'homme'
                        ? 'border-[#2DD4BF] bg-[#132C2F] text-[#2DD4BF]'
                        : 'border-[#F2EFE9]/15 bg-[#12181A] text-[#9CA6A8]'
                    }`}
                  >
                    <User className="h-4 w-4" />
                    <span>Homme</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGender('femme')}
                    className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition ${
                      gender === 'femme'
                        ? 'border-[#2DD4BF] bg-[#132C2F] text-[#2DD4BF]'
                        : 'border-[#F2EFE9]/15 bg-[#12181A] text-[#9CA6A8]'
                    }`}
                  >
                    <User className="h-4 w-4" />
                    <span>Femme</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 5 Voies de Cultivation */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#9CA6A8]">
                1. Choisir une Voie & Secte Fondatrice
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {CULTIVATION_PATHS.map((p) => {
                  const active = p.id === pathId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPathId(p.id)}
                      className={`min-h-[48px] rounded-xl border px-3 py-2 text-left transition ${
                        active
                          ? 'border-[#2DD4BF] bg-[#132C2F] text-[#F2EFE9]'
                          : 'border-[#F2EFE9]/10 bg-[#12181A] text-[#9CA6A8] hover:border-[#D4AF37]/40 hover:text-[#F2EFE9]'
                      }`}
                    >
                      <div className="text-xs font-bold leading-tight">
                        {p.name.replace('Cultivateur ', '')}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 rounded-xl border border-[#F2EFE9]/10 bg-[#12181A] p-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#F2EFE9]">
                    {selectedPath.name}
                  </h3>
                  <span className="text-xs font-medium text-[#D4AF37]">
                    {sect.name} · « {sect.motto} »
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9CA6A8]">
                  {selectedPath.philosophy}
                </p>
                <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                  <div>
                    <span className="font-semibold text-[#2DD4BF]">Avantages</span>
                    <ul className="mt-1 space-y-1 text-[#F2EFE9]/90">
                      {selectedPath.advantages.map((a) => (
                        <li key={a}>· {a}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <span className="font-semibold text-[#FCA5A5]">Inconvénients</span>
                    <ul className="mt-1 space-y-1 text-[#9CA6A8]">
                      {selectedPath.disadvantages.map((d) => (
                        <li key={d}>· {d}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Racine Spirituelle & Talent */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#F2EFE9]/10 bg-[#12181A] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#9CA6A8]">
                    2. Racine Spirituelle
                  </span>
                  <button
                    type="button"
                    onClick={() => setRoot(generateRandomSpiritualRoot())}
                    className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#0A0D0E] px-3 text-xs text-[#D4AF37] transition hover:bg-[#1A2022]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Relancer</span>
                  </button>
                </div>
                <div className="mt-2">
                  <div
                    className={`text-sm font-bold ${
                      root.isCelestial ? 'text-[#D4AF37]' : 'text-[#2DD4BF]'
                    }`}
                  >
                    {root.name}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                    {root.elements.map((el) => (
                      <span
                        key={el}
                        style={{ color: ELEMENT_COLORS[el] || '#F2EFE9' }}
                        className="font-medium"
                      >
                        {ELEMENT_LABELS[el]}
                      </span>
                    ))}
                    <span className="text-[#9CA6A8]">
                      · {root.elements.length} élément{root.elements.length > 1 ? 's' : ''}
                    </span>
                  </div>
                  <p className="font-mono-tabular mt-1.5 text-xs text-[#F2EFE9]">
                    Absorption : {root.qiPerClickBase} Qi/clic · ×{root.qiRateMultiplier}
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-[#9CA6A8]">
                    {root.description}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#F2EFE9]/10 bg-[#12181A] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#9CA6A8]">
                    3. Talent Naturel
                  </span>
                  <button
                    type="button"
                    onClick={() => setTalent(generateRandomTalent())}
                    className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#0A0D0E] px-3 text-xs text-[#D4AF37] transition hover:bg-[#1A2022]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Relancer</span>
                  </button>
                </div>
                <div className="mt-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-bold text-[#F2EFE9]">{talent.label}</span>
                    <span className="font-mono-tabular text-xs font-semibold text-[#D4AF37]">
                      Score {talent.score}/100
                    </span>
                  </div>
                  <p className="font-mono-tabular mt-1.5 text-xs text-[#F2EFE9]">
                    Apprentissage ×{talent.learningSpeed.toFixed(2)} · Artisanat +
                    {Math.round(talent.craftBonus * 100)} %
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-[#9CA6A8]">
                    {talent.description}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onConfirm({
                  name: name.trim() || 'Lin Feng',
                  gender,
                  pathId,
                  root,
                  talent,
                })
              }
              className="hidden min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-[#D4AF37] bg-[#D4AF37] px-6 py-3 text-sm font-bold tracking-wide text-[#0A0D0E] transition hover:bg-[#E2C04F] sm:flex"
            >
              <Compass className="h-4 w-4" />
              <span>Entrer dans la Chambre de Cultivation</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bouton CTA collé en zone pouce sur mobile */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#D4AF37]/25 bg-[#0A0D0E]/95 p-3 pb-safe backdrop-blur-md sm:hidden">
        <button
          type="button"
          onClick={() =>
            onConfirm({
              name: name.trim() || 'Lin Feng',
              gender,
              pathId,
              root,
              talent,
            })
          }
          className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[#D4AF37] px-5 text-sm font-bold text-[#0A0D0E] active:scale-[0.98]"
        >
          <Compass className="h-4 w-4" />
          <span>Entrer dans la Secte</span>
        </button>
      </div>
    </div>
  );
};
