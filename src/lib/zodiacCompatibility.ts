export interface ZodiacSignInfo {
  name: string;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  modality: 'Cardinal' | 'Fixed' | 'Mutable';
  ruler: string;
  symbol: string;
  polarity: 'Positive' | 'Negative';
  keywords: string[];
  description: string;
}

export const zodiacSigns: Record<string, ZodiacSignInfo> = {
  Aries: {
    name: "Aries",
    element: 'Fire',
    modality: 'Cardinal',
    ruler: 'Mars',
    symbol: '🐏',
    polarity: 'Positive',
    keywords: ["Courageous", "Energetic", "Independent", "Passionate"],
    description: "The pioneer and trailblazer, full of life, directness, and spontaneous energy."
  },
  Taurus: {
    name: "Taurus",
    element: 'Earth',
    modality: 'Fixed',
    ruler: 'Venus',
    symbol: '🐂',
    polarity: 'Negative',
    keywords: ["Patient", "Reliable", "Determined", "Sensual"],
    description: "The builder and stabilizer, seeking comfort, beauty, and unwavering loyalty."
  },
  Gemini: {
    name: "Gemini",
    element: 'Air',
    modality: 'Mutable',
    ruler: 'Mercury',
    symbol: '👯',
    polarity: 'Positive',
    keywords: ["Witty", "Adaptable", "Curious", "Communicative"],
    description: "The storyteller and intellectual explorer, thrives on variety, ideas, and conversation."
  },
  Cancer: {
    name: "Cancer",
    element: 'Water',
    modality: 'Cardinal',
    ruler: 'Moon',
    symbol: '🦀',
    polarity: 'Negative',
    keywords: ["Nurturing", "Intuitive", "Protective", "Empathetic"],
    description: "The caregiver and keeper of memory, deeply emotional, protective, and home-loving."
  },
  Leo: {
    name: "Leo",
    element: 'Fire',
    modality: 'Fixed',
    ruler: 'Sun',
    symbol: '🦁',
    polarity: 'Positive',
    keywords: ["Generous", "Charismatic", "Loyal", "Creative"],
    description: "The solar leader, radiating warmth, drama, expressive love, and a noble heart."
  },
  Virgo: {
    name: "Virgo",
    element: 'Earth',
    modality: 'Mutable',
    ruler: 'Mercury',
    symbol: '♍',
    polarity: 'Negative',
    keywords: ["Analytical", "Helpful", "Precise", "Reliable"],
    description: "The healer and organizer, seeking purity, helpful service, and refinement in all details."
  },
  Libra: {
    name: "Libra",
    element: 'Air',
    modality: 'Cardinal',
    ruler: 'Venus',
    symbol: '⚖️',
    polarity: 'Positive',
    keywords: ["Diplomatic", "Artistic", "Charming", "Harmonious"],
    description: "The peacemaker and bridge builder, striving for balance, partnership, and aesthetic grace."
  },
  Scorpio: {
    name: "Scorpio",
    element: 'Water',
    modality: 'Fixed',
    ruler: 'Pluto/Mars',
    symbol: '🦂',
    polarity: 'Negative',
    keywords: ["Intense", "Magnetic", "Passionate", "Transformative"],
    description: "The alchemist and depth-seeker, intensely private, deeply loyal, and highly intuitive."
  },
  Sagittarius: {
    name: "Sagittarius",
    element: 'Fire',
    modality: 'Mutable',
    ruler: 'Jupiter',
    symbol: '🏹',
    polarity: 'Positive',
    keywords: ["Optimistic", "Philosophical", "Free-spirited", "Generous"],
    description: "The seeker and wanderer, loving freedom, high wisdom, and continuous exploration."
  },
  Capricorn: {
    name: "Capricorn",
    element: 'Earth',
    modality: 'Cardinal',
    ruler: 'Saturn',
    symbol: '🐐',
    polarity: 'Negative',
    keywords: ["Disciplined", "Ambitious", "Pragmatic", "Patient"],
    description: "The mountain climber, master of self-control, time, structure, and real-world success."
  },
  Aquarius: {
    name: "Aquarius",
    element: 'Air',
    modality: 'Fixed',
    ruler: 'Uranus',
    symbol: '🏺',
    polarity: 'Positive',
    keywords: ["Visionary", "Altruistic", "Independent", "Original"],
    description: "The modern reformer and humanitarian, thinking outside boundaries with original genius."
  },
  Pisces: {
    name: "Pisces",
    element: 'Water',
    modality: 'Mutable',
    ruler: 'Neptune',
    symbol: '🐟',
    polarity: 'Negative',
    keywords: ["Dreamy", "Compassionate", "Intuitive", "Artistic"],
    description: "The mystic and poet, deeply compassionate, boundlessly creative, and highly spiritual."
  }
};

export const zodiacList = Object.keys(zodiacSigns);

export interface CompatibilityResult {
  sign1: string;
  sign2: string;
  overallScore: number;
  love: number;
  friendship: number;
  marriage: number;
  communication: number;
  trust: number;
  emotionalConnection: number;
  strengths: string[];
  challenges: string[];
  description: string;
  summaryPrompt: string;
}

// Deterministic compatibility generator based on real Astrological Elements, Modalities and Rules
export function calculateCompatibility(sign1: string, sign2: string): CompatibilityResult {
  const s1 = zodiacSigns[sign1];
  const s2 = zodiacSigns[sign2];

  if (!s1 || !s2) {
    throw new Error(`Invalid signs: ${sign1} or ${sign2}`);
  }

  // 1. Base Score by Element Relationship
  let baseScore = 70;
  if (s1.element === s2.element) {
    // Same element
    baseScore = s1.element === 'Fire' ? 88 
              : s1.element === 'Earth' ? 90 
              : s1.element === 'Air' ? 85 
              : 92; // Water
  } else {
    // Cross elements
    const isFriendly = 
      (s1.element === 'Fire' && s2.element === 'Air') || (s1.element === 'Air' && s2.element === 'Fire') ||
      (s1.element === 'Earth' && s2.element === 'Water') || (s1.element === 'Water' && s2.element === 'Earth');
    
    const isAntagonistic = 
      (s1.element === 'Fire' && s2.element === 'Water') || (s1.element === 'Water' && s2.element === 'Fire') ||
      (s1.element === 'Air' && s2.element === 'Earth') || (s1.element === 'Earth' && s2.element === 'Air');

    if (isFriendly) {
      baseScore = 85;
    } else if (isAntagonistic) {
      baseScore = 55;
    } else {
      // Neutral combos e.g. Fire + Earth, Air + Water
      baseScore = s1.element === 'Fire' || s2.element === 'Fire' ? 62 : 66;
    }
  }

  // 2. Modality Adjustments
  let modalityMod = 0;
  if (s1.modality === s2.modality) {
    modalityMod = s1.modality === 'Fixed' ? -8 // Stubborn clash
                : s1.modality === 'Cardinal' ? -5 // Ego clash for leadership
                : -2; // Lack of grounding/direction
  } else {
    // Complementary Modalities
    if ((s1.modality === 'Cardinal' && s2.modality === 'Fixed') || (s2.modality === 'Cardinal' && s1.modality === 'Fixed')) {
      modalityMod = 4;
    } else if ((s1.modality === 'Cardinal' && s2.modality === 'Mutable') || (s2.modality === 'Cardinal' && s1.modality === 'Mutable')) {
      modalityMod = 6;
    } else if ((s1.modality === 'Fixed' && s2.modality === 'Mutable') || (s2.modality === 'Fixed' && s1.modality === 'Mutable')) {
      modalityMod = 8;
    }
  }

  // 3. Polarity Harmony
  const polarityMod = s1.polarity === s2.polarity ? 4 : -4;

  // 4. Exact overall score (capped 50 - 100)
  const overallScore = Math.max(50, Math.min(100, baseScore + modalityMod + polarityMod));

  // 5. Individual Category Scores with deterministic offsets
  const loveOffset = s1.ruler === s2.ruler ? 8 : (s1.ruler === 'Venus' || s2.ruler === 'Venus' ? 6 : 2);
  const love = Math.max(50, Math.min(100, overallScore + loveOffset - (s1.modality === 'Fixed' && s2.modality === 'Fixed' ? 4 : 0)));

  const friendshipOffset = s1.element === s2.element ? 10 : (s1.polarity === s2.polarity ? 6 : 0);
  const friendship = Math.max(50, Math.min(100, overallScore + friendshipOffset - 2));

  const marriageOffset = s1.element === s2.element ? 4 : (s1.element === 'Earth' || s2.element === 'Earth' ? 6 : -2);
  const marriage = Math.max(50, Math.min(100, overallScore + marriageOffset - (s1.modality === 'Cardinal' && s2.modality === 'Cardinal' ? 5 : 0)));

  const communicationOffset = (s1.element === 'Air' || s2.element === 'Air') ? 10 : (s1.ruler === 'Mercury' || s2.ruler === 'Mercury' ? 8 : -2);
  const communication = Math.max(50, Math.min(100, overallScore + communicationOffset));

  const trustOffset = (s1.modality === 'Fixed' && s2.modality === 'Fixed') ? 8 : (s1.element === 'Earth' && s2.element === 'Earth' ? 10 : (s1.modality === 'Mutable' ? -5 : 0));
  const trust = Math.max(50, Math.min(100, overallScore + trustOffset));

  const emotionalOffset = (s1.element === 'Water' || s2.element === 'Water') ? 12 : (s1.element === 'Fire' && s2.element === 'Fire' ? 4 : -4);
  const emotionalConnection = Math.max(50, Math.min(100, overallScore + emotionalOffset));

  // Determine strengths & challenges based on relationship type
  let strengths: string[] = [];
  let challenges: string[] = [];
  let description = "";

  const elements = [s1.element, s2.element].sort().join('+');
  if (sign1 === sign2) {
    strengths = [
      `Instant mutual understanding and shared comfort`,
      `Perfect alignment of life pacing and core priorities`,
      `Deep validation of each other's natural personality`,
      `Exceptional compatibility in friendship and daily routines`
    ];
    challenges = [
      `Amplification of shared negative traits or blind spots`,
      `Potential for relationship stagnation due to lack of contrast`,
      `Danger of dynamic turning codependent or competitive`
    ];
    description = `Two representatives of ${sign1} join forces. You reflect each other perfectly, validating strengths but doubling the same challenges.`;
  } else if (elements === 'Fire+Fire') {
    strengths = ["Unstoppable passion, adventure, and high drive", "Dynamic, inspiring teamwork with no space for boredom", "Strong respect for each other's individual freedom", "Spontaneous creativity and constant laughter"];
    challenges = ["Frequent ego clashes and loud, fiery arguments", "Lack of domestic grounding or long-term structural planning", "Competitive tension if both strive to lead the relationship"];
    description = `A blazing cosmic combination of Fire and Fire. This union is filled with mutual admiration, inspiration, and massive passion, but demands conscious effort to keep tempers cool.`;
  } else if (elements === 'Earth+Earth') {
    strengths = ["Solid foundation of loyalty, reliability, and security", "Aligned financial values and professional pragmatism", "Sensual and physically comfortable relationship style", "Deep, slow-building trust that stands the test of time"];
    challenges = ["Resistance to change, risk, or emotional vulnerability", "Routine can become highly repetitive and lacks adventure", "Danger of stubborn standoff during practical disagreements"];
    description = `An exceptionally stable, secure Earth-to-Earth grounding. You build a practical fortress together, valuing loyalty and comfort above all, but must seek novelty to avoid falling into stale routines.`;
  } else if (elements === 'Air+Air') {
    strengths = ["Stellar intellectual connection and exciting conversations", "Perfect respect for freedom without codependency", "Social harmony and continuous influx of new ideas", "Shared interest in progress, art, and philosophical views"];
    challenges = ["Tendency to over-rationalize deep emotional needs", "Lack of emotional or physical grounding in daily life", "Indecisiveness regarding heavy long-term commitments"];
    description = `A meeting of the minds. Two Air signs create a highly communicative, social, and breezy dynamic filled with ideas, though they may need to learn how to dive into deep emotional waters.`;
  } else if (elements === 'Water+Water') {
    strengths = ["Mystical, deeply spiritual emotional connection", "Unspoken telepathic bond and empathy", "Absolute nurturing and profound, protective support", "Highly creative and artistically intuitive partnership"];
    challenges = ["Vulnerability to emotional mood swings and drama", "Tendency toward codependency and hiding realities", "Struggles with financial or logical problem-solving"];
    description = `An immersive, ocean-deep meeting of the souls. This connection is highly intuitive, sensitive, and romantic, but requires external grounding to avoid getting lost in emotional cycles.`;
  } else if (elements === 'Air+Fire') {
    strengths = ["Air fuels Fire's passion and exciting creative ideas", "Highly social, dynamic, and non-restrictive bond", "Never-ending conversations and shared sense of humor", "Great support for each other's individual ambitions"];
    challenges = ["Lack of structural, domestic, or practical planning", "Flickering emotional depth when heavy realities strike", "Fire can burn too hot for Air's objective, detached views"];
    description = `A classic friendly relationship of Air and Fire. Air provides the ideas and space, while Fire provides the energy and action. A beautiful, fun, and highly supportive match.`;
  } else if (elements === 'Earth+Water') {
    strengths = ["Water nourishes Earth while Earth grounds Water's waves", "Exceptional foundation for long-term domestic security", "Deep trust, physical devotion, and emotional healing", "Highly complementary skills for building home and family"];
    challenges = ["Water can find Earth's logical rules too dry or rigid", "Earth can get fatigued by Water's frequent mood shifts", "Slight resistance to external changes or spontaneous risks"];
    description = `A deeply fertile and natural alliance of Earth and Water. This pair balances head and heart, practical build and emotional nurture, offering premier marriage and family potential.`;
  } else if (elements === 'Earth+Fire') {
    strengths = ["Fire brings motivation and excitement to Earth's world", "Earth provides real-world structure for Fire's wild ideas", "Strong work ethic and shared desire for tangible success", "Physical passion combined with absolute reliability"];
    challenges = ["Fire finds Earth too restrictive, careful, and slow", "Earth finds Fire too reckless, dramatic, and spendthrift", "Difficulty understanding each other's emotional expressions"];
    description = `A combination of Fire and Earth requires patience. Earth structures Fire, but Fire can feel stifled by boundaries, while Earth can get burned by Fire's sudden changes. When balanced, it is highly productive.`;
  } else if (elements === 'Air+Water') {
    strengths = ["Air helps Water verbalize and analyze complex feelings", "Water brings poetry, magic, and depth to Air's thoughts", "Very creative, artistic, and philosophical discussions", "High mutual charm and social gentleness"];
    challenges = ["Water needs emotional connection while Air prefers logic", "Air can seem detached, and Water can seem overly sensitive", "Frequent misunderstandings due to different primary languages (mind vs. heart)"];
    description = `Air and Water are a complex but beautiful weather pattern. It combines the intellect of Air with the emotional depth of Water, demanding active listening to translate ideas into feelings.`;
  } else if (elements === 'Fire+Water') {
    strengths = ["Extremely high immediate magnetic and creative attraction", "Vibrant mixture of emotional depth and fiery energy", "Shared passion for living life to the absolute fullest", "Intense romance and unforgettable chemistry"];
    challenges = ["Water can put out Fire's enthusiasm with critical remarks", "Fire can boil Water's emotions, causing heavy drama", "Vastly different methods of resolving conflicts (heat vs. retreat)"];
    description = `Fire and Water is a highly steam-filled, dramatic, and magnetic combination. The attraction is instant and powerful, but maintaining equilibrium requires immense emotional maturity and respect.`;
  } else { // Air+Earth
    strengths = ["Air brings light-heartedness and curiosity to Earth", "Earth provides logical, realistic grounding to Air's plans", "Highly organized, stable, and clear communication", "Great mutual respect for productivity and order"];
    challenges = ["Air finds Earth too focused on routine and rules", "Earth views Air's ideas as unrealistic or flighty", "Different speeds of decision making (mental speed vs. physical care)"];
    description = `Air and Earth is a highly analytical, civilized combination. You communicate clearly and enjoy structural progress, but must consciously cultivate warmth and playfulness.`;
  }

  const summaryPrompt = `Analyze the traditional compatibility between ${sign1} (a ${s1.modality} ${s1.element} sign ruled by ${s1.ruler}) and ${sign2} (a ${s2.modality} ${s2.element} sign ruled by ${s2.ruler}). Explain their overall score of ${overallScore}%, love (${love}%), friendship (${friendship}%), marriage potential (${marriage}%), communication (${communication}%), trust (${trust}%), and emotional connection (${emotionalConnection}%). Detail their core strengths, key challenges, and provide helpful advice for conflict resolution.`;

  return {
    sign1,
    sign2,
    overallScore,
    love,
    friendship,
    marriage,
    communication,
    trust,
    emotionalConnection,
    strengths,
    challenges,
    description,
    summaryPrompt
  };
}

export interface MatchmakingResult {
  bestMatch: { sign: string; explanation: string };
  excellentMatches: Array<{ sign: string; explanation: string }>;
  goodMatches: Array<{ sign: string; explanation: string }>;
  challengingMatches: Array<{ sign: string; explanation: string }>;
  mostDifficultMatch: { sign: string; explanation: string };
}

export function getBestMatches(sign: string): MatchmakingResult {
  const otherSigns = zodiacList.filter(s => s !== sign);
  
  // Calculate compatibility for all other signs
  const scores = otherSigns.map(other => {
    const comp = calculateCompatibility(sign, other);
    return { sign: other, score: comp.overallScore, comp };
  });

  // Sort descending by overall score
  scores.sort((a, b) => b.score - a.score);

  // Categorize
  const best = scores[0]; // Highest score
  const excellent = [scores[1], scores[2]]; // Next 2
  const good = [scores[3], scores[4]]; // Next 2
  const challenging = [scores[scores.length - 3], scores[scores.length - 2]]; // Low scores
  const difficult = scores[scores.length - 1]; // Absolute lowest score

  // Generate respectful explanations based on elements
  const generateExplanation = (targetSign: string, category: 'best' | 'excellent' | 'good' | 'challenging' | 'difficult') => {
    const info = zodiacSigns[sign];
    const target = zodiacSigns[targetSign];
    
    if (category === 'best') {
      return `${targetSign} is your ultimate cosmic mirror. As fellow ${info.element === target.element ? 'elements' : 'harmonious elements'}, you share an organic rhythm. Your passion and communication levels align effortlessly, enabling a relationship where both partners feel free, validated, and deeply inspired.`;
    } else if (category === 'excellent') {
      return `An outstanding connection with ${targetSign} is driven by ${target.element === info.element ? 'shared elemental energy' : 'complementary forces'}. You both naturally understand each other's emotional needs, supporting one another's dreams while maintaining a delightful sparks-filled companionship.`;
    } else if (category === 'good') {
      return `${targetSign} brings beautiful stability and refreshing perspectives into your life. While there are slight structural differences in your pacing, you both find rich common ground in shared values, making this an excellent choice for a loyal, long-lasting friendship or steady partnership.`;
    } else if (category === 'challenging') {
      return `A partnership with ${targetSign} requires conscious compromise due to clashing modalities (${info.modality} vs ${target.modality}). Their approach to life might feel too ${target.modality === 'Fixed' ? 'rigid' : 'changeable'} for your taste. Growth occurs here by learning patience and appreciating your differences.`;
    } else {
      return `This is a highly complex relationship demanding immense respect. As a ${info.element} sign, your core needs are structurally different from the ${target.element} nature of ${targetSign}. Conflict arises unless you actively learn to translate each other's languages—though if you do, this becomes your most transformative union.`;
    }
  };

  return {
    bestMatch: {
      sign: best.sign,
      explanation: generateExplanation(best.sign, 'best')
    },
    excellentMatches: excellent.map(item => ({
      sign: item.sign,
      explanation: generateExplanation(item.sign, 'excellent')
    })),
    goodMatches: good.map(item => ({
      sign: item.sign,
      explanation: generateExplanation(item.sign, 'good')
    })),
    challengingMatches: challenging.map(item => ({
      sign: item.sign,
      explanation: generateExplanation(item.sign, 'challenging')
    })),
    mostDifficultMatch: {
      sign: difficult.sign,
      explanation: generateExplanation(difficult.sign, 'difficult')
    }
  };
}

export interface GunaParam {
  label: string;
  labelHi: string;
  value: number;
  max: number;
  percent: number;
  descEn: string;
  descHi: string;
}

export interface KundliMatchResult {
  overallScore: number;
  gunaScore: string;
  gunaScoreMax: string;
  matchClassEn: string;
  matchClassHi: string;
  params: GunaParam[];
}

export function calculateKundliMatch(sign1: string, sign2: string): KundliMatchResult {
  const comp = calculateCompatibility(sign1, sign2);
  
  // Calculate deterministic yet realistic-feeling Gunas based on compatibility percentages
  const varnaVal = comp.trust >= 80 ? 1 : (comp.trust >= 40 ? 1 : 0); // Varna (max 1)
  const vashyaVal = comp.emotionalConnection >= 80 ? 2 : (comp.emotionalConnection >= 50 ? 1 : 0); // Vashya (max 2)
  const taraVal = comp.love >= 85 ? 3 : (comp.love >= 60 ? 2 : (comp.love >= 35 ? 1 : 0)); // Tara (max 3)
  const yoniVal = comp.friendship >= 80 ? 4 : (comp.friendship >= 60 ? 3 : (comp.friendship >= 40 ? 2 : 1)); // Yoni (max 4)
  const maitriVal = comp.communication >= 80 ? 5 : (comp.communication >= 60 ? 4 : (comp.communication >= 40 ? 3 : (comp.communication >= 20 ? 2 : 1))); // Graha Maitri (max 5)
  const ganaVal = comp.marriage >= 85 ? 6 : (comp.marriage >= 65 ? 4 : (comp.marriage >= 45 ? 2 : 1)); // Gana (max 6)
  const bhakootVal = comp.overallScore >= 80 ? 7 : (comp.overallScore >= 60 ? 5 : (comp.overallScore >= 40 ? 3 : 1)); // Bhakoot (max 7)
  const nadiVal = comp.overallScore >= 85 ? 8 : (comp.overallScore >= 70 ? 6 : (comp.overallScore >= 50 ? 4 : 2)); // Nadi (max 8)
  
  const totalGunas = varnaVal + vashyaVal + taraVal + yoniVal + maitriVal + ganaVal + bhakootVal + nadiVal;
  
  // Overall score percentage is calculated out of 36 gunas
  const overallScore = Math.round((totalGunas / 36) * 100);
  
  let matchClassEn = "NEEDS PATIENCE";
  let matchClassHi = "धैर्य आवश्यक";
  if (totalGunas >= 25) {
    matchClassEn = "HIGH HARMONY";
    matchClassHi = "अति अनुकूल";
  } else if (totalGunas >= 18) {
    matchClassEn = "AVERAGE SYNERGY";
    matchClassHi = "सामान्य";
  }

  const params: GunaParam[] = [
    {
      label: "Mental Match (Varna)",
      labelHi: "मानसिक मिलान (वर्ण)",
      value: varnaVal,
      max: 1,
      percent: Math.round((varnaVal / 1) * 100),
      descEn: "Calculates intellectual synchronization and mental outlook.",
      descHi: "बौद्धिक संरेखण और मानसिक दृष्टिकोण की गणना करता है।"
    },
    {
      label: "Interpersonal Dominance (Vashya)",
      labelHi: "पारस्परिक प्रभुत्व (वश्य)",
      value: vashyaVal,
      max: 2,
      percent: Math.round((vashyaVal / 2) * 100),
      descEn: "Measures mutual control, influence, and relationship balance.",
      descHi: "पारस्परिक नियंत्रण, प्रभाव और संबंध संतुलन को मापता है।"
    },
    {
      label: "Destiny & Friendship (Tara)",
      labelHi: "भाग्य और मित्रता (तारा)",
      value: taraVal,
      max: 3,
      percent: Math.round((taraVal / 3) * 100),
      descEn: "Assesses destiny alignment, health, and physiological compatibility.",
      descHi: "भाग्य संरेखण, स्वास्थ्य और शारीरिक अनुकूलता का आकलन करता है।"
    },
    {
      label: "Sexual & Instinctive Affinity (Yoni)",
      labelHi: "यौन और सहज आत्मीयता (योनि)",
      value: yoniVal,
      max: 4,
      percent: Math.round((yoniVal / 4) * 100),
      descEn: "Evaluates physical intimacy, subconscious attraction, and biological harmony.",
      descHi: "शारीरिक अंतरंगता, अवचेतन आकर्षण और जैविक सामंजस्य का मूल्यांकन करता है।"
    },
    {
      label: "Planetary Friendship (Graha Maitri)",
      labelHi: "ग्रह मैत्री (Graha Maitri)",
      value: maitriVal,
      max: 5,
      percent: Math.round((maitriVal / 5) * 100),
      descEn: "Examines psychological understanding, affection, and friendship.",
      descHi: "मनोवैज्ञानिक समझ, स्नेह और मित्रता की जांच करता है।"
    },
    {
      label: "Temperament & Behavior (Gana)",
      labelHi: "स्वभाव और व्यवहार (गण)",
      value: ganaVal,
      max: 6,
      percent: Math.round((ganaVal / 6) * 100),
      descEn: "Determines temperament compatibility, social behavior, and life values.",
      descHi: "स्वभाव अनुकूलता, सामाजिक व्यवहार और जीवन मूल्यों को निर्धारित करता है।"
    },
    {
      label: "Emotional & Family Union (Bhakoot)",
      labelHi: "भावनात्मक और पारिवारिक संघ (भकूट)",
      value: bhakootVal,
      max: 7,
      percent: Math.round((bhakootVal / 7) * 100),
      descEn: "Examines mutual emotional attachment, prosperity, and family expansion.",
      descHi: "पारस्परिक भावनात्मक लगाव, समृद्धि और परिवार के विस्तार की जांच करता है।"
    },
    {
      label: "Genetic Health & Pulse (Nadi)",
      labelHi: "आनुवंशिक स्वास्थ्य और नाड़ी (नाड़ी)",
      value: nadiVal,
      max: 8,
      percent: Math.round((nadiVal / 8) * 100),
      descEn: "Analyzes genetic compatibility, child birth prospects, and physical pulse match.",
      descHi: "आनुवंशिक अनुकूलता, संतान जन्म की संभावनाओं और शारीरिक नाड़ी मिलान का विश्लेषण करता है।"
    }
  ];

  return {
    overallScore,
    gunaScore: totalGunas.toFixed(1),
    gunaScoreMax: "36",
    matchClassEn,
    matchClassHi,
    params
  };
}

