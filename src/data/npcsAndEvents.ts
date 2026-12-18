import { MissionDef, NarrativeEvent, NPC, RegionId } from '../types/game';
import { getSectById, SECTS } from './pathsAndSects';

export const MISSIONS: MissionDef[] = [
  {
    id: 'miss_corvee_mine',
    title: 'Corvée : Extraction à la Mine de Jade',
    description: 'Extraire du minerai spirituel pendant une demi-journée pour les forges.',
    minRank: 'corveable',
    minRealmIndex: 0,
    durationHours: 6,
    meritReward: 5,
    stonesInferiorReward: 18,
    itemRewards: [{ itemId: 'fer_spirituel', quantity: 2 }],
    dangerLevel: 1,
  },
  {
    id: 'miss_corvee_herbes',
    title: 'Corvée : Cueillette sur la Montagne',
    description: 'Récolter des herbes spirituelles pour le Pic de l’Alchimie.',
    minRank: 'corveable',
    minRealmIndex: 0,
    durationHours: 4,
    meritReward: 5,
    stonesInferiorReward: 15,
    itemRewards: [{ itemId: 'herbe_esprit_bleue', quantity: 2 }],
    dangerLevel: 1,
  },
  {
    id: 'miss_proteger_village',
    title: 'Protéger le Village de la Vallée Sereine',
    description: 'Repousser les bêtes errantes menaçant les paysans sous protection de la secte.',
    minRank: 'exterieur',
    minRealmIndex: 0,
    durationHours: 10,
    meritReward: 22,
    stonesInferiorReward: 65,
    itemRewards: [{ itemId: 'pilule_recuperation_qi', quantity: 1 }],
    dangerLevel: 2,
    combatEnemyId: 'loup_ombre',
  },
  {
    id: 'miss_livraison_cite',
    title: 'Escorte de Ressources vers Jade-Éternel',
    description: 'Acheminer sans encombre une caisse d’élixir vers la Bourse Officielle.',
    minRank: 'exterieur',
    minRealmIndex: 0,
    durationHours: 12,
    meritReward: 25,
    stonesInferiorReward: 85,
    dangerLevel: 2,
  },
  {
    id: 'miss_bete_foret',
    title: 'Éliminer le Sanglier d’Obsidienne',
    description: 'Traquer une bête démoniaque ravageant la Forêt des Bambous Pourpres.',
    minRank: 'exterieur',
    minRealmIndex: 1,
    durationHours: 18,
    meritReward: 30,
    stonesInferiorReward: 140,
    itemRewards: [{ itemId: 'sang_bete_demoniaque', quantity: 2 }],
    dangerLevel: 3,
    combatEnemyId: 'sanglier_obsidienne',
  },
  {
    id: 'miss_pillage_demoniaque',
    title: 'Raid sur un Convoi Rival (Voie Démoniaque)',
    description: 'Intercepter les provisions d’une secte orthodoxe et capturer ses pierres.',
    minRank: 'exterieur',
    minRealmIndex: 0,
    durationHours: 14,
    meritReward: 35,
    stonesInferiorReward: 180,
    pathAffinity: 'demoniaque',
    dangerLevel: 3,
    combatEnemyId: 'disciple_orthodoxe',
  },
  {
    id: 'miss_explorer_grotte',
    title: 'Cartographier la Grotte des Cristaux d’Éther',
    description: 'Relever les formations spirituelles et récupérer un éclat de jade stellaire.',
    minRank: 'interne',
    minRealmIndex: 1,
    durationHours: 24,
    meritReward: 55,
    stonesInferiorReward: 260,
    itemRewards: [{ itemId: 'jade_stellaire', quantity: 1 }],
    dangerLevel: 4,
    combatEnemyId: 'golem_cristal',
  },
  {
    id: 'miss_accompagner_ancien',
    title: 'Escorter un Ancien au Territoire Interdit',
    description: 'Mission exceptionnelle de garde rapprochée dans les ruines interdites.',
    minRank: 'interne',
    minRealmIndex: 2,
    durationHours: 36,
    meritReward: 100,
    stonesInferiorReward: 620,
    itemRewards: [{ itemId: 'pilule_percee', quantity: 1 }],
    dangerLevel: 5,
    combatEnemyId: 'spectre_ancien',
  },
];

export interface EnemyTemplate {
  id: string;
  name: string;
  realmIndex: number;
  realmLevel: number;
  element: 'bois' | 'feu' | 'terre' | 'metal' | 'eau' | 'foudre' | 'glace';
  isBeast: boolean;
  robeColor: string;
  rewardStones: number;
  lootItemId?: string;
}

export const ENEMY_TEMPLATES: Record<string, EnemyTemplate> = {
  loup_ombre: {
    id: 'loup_ombre',
    name: 'Loup des Ombres Sauvage',
    realmIndex: 0,
    realmLevel: 4,
    element: 'bois',
    isBeast: true,
    robeColor: '#374151',
    rewardStones: 30,
    lootItemId: 'herbe_esprit_bleue',
  },
  sanglier_obsidienne: {
    id: 'sanglier_obsidienne',
    name: 'Sanglier Cuirassé d’Obsidienne',
    realmIndex: 1,
    realmLevel: 2,
    element: 'terre',
    isBeast: true,
    robeColor: '#292524',
    rewardStones: 110,
    lootItemId: 'sang_bete_demoniaque',
  },
  disciple_orthodoxe: {
    id: 'disciple_orthodoxe',
    name: 'Patrouilleur d’une Secte Rivale',
    realmIndex: 0,
    realmLevel: 7,
    element: 'metal',
    isBeast: false,
    robeColor: '#1E3A5F',
    rewardStones: 95,
    lootItemId: 'pilule_recuperation_qi',
  },
  golem_cristal: {
    id: 'golem_cristal',
    name: 'Gardien de Cristal d’Éther',
    realmIndex: 1,
    realmLevel: 6,
    element: 'terre',
    isBeast: true,
    robeColor: '#0E7490',
    rewardStones: 220,
    lootItemId: 'jade_stellaire',
  },
  spectre_ancien: {
    id: 'spectre_ancien',
    name: 'Général Déchu du Territoire Interdit',
    realmIndex: 2,
    realmLevel: 4,
    element: 'foudre',
    isBeast: false,
    robeColor: '#450A0A',
    rewardStones: 550,
    lootItemId: 'acier_foudre_celeste',
  },
};

export function createInitialNPCs(playerSectId: string): NPC[] {
  const playerSect = getSectById(playerSectId);
  const npcs: NPC[] = [];

  // Maîtres des 7 Pics + Anciens de la secte du joueur
  const peakRegionMap: Record<string, RegionId> = {
    principal: 'secte_principal',
    talismans: 'secte_talismans',
    alchimie: 'secte_alchimie',
    techniques: 'secte_techniques',
    forge: 'secte_forge',
    discipline: 'secte_discipline',
    betes: 'secte_betes',
  };

  playerSect.peaks.forEach((peak, idx) => {
    npcs.push({
      id: `npc_master_${peak.id}`,
      name: peak.masterName,
      title: peak.masterTitle,
      role: 'maitre',
      sectId: playerSect.id,
      peakId: peak.id,
      rank: 'maitre',
      realmIndex: idx === 0 ? 9 : 7, // Empereur au pic principal, Saint sur les autres
      realmLevel: idx === 0 ? 5 : 6,
      personality: idx === 5 ? 'impetueux' : idx === 1 ? 'fourbe' : 'sage',
      element: idx === 2 || idx === 4 ? 'feu' : idx === 3 ? 'metal' : 'eau',
      alive: true,
      regionId: peakRegionMap[peak.id] || 'secte_principal',
      position: [0, -14],
      robeColor: playerSect.robeSecondary,
      relations: {
        amitie: 5,
        confiance: 10,
        rivalite: 0,
        haine: 0,
        loyaute: 20,
        respect: 35,
        crainte: 40,
      },
      powerScore: idx === 0 ? 999999 : 250000,
    });
  });

  // Compagnons disciples & rivaux
  const fellowSpecs: Array<{
    id: string;
    name: string;
    title: string;
    rank: 'corveable' | 'exterieur' | 'interne' | 'direct' | 'ancien';
    realmIndex: number;
    realmLevel: number;
    personality: NPC['personality'];
    regionId: RegionId;
    pos: [number, number];
    amitie: number;
    rivalite: number;
  }> = [
    {
      id: 'npc_han_li',
      name: 'Lin Mo',
      title: 'Disciple Corvéable Débrouillard',
      rank: 'corveable',
      realmIndex: 0,
      realmLevel: 2,
      personality: 'loyal',
      regionId: 'secte_principal',
      pos: [7, 4],
      amitie: 32,
      rivalite: 5,
    },
    {
      id: 'npc_zhao_feng',
      name: 'Zhao Feng',
      title: 'Disciple Arrogant',
      rank: 'exterieur',
      realmIndex: 0,
      realmLevel: 5,
      personality: 'ambitieux',
      regionId: 'secte_principal',
      pos: [-8, -2],
      amitie: -15,
      rivalite: 45,
    },
    {
      id: 'npc_su_wan',
      name: 'Su Wan',
      title: 'Apprentie Alchimiste',
      rank: 'exterieur',
      realmIndex: 0,
      realmLevel: 6,
      personality: 'honorable',
      regionId: 'secte_alchimie',
      pos: [5, -6],
      amitie: 24,
      rivalite: 0,
    },
    {
      id: 'npc_chen_tie',
      name: 'Chen Tie',
      title: 'Forgeron Zélé',
      rank: 'interne',
      realmIndex: 1,
      realmLevel: 3,
      personality: 'impetueux',
      regionId: 'secte_forge',
      pos: [-5, -5],
      amitie: 12,
      rivalite: 15,
    },
    {
      id: 'npc_yu_wei',
      name: 'Yu Wei',
      title: 'Disciple Direct Mystérieux',
      rank: 'direct',
      realmIndex: 2,
      realmLevel: 1,
      personality: 'fourbe',
      regionId: 'secte_talismans',
      pos: [6, -8],
      amitie: 0,
      rivalite: 25,
    },
    {
      id: 'npc_ancien_wu',
      name: 'Ancien Wu Cang',
      title: 'Ancien Examinateur',
      rank: 'ancien',
      realmIndex: 4,
      realmLevel: 4,
      personality: 'sage',
      regionId: 'secte_techniques',
      pos: [-4, -10],
      amitie: 10,
      rivalite: 0,
    },
  ];

  fellowSpecs.forEach((f) => {
    npcs.push({
      id: f.id,
      name: f.name,
      title: f.title,
      role: f.rank === 'ancien' ? 'ancien' : 'disciple',
      sectId: playerSect.id,
      peakId: 'principal',
      rank: f.rank,
      realmIndex: f.realmIndex,
      realmLevel: f.realmLevel,
      personality: f.personality,
      element: 'eau',
      alive: true,
      regionId: f.regionId,
      position: f.pos,
      robeColor: playerSect.robePrimary,
      relations: {
        amitie: f.amitie,
        confiance: Math.max(10, 30 + f.amitie),
        rivalite: f.rivalite,
        haine: f.amitie < 0 ? 15 : 0,
        loyaute: f.personality === 'loyal' ? 60 : 25,
        respect: 20,
        crainte: 5,
      },
      powerScore: 100 + f.realmIndex * 500 + f.realmLevel * 35,
    });
  });

  // Marchands & représentants des autres sectes
  npcs.push({
    id: 'npc_marchand_jade',
    name: 'Maître Marchand Qian',
    title: 'Négociant de la Bourse Officielle',
    role: 'marchand',
    sectId: playerSect.id,
    peakId: 'principal',
    rank: 'ancien',
    realmIndex: 2,
    realmLevel: 3,
    personality: 'fourbe',
    element: 'metal',
    alive: true,
    regionId: 'cite_jade',
    position: [4, -4],
    robeColor: '#92400E',
    relations: {
      amitie: 10,
      confiance: 25,
      rivalite: 0,
      haine: 0,
      loyaute: 15,
      respect: 20,
      crainte: 5,
    },
    powerScore: 2200,
  });

  SECTS.filter((s) => s.id !== playerSectId).forEach((otherSect, i) => {
    npcs.push({
      id: `npc_rival_sect_${otherSect.id}`,
      name: `Émissaire ${otherSect.peaks[0].masterName.split(' ')[1] || 'Kael'}`,
      title: `Disciple Interne (${otherSect.name})`,
      role: 'disciple',
      sectId: otherSect.id,
      peakId: 'principal',
      rank: 'interne',
      realmIndex: 1,
      realmLevel: 4 + (i % 3),
      personality: 'ambitieux',
      element: 'feu',
      alive: true,
      regionId: i % 2 === 0 ? 'montagne_brume' : 'foret_bambous',
      position: [-6 + i * 3, -6],
      robeColor: otherSect.robePrimary,
      relations: {
        amitie: -10,
        confiance: 5,
        rivalite: 40,
        haine: 15,
        loyaute: 0,
        respect: 15,
        crainte: 5,
      },
      powerScore: 900 + i * 120,
    });
  });

  return npcs;
}

export const NARRATIVE_EVENTS: NarrativeEvent[] = [
  {
    id: 'evt_ancien_desobeissance',
    title: 'Convocation au Pic de la Discipline',
    speaker: 'Ancien Wu Cang',
    description:
      'Un ancien vous intercepte à la sortie de la salle de cultivation : « Disciple, pourquoi avez-vous prolongé votre séance hors des heures autorisées aux corvéables ? »',
    choices: [
      {
        id: 'excuses',
        label: 'Présenter vos excuses avec humilité',
        outcomeSummary: 'L’ancien apprécie votre discipline et vous accorde un petit don de pierres.',
        effects: {
          reputationDelta: 4,
          meritDelta: 5,
          stonesInferiorDelta: 15,
          relationDelta: { respect: 10, confiance: 6 },
        },
      },
      {
        id: 'arrogance',
        label: 'Répondre avec arrogance que le talent n’attend pas',
        outcomeSummary:
          'Votre audace vous vaut une sanction de 2 jours de méditation punitive à la falaise, mais certains jeunes disciples vous admirent.',
        effects: {
          reputationDelta: -6,
          sanctionDays: 2,
          relationDelta: { rivalite: 15, respect: -8, crainte: 8 },
        },
      },
      {
        id: 'silence',
        label: 'Garder le silence et saluer sans un mot',
        outcomeSummary: 'L’ancien vous observe longuement avant de vous laisser partir, intrigué.',
        effects: {
          qiDelta: 20,
          relationDelta: { respect: 4 },
        },
      },
    ],
  },
  {
    id: 'evt_ami_trahison_ruse',
    title: 'Partage d’un Filons Découvert',
    speaker: 'Lin Mo',
    description:
      'Votre compagnon Lin Mo prétend avoir repéré un lotus spirituel dans la Forêt des Bambous, mais son regard fuit légèrement le vôtre.',
    choices: [
      {
        id: 'partager',
        label: 'Lui faire confiance et financer les provisions (25 pierres)',
        outcomeSummary: 'Contre toute attente, la récolte est réelle et vous partagez un élixir.',
        effects: {
          stonesInferiorDelta: -25,
          grantItemId: 'lotus_rosée_matinale',
          relationDelta: { amitie: 15, confiance: 12, loyaute: 10 },
        },
      },
      {
        id: 'mefiance',
        label: 'Exiger la moitié de l’avance par écrit',
        outcomeSummary: 'Il grimace mais accepte prudemment ; votre réputation de pragmatisme grandit.',
        effects: {
          stonesInferiorDelta: 20,
          relationDelta: { confiance: -10, crainte: 8 },
        },
      },
      {
        id: 'refuser',
        label: 'Décliner calmement et rester cultiver',
        outcomeSummary: 'Vous évitez toute embuscade éventuelle et consolidez votre Qi.',
        effects: {
          qiDelta: 35,
          reputationDelta: 2,
        },
      },
    ],
  },
  {
    id: 'evt_recrutement_maitre',
    title: 'Attention d’un Maître de Pic',
    speaker: 'Conseil des Sept Pics',
    description:
      'Votre persévérance lors des dernières épreuves a attiré le regard de deux maîtres qui vous proposent une faveur ou un enseignement.',
    choices: [
      {
        id: 'accepter_alchimie',
        label: 'Accepter les conseils du Maître d’Alchimie',
        outcomeSummary: 'Vous recevez des herbes choisies et la reconnaissance des anciens.',
        effects: {
          meritDelta: 20,
          grantItemId: 'pilule_raffinement_qi',
          reputationDelta: 8,
          relationDelta: { loyaute: 12, respect: 12 },
        },
      },
      {
        id: 'accepter_martial',
        label: 'Demander plutôt une récompense en pierres spirituelles',
        outcomeSummary: 'Votre sens pratique surprend, mais la bourse est bien remplie.',
        effects: {
          stonesInferiorDelta: 80,
          reputationDelta: 2,
        },
      },
      {
        id: 'refuser_poli',
        label: 'Décliner pour rester indépendant (risque de rivalité)',
        outcomeSummary: 'Un maître vexé se montre froid, mais votre libre arbitre reste intact.',
        effects: {
          qiDelta: 60,
          relationDelta: { rivalite: 20, respect: -5 },
        },
      },
    ],
  },
];
