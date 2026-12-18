import { ELEMENT_LABELS } from '../data/config';
import { getItemById } from '../data/itemsAndRecipes';
import { getPathById } from '../data/pathsAndSects';
import { REALMS } from '../data/realms';
import { getTechniqueById } from '../data/techniques';
import {
  BaseElement,
  CharacterStats,
  CultivationPathId,
  ElementType,
  Injury,
  InventoryEntry,
  LearnedTechnique,
  RootQuality,
  SpecialElement,
  SpiritualRoot,
  TalentGrade,
  TalentInfo,
} from '../types/game';

const BASE_ELEMENTS: BaseElement[] = ['bois', 'feu', 'terre', 'metal', 'eau'];
const SPECIAL_ELEMENTS: SpecialElement[] = ['foudre', 'glace', 'neige', 'vide'];

function pickUnique<T>(arr: T[], count: number): T[] {
  const pool = [...arr];
  const out: T[] = [];
  while (out.length < count && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length);
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}

/**
 * Génération aléatoire indépendante de la Racine Spirituelle :
 * - 1 à 5 éléments fondamentaux + affinités spéciales rares
 * - Qualité ordinaire (Inférieure, Moyenne, Supérieure) OU Racine Céleste unique
 * - Une racine à 5 éléments n'est pas supérieure à une racine pure à 1 élément.
 */
export function generateRandomSpiritualRoot(): SpiritualRoot {
  const rollCelestial = Math.random();
  if (rollCelestial < 0.04) {
    // Racine Céleste exceptionnelle et unique (mono-élément pur ou affinité céleste)
    const isSpecial = Math.random() < 0.55;
    const elem: ElementType = isSpecial
      ? SPECIAL_ELEMENTS[Math.floor(Math.random() * SPECIAL_ELEMENTS.length)]
      : BASE_ELEMENTS[Math.floor(Math.random() * BASE_ELEMENTS.length)];
    return {
      id: `root_celeste_${elem}`,
      name: `Racine Céleste (${ELEMENT_LABELS[elem]})`,
      elements: [elem],
      quality: 'celeste',
      isCelestial: true,
      qiPerClickBase: 10,
      qiRateMultiplier: 2.2,
      breakthroughBonus: 0.22,
      craftFireBonus: elem === 'feu' || elem === 'foudre' ? 0.18 : 0.08,
      description:
        'Racine céleste mythique attirant instantanément les essences pures du ciel et de la terre.',
    };
  }

  // Nombre d'éléments (1 à 5)
  const countRoll = Math.random();
  const elementCount =
    countRoll < 0.15 ? 1 : countRoll < 0.42 ? 2 : countRoll < 0.72 ? 3 : countRoll < 0.9 ? 4 : 5;

  const elements: ElementType[] = pickUnique(BASE_ELEMENTS, elementCount);
  // Affinité spéciale rare additionnelle possible
  if (Math.random() < 0.16) {
    const special = SPECIAL_ELEMENTS[Math.floor(Math.random() * SPECIAL_ELEMENTS.length)];
    if (!elements.includes(special)) {
      elements.push(special);
    }
  }

  const qRoll = Math.random();
  const quality: RootQuality =
    qRoll < 0.48 ? 'inferieure' : qRoll < 0.84 ? 'moyenne' : 'superieure';

  // Moins d'éléments = Qi plus concentré par clic (5 éléments dispersent l'absorption)
  const purityFactor =
    elementCount === 1 ? 2.4 : elementCount === 2 ? 1.65 : elementCount === 3 ? 1.1 : elementCount === 4 ? 0.78 : 0.5;
  const qualityMult = quality === 'superieure' ? 1.55 : quality === 'moyenne' ? 1.15 : 0.85;
  const qiPerClickBase = Number((purityFactor * qualityMult).toFixed(2));

  const qualLabel =
    quality === 'superieure' ? 'Supérieure' : quality === 'moyenne' ? 'Moyenne' : 'Inférieure';
  const elemLabels = elements.map((e) => ELEMENT_LABELS[e]).join(' · ');

  return {
    id: `root_${quality}_${elements.join('_')}`,
    name: `Racine ${qualLabel} (${elemLabels})`,
    elements,
    quality,
    isCelestial: false,
    qiPerClickBase,
    qiRateMultiplier: Number((0.75 + purityFactor * 0.28 * qualityMult).toFixed(2)),
    breakthroughBonus: quality === 'superieure' ? 0.1 : quality === 'moyenne' ? 0.04 : -0.04,
    craftFireBonus: elements.includes('feu') ? 0.1 : 0,
    description:
      elementCount >= 4
        ? 'Racine multiple offrant une grande polyvalence élémentaire mais dispersant l’absorption du Qi.'
        : 'Racine spirituelle concentrée favorisant une progression nette dans ses affinités.',
  };
}

/**
 * Génération indépendante du Talent (ne dépend pas de la racine spirituelle).
 */
export function generateRandomTalent(): TalentInfo {
  const roll = Math.random();
  let grade: TalentGrade = 'ordinaire';
  let label = 'Talent Ordinaire';
  let score = 20 + Math.floor(Math.random() * 15);
  let learningSpeed = 1.0;
  let craftBonus = 0.02;
  let breakthroughBonus = 0.0;
  let description = 'Compréhension commune ; la discipline compensera la lenteur initiale.';

  if (roll > 0.97) {
    grade = 'souverain';
    label = 'Talent Souverain';
    score = 92 + Math.floor(Math.random() * 8);
    learningSpeed = 2.0;
    craftBonus = 0.24;
    breakthroughBonus = 0.18;
    description = 'Esprit d’exception né une fois par siècle, saisissant les lois du Dao au premier regard.';
  } else if (roll > 0.89) {
    grade = 'genie';
    label = 'Génie d’Élite';
    score = 76 + Math.floor(Math.random() * 14);
    learningSpeed = 1.65;
    craftBonus = 0.16;
    breakthroughBonus = 0.12;
    description = 'Vif et intuitif, capable de percer les subtilités des techniques avancées.';
  } else if (roll > 0.72) {
    grade = 'prodige';
    label = 'Prodige';
    score = 60 + Math.floor(Math.random() * 14);
    learningSpeed = 1.4;
    craftBonus = 0.11;
    breakthroughBonus = 0.07;
    description = 'Esprit clair permettant d’apprendre vite l’alchimie, la forge et les arts martiaux.';
  } else if (roll > 0.45) {
    grade = 'remarquable';
    label = 'Remarquable';
    score = 45 + Math.floor(Math.random() * 14);
    learningSpeed = 1.22;
    craftBonus = 0.07;
    breakthroughBonus = 0.04;
    description = 'Potentiel solide au-dessus de la moyenne des disciples extérieurs.';
  } else if (roll > 0.22) {
    grade = 'honorable';
    label = 'Honorable';
    score = 32 + Math.floor(Math.random() * 12);
    learningSpeed = 1.1;
    craftBonus = 0.04;
    breakthroughBonus = 0.01;
    description = 'Aptitudes honnêtes, propices à une ascension régulière.';
  }

  return {
    grade,
    label,
    score,
    learningSpeed,
    craftBonus,
    breakthroughBonus,
    description,
  };
}

export function computeDerivedStats(params: {
  pathId: CultivationPathId;
  realmIndex: number;
  realmLevel: number;
  root: SpiritualRoot;
  talent: TalentInfo;
  inventory: InventoryEntry[];
  techniques: LearnedTechnique[];
  injuries: Injury[];
  prevHp?: number;
  prevQi?: number;
  bonusBodyStrength?: number;
  bonusPhysicalTraining?: number;
  bonusSwordTraining?: number;
}): CharacterStats {
  const {
    pathId,
    realmIndex,
    realmLevel,
    root,
    talent,
    inventory,
    techniques,
    injuries,
    prevHp,
    prevQi,
    bonusBodyStrength = 0,
    bonusPhysicalTraining = 0,
    bonusSwordTraining = 0,
  } = params;

  const path = getPathById(pathId);
  const realm = REALMS[Math.min(REALMS.length - 1, Math.max(0, realmIndex))];
  const levelScale = 1 + (realmLevel - 1) * 0.14;
  const totalMult = realm.statMultiplier * levelScale;

  // Équipement
  let eqAtk = 0;
  let eqDef = 0;
  let eqSpeed = 0;
  let eqMaxQi = 0;
  let eqMaxHp = 0;
  let eqQiCtrl = 0;

  for (const entry of inventory) {
    if (!entry.equipped) continue;
    const def = getItemById(entry.itemId);
    if (!def?.stats) continue;
    eqAtk += def.stats.attack ?? 0;
    eqDef += def.stats.defense ?? 0;
    eqSpeed += def.stats.speed ?? 0;
    eqMaxQi += def.stats.maxQi ?? 0;
    eqMaxHp += def.stats.maxHp ?? 0;
    eqQiCtrl += def.stats.qiControl ?? 0;
  }

  // Passifs de techniques apprises
  let techSpeedMult = 1;
  let techHpMult = 1;
  let techCtrlBonus = 0;
  let techAtkBonus = 0;
  let techLuckBonus = 0;
  let masterySum = 0;

  for (const lt of techniques) {
    masterySum += lt.mastery;
    const def = getTechniqueById(lt.techniqueId);
    if (!def) continue;
    if (def.category === 'deplacement') {
      techSpeedMult += 0.1 * (lt.mastery / 50);
    } else if (def.category === 'renforcement') {
      techHpMult += 0.14 * (lt.mastery / 50);
    } else if (def.category === 'respiration') {
      techCtrlBonus += 4 + Math.floor(lt.mastery / 20);
    } else if (def.category === 'detection') {
      techLuckBonus += 8;
    } else if (def.id === 'respiration_abysse_ecarlate') {
      techAtkBonus += 6;
    }
  }

  // Pénalités des blessures
  const combatPenalty = Math.min(
    0.55,
    injuries.reduce((acc, inj) => acc + inj.combatPenalty, 0)
  );
  const injFactor = 1 - combatPenalty;

  const physicalStrength = Math.round(
    (12 * totalMult * path.statBias.physicalStrength + bonusBodyStrength + bonusPhysicalTraining) * injFactor
  );
  const bodyResistance = Math.round(
    (11 * totalMult * path.statBias.bodyResistance + bonusBodyStrength + bonusPhysicalTraining) * injFactor
  );
  const reflexes = Math.round((12 * totalMult * path.statBias.speed + bonusSwordTraining * 0.6) * injFactor);
  const hearing = Math.round(10 * totalMult * (1 + techLuckBonus * 0.01));
  const speed = Math.round((12 * totalMult * path.statBias.speed + eqSpeed + bonusSwordTraining * 0.7) * techSpeedMult * injFactor);

  const maxHp = Math.round(
    (140 * totalMult * (pathId === 'corps' ? 1.3 : 1.0) + eqMaxHp + bodyResistance * 2) * techHpMult
  );
  const maxQi = Math.round(
    (110 * totalMult * (pathId === 'qi' ? 1.3 : 1.0) * root.qiRateMultiplier + eqMaxQi)
  );

  const attack = Math.round(
    (18 * totalMult * path.statBias.attack + eqAtk + techAtkBonus + physicalStrength * 0.35 + bonusSwordTraining) * injFactor
  );
  const defense = Math.round(
    (14 * totalMult * path.statBias.defense + eqDef + bodyResistance * 0.35) * injFactor
  );
  const qiControl = Math.round(
    (10 + realmIndex * 14 + realmLevel * 2) * path.statBias.qiControl +
      talent.score * 0.25 +
      eqQiCtrl +
      techCtrlBonus
  );
  const elementMastery = Math.round(
    (10 + realmIndex * 12 + root.elements.length * 4) *
      (root.isCelestial ? 1.6 : 1) *
      path.statBias.qiControl
  );
  const luck = Math.round(15 + (root.isCelestial ? 22 : 0) + talent.score * 0.2 + techLuckBonus);
  const techniqueMastery = Math.round(techniques.length * 5 + masterySum * 0.4 + bonusSwordTraining * 1.5);
  const craftMastery = Math.round(talent.score * 0.5 + qiControl * 0.3);

  return {
    hp: prevHp !== undefined ? Math.min(maxHp, Math.max(1, prevHp)) : maxHp,
    maxHp,
    qi: prevQi !== undefined ? Math.min(maxQi, Math.max(0, prevQi)) : maxQi,
    maxQi,
    physicalStrength,
    bodyResistance,
    reflexes,
    hearing,
    speed,
    attack,
    defense,
    qiControl,
    elementMastery,
    luck,
    techniqueMastery,
    craftMastery,
  };
}
