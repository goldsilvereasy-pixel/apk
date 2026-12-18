import { RealmDef } from '../types/game';

export const REALMS: RealmDef[] = [
  {
    index: 0,
    id: 'raffinement_qi',
    name: 'Raffinement du Qi',
    shortName: 'Raff. Qi',
    lifespanYears: 95,
    tribulationsRequired: 0,
    baseQiNeeded: 80,
    statMultiplier: 1,
    color: '#9CA6A8',
    description:
      'Éveil des méridiens et absorption initiale du Qi spirituel du ciel et de la terre.',
  },
  {
    index: 1,
    id: 'etablissement_fondations',
    name: 'Établissement des Fondations',
    shortName: 'Fondations',
    lifespanYears: 200,
    tribulationsRequired: 0,
    baseQiNeeded: 620,
    statMultiplier: 2.6,
    color: '#38BDF8',
    description:
      'Condensation du Qi gazeux en mer spirituelle liquide, véritable seuil du monde immortel.',
  },
  {
    index: 2,
    id: 'noyau_or',
    name: "Noyau d'Or",
    shortName: "Noyau d'Or",
    lifespanYears: 500,
    tribulationsRequired: 0,
    baseQiNeeded: 2800,
    statMultiplier: 6.2,
    color: '#F59E0B',
    description:
      'Cristallisation d’un Noyau d’Or immortel dans le dantian permettant le vol à l’épée prolongé.',
  },
  {
    index: 3,
    id: 'ame_naissante',
    name: 'Âme Naissante',
    shortName: 'Âme Naissante',
    lifespanYears: 1200,
    tribulationsRequired: 0,
    baseQiNeeded: 11500,
    statMultiplier: 14,
    color: '#2DD4BF',
    description:
      'Éclosion de l’esprit primordial capable de survivre même à la destruction de l’enveloppe charnelle.',
  },
  {
    index: 4,
    id: 'accomplissement_divin',
    name: 'Accomplissement Divin',
    shortName: 'Accompl. Divin',
    lifespanYears: 3000,
    tribulationsRequired: 0,
    baseQiNeeded: 46000,
    statMultiplier: 32,
    color: '#A78BFA',
    description:
      'Communion directe avec les lois élémentaires du monde et projection de sens spirituel sur des lieues.',
  },
  {
    index: 5,
    id: 'raffinement_vide',
    name: 'Raffinement du Vide',
    shortName: 'Raff. Vide',
    lifespanYears: 8000,
    tribulationsRequired: 0,
    baseQiNeeded: 175000,
    statMultiplier: 74,
    color: '#C084FC',
    description:
      'Harmonisation du corps et du Vide primordial ; chaque geste plie la trame spatiale.',
  },
  {
    index: 6,
    id: 'royaume_tribulation',
    name: 'Royaume de la Tribulation',
    shortName: 'Tribulation',
    lifespanYears: 20000,
    tribulationsRequired: 1,
    baseQiNeeded: 640000,
    statMultiplier: 165,
    color: '#F97316',
    description:
      'L’éveil de la foudre céleste teste la légitimité du cultivateur devant les Cieux.',
  },
  {
    index: 7,
    id: 'royaume_saints',
    name: 'Royaume des Saints',
    shortName: 'Saints',
    lifespanYears: 60000,
    tribulationsRequired: 2,
    baseQiNeeded: 2400000,
    statMultiplier: 380,
    color: '#EAB308',
    description:
      'Statut des Maîtres de Pics : une parole ébranle les montagnes et sanctifie un territoire.',
  },
  {
    index: 8,
    id: 'royaume_rois',
    name: 'Royaume des Rois',
    shortName: 'Rois',
    lifespanYears: 180000,
    tribulationsRequired: 4,
    baseQiNeeded: 9500000,
    statMultiplier: 880,
    color: '#EF4444',
    description:
      'Souveraineté sur les lois célestes ; quatre foudres de tribulation doivent être surmontées.',
  },
  {
    index: 9,
    id: 'royaume_empereurs',
    name: 'Royaume des Empereurs',
    shortName: 'Empereurs',
    lifespanYears: 1000000,
    tribulationsRequired: 9,
    baseQiNeeded: 42000000,
    statMultiplier: 2200,
    color: '#D4AF37',
    description:
      'Sommet absolu du monde mortel, couronné après neuf tribulations célestes.',
  },
];

export interface BottleneckRule {
  isBottleneck: boolean;
  label?: string;
  requiredPillId?: string;
  requiredMinControl?: number;
  baseSuccessRate: number; // 0..1
}

/**
 * Calcul non-linéaire du Qi requis pour le niveau suivant (jamais un simple x2).
 */
export function getQiRequiredForLevel(realmIndex: number, level: number): number {
  const realm = REALMS[Math.min(REALMS.length - 1, Math.max(0, realmIndex))];
  // Courbe progressive avec paliers marqués aux goulots (niveaux 3, 7 et 9)
  const levelCurve = Math.pow(1.48, level - 1);
  const bottleneckFactor =
    level === 3 ? 1.35 : level === 7 ? 1.65 : level === 9 ? 2.15 : 1;
  return Math.round(realm.baseQiNeeded * levelCurve * bottleneckFactor);
}

export function getBottleneckRule(
  realmIndex: number,
  level: number
): BottleneckRule {
  if (realmIndex === 0 && level === 3) {
    return {
      isBottleneck: true,
      label: 'Goulot du 3e niveau du Raffinement du Qi',
      baseSuccessRate: 0.78,
    };
  }
  if (realmIndex === 0 && level === 7) {
    return {
      isBottleneck: true,
      label: 'Goulot majeur du 7e niveau (Ouverture des méridiens profonds)',
      requiredPillId: 'pilule_raffinement_qi',
      baseSuccessRate: 0.65,
    };
  }
  if (level === 9) {
    const nextRealm = REALMS[realmIndex + 1];
    const requiredPillId =
      realmIndex === 0
        ? 'pilule_fondation'
        : realmIndex >= 1
          ? 'pilule_percee'
          : undefined;
    return {
      isBottleneck: true,
      label: nextRealm
        ? `Grande Percée vers ${nextRealm.name}`
        : 'Apothéose Impériale',
      requiredPillId,
      requiredMinControl: 12 + realmIndex * 18,
      baseSuccessRate: Math.max(0.28, 0.72 - realmIndex * 0.05),
    };
  }
  if (level === 4 || level === 6) {
    return {
      isBottleneck: false,
      baseSuccessRate: Math.max(0.55, 0.94 - realmIndex * 0.03),
    };
  }
  return {
    isBottleneck: false,
    baseSuccessRate: 0.98,
  };
}
