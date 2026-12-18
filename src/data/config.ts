export const GAME_VERSION = 1;

// Règle du cahier des charges : 5 minutes dans le monde réel = 1 heure dans le jeu (300 s réelles = 1 h jeu)
export const REAL_SECONDS_PER_GAME_HOUR = 300;
export const MAX_OFFLINE_SIMULATED_HOURS = 72; // Plafond anti-abus hors-ligne

// Taux de conversion strict 100:1 entre qualités de pierres spirituelles
export const STONE_CONVERSION_RATIO = 100;

export const ELEMENT_LABELS: Record<string, string> = {
  bois: 'Bois',
  feu: 'Feu',
  terre: 'Terre',
  metal: 'Métal',
  eau: 'Eau',
  foudre: 'Foudre',
  glace: 'Glace',
  neige: 'Neige',
  vide: 'Vide',
};

export const ELEMENT_COLORS: Record<string, string> = {
  bois: '#34D399',
  feu: '#F97316',
  terre: '#D97706',
  metal: '#CBD5E1',
  eau: '#38BDF8',
  foudre: '#A78BFA',
  glace: '#67E8F9',
  neige: '#E2E8F0',
  vide: '#C084FC',
};

// Avantages élémentaires cycliques (Wu Xing + affinités)
export const ELEMENT_COUNTERS: Record<string, string[]> = {
  bois: ['terre'],
  terre: ['eau', 'foudre'],
  eau: ['feu'],
  feu: ['metal', 'glace', 'neige'],
  metal: ['bois'],
  foudre: ['eau', 'metal'],
  glace: ['eau', 'bois'],
  neige: ['feu', 'bois'],
  vide: ['foudre', 'feu'],
};

export const CRAFT_RANK_ORDER = [
  'apprenti',
  'debutant',
  'confirme',
  'expert',
  'grand_maitre',
] as const;

export const CRAFT_RANK_LABELS: Record<string, string> = {
  apprenti: 'Apprenti',
  debutant: 'Débutant',
  confirme: 'Confirmé',
  expert: 'Expert',
  grand_maitre: 'Grand Maître',
};

export const DISCIPLE_RANK_LABELS: Record<string, string> = {
  corveable: 'Disciple Corvéable',
  exterieur: 'Disciple Extérieur',
  interne: 'Disciple Interne',
  direct: 'Disciple Direct',
};

// Probabilités d'opportunités rares (1 sur N sur un jet de chance de base)
export const OPPORTUNITY_WEIGHTS = {
  herbeRare: 1 / 45,
  sourceSpirituelle: 1 / 85,
  recetteAncienne: 1 / 120,
  grotteOubliee: 1 / 180,
  techniquePerdue: 1 / 400,
  ancienMysterieux: 1 / 650,
  reliqueTresor: 1 / 1500,
  heritageCeleste: 1 / 10000, // 1 sur 10 000 modulé par la Chance
};

// Blessures & durées de guérison en jours de jeu
export const INJURY_BASE_DAYS = {
  externe: 4,
  interne: 45, // 1 à 3 mois
  fracture: 25,
  meridien_endommage: 90,
};
