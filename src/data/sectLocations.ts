import { GameScreenTab, PeakId, RegionId, SectLocationId } from '../types/game';

export interface SectLocationDef {
  id: SectLocationId;
  name: string;
  subtitle: string;
  description: string;
  mapCoords: { x: number; y: number }; // % sur la carte générale de la secte
  linkedRegionId: RegionId;
  linkedPeakId: PeakId;
  primaryModuleTab: GameScreenTab;
  categoryLabel: string;
}

export const SECT_LOCATIONS: SectLocationDef[] = [
  {
    id: 'pic_principal',
    name: 'Pic Principal',
    subtitle: 'Siège du Patriarche & Conseil',
    description:
      'Esplanade de marbre gravé dominant la mer de nuages. Ici siègent le Maître de Secte et les registres de promotion, de mérite et de grandes missions.',
    mapCoords: { x: 50, y: 19 },
    linkedRegionId: 'secte_principal',
    linkedPeakId: 'principal',
    primaryModuleTab: 'secte',
    categoryLabel: 'Administration',
  },
  {
    id: 'residence_anciens',
    name: 'Résidence des Anciens',
    subtitle: 'Pavillons des Sages & Maîtres',
    description:
      'Demeures paisibles dissimulées parmi les pins séculaires, où les anciens transmettent conseils, audiences et requêtes secrètes.',
    mapCoords: { x: 34, y: 27 },
    linkedRegionId: 'secte_principal',
    linkedPeakId: 'principal',
    primaryModuleTab: 'relations',
    categoryLabel: 'Conseil',
  },
  {
    id: 'falaise_punitive',
    name: 'Falaise Punitive',
    subtitle: 'Pic de la Discipline',
    description:
      'Escarpement balayé par les vents glaciaux où les fautifs méditent face aux chaînes spirituelles pour expier leurs infractions.',
    mapCoords: { x: 77, y: 23 },
    linkedRegionId: 'secte_discipline',
    linkedPeakId: 'discipline',
    primaryModuleTab: 'secte',
    categoryLabel: 'Discipline',
  },
  {
    id: 'chambre_cultivation',
    name: 'Chambre de Cultivation',
    subtitle: 'Sanctuaire de Méditation & Qi',
    description:
      'Salle silencieuse parcourue de formations taoïstes gravées au sol pour condenser le Qi, absorber des pilules et tenter vos percées de royaume.',
    mapCoords: { x: 22, y: 42 },
    linkedRegionId: 'secte_principal',
    linkedPeakId: 'principal',
    primaryModuleTab: 'cultivation',
    categoryLabel: 'Cultivation',
  },
  {
    id: 'terrain_entrainement',
    name: "Terrain d'Entraînement",
    subtitle: 'Cour Martiale & Arène des Disciples',
    description:
      'Esplanade pavée dédiée au renforcement physique, au maniement de l’épée, à la pratique des techniques et aux duels amicaux ou classés.',
    mapCoords: { x: 49, y: 49 },
    linkedRegionId: 'secte_principal',
    linkedPeakId: 'principal',
    primaryModuleTab: 'arene',
    categoryLabel: 'Martial',
  },
  {
    id: 'pavillon_techniques',
    name: 'Pavillon des Techniques',
    subtitle: 'Stèles des Arts Secrets',
    description:
      'Sanctuaire solennel abritant les stèles de pierre gravées des arts de respiration, de combat, de vol à l’épée et de déplacement.',
    mapCoords: { x: 67, y: 39 },
    linkedRegionId: 'secte_techniques',
    linkedPeakId: 'techniques',
    primaryModuleTab: 'techniques',
    categoryLabel: 'Arts Martiaux',
  },
  {
    id: 'bibliotheque',
    name: 'Bibliothèque',
    subtitle: 'Archives & Manuels Anciens',
    description:
      'Tour à étages renfermant milliers de rouleaux, traités sur les royaumes, méthodes secrètes et recettes rares à consulter selon votre rang.',
    mapCoords: { x: 82, y: 49 },
    linkedRegionId: 'secte_techniques',
    linkedPeakId: 'techniques',
    primaryModuleTab: 'techniques',
    categoryLabel: 'Savoir',
  },
  {
    id: 'pavillon_alchimie',
    name: "Pavillon d'Alchimie",
    subtitle: 'Fourneaux de Bronze & Herboristerie',
    description:
      'Salles baignées d’arômes médicinaux où les flammes terrestres raffinent pilules de guérison, de fondation et élixirs d’immortalité.',
    mapCoords: { x: 18, y: 62 },
    linkedRegionId: 'secte_alchimie',
    linkedPeakId: 'alchimie',
    primaryModuleTab: 'alchimie',
    categoryLabel: 'Artisanat',
  },
  {
    id: 'forge',
    name: 'Forge',
    subtitle: 'Enclumes Spirituelles & Artefacts',
    description:
      'Caverne volcanique domptée où le fer spirituel et le jade stellaire prennent forme sous les coups de marteau infusés de Qi.',
    mapCoords: { x: 32, y: 76 },
    linkedRegionId: 'secte_forge',
    linkedPeakId: 'forge',
    primaryModuleTab: 'forge',
    categoryLabel: 'Artisanat',
  },
  {
    id: 'pavillon_talismans',
    name: 'Pavillon des Talismans',
    subtitle: 'Calligraphie & Sceaux Runiques',
    description:
      'Pavillon suspendu entre rochers flottants, dédié au tracé de talismans offensifs, protecteurs et de téléportation à l’encre de cinabre.',
    mapCoords: { x: 75, y: 66 },
    linkedRegionId: 'secte_talismans',
    linkedPeakId: 'talismans',
    primaryModuleTab: 'talismans',
    categoryLabel: 'Runes',
  },
  {
    id: 'jardin_betes',
    name: 'Jardin des Bêtes Spirituelles',
    subtitle: 'Vallon des Montures & Compagnons',
    description:
      'Vallon verdoyant irrigué par une cascade d’azur où nichent loups spirituels, grues célestes et qilins majestueux.',
    mapCoords: { x: 63, y: 79 },
    linkedRegionId: 'secte_betes',
    linkedPeakId: 'betes',
    primaryModuleTab: 'inventaire',
    categoryLabel: 'Montures',
  },
  {
    id: 'marche',
    name: 'Marché',
    subtitle: 'Échoppes des Disciples & Bourse',
    description:
      'Place animée aux lanternes vermeilles reliant la Bourse Officielle et les marchands ambulants de pilules, minerais et reliques.',
    mapCoords: { x: 47, y: 84 },
    linkedRegionId: 'cite_jade',
    linkedPeakId: 'principal',
    primaryModuleTab: 'marche',
    categoryLabel: 'Commerce',
  },
];

export function getSectLocationById(id?: SectLocationId): SectLocationDef {
  return (
    SECT_LOCATIONS.find((l) => l.id === id) ||
    SECT_LOCATIONS.find((l) => l.id === 'chambre_cultivation')!
  );
}
