import { CultivationPathId, PeakDef, SectDef } from '../types/game';

export interface CultivationPathInfo {
  id: CultivationPathId;
  name: string;
  subtitle: string;
  philosophy: string;
  visualIdentity: string;
  advantages: string[];
  disadvantages: string[];
  sectId: string;
  starterWeaponId: string;
  robePrimary: string;
  robeSecondary: string;
  statBias: {
    attack: number;
    defense: number;
    qiControl: number;
    speed: number;
    physicalStrength: number;
    bodyResistance: number;
  };
}

export const CULTIVATION_PATHS: CultivationPathInfo[] = [
  {
    id: 'demoniaque',
    name: 'Cultivateur Démoniaque',
    subtitle: 'Voie de l’Éclipse Pourpre',
    philosophy:
      'Briser les chaînes morales et puiser la puissance brute dans le conflit, la peur et la domination.',
    visualIdentity:
      'Tunique d’encre noire brodée de fils pourpres, lame courbe sinistre et aura cramoisie.',
    advantages: [
      '+25 % de puissance d’attaque brute',
      'Missions de pillage et captures très lucratives',
      'Résistance mentale accrue face à l’intimidation',
    ],
    disadvantages: [
      'Tribulations célestes plus sévères',
      'Méfiance des sectes orthodoxes',
      'Rivalités fréquentes et trahisons plus probables',
    ],
    sectId: 'secte_lune_sang',
    starterWeaponId: 'sabre_fer_noir',
    robePrimary: '#1A0B0E',
    robeSecondary: '#B91C1C',
    statBias: {
      attack: 1.25,
      defense: 0.95,
      qiControl: 1.0,
      speed: 1.08,
      physicalStrength: 1.12,
      bodyResistance: 1.0,
    },
  },
  {
    id: 'taoiste',
    name: 'Cultivateur Taoïste',
    subtitle: 'Voie du Souffle Originel',
    philosophy:
      'Suivre le cours naturel du Dao, harmoniser le Yin et le Yang et maîtriser les lois élémentaires.',
    visualIdentity:
      'Robe céleste bleu nuit bordée de jade clair, chignon taoïste et chasse-mouche ou épée rituelle.',
    advantages: [
      '+20 % en Contrôle du Qi et Maîtrise des éléments',
      'Bonus naturel en Alchimie et Talismans',
      'Percées plus stables face aux goulots',
    ],
    disadvantages: [
      'Progression physique initiale plus modeste',
      'Dégâts bruts sans technique inférieurs aux voies martiales',
    ],
    sectId: 'secte_nuage_azur',
    starterWeaponId: 'epee_bois_pecier',
    robePrimary: '#112233',
    robeSecondary: '#2DD4BF',
    statBias: {
      attack: 0.95,
      defense: 1.02,
      qiControl: 1.22,
      speed: 1.02,
      physicalStrength: 0.9,
      bodyResistance: 0.96,
    },
  },
  {
    id: 'qi',
    name: 'Cultivateur du Qi',
    subtitle: 'Voie de la Mer Spirituelle',
    philosophy:
      'Dilater sans limite le réservoir du dantian afin d’écraser l’adversaire par un flux inépuisable.',
    visualIdentity:
      'Tunique cyan profond rehaussée d’or, ceinture de jade et sceaux de Qi orbitant autour des mains.',
    advantages: [
      '+25 % de Qi maximal et régénération rapide',
      'Absorption de Qi par méditation améliorée',
      'Coût réduit pour enchaîner plusieurs techniques',
    ],
    disadvantages: [
      'Constitution fragile au corps à corps si le Qi est épuisé',
      'Besoin accru en pilules de raffinement',
    ],
    sectId: 'secte_source_jade',
    starterWeaponId: 'baton_bambou_spirituel',
    robePrimary: '#0E292B',
    robeSecondary: '#D4AF37',
    statBias: {
      attack: 1.05,
      defense: 0.98,
      qiControl: 1.15,
      speed: 1.0,
      physicalStrength: 0.9,
      bodyResistance: 0.92,
    },
  },
  {
    id: 'epee',
    name: "Cultivateur de l'Épée",
    subtitle: 'Voie de la Lame Tranchante',
    philosophy:
      'Une seule épée pour fendre dix mille obstacles ; forger son intention martiale jusqu’au ciel.',
    visualIdentity:
      'Vêtement ajusté blanc cendré et ardoise, fourreau dorsal et épée spirituelle prête au dégainage.',
    advantages: [
      '+22 % en Vitesse, Réflexes et précision des frappes',
      'Accès privilégié au Vol à l’épée et aux techniques d’épée',
      'Dégâts critiques élevés en duel d’arène',
    ],
    disadvantages: [
      'Dépendance forte à la qualité de l’arme équipée',
      'Maîtrise d’alchimie plus lente à développer',
    ],
    sectId: 'secte_lame_celeste',
    starterWeaponId: 'epee_fer_spirituel',
    robePrimary: '#1E242B',
    robeSecondary: '#E2E8F0',
    statBias: {
      attack: 1.18,
      defense: 0.94,
      qiControl: 1.04,
      speed: 1.22,
      physicalStrength: 1.0,
      bodyResistance: 0.95,
    },
  },
  {
    id: 'corps',
    name: 'Cultivateur du Corps',
    subtitle: 'Voie du Titan d’Airain',
    philosophy:
      'Tremper les os, la chair et le sang sous la pression des montagnes jusqu’à devenir une arme vivante.',
    visualIdentity:
      'Tunique sans manche brun basalte avec brassards de fer, stature athlétique et lance ou gantelets.',
    advantages: [
      '+30 % de Points de vie, Force physique et Résistance corporelle',
      'Résiste bien mieux aux Tribulations Célestes et fractures',
      'Redoutable même à court de Qi',
    ],
    disadvantages: [
      'Consommation importante d’herbes et pilules corporelles',
      'Affinité naturelle plus faible pour les talismans',
    ],
    sectId: 'secte_pic_airain',
    starterWeaponId: 'lance_fer_trempe',
    robePrimary: '#261C15',
    robeSecondary: '#D97706',
    statBias: {
      attack: 1.1,
      defense: 1.26,
      qiControl: 0.85,
      speed: 0.96,
      physicalStrength: 1.32,
      bodyResistance: 1.3,
    },
  },
];

function createPeaksForSect(
  sectPrefix: string,
  masters: [string, string, string, string, string, string, string]
): PeakDef[] {
  return [
    {
      id: 'principal',
      name: `Pic Principal (${sectPrefix})`,
      role: 'Administration et direction de la secte',
      masterName: masters[0],
      masterTitle: 'Maître de Secte (Royaume Empereur)',
      masterPersonality: 'Autoritaire, clairvoyant et inflexible sur l’héritage du clan.',
      description:
        'Siège du Conseil des Anciens, des registres de mérite et du grand autel de promotion.',
    },
    {
      id: 'talismans',
      name: 'Pic des Talismans',
      role: 'Fabrication des talismans',
      masterName: masters[1],
      masterTitle: 'Maître du Pic (Royaume Saint)',
      masterPersonality: 'Calculateur, méticuleux et fasciné par les runes anciennes.',
      description:
        'Tables de calligraphie spirituelle où sont tracés sceaux offensifs, défensifs et de téléportation.',
    },
    {
      id: 'alchimie',
      name: "Pic de l'Alchimie",
      role: 'Fabrication des pilules',
      masterName: masters[2],
      masterTitle: 'Maître du Pic (Royaume Saint)',
      masterPersonality: 'Patient mais exigeant envers le contrôle de la flamme.',
      description:
        'Salles de fourneaux de bronze baignées d’effluves d’herbes millénaires.',
    },
    {
      id: 'techniques',
      name: 'Pic des Techniques',
      role: 'Apprentissage des techniques',
      masterName: masters[3],
      masterTitle: 'Maître du Pic (Royaume Saint)',
      masterPersonality: 'Érudit silencieux testant sans cesse la compréhension des disciples.',
      description:
        'Pavillon des stèles gravées renfermant les arts secrets de respiration et de combat.',
    },
    {
      id: 'forge',
      name: 'Pic de la Forge',
      role: 'Fabrication des armes et artefacts',
      masterName: masters[4],
      masterTitle: 'Maître du Pic (Royaume Saint)',
      masterPersonality: 'Bourru, généreux envers les travailleurs acharnés.',
      description:
        'Volcan dompté alimentant les enclumes spirituelles où naissent lames et anneaux de stockage.',
    },
    {
      id: 'discipline',
      name: 'Pic de la Discipline',
      role: 'Sécurité, ordre et sanctions',
      masterName: masters[5],
      masterTitle: 'Maître du Pic (Royaume Saint)',
      masterPersonality: 'Implacable et impartial face aux crimes entre disciples.',
      description:
        'Tribunal de pierre noire surplombant la Falaise de Méditation Punitive.',
    },
    {
      id: 'betes',
      name: 'Pic des Bêtes Spirituelles',
      role: 'Élevage et gestion des montures',
      masterName: masters[6],
      masterTitle: 'Maître du Pic (Royaume Saint)',
      masterPersonality: 'Proche de la nature sauvage, méfiant envers les intrigues.',
      description:
        'Vallées suspendues abritant grues célestes, loups d’azur et bêtes de monture.',
    },
  ];
}

export const SECTS: SectDef[] = [
  {
    id: 'secte_lune_sang',
    pathId: 'demoniaque',
    name: 'Secte de la Lune de Sang',
    motto: 'Seul celui qui survit mérite le ciel.',
    history:
      'Fondée il y a huit mille ans sur les crêtes d’obsidienne après la chute d’un empereur déchu.',
    philosophy:
      'La sélection impitoyable forge les véritables immortels ; la faiblesse est un crime contre soi-même.',
    accentColor: '#DC2626',
    robePrimary: '#1A0B0E',
    robeSecondary: '#B91C1C',
    starterTechniqueId: 'respiration_abysse_ecarlate',
    members: { corveable: 2000, exterieur: 2000, interne: 950, direct: 50 },
    peaks: createPeaksForSect('Cratère Pourpre', [
      'Patriarche Mo Yan',
      'Ancienne Xue Ling',
      'Maître Gu Chen',
      'Ombre Shen Wu',
      'Forgeron Tie Sha',
      'Juge Sanglante Bai Mei',
      'Dompteur Kuang Hu',
    ]),
  },
  {
    id: 'secte_nuage_azur',
    pathId: 'taoiste',
    name: 'Secte du Nuage Azur',
    motto: 'Dans la quiétude du cœur résonne le Dao.',
    history:
      'Gardienne des archives taoïstes et des vallées célestes depuis l’ère primordiale.',
    philosophy:
      'Équilibre entre méditation intérieure, alchimie pure et protection des royaumes mortels.',
    accentColor: '#2DD4BF',
    robePrimary: '#112233',
    robeSecondary: '#2DD4BF',
    starterTechniqueId: 'methode_souffle_celeste',
    members: { corveable: 2000, exterieur: 2000, interne: 950, direct: 50 },
    peaks: createPeaksForSect('Pavillon des Nuées', [
      'Patriarche Xuan Qing',
      'Maîtresse Yun Shu',
      'Vénérable Dan Yao',
      'Sage Wen Dao',
      'Artisan Jin Shi',
      'Gardien Zheng Yi',
      'Ermite He Ming',
    ]),
  },
  {
    id: 'secte_source_jade',
    pathId: 'qi',
    name: 'Secte de la Source de Jade',
    motto: 'Un souffle infini renverse les océans.',
    history:
      'Érigée autour d’un geyser de Qi pur jaillissant des profondeurs terrestres.',
    philosophy:
      'Cultiver l’abondance du Qi et la maîtrise raffinée des flux plutôt que la brutalité.',
    accentColor: '#D4AF37',
    robePrimary: '#0E292B',
    robeSecondary: '#D4AF37',
    starterTechniqueId: 'art_absorption_qi',
    members: { corveable: 2000, exterieur: 2000, interne: 950, direct: 50 },
    peaks: createPeaksForSect('Source Éternelle', [
      'Patriarche Lin Cang',
      'Maître Fu Lu',
      'Alchimiste Su Qing',
      'Doyen Qi Hai',
      'Maître Ding Lu',
      'Inspecteur Han Bing',
      'Gardienne Ling Lu',
    ]),
  },
  {
    id: 'secte_lame_celeste',
    pathId: 'epee',
    name: 'Secte de la Lame Céleste',
    motto: 'Une épée pure tranche jusqu’au destin.',
    history:
      'Les sept pics de cette secte ressemblent à sept épées plantées dans les nuages.',
    philosophy:
      'L’épée n’est pas un outil mais le prolongement de l’âme et de la volonté inflexible.',
    accentColor: '#E2E8F0',
    robePrimary: '#1E242B',
    robeSecondary: '#E2E8F0',
    starterTechniqueId: 'souffle_lame_silencieuse',
    members: { corveable: 2000, exterieur: 2000, interne: 950, direct: 50 },
    peaks: createPeaksForSect('Pic de l’Épée Brisée', [
      'Souverain Jian Wushuang',
      'Ancien Hua Jian',
      'Maîtresse Bai Lian',
      'Maître Dugu Feng',
      'Maître Forgeron Ye Zhan',
      'Censeur Leng Yue',
      'Cavalier Ying Xiao',
    ]),
  },
  {
    id: 'secte_pic_airain',
    pathId: 'corps',
    name: "Secte du Pic d'Airain",
    motto: 'La chair forgée survit à la foudre des Cieux.',
    history:
      'Née dans les canyons de basalte où les disciples affrontent gravité et cascades glacées.',
    philosophy:
      'Le corps est le premier vaisseau du Dao ; qui renforce ses os ne craint aucune tribulation.',
    accentColor: '#F59E0B',
    robePrimary: '#261C15',
    robeSecondary: '#D97706',
    starterTechniqueId: 'trempe_souffle_titan',
    members: { corveable: 2000, exterieur: 2000, interne: 950, direct: 50 },
    peaks: createPeaksForSect('Bastion de Fer', [
      'Patriarche Lei Gang',
      'Maître Shi Tu',
      'Vénérable Yao Xiong',
      'Instructeur Wu Ba',
      'Grand Forgeron Tie Shan',
      'Prévôt Zhen Shan',
      'Dompteur Mang Gu',
    ]),
  },
];

export function getSectById(sectId: string): SectDef {
  return SECTS.find((s) => s.id === sectId) || SECTS[1];
}

export function getPathById(pathId: CultivationPathId): CultivationPathInfo {
  return CULTIVATION_PATHS.find((p) => p.id === pathId) || CULTIVATION_PATHS[1];
}
