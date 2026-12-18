export type CultivationPathId =
  | 'demoniaque'
  | 'taoiste'
  | 'qi'
  | 'epee'
  | 'corps';

export type BaseElement = 'bois' | 'feu' | 'terre' | 'metal' | 'eau';
export type SpecialElement = 'foudre' | 'glace' | 'neige' | 'vide';
export type ElementType = BaseElement | SpecialElement;

export type RootQuality = 'inferieure' | 'moyenne' | 'superieure' | 'celeste';

export interface SpiritualRoot {
  id: string;
  name: string;
  elements: ElementType[];
  quality: RootQuality;
  isCelestial: boolean;
  qiPerClickBase: number;
  qiRateMultiplier: number;
  breakthroughBonus: number;
  craftFireBonus: number;
  description: string;
}

export type TalentGrade =
  | 'ordinaire'
  | 'honorable'
  | 'remarquable'
  | 'prodige'
  | 'genie'
  | 'souverain';

export interface TalentInfo {
  grade: TalentGrade;
  label: string;
  score: number; // 10..100+
  learningSpeed: number;
  craftBonus: number;
  breakthroughBonus: number;
  description: string;
}

export interface RealmDef {
  index: number; // 0..9 (10 royaumes)
  id: string;
  name: string;
  shortName: string;
  lifespanYears: number;
  tribulationsRequired: number; // 0, 1, 2, 4, 9
  baseQiNeeded: number;
  statMultiplier: number;
  color: string;
  description: string;
}

export type InjuryType =
  | 'externe'
  | 'interne'
  | 'fracture'
  | 'meridien_endommage';

export interface Injury {
  id: string;
  type: InjuryType;
  label: string;
  severity: number; // 1..3
  daysRemaining: number;
  permanent: boolean;
  qiPenalty: number; // 0..0.5
  combatPenalty: number; // 0..0.4
}

export interface CharacterStats {
  hp: number;
  maxHp: number;
  qi: number;
  maxQi: number;
  physicalStrength: number;
  bodyResistance: number;
  reflexes: number;
  hearing: number;
  speed: number;
  attack: number;
  defense: number;
  qiControl: number;
  elementMastery: number;
  luck: number;
  techniqueMastery: number;
  craftMastery: number;
}

export type DiscipleRank = 'corveable' | 'exterieur' | 'interne' | 'direct';

export type PeakId =
  | 'principal'
  | 'talismans'
  | 'alchimie'
  | 'techniques'
  | 'forge'
  | 'discipline'
  | 'betes';

export interface PeakDef {
  id: PeakId;
  name: string;
  role: string;
  masterName: string;
  masterTitle: string;
  masterPersonality: string;
  description: string;
}

export interface SectDef {
  id: string;
  pathId: CultivationPathId;
  name: string;
  motto: string;
  history: string;
  philosophy: string;
  accentColor: string;
  robePrimary: string;
  robeSecondary: string;
  starterTechniqueId: string;
  peaks: PeakDef[];
  members: {
    corveable: number;
    exterieur: number;
    interne: number;
    direct: number;
  };
}

export type TechniqueCategory =
  | 'respiration'
  | 'combat'
  | 'defense'
  | 'deplacement'
  | 'fuite'
  | 'clonage'
  | 'detection'
  | 'dissimulation'
  | 'renforcement'
  | 'vol_epee'
  | 'secrete';

export interface TechniqueDef {
  id: string;
  name: string;
  category: TechniqueCategory;
  grade: 1 | 2 | 3 | 4 | 5;
  element?: ElementType;
  qiCost: number;
  minRealmIndex: number;
  power: number;
  description: string;
  effectsSummary: string;
  pathRestriction?: CultivationPathId;
}

export interface LearnedTechnique {
  techniqueId: string;
  mastery: number; // 1..100
  equipped: boolean;
}

export type StoneQuality = 'inferieure' | 'moyenne' | 'superieure' | 'celeste';

export interface StoneWallet {
  inferieure: number;
  moyenne: number;
  superieure: number;
  celeste: number;
}

export type ItemCategory =
  | 'pilule'
  | 'arme'
  | 'armure'
  | 'bouclier'
  | 'anneau'
  | 'accessoire'
  | 'four'
  | 'talisman'
  | 'materiau'
  | 'herbe'
  | 'minerai'
  | 'relique';

export type ItemQuality = 'inferieure' | 'moyenne' | 'superieure' | 'celeste';

export interface ItemDef {
  id: string;
  name: string;
  category: ItemCategory;
  grade: 1 | 2 | 3 | 4 | 5;
  quality: ItemQuality;
  baseValueInferior: number;
  description: string;
  blackMarketOnly?: boolean;
  stats?: {
    attack?: number;
    defense?: number;
    speed?: number;
    maxQi?: number;
    maxHp?: number;
    qiControl?: number;
    storageBonus?: number;
    alchemyBonus?: number;
    tribulationShield?: number;
  };
  pillEffect?: {
    restoreHp?: number;
    restoreQi?: number;
    grantCultivationQi?: number;
    breakthroughBoost?: number;
    healInjuries?: boolean;
    purifyMeridians?: boolean;
    talentBoost?: number;
    lifespanYears?: number;
    resurrection?: boolean;
    bodyStrengthen?: number;
  };
  talismanEffect?: {
    subtype:
      | 'offensif'
      | 'defensif'
      | 'fuite'
      | 'teleportation'
      | 'detection'
      | 'dissimulation'
      | 'protection'
      | 'communication';
    power: number;
  };
}

export interface InventoryEntry {
  itemId: string;
  quantity: number;
  quality?: ItemQuality;
  equipped?: boolean;
}

export type CraftDiscipline = 'alchimie' | 'forge' | 'talismans';
export type CraftRank =
  | 'apprenti'
  | 'debutant'
  | 'confirme'
  | 'expert'
  | 'grand_maitre';

export interface CraftProgress {
  rank: CraftRank;
  xp: number;
  learnedRecipeIds: string[];
}

export interface RecipeDef {
  id: string;
  discipline: CraftDiscipline;
  name: string;
  outputItemId: string;
  grade: 1 | 2 | 3 | 4 | 5;
  requiresFireAffinity: boolean;
  minQiControl: number;
  minRank: CraftRank;
  baseSuccessChance: number;
  ingredients: { itemId: string; quantity: number }[];
  priceInferior: number;
  blackMarket?: boolean;
}

export interface MissionDef {
  id: string;
  title: string;
  description: string;
  minRank: DiscipleRank;
  minRealmIndex: number;
  durationHours: number;
  meritReward: number;
  stonesInferiorReward: number;
  itemRewards?: { itemId: string; quantity: number }[];
  dangerLevel: 1 | 2 | 3 | 4 | 5;
  pathAffinity?: CultivationPathId;
  combatEnemyId?: string;
}

export interface RelationAxes {
  amitie: number; // -100..100
  confiance: number; // 0..100
  rivalite: number; // 0..100
  haine: number; // 0..100
  loyaute: number; // 0..100
  respect: number; // 0..100
  crainte: number; // 0..100
}

export interface NPC {
  id: string;
  name: string;
  title: string;
  role: 'disciple' | 'ancien' | 'maitre' | 'marchand' | 'garde' | 'bete';
  sectId: string;
  peakId: PeakId;
  rank: DiscipleRank | 'ancien' | 'maitre';
  realmIndex: number;
  realmLevel: number;
  personality: 'loyal' | 'ambitieux' | 'fourbe' | 'honorable' | 'impetueux' | 'sage';
  element: ElementType;
  alive: boolean;
  regionId: RegionId;
  position: [number, number]; // x, z in 3D region
  robeColor: string;
  relations: RelationAxes;
  powerScore: number;
}

export interface SpiritMount {
  id: string;
  name: string;
  species: 'grue' | 'loup' | 'qilin';
  rank: 'Commun' | 'Spirituel' | 'Mystique' | 'Céleste';
  speedMultiplier: number;
  priceInferior: number;
  color: string;
  description: string;
}

export type RegionId =
  | 'secte_principal'
  | 'secte_alchimie'
  | 'secte_forge'
  | 'secte_talismans'
  | 'secte_techniques'
  | 'secte_discipline'
  | 'secte_betes'
  | 'village_vallee'
  | 'cite_jade'
  | 'montagne_brume'
  | 'foret_bambous'
  | 'grotte_cristal'
  | 'mine_spirituelle'
  | 'territoire_interdit'
  | 'royaume_givre'
  | 'royaume_epee'
  | 'royaume_brasier';

export type RegionBiome =
  | 'secte'
  | 'village'
  | 'cite'
  | 'montagne'
  | 'foret'
  | 'grotte'
  | 'mine'
  | 'interdit'
  | 'royaume_secret';

export interface RegionDescriptor {
  id: RegionId;
  name: string;
  biome: RegionBiome;
  seed: number;
  dangerLevel: number; // 1..10
  minRealmIndex: number;
  isSecretRealm: boolean;
  skyColor: string;
  fogColor: string;
  ambientColor: string;
  groundColor: string;
  description: string;
}

export interface PersistedRegionState {
  regionId: RegionId;
  seed: number;
  discovered: boolean;
  harvestedNodeIds: string[];
  defeatedEnemyIds: string[];
  openedChestIds: string[];
  visitCount: number;
}

export interface NarrativeChoice {
  id: string;
  label: string;
  outcomeSummary: string;
  effects: {
    reputationDelta?: number;
    meritDelta?: number;
    stonesInferiorDelta?: number;
    qiDelta?: number;
    hpDelta?: number;
    relationDelta?: Partial<RelationAxes>;
    crimePoints?: number;
    grantItemId?: string;
    sanctionDays?: number;
  };
}

export interface NarrativeEvent {
  id: string;
  title: string;
  speaker: string;
  npcId?: string;
  description: string;
  choices: [NarrativeChoice, NarrativeChoice, NarrativeChoice];
}

export interface SectWar {
  id: string;
  attackerSectId: string;
  defenderSectId: string;
  reason: string;
  intensity: number; // 1..5
  daysActive: number;
  active: boolean;
}

export interface JournalEntry {
  id: string;
  day: number;
  hour: number;
  category:
    | 'cultivation'
    | 'combat'
    | 'secte'
    | 'metier'
    | 'monde'
    | 'opportunite'
    | 'relation'
    | 'crime';
  text: string;
}

export type GenderType = 'homme' | 'femme';

export type SectLocationId =
  | 'pic_principal'
  | 'terrain_entrainement'
  | 'chambre_cultivation'
  | 'pavillon_techniques'
  | 'pavillon_alchimie'
  | 'forge'
  | 'pavillon_talismans'
  | 'marche'
  | 'bibliotheque'
  | 'residence_anciens'
  | 'falaise_punitive'
  | 'jardin_betes';

export type CombatCue =
  | 'idle'
  | 'meditate'
  | 'attack'
  | 'defend'
  | 'dodge'
  | 'technique';

export interface CombatantSnapshot {
  id: string;
  name: string;
  realmIndex: number;
  realmLevel: number;
  hp: number;
  maxHp: number;
  qi: number;
  maxQi: number;
  attack: number;
  defense: number;
  speed: number;
  reflexes: number;
  element: ElementType;
  defending: boolean;
  dodging: boolean;
  cloneCharges: number;
  robeColor: string;
  isBeast?: boolean;
  isNpcId?: string;
}

export interface CombatSession {
  id: string;
  context: 'arene' | 'mission' | 'exploration' | 'tournoi' | 'duel_sauvage';
  turn: number;
  playerDefending: boolean;
  playerDodging: boolean;
  playerCloneCharges: number;
  enemy: CombatantSnapshot;
  betInferior: number;
  logs: string[];
  finished: boolean;
  victory?: boolean;
  fled?: boolean;
  missionId?: string;
  regionEnemyNodeId?: string;
}

export type GameScreenTab =
  | 'carte'
  | 'lieu'
  | 'accueil'
  | 'cultivation'
  | 'personnage'
  | 'techniques'
  | 'inventaire'
  | 'missions'
  | 'secte'
  | 'marche'
  | 'alchimie'
  | 'forge'
  | 'talismans'
  | 'relations'
  | 'exploration'
  | 'arene'
  | 'journal';

export type ShellPhase = 'TITLE' | 'CREATION' | 'PLAYING' | 'DEAD';

export interface GameState {
  version: number;
  saveId: string;
  lastRealTimestamp: number;
  phase: ShellPhase;
  player: {
    name: string;
    gender?: GenderType;
    pathId: CultivationPathId;
    sectId: string;
    peakId: PeakId;
    rank: DiscipleRank;
    masterNpcId: string | null;
    realmIndex: number; // 0..9
    realmLevel: number; // 1..9
    cultivationQi: number; // progression toward next level
    ageYears: number;
    maxLifespanYears: number;
    root: SpiritualRoot;
    talent: TalentInfo;
    stats: CharacterStats;
    injuries: Injury[];
    meritPoints: number;
    reputation: number;
    crimeRecord: number;
    sanctionDaysRemaining: number;
    activeMountId: string | null;
    ownedMountIds: string[];
    meditating: boolean;
    swordFlightActive: boolean;
    resurrectedCount: number;
    bonusPhysicalTraining?: number;
    bonusSwordTraining?: number;
    alive: boolean;
  };
  wallet: StoneWallet;
  inventory: InventoryEntry[];
  techniques: LearnedTechnique[];
  crafts: Record<CraftDiscipline, CraftProgress>;
  activeMission: {
    missionId: string;
    remainingHours: number;
  } | null;
  completedMissionCount: number;
  npcs: NPC[];
  wars: SectWar[];
  regions: Record<RegionId, PersistedRegionState>;
  currentRegionId: RegionId;
  currentSectLocationId?: SectLocationId;
  playerPosition?: [number, number, number];
  calendar: {
    year: number;
    month: number; // 1..12
    day: number; // 1..30
    hour: number; // 0..23
    minuteRemainder: number; // real seconds accumulated toward next game hour
    totalDaysElapsed: number;
  };
  tournaments: {
    lastTournamentYear: number;
    titlesWon: string[];
  };
  marketVolatility: number; // 0.85..1.25
  pendingEvent: NarrativeEvent | null;
  combat: CombatSession | null;
  journal: JournalEntry[];
}
