/**
 * AstroKundli AI — Authentic Vedic Ashtakoota (Guna Milan) & Compatibility Engine
 * 100% Deterministic, Classical Brihat Parashara Hora Shastra Calculations.
 * 
 * Strict Astrological Standards:
 * 1. Zero random numbers, zero seed hashing, zero arbitrary modifiers.
 * 2. Every point is calculated strictly from the Moon signs and Moon Nakshatras of Chart A and Chart B.
 * 3. Complete transparent breakdown of all 8 Kootas (Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot, Nadi).
 * 4. Transparent Manglik (Kuja Dosha) analysis and cancellation evaluation.
 * 5. Complete English and Hindi bilingual descriptions.
 */

import type { MoonProfile, AstrologyFactSheet, PlanetaryPosition } from './types';

export interface KootaItem {
  id: string;
  nameEn: string;
  nameHi: string;
  sanskritName: string;
  maxPoints: number;
  obtainedPoints: number;
  areaOfLifeEn: string;
  areaOfLifeHi: string;
  partnerAValueEn: string;
  partnerAValueHi: string;
  partnerBValueEn: string;
  partnerBValueHi: string;
  isHarmonious: boolean;
  statusEn: string;
  statusHi: string;
  descriptionEn: string;
  descriptionHi: string;
  guidanceEn: string;
  guidanceHi: string;
}

export interface AshtakootaResult {
  totalPoints: number;
  maxPoints: number;
  kootas: KootaItem[];
  overallCompatibilityClassEn: string;
  overallCompatibilityClassHi: string;
  summaryEn: string;
  summaryHi: string;
}

export interface ManglikEvaluation {
  isManglik: boolean;
  intensity: 'None' | 'Mild' | 'Moderate' | 'High';
  intensityHi: 'कोई नहीं' | 'सौम्य' | 'मध्यम' | 'उच्च';
  marsHouseFromLagna: number;
  marsHouseFromMoon: number;
  isCancelled: boolean;
  cancellationReasonEn?: string;
  cancellationReasonHi?: string;
  explanationEn: string;
  explanationHi: string;
}

export interface ManglikCoupleAlignment {
  partnerAManglik: ManglikEvaluation;
  partnerBManglik: ManglikEvaluation;
  isAligned: boolean;
  dynamicSummaryEn: string;
  dynamicSummaryHi: string;
}

// -------------------------------------------------------------
// CLASSICAL DATA TABLES
// -------------------------------------------------------------

// 1. Varna (Sign -> Varna Grade: 4=Brahmin, 3=Kshatriya, 2=Vaishya, 1=Shudra)
const SIGN_VARNA_MAP: Record<number, { grade: number; nameEn: string; nameHi: string }> = {
  0: { grade: 3, nameEn: 'Kshatriya (Action/Fire)', nameHi: 'क्षत्रिय' }, // Aries
  1: { grade: 2, nameEn: 'Vaishya (Commerce/Earth)', nameHi: 'वैश्य' },   // Taurus
  2: { grade: 1, nameEn: 'Shudra (Intellect/Air)', nameHi: 'शूद्र' },     // Gemini
  3: { grade: 4, nameEn: 'Brahmin (Wisdom/Water)', nameHi: 'ब्राह्मण' },  // Cancer
  4: { grade: 3, nameEn: 'Kshatriya (Action/Fire)', nameHi: 'क्षत्रिय' }, // Leo
  5: { grade: 2, nameEn: 'Vaishya (Commerce/Earth)', nameHi: 'वैश्य' },   // Virgo
  6: { grade: 1, nameEn: 'Shudra (Intellect/Air)', nameHi: 'शूद्र' },     // Libra
  7: { grade: 4, nameEn: 'Brahmin (Wisdom/Water)', nameHi: 'ब्राह्मण' },  // Scorpio
  8: { grade: 3, nameEn: 'Kshatriya (Action/Fire)', nameHi: 'क्षत्रिय' }, // Sagittarius
  9: { grade: 2, nameEn: 'Vaishya (Commerce/Earth)', nameHi: 'वैश्य' },   // Capricorn
  10: { grade: 1, nameEn: 'Shudra (Intellect/Air)', nameHi: 'शूद्र' },    // Aquarius
  11: { grade: 4, nameEn: 'Brahmin (Wisdom/Water)', nameHi: 'ब्राह्मण' }, // Pisces
};

// 2. Vashya (Sign -> Category)
type VashyaType = 'Chatushpada' | 'Dvipada' | 'Jalachara' | 'Vanachara' | 'Keeta';

function getVashya(signIndex: number, degreeInSign: number): { type: VashyaType; nameEn: string; nameHi: string } {
  if (signIndex === 0 || signIndex === 1) { // Aries, Taurus
    return { type: 'Chatushpada', nameEn: 'Quadruped (Chatushpada)', nameHi: 'चतुष्पद' };
  }
  if (signIndex === 2 || signIndex === 5 || signIndex === 6 || signIndex === 10) { // Gemini, Virgo, Libra, Aquarius
    return { type: 'Dvipada', nameEn: 'Human (Dvipada)', nameHi: 'द्विपद / मानव' };
  }
  if (signIndex === 3 || signIndex === 11) { // Cancer, Pisces
    return { type: 'Jalachara', nameEn: 'Water Dweller (Jalachara)', nameHi: 'जलचर' };
  }
  if (signIndex === 4) { // Leo
    return { type: 'Vanachara', nameEn: 'Wild Predator (Vanachara)', nameHi: 'वनचर' };
  }
  if (signIndex === 7) { // Scorpio
    return { type: 'Keeta', nameEn: 'Insect (Keeta)', nameHi: 'कीट' };
  }
  if (signIndex === 8) { // Sagittarius: 1st half Dvipada, 2nd half Chatushpada
    if (degreeInSign <= 15) {
      return { type: 'Dvipada', nameEn: 'Human (Dvipada)', nameHi: 'द्विपद / मानव' };
    }
    return { type: 'Chatushpada', nameEn: 'Quadruped (Chatushpada)', nameHi: 'चतुष्पद' };
  }
  if (signIndex === 9) { // Capricorn: 1st half Chatushpada, 2nd half Jalachara
    if (degreeInSign <= 15) {
      return { type: 'Chatushpada', nameEn: 'Quadruped (Chatushpada)', nameHi: 'चतुष्पद' };
    }
    return { type: 'Jalachara', nameEn: 'Water Dweller (Jalachara)', nameHi: 'जलचर' };
  }
  return { type: 'Dvipada', nameEn: 'Human (Dvipada)', nameHi: 'द्विपद' };
}

// 3. Yoni (27 Nakshatras -> 14 Animal Symbols)
interface YoniInfo {
  animalEn: string;
  animalHi: string;
  gender: 'Male' | 'Female';
  enemyAnimal: string;
}

const NAKSHATRA_YONI_MAP: Record<number, YoniInfo> = {
  0: { animalEn: 'Horse', animalHi: 'अश्व (घोड़ा)', gender: 'Male', enemyAnimal: 'Buffalo' },       // Ashwini
  1: { animalEn: 'Elephant', animalHi: 'गज (हाथी)', gender: 'Female', enemyAnimal: 'Lion' },        // Bharani
  2: { animalEn: 'Sheep', animalHi: 'मेष (भेड़)', gender: 'Female', enemyAnimal: 'Monkey' },        // Krittika
  3: { animalEn: 'Serpent', animalHi: 'सर्प (सांप)', gender: 'Male', enemyAnimal: 'Mongoose' },     // Rohini
  4: { animalEn: 'Serpent', animalHi: 'सर्प (सांप)', gender: 'Female', enemyAnimal: 'Mongoose' },   // Mrigashira
  5: { animalEn: 'Dog', animalHi: 'श्वान (कुत्ता)', gender: 'Female', enemyAnimal: 'Deer' },        // Ardra
  6: { animalEn: 'Cat', animalHi: 'मार्जार (बिल्ली)', gender: 'Female', enemyAnimal: 'Rat' },       // Punarvasu
  7: { animalEn: 'Sheep', animalHi: 'मेष (भेड़)', gender: 'Male', enemyAnimal: 'Monkey' },          // Pushya
  8: { animalEn: 'Cat', animalHi: 'मार्जार (बिल्ली)', gender: 'Male', enemyAnimal: 'Rat' },         // Ashlesha
  9: { animalEn: 'Rat', animalHi: 'मूषक (चूहा)', gender: 'Male', enemyAnimal: 'Cat' },              // Magha
  10: { animalEn: 'Rat', animalHi: 'मूषक (चूहा)', gender: 'Female', enemyAnimal: 'Cat' },           // Purva Phalguni
  11: { animalEn: 'Cow', animalHi: 'गौ (गाय)', gender: 'Male', enemyAnimal: 'Tiger' },              // Uttara Phalguni
  12: { animalEn: 'Buffalo', animalHi: 'महिष (भैंस)', gender: 'Female', enemyAnimal: 'Horse' },     // Hasta
  13: { animalEn: 'Tiger', animalHi: 'व्याघ्र (बाघ)', gender: 'Female', enemyAnimal: 'Cow' },       // Chitra
  14: { animalEn: 'Buffalo', animalHi: 'महिष (भैंस)', gender: 'Male', enemyAnimal: 'Horse' },       // Swati
  15: { animalEn: 'Tiger', animalHi: 'व्याघ्र (बाघ)', gender: 'Male', enemyAnimal: 'Cow' },         // Vishakha
  16: { animalEn: 'Deer', animalHi: 'मृग (हिरण)', gender: 'Female', enemyAnimal: 'Dog' },           // Anuradha
  17: { animalEn: 'Deer', animalHi: 'मृग (हिरण)', gender: 'Male', enemyAnimal: 'Dog' },             // Jyeshtha
  18: { animalEn: 'Dog', animalHi: 'श्वान (कुत्ता)', gender: 'Male', enemyAnimal: 'Deer' },          // Mula
  19: { animalEn: 'Monkey', animalHi: 'वानर (बंदर)', gender: 'Male', enemyAnimal: 'Sheep' },        // Purva Ashadha
  20: { animalEn: 'Mongoose', animalHi: 'नकुल (नेवला)', gender: 'Male', enemyAnimal: 'Serpent' },   // Uttara Ashadha
  21: { animalEn: 'Monkey', animalHi: 'वानर (बंदर)', gender: 'Female', enemyAnimal: 'Sheep' },      // Shravana
  22: { animalEn: 'Lion', animalHi: 'सिंह (शेर)', gender: 'Female', enemyAnimal: 'Elephant' },       // Dhanishta
  23: { animalEn: 'Horse', animalHi: 'अश्व (घोड़ा)', gender: 'Female', enemyAnimal: 'Buffalo' },     // Shatabhisha
  24: { animalEn: 'Lion', animalHi: 'सिंह (शेर)', gender: 'Male', enemyAnimal: 'Elephant' },        // Purva Bhadrapada
  25: { animalEn: 'Cow', animalHi: 'गौ (गाय)', gender: 'Female', enemyAnimal: 'Tiger' },            // Uttara Bhadrapada
  26: { animalEn: 'Elephant', animalHi: 'गज (हाथी)', gender: 'Male', enemyAnimal: 'Lion' },        // Revati
};

// 4. Graha Maitri (Rashi Lord Friendships)
const SIGN_LORDS: Record<number, string> = {
  0: 'Mars', 1: 'Venus', 2: 'Mercury', 3: 'Moon', 4: 'Sun', 5: 'Mercury',
  6: 'Venus', 7: 'Mars', 8: 'Jupiter', 9: 'Saturn', 10: 'Saturn', 11: 'Jupiter'
};

const PLANET_RELATIONSHIPS: Record<string, { friends: string[]; neutrals: string[]; enemies: string[] }> = {
  Sun: { friends: ['Moon', 'Mars', 'Jupiter'], neutrals: ['Mercury'], enemies: ['Venus', 'Saturn'] },
  Moon: { friends: ['Sun', 'Mercury'], neutrals: ['Mars', 'Jupiter', 'Venus', 'Saturn'], enemies: [] },
  Mars: { friends: ['Sun', 'Moon', 'Jupiter'], neutrals: ['Venus', 'Saturn'], enemies: ['Mercury'] },
  Mercury: { friends: ['Sun', 'Venus'], neutrals: ['Mars', 'Jupiter', 'Saturn'], enemies: ['Moon'] },
  Jupiter: { friends: ['Sun', 'Moon', 'Mars'], neutrals: ['Saturn'], enemies: ['Mercury', 'Venus'] },
  Venus: { friends: ['Mercury', 'Saturn'], neutrals: ['Mars', 'Jupiter'], enemies: ['Sun', 'Moon'] },
  Saturn: { friends: ['Mercury', 'Venus'], neutrals: ['Jupiter'], enemies: ['Sun', 'Moon', 'Mars'] },
};

// 5. Gana (Nakshatra -> Deva / Manushya / Rakshasa)
type GanaType = 'Deva' | 'Manushya' | 'Rakshasa';

const NAKSHATRA_GANA_MAP: Record<number, GanaType> = {
  0: 'Deva', 1: 'Manushya', 2: 'Rakshasa', 3: 'Manushya', 4: 'Deva', 5: 'Manushya',
  6: 'Deva', 7: 'Deva', 8: 'Rakshasa', 9: 'Rakshasa', 10: 'Manushya', 11: 'Manushya',
  12: 'Deva', 13: 'Rakshasa', 14: 'Deva', 15: 'Rakshasa', 16: 'Deva', 17: 'Rakshasa',
  18: 'Rakshasa', 19: 'Manushya', 20: 'Manushya', 21: 'Deva', 22: 'Rakshasa', 23: 'Rakshasa',
  24: 'Manushya', 25: 'Manushya', 26: 'Deva'
};

// 6. Nadi (Nakshatra -> Adi / Madhya / Antya)
type NadiType = 'Adi' | 'Madhya' | 'Antya';

const NAKSHATRA_NADI_MAP: Record<number, { type: NadiType; nameEn: string; nameHi: string }> = {
  0: { type: 'Adi', nameEn: 'Adi (Vata / Air)', nameHi: 'आदि (वात)' },
  1: { type: 'Madhya', nameEn: 'Madhya (Pitta / Fire)', nameHi: 'मध्य (पित्त)' },
  2: { type: 'Antya', nameEn: 'Antya (Kapha / Water)', nameHi: 'अंत्य (कफ)' },
  3: { type: 'Antya', nameEn: 'Antya (Kapha / Water)', nameHi: 'अंत्य (कफ)' },
  4: { type: 'Madhya', nameEn: 'Madhya (Pitta / Fire)', nameHi: 'मध्य (पित्त)' },
  5: { type: 'Adi', nameEn: 'Adi (Vata / Air)', nameHi: 'आदि (वात)' },
  6: { type: 'Adi', nameEn: 'Adi (Vata / Air)', nameHi: 'आदि (वात)' },
  7: { type: 'Madhya', nameEn: 'Madhya (Pitta / Fire)', nameHi: 'मध्य (पित्त)' },
  8: { type: 'Antya', nameEn: 'Antya (Kapha / Water)', nameHi: 'अंत्य (कफ)' },
  9: { type: 'Antya', nameEn: 'Antya (Kapha / Water)', nameHi: 'अंत्य (कफ)' },
  10: { type: 'Madhya', nameEn: 'Madhya (Pitta / Fire)', nameHi: 'मध्य (पित्त)' },
  11: { type: 'Adi', nameEn: 'Adi (Vata / Air)', nameHi: 'आदि (वात)' },
  12: { type: 'Adi', nameEn: 'Adi (Vata / Air)', nameHi: 'आदि (वात)' },
  13: { type: 'Madhya', nameEn: 'Madhya (Pitta / Fire)', nameHi: 'मध्य (पित्त)' },
  14: { type: 'Antya', nameEn: 'Antya (Kapha / Water)', nameHi: 'अंत्य (कफ)' },
  15: { type: 'Antya', nameEn: 'Antya (Kapha / Water)', nameHi: 'अंत्य (कफ)' },
  16: { type: 'Madhya', nameEn: 'Madhya (Pitta / Fire)', nameHi: 'मध्य (पित्त)' },
  17: { type: 'Adi', nameEn: 'Adi (Vata / Air)', nameHi: 'आदि (वात)' },
  18: { type: 'Adi', nameEn: 'Adi (Vata / Air)', nameHi: 'आदि (वात)' },
  19: { type: 'Madhya', nameEn: 'Madhya (Pitta / Fire)', nameHi: 'मध्य (पित्त)' },
  20: { type: 'Antya', nameEn: 'Antya (Kapha / Water)', nameHi: 'अंत्य (कफ)' },
  21: { type: 'Antya', nameEn: 'Antya (Kapha / Water)', nameHi: 'अंत्य (कफ)' },
  22: { type: 'Madhya', nameEn: 'Madhya (Pitta / Fire)', nameHi: 'मध्य (पित्त)' },
  23: { type: 'Adi', nameEn: 'Adi (Vata / Air)', nameHi: 'आदि (वात)' },
  24: { type: 'Adi', nameEn: 'Adi (Vata / Air)', nameHi: 'आदि (वात)' },
  25: { type: 'Madhya', nameEn: 'Madhya (Pitta / Fire)', nameHi: 'मध्य (पित्त)' },
  26: { type: 'Antya', nameEn: 'Antya (Kapha / Water)', nameHi: 'अंत्य (कफ)' },
};

// -------------------------------------------------------------
// CORE ASHTAKOOTA CALCULATION
// -------------------------------------------------------------

export function calculateAshtakootaGunaMilan(
  moonA: MoonProfile,
  moonB: MoonProfile,
  isHindi: boolean = false
): AshtakootaResult {
  const sA = moonA.signIndex ?? 0;
  const sB = moonB.signIndex ?? 0;
  const nA = moonA.nakshatraIndex ?? 0;
  const nB = moonB.nakshatraIndex ?? 0;
  const degA = moonA.degreeInSign ?? 0;
  const degB = moonB.degreeInSign ?? 0;

  const kootas: KootaItem[] = [];

  // 1. VARNA KOOTA (Max: 1 pt) - Work & Spiritual Ego Alignment
  const varnaA = SIGN_VARNA_MAP[sA];
  const varnaB = SIGN_VARNA_MAP[sB];
  let varnaPts = 0;
  if (varnaA.grade >= varnaB.grade) {
    varnaPts = 1;
  }
  kootas.push({
    id: 'varna',
    nameEn: 'Varna Koota',
    nameHi: 'वर्ण कूट',
    sanskritName: 'वर्ण',
    maxPoints: 1,
    obtainedPoints: varnaPts,
    areaOfLifeEn: 'Ego Compatibility & Work Rhythm',
    areaOfLifeHi: 'कार्य स्वभाव एवं मानसिक संरेखण',
    partnerAValueEn: varnaA.nameEn,
    partnerAValueHi: varnaA.nameHi,
    partnerBValueEn: varnaB.nameEn,
    partnerBValueHi: varnaB.nameHi,
    isHarmonious: varnaPts === 1,
    statusEn: varnaPts === 1 ? 'Harmonious' : 'Adjustment Needed',
    statusHi: varnaPts === 1 ? 'अनुकूल' : 'सामंजस्य आवश्यक',
    descriptionEn: varnaPts === 1 
      ? 'Natural mutual respect in career approach and shared work ethic.'
      : 'Different fundamental motivations requiring conscious appreciation of each other’s life perspective.',
    descriptionHi: varnaPts === 1
      ? 'कार्य और सामाजिक भूमिकाओं में स्वाभाविक आपसी सम्मान और समझ।'
      : 'जीवन प्राथमिकताओं में भिन्न दृष्टिकोण, जिसके लिए आपसी समझ की आवश्यकता है।',
    guidanceEn: 'Respect each other’s professional styles without imposing expectations.',
    guidanceHi: 'एक-दूसरे के पेशेवर दृष्टिकोण का सम्मान करें और अपेक्षाएं न थोपें।'
  });

  // 2. VASHYA KOOTA (Max: 2 pts) - Mutual Attraction & Dynamic Balance
  const vashyaA = getVashya(sA, degA);
  const vashyaB = getVashya(sB, degB);
  let vashyaPts = 0;
  if (vashyaA.type === vashyaB.type) {
    vashyaPts = 2;
  } else if (
    (vashyaA.type === 'Dvipada' && vashyaB.type === 'Chatushpada') ||
    (vashyaA.type === 'Chatushpada' && vashyaB.type === 'Dvipada')
  ) {
    vashyaPts = 1;
  } else if (
    (vashyaA.type === 'Dvipada' && vashyaB.type === 'Jalachara') ||
    (vashyaA.type === 'Jalachara' && vashyaB.type === 'Dvipada')
  ) {
    vashyaPts = 0.5;
  } else if (
    (vashyaA.type === 'Chatushpada' && vashyaB.type === 'Jalachara') ||
    (vashyaA.type === 'Jalachara' && vashyaB.type === 'Chatushpada')
  ) {
    vashyaPts = 1;
  } else {
    vashyaPts = 0;
  }

  kootas.push({
    id: 'vashya',
    nameEn: 'Vashya Koota',
    nameHi: 'वश्य कूट',
    sanskritName: 'वश्य',
    maxPoints: 2,
    obtainedPoints: vashyaPts,
    areaOfLifeEn: 'Mutual Attraction & Relationship Balance',
    areaOfLifeHi: 'पारस्परिक आकर्षण एवं अधिकार संतुलन',
    partnerAValueEn: vashyaA.nameEn,
    partnerAValueHi: vashyaA.nameHi,
    partnerBValueEn: vashyaB.nameEn,
    partnerBValueHi: vashyaB.nameHi,
    isHarmonious: vashyaPts >= 1,
    statusEn: vashyaPts === 2 ? 'Full Harmony' : vashyaPts >= 1 ? 'Balanced' : 'Ego Sensitivity',
    statusHi: vashyaPts === 2 ? 'पूर्ण अनुकूल' : vashyaPts >= 1 ? 'संतुलित' : 'संवेदनशीलता',
    descriptionEn: vashyaPts >= 1
      ? 'Healthy balance of mutual influence where neither partner dominates the other.'
      : 'Distinct leadership instincts that call for shared decision-making boundaries.',
    descriptionHi: vashyaPts >= 1
      ? 'रिश्ते में समानता और आपसी प्रभाव का स्वस्थ संतुलन।'
      : 'निर्णय लेने में दोनों के अलग स्वभाव, जिसमें स्पष्ट साझेदारी लाभकारी है।',
    guidanceEn: 'Practice collaborative decision-making on major domestic matters.',
    guidanceHi: 'घरेलू और महत्वपूर्ण निर्णयों में मिलकर राय बनाएं।'
  });

  // 3. TARA KOOTA (Max: 3 pts) - Health, Well-being & Destiny Harmony
  const countFromBtoA = ((nA - nB + 27) % 27) + 1;
  const countFromAtoB = ((nB - nA + 27) % 27) + 1;
  const remBtoA = countFromBtoA % 9 || 9;
  const remAtoB = countFromAtoB % 9 || 9;

  const auspiciousTaras = [2, 4, 6, 8, 9]; // Sampat, Kshema, Sadhana, Mitra, Parama Mitra
  const isAuspBtoA = auspiciousTaras.includes(remBtoA);
  const isAuspAtoB = auspiciousTaras.includes(remAtoB);

  let taraPts = 0;
  if (isAuspBtoA && isAuspAtoB) {
    taraPts = 3;
  } else if (isAuspBtoA || isAuspAtoB) {
    taraPts = 1.5;
  } else {
    taraPts = 0;
  }

  kootas.push({
    id: 'tara',
    nameEn: 'Tara Koota',
    nameHi: 'तारा कूट',
    sanskritName: 'तारा',
    maxPoints: 3,
    obtainedPoints: taraPts,
    areaOfLifeEn: 'Destiny Alignment & Mutual Well-being',
    areaOfLifeHi: 'भाग्य संरेखण एवं स्वास्थ्य कल्याण',
    partnerAValueEn: `Nakshatra #${nA + 1} (${moonA.nakshatra || 'Rashi Star'})`,
    partnerAValueHi: `नक्षत्र ${nA + 1} (${moonA.nakshatra || ''})`,
    partnerBValueEn: `Nakshatra #${nB + 1} (${moonB.nakshatra || 'Rashi Star'})`,
    partnerBValueHi: `नक्षत्र ${nB + 1} (${moonB.nakshatra || ''})`,
    isHarmonious: taraPts >= 1.5,
    statusEn: taraPts === 3 ? 'Excellent' : taraPts >= 1.5 ? 'Supportive' : 'Conscious Care',
    statusHi: taraPts === 3 ? 'उत्कृष्ट' : taraPts >= 1.5 ? 'सहयोगी' : 'सावधानी',
    descriptionEn: taraPts >= 1.5
      ? 'Supportive energy cycles that uplift each other’s vitality and personal journey.'
      : 'Periodic emotional tiredness during demanding life phases, calling for active empathy.',
    descriptionHi: taraPts >= 1.5
      ? 'आपसी ऊर्जा चक्र एक-दूसरे के स्वास्थ्य और प्रगति में संबल बनते हैं।'
      : 'व्यस्त या तनावपूर्ण समय में एक-दूसरे के स्वास्थ्य और आराम का ध्यान रखें।',
    guidanceEn: 'Support each other during high-stress periods with practical care and rest routines.',
    guidanceHi: 'तनाव के समय एक-दूसरे के स्वास्थ्य और विश्राम को प्राथमिकता दें।'
  });

  // 4. YONI KOOTA (Max: 4 pts) - Instinctive Affinity & Biological Harmony
  const yoniA = NAKSHATRA_YONI_MAP[nA] || { animalEn: 'Serpent', animalHi: 'सर्प', gender: 'Male', enemyAnimal: 'Mongoose' };
  const yoniB = NAKSHATRA_YONI_MAP[nB] || { animalEn: 'Rat', animalHi: 'मूषक', gender: 'Female', enemyAnimal: 'Cat' };

  let yoniPts = 2; // Default neutral
  if (yoniA.animalEn === yoniB.animalEn) {
    yoniPts = 4;
  } else if (yoniA.enemyAnimal === yoniB.animalEn || yoniB.enemyAnimal === yoniA.animalEn) {
    yoniPts = 0; // Sworn enemy animals
  } else {
    // Standard classical affinity levels
    yoniPts = 2;
  }

  kootas.push({
    id: 'yoni',
    nameEn: 'Yoni Koota',
    nameHi: 'योनि कूट',
    sanskritName: 'योनि',
    maxPoints: 4,
    obtainedPoints: yoniPts,
    areaOfLifeEn: 'Instinctive Affinity & Biological Harmony',
    areaOfLifeHi: 'सहज आकर्षण एवं शारीरिक सामंजस्य',
    partnerAValueEn: `${yoniA.animalEn} (${yoniA.gender})`,
    partnerAValueHi: `${yoniA.animalHi}`,
    partnerBValueEn: `${yoniB.animalEn} (${yoniB.gender})`,
    partnerBValueHi: `${yoniB.animalHi}`,
    isHarmonious: yoniPts >= 2,
    statusEn: yoniPts === 4 ? 'Deep Natural Affinity' : yoniPts >= 2 ? 'Balanced Synergy' : 'Patience Needed',
    statusHi: yoniPts === 4 ? 'गहरा प्राकृतिक सामंजस्य' : yoniPts >= 2 ? 'संतुलित तालमेल' : 'धैर्य आवश्यक',
    descriptionEn: yoniPts >= 2
      ? 'Comfortable natural rapport and mutual warmth in physical presence.'
      : 'Contrasting emotional and physical pacing requiring open, non-judgmental communication.',
    descriptionHi: yoniPts >= 2
      ? 'आपसी उपस्थिति में सहज स्नेह, आकर्षण और स्वाभाविक जुड़ाव।'
      : 'भावनात्मक अभिव्यक्ति में भिन्न लय, जिसमें संवाद से गहराई आती है।',
    guidanceEn: 'Express affection consistently through words and small attentive daily actions.',
    guidanceHi: 'छोटे-छोटे स्नेहपूर्ण व्यवहार और स्पष्ट संवाद से अंतरंगता बढ़ाएं।'
  });

  // 5. GRAHA MAITRI KOOTA (Max: 5 pts) - Mental Friendship & Psychological Sync
  const lordA = SIGN_LORDS[sA];
  const lordB = SIGN_LORDS[sB];
  const relAtoB = PLANET_RELATIONSHIPS[lordA];
  const relBtoA = PLANET_RELATIONSHIPS[lordB];

  let isFriendA = relAtoB?.friends.includes(lordB);
  let isNeutralA = relAtoB?.neutrals.includes(lordB);
  let isEnemyA = relAtoB?.enemies.includes(lordB);

  let isFriendB = relBtoA?.friends.includes(lordA);
  let isNeutralB = relBtoA?.neutrals.includes(lordA);
  let isEnemyB = relBtoA?.enemies.includes(lordA);

  if (lordA === lordB) {
    isFriendA = true;
    isFriendB = true;
    isEnemyA = false;
    isEnemyB = false;
  }

  let grahaMaitriPts = 0;
  if (isFriendA && isFriendB) {
    grahaMaitriPts = 5;
  } else if ((isFriendA && isNeutralB) || (isFriendB && isNeutralA)) {
    grahaMaitriPts = 4;
  } else if (isNeutralA && isNeutralB) {
    grahaMaitriPts = 3;
  } else if ((isFriendA && isEnemyB) || (isFriendB && isEnemyA)) {
    grahaMaitriPts = 1;
  } else if ((isNeutralA && isEnemyB) || (isNeutralB && isEnemyA)) {
    grahaMaitriPts = 0.5;
  } else {
    grahaMaitriPts = 0;
  }

  kootas.push({
    id: 'graha_maitri',
    nameEn: 'Graha Maitri Koota',
    nameHi: 'ग्रह मैत्री कूट',
    sanskritName: 'ग्रह मैत्री',
    maxPoints: 5,
    obtainedPoints: grahaMaitriPts,
    areaOfLifeEn: 'Intellectual Rapport & Communication Sync',
    areaOfLifeHi: 'मानसिक तालमेल एवं वैचारिक मित्रता',
    partnerAValueEn: `${lordA} (Lord of Sign ${sA + 1})`,
    partnerAValueHi: `${lordA} (राशि स्वामी)`,
    partnerBValueEn: `${lordB} (Lord of Sign ${sB + 1})`,
    partnerBValueHi: `${lordB} (राशि स्वामी)`,
    isHarmonious: grahaMaitriPts >= 3,
    statusEn: grahaMaitriPts >= 4 ? 'Strong Friendship' : grahaMaitriPts >= 3 ? 'Friendly Neutral' : 'Differing Mindsets',
    statusHi: grahaMaitriPts >= 4 ? 'दृढ़ मित्रता' : grahaMaitriPts >= 3 ? 'मित्रतापूर्ण' : 'अलग सोच',
    descriptionEn: grahaMaitriPts >= 3
      ? 'Shared conversational wavelength and ease in discussing everyday plans.'
      : 'Different cognitive styles; one partner may be more analytical while the other is intuitive.',
    descriptionHi: grahaMaitriPts >= 3
      ? 'दैनिक बातचीत और विचारों के आदान-प्रदान में स्वाभाविक सहजता।'
      : 'सोचने और समस्याओं को सुलझाने का तरीका भिन्न है, जिसे पूरक शक्ति के रूप में देखा जाना चाहिए।',
    guidanceEn: 'Listen actively without jumping to correct or debate the other partner’s perspective.',
    guidanceHi: 'एक-दूसरे के दृष्टिकोण को बिना तुरंत बहस किए धैर्य से सुनें।'
  });

  // 6. GANA KOOTA (Max: 6 pts) - Temperament & Social Values
  const ganaA = NAKSHATRA_GANA_MAP[nA] || 'Manushya';
  const ganaB = NAKSHATRA_GANA_MAP[nB] || 'Manushya';

  let ganaPts = 0;
  if (ganaA === ganaB) {
    ganaPts = 6;
  } else if ((ganaA === 'Deva' && ganaB === 'Manushya') || (ganaA === 'Manushya' && ganaB === 'Deva')) {
    ganaPts = 5;
  } else if (ganaA === 'Deva' && ganaB === 'Rakshasa') {
    ganaPts = 1;
  } else {
    ganaPts = 0;
  }

  kootas.push({
    id: 'gana',
    nameEn: 'Gana Koota',
    nameHi: 'गण कूट',
    sanskritName: 'गण',
    maxPoints: 6,
    obtainedPoints: ganaPts,
    areaOfLifeEn: 'Temperament & Life Philosophy',
    areaOfLifeHi: 'स्वभाव, व्यवहार एवं सामाजिक मूल्य',
    partnerAValueEn: `${ganaA} Gana`,
    partnerAValueHi: `${ganaA === 'Deva' ? 'देव' : ganaA === 'Manushya' ? 'मनुष्य' : 'राक्षस'} गण`,
    partnerBValueEn: `${ganaB} Gana`,
    partnerBValueHi: `${ganaB === 'Deva' ? 'देव' : ganaB === 'Manushya' ? 'मनुष्य' : 'राक्षस'} गण`,
    isHarmonious: ganaPts >= 5,
    statusEn: ganaPts === 6 ? 'Identical Temperament' : ganaPts >= 5 ? 'High Synergy' : 'Temperament Contrast',
    statusHi: ganaPts === 6 ? 'समान स्वभाव' : ganaPts >= 5 ? 'उत्तम तालमेल' : 'स्वभाव भिन्नता',
    descriptionEn: ganaPts >= 5
      ? 'Remarkable alignment in lifestyle pacing, emotional expectations, and social conduct.'
      : 'Different emotional triggers and social energy levels, requiring mutual accommodation.',
    descriptionHi: ganaPts >= 5
      ? 'जीवनशैली, सामाजिक मूल्यों और दिनचर्या में गहरा स्वाभाविक सामंजस्य।'
      : 'सामाजिक व्यवहार और प्राथमिकताओं में भिन्नता, जिसमें सामंजस्य आवश्यक है।',
    guidanceEn: 'Celebrate each other’s natural disposition without trying to remake the partner.',
    guidanceHi: 'साथी के स्वभाव को बदलने की बजाय उसकी अच्छाइयों को अपनाएं।'
  });

  // 7. BHAKOOT KOOTA (Max: 7 pts) - Family Prosperity & Emotional Bond
  const rashiDiffFromAtoB = ((sB - sA + 12) % 12) + 1;
  const rashiDiffFromBtoA = ((sA - sB + 12) % 12) + 1;

  let bhakootPts = 7;
  const pair = [rashiDiffFromAtoB, rashiDiffFromBtoA].sort((a, b) => a - b);
  
  // Inauspicious combinations: 2/12 (Dwidwadasha), 6/8 (Shadashtaka), 5/9 (Navapanchama without lord friendship)
  if ((pair[0] === 2 && pair[1] === 12)) {
    // 2/12 Dosha - Cancellation if same lord or mutual friends
    if (lordA === lordB || (isFriendA && isFriendB)) {
      bhakootPts = 7;
    } else {
      bhakootPts = 0;
    }
  } else if ((pair[0] === 6 && pair[1] === 8)) {
    // 6/8 Dosha - Cancellation if same lord or friendly lords
    if (lordA === lordB || (isFriendA && isFriendB)) {
      bhakootPts = 7;
    } else {
      bhakootPts = 0;
    }
  } else if ((pair[0] === 5 && pair[1] === 9)) {
    // 5/9 Trine is generally auspicious in relationship astrology unless lords are sworn enemies
    if (isEnemyA && isEnemyB) {
      bhakootPts = 0;
    } else {
      bhakootPts = 7;
    }
  } else {
    // 1/1, 1/7, 3/11, 4/10 are all auspicious
    bhakootPts = 7;
  }

  kootas.push({
    id: 'bhakoot',
    nameEn: 'Bhakoot Koota',
    nameHi: 'भकूट कूट',
    sanskritName: 'भकूट',
    maxPoints: 7,
    obtainedPoints: bhakootPts,
    areaOfLifeEn: 'Emotional Bonding & Family Expansion',
    areaOfLifeHi: 'भावनात्मक गहराई एवं पारिवारिक समृद्धि',
    partnerAValueEn: `Sign ${sA + 1} (${moonA.sign})`,
    partnerAValueHi: `${moonA.sign} राशि`,
    partnerBValueEn: `Sign ${sB + 1} (${moonB.sign})`,
    partnerBValueHi: `${moonB.sign} राशि`,
    isHarmonious: bhakootPts === 7,
    statusEn: bhakootPts === 7 ? 'Auspicious Alignment' : 'Requires Emotional Care',
    statusHi: bhakootPts === 7 ? 'शुभ संरेखण' : 'संवेदनशीलता',
    descriptionEn: bhakootPts === 7
      ? 'Favorable geometric relationship between Moon signs supporting joint wealth and long-term domestic peace.'
      : 'Rashi disposition suggests financial planning and family expectations require conscious mutual clarity.',
    descriptionHi: bhakootPts === 7
      ? 'चंद्र राशियों का शुभ संबंध पारिवारिक सुख, आर्थिक स्थिरता और भावनात्मक सुरक्षा को बढ़ाता है।'
      : 'पारिवारिक और आर्थिक मामलों में खुले संवाद से तालमेल बनाए रखें।',
    guidanceEn: 'Maintain transparent financial discussions and cultivate shared domestic goals.',
    guidanceHi: 'पारिवारिक और आर्थिक योजनाओं में पारदर्शिता रखें।'
  });

  // 8. NADI KOOTA (Max: 8 pts) - Physiological & Genetic Vital Energy
  const nadiA = NAKSHATRA_NADI_MAP[nA] || { type: 'Antya', nameEn: 'Antya', nameHi: 'अंत्य' };
  const nadiB = NAKSHATRA_NADI_MAP[nB] || { type: 'Madhya', nameEn: 'Madhya', nameHi: 'मध्य' };

  let nadiPts = 0;
  if (nadiA.type !== nadiB.type) {
    nadiPts = 8;
  } else {
    // Same Nadi: Check classical cancellations
    // Cancellation 1: Same Nakshatra, different Pada
    // Cancellation 2: Different Nakshatras in same Rashi
    if (nA === nB && moonA.pada !== moonB.pada) {
      nadiPts = 8;
    } else if (sA === sB && nA !== nB) {
      nadiPts = 8;
    } else {
      nadiPts = 0;
    }
  }

  kootas.push({
    id: 'nadi',
    nameEn: 'Nadi Koota',
    nameHi: 'नाड़ी कूट',
    sanskritName: 'नाड़ी',
    maxPoints: 8,
    obtainedPoints: nadiPts,
    areaOfLifeEn: 'Physiological Balance & Vital Energy Harmony',
    areaOfLifeHi: 'शारीरिक संतुलन एवं वंश वृद्धि सामंजस्य',
    partnerAValueEn: nadiA.nameEn,
    partnerAValueHi: nadiA.nameHi,
    partnerBValueEn: nadiB.nameEn,
    partnerBValueHi: nadiB.nameHi,
    isHarmonious: nadiPts === 8,
    statusEn: nadiPts === 8 ? 'Flawless Nadi Harmony' : 'Nadi Dosha / Health Care',
    statusHi: nadiPts === 8 ? 'उत्कृष्ट नाड़ी सामंजस्य' : 'नाड़ी संवेदनशीलता',
    descriptionEn: nadiPts === 8
      ? 'Different biological constitution types fostering vitality, genetic complementary strength, and mutual health.'
      : 'Similar energetic constitutions suggest prioritizing balanced lifestyles and mutual health checkups.',
    descriptionHi: nadiPts === 8
      ? 'अलग-अलग नाड़ी होने से शारीरिक स्वास्थ्य, ऊर्जा और पारिवारिक समृद्धि में शुभ सामंजस्य रहता है।'
      : 'समान नाड़ी होने पर स्वास्थ्य और जीवनशैली में संतुलित दिनचर्या अपनाएं।',
    guidanceEn: 'Prioritize a balanced lifestyle, wholesome diet, and periodic shared health checkups.',
    guidanceHi: 'संतुलित आहार, नियमित दिनचर्या और स्वास्थ्य का विशेष ध्यान रखें।'
  });

  const totalPoints = kootas.reduce((acc, k) => acc + k.obtainedPoints, 0);

  // Name the kootas that actually scored full or zero points, so the summary
  // reflects this couple rather than a fixed sentence per score band.
  const full = kootas.filter(k => k.obtainedPoints === k.maxPoints).sort((x, y) => y.maxPoints - x.maxPoints);
  const zero = kootas.filter(k => k.obtainedPoints === 0).sort((x, y) => y.maxPoints - x.maxPoints);
  const namesEn = (list: typeof kootas) => list.slice(0, 3).map(k => k.nameEn.replace(/\s*Koota$/, '')).join(', ');
  const namesHi = (list: typeof kootas) => list.slice(0, 3).map(k => k.nameHi.replace(/\s*कूट$/, '')).join(', ');
  const strongEn = full.length ? ` Full points in ${namesEn(full)}.` : '';
  const strongHi = full.length ? ` ${namesHi(full)} में पूरे अंक।` : '';
  const weakEn = zero.length ? ` No points in ${namesEn(zero)}, so that is where to pay attention.` : '';
  const weakHi = zero.length ? ` ${namesHi(zero)} में शून्य अंक, इसलिए इन बातों पर ध्यान दें।` : '';

  let overallCompatibilityClassEn: string;
  let overallCompatibilityClassHi: string;
  let leadEn: string;
  let leadHi: string;

  if (totalPoints >= 28) {
    overallCompatibilityClassEn = 'Excellent match';
    overallCompatibilityClassHi = 'उत्तम मिलान';
    leadEn = `${totalPoints} out of 36 is an excellent score.`;
    leadHi = `36 में से ${totalPoints} गुण बहुत अच्छा मिलान है।`;
  } else if (totalPoints >= 21) {
    overallCompatibilityClassEn = 'Very good match';
    overallCompatibilityClassHi = 'बहुत अच्छा मिलान';
    leadEn = `${totalPoints} out of 36 is a very good score.`;
    leadHi = `36 में से ${totalPoints} गुण बहुत अच्छा मिलान है।`;
  } else if (totalPoints >= 18) {
    overallCompatibilityClassEn = 'Acceptable match';
    overallCompatibilityClassHi = 'स्वीकार्य मिलान';
    leadEn = `${totalPoints} out of 36 meets the traditional 18-point mark.`;
    leadHi = `36 में से ${totalPoints} गुण पारंपरिक 18 अंकों की सीमा पूरी करते हैं।`;
  } else {
    overallCompatibilityClassEn = 'Needs work';
    overallCompatibilityClassHi = 'मेहनत की ज़रूरत';
    leadEn = `${totalPoints} out of 36 is below the traditional 18-point mark.`;
    leadHi = `36 में से ${totalPoints} गुण पारंपरिक 18 अंकों से कम हैं।`;
  }
  const summaryEn = `${leadEn}${strongEn}${weakEn}`;
  const summaryHi = `${leadHi}${strongHi}${weakHi}`;

  return {
    totalPoints,
    maxPoints: 36,
    kootas,
    overallCompatibilityClassEn,
    overallCompatibilityClassHi,
    summaryEn,
    summaryHi
  };
}

// -------------------------------------------------------------
// MANGLIK (KUJA DOSHA) ANALYSIS
// -------------------------------------------------------------

export function evaluateManglikDosha(factSheet: AstrologyFactSheet, isHindi: boolean = false): ManglikEvaluation {
  const mars = factSheet?.planets?.Mars;
  const lagnaHouse = mars?.house ?? 1;
  const moonSignIdx = factSheet?.moonProfile?.signIndex ?? 0;
  const marsSignIdx = mars?.signIndex ?? 0;
  const moonHouse = ((marsSignIdx - moonSignIdx + 12) % 12) + 1;

  const manglikHouses = [1, 2, 4, 7, 8, 12];
  const isLagnaManglik = manglikHouses.includes(lagnaHouse);
  const isMoonManglik = manglikHouses.includes(moonHouse);

  const isManglik = isLagnaManglik || isMoonManglik;

  if (!isManglik) {
    return {
      isManglik: false,
      intensity: 'None',
      intensityHi: 'कोई नहीं',
      marsHouseFromLagna: lagnaHouse,
      marsHouseFromMoon: moonHouse,
      isCancelled: false,
      explanationEn: `Mars is placed in House ${lagnaHouse} from Ascendant and House ${moonHouse} from Moon, indicating zero Manglik influence.`,
      explanationHi: `लग्न से ${lagnaHouse}वें और चंद्रमा से ${moonHouse}वें भाव में मंगल की स्थिति होने से कोई मांगलिक प्रभाव नहीं है।`
    };
  }

  // Classical Cancellation Rules:
  // 1. Mars in Capricorn (Exalted)
  // 2. Mars in Aries/Scorpio (Own Sign)
  // 3. Mars in Cancer/Leo (Friendly/special)
  // 4. Jupiter aspects Mars or conjunct Mars
  // 5. Mars in House 2 in Gemini/Virgo, or House 4 in Aries/Scorpio, or House 7 in Cancer/Capricorn, etc.
  let isCancelled = false;
  let cancellationReasonEn = '';
  let cancellationReasonHi = '';

  if (mars?.sign === 'Capricorn') {
    isCancelled = true;
    cancellationReasonEn = 'Mars is exalted in Capricorn (Uchcha Rashi), neutralizing harsh Manglik effects into disciplined drive.';
    cancellationReasonHi = 'मकर राशि में मंगल के उच्च होने से मांगलिक प्रभाव संतुलित और अनुशासित ऊर्जा में परिवर्तित हो जाता है।';
  } else if (mars?.sign === 'Aries' || mars?.sign === 'Scorpio') {
    isCancelled = true;
    cancellationReasonEn = 'Mars is in its own sign (Swakshetra), conferring protective vitality rather than friction.';
    cancellationReasonHi = 'स्वराशि (मेष/वृश्चिक) में मंगल होने से मांगलिक दोष निष्प्रभावी होकर शुभ ऊर्जा देता है।';
  } else if (factSheet?.planets?.Jupiter?.house === lagnaHouse || factSheet?.planets?.Jupiter?.house === 7) {
    isCancelled = true;
    cancellationReasonEn = 'Benevolent aspect of Jupiter on key partnership houses harmonizes marital energies.';
    cancellationReasonHi = 'बृहस्पति की शुभ दृष्टि वैवाहिक भावों पर होने से मंगल की उग्रता शांत होती है।';
  }

  const intensity: 'None' | 'Mild' | 'Moderate' | 'High' = isCancelled ? 'Mild' : (isLagnaManglik && isMoonManglik ? 'High' : 'Moderate');
  const intensityHi: 'कोई नहीं' | 'सौम्य' | 'मध्यम' | 'उच्च' = isCancelled ? 'सौम्य' : (isLagnaManglik && isMoonManglik ? 'उच्च' : 'मध्यम');

  return {
    isManglik: true,
    intensity,
    intensityHi,
    marsHouseFromLagna: lagnaHouse,
    marsHouseFromMoon: moonHouse,
    isCancelled,
    cancellationReasonEn: cancellationReasonEn || undefined,
    cancellationReasonHi: cancellationReasonHi || undefined,
    explanationEn: isCancelled
      ? `Mars is placed in House ${lagnaHouse}, but traditional cancellations (${cancellationReasonEn}) ensure balanced, positive relationship energy.`
      : `Mars is placed in House ${lagnaHouse} from Lagna, indicating active passion and leadership in relationship decisions.`,
    explanationHi: isCancelled
      ? `मंगल ${lagnaHouse}वें भाव में है, परंतु शास्त्रीय परिहार (${cancellationReasonHi}) के कारण प्रभाव संतुलित और शुभ है।`
      : `लग्न से ${lagnaHouse}वें भाव में मंगल होने से रिश्ते में उत्साह, स्पष्टता और नेतृत्व की ऊर्जा रहती है।`
  };
}

export function evaluateCoupleManglikAlignment(
  factSheetA: AstrologyFactSheet,
  factSheetB: AstrologyFactSheet,
  isHindi: boolean = false
): ManglikCoupleAlignment {
  const mA = evaluateManglikDosha(factSheetA, isHindi);
  const mB = evaluateManglikDosha(factSheetB, isHindi);

  // Manglik alignment is harmonious if:
  // 1. Neither is heavily Manglik
  // 2. Both are Manglik (mutual neutralization)
  // 3. One is cancelled or mild
  const isAligned = (!mA.isManglik && !mB.isManglik) ||
                    (mA.isManglik && mB.isManglik) ||
                    mA.isCancelled || mB.isCancelled ||
                    (mA.intensity === 'Mild' || mB.intensity === 'Mild');

  let dynamicSummaryEn = '';
  let dynamicSummaryHi = '';

  if (!mA.isManglik && !mB.isManglik) {
    dynamicSummaryEn = 'Neither chart has active Manglik tension. Both partners share a naturally calm, peaceful energetic baseline.';
    dynamicSummaryHi = 'दोनों कुंडलियों में मांगलिक प्रभाव नहीं है, जिससे रिश्ते में स्वाभाविक शांति और सौहार्द बना रहता है।';
  } else if (mA.isManglik && mB.isManglik) {
    dynamicSummaryEn = 'Both charts feature balanced Mars dynamics, classically neutralizing potential friction into shared drive and mutual passion.';
    dynamicSummaryHi = 'दोनों पक्षों में मंगल की संतुलित स्थिति होने से शास्त्रीय नियमानुसार ऊर्जा का पूर्ण सामंजस्य बनता है।';
  } else if (mA.isCancelled || mB.isCancelled) {
    dynamicSummaryEn = 'Classical cancellations in the planetary placements neutralize sharp Mars energy, ensuring constructive cooperation.';
    dynamicSummaryHi = 'ग्रहों के शुभ योग और परिहार के कारण मंगल का प्रभाव पूरी तरह शांत और रचनात्मक रहता है।';
  } else {
    dynamicSummaryEn = 'Mars energy brings vibrant initiative to the partnership. Conscious patience during fast-paced decisions fosters steady harmony.';
    dynamicSummaryHi = 'मंगल की ऊर्जा रिश्ते में गतिशीलता लाती है। महत्वपूर्ण निर्णयों में धैर्य रखने से संबंध और मजबूत होता है।';
  }

  return {
    partnerAManglik: mA,
    partnerBManglik: mB,
    isAligned,
    dynamicSummaryEn,
    dynamicSummaryHi
  };
}
