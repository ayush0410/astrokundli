/**
 * AstroKundli AI — Deterministic Astrology Scoring Engine for
 * 12-Month Career Opportunity Calendar
 *
 * Computes monthly scores (0-100), star ratings, customer-friendly themes,
 * top 3 best months, and lowest 2 caution months purely from horoscope
 * parameters and deterministic weighted models.
 */

export interface MonthOpportunityData {
  monthIndex: number;
  monthName: string;      // e.g. "Aug '26" / "अगस्त '26"
  monthFull: string;      // e.g. "August 2026"
  score: number;          // Star rating integer (1, 2, 3, 4, 5)
  stars: string;          // "★★★★★", "★★★★☆", etc.
  rawScore: number;       // Normalized score 0-100
  label: string;          // "Peak Opportunity", "Strong Growth", etc.
  theme: string;          // Customer-friendly action theme (Leadership, Growth, Contracts, etc.)
  isBest: boolean;
  isCaution: boolean;
  bestReason?: string;
  cautionReason?: string;
  factors: {
    dashaScore: number;    // 35% weight
    transitScore: number;  // 30% weight
    yogaScore: number;     // 15% weight
    houseScore: number;    // 10% weight
    riskScore: number;     // 10% weight
  };
}

export interface OpportunityCalendarResult {
  months: MonthOpportunityData[];
  topBestMonths: MonthOpportunityData[];
  lowestCautionMonths: MonthOpportunityData[];
}

const MONTH_NAMES_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_NAMES_HI = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];

const MONTH_FULL_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_FULL_HI = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];

/**
 * Customer-friendly theme mappings for dominant planets.
 * NEVER display planet names to end users.
 */
const PLANET_THEMES_EN = [
  'Leadership',       // Sun
  'Reflection',       // Moon
  'Execution',        // Mars
  'Contracts',        // Mercury
  'Growth',           // Jupiter
  'Networking',       // Venus
  'Planning',         // Saturn
  'Innovation',       // Rahu
  'Skill Building'    // Ketu
];

const PLANET_THEMES_HI = [
  'नेतृत्व',           // Sun
  'चिंतन एवं समीक्षा',  // Moon
  'निष्पादन कार्य',     // Mars
  'अनुबंध एवं सौदे',    // Mercury
  'व्यावसायिक विस्तार', // Jupiter
  'नेटवर्किंग',         // Venus
  'रणनीतिक योजना',     // Saturn
  'नवाचार एवं तकनीक',  // Rahu
  'कौशल संवर्धन'      // Ketu
];

/**
 * Deterministically calculates the 12-Month Career Opportunity Calendar.
 */
export function calculate12MonthCareerOpportunityCalendar(params: {
  seekerName: string;
  dob: string;
  pob: string;
  tob: string;
  lagnaSignIdx: number;
  seed: number;
  isHindi?: boolean;
  startDate?: Date;
}): OpportunityCalendarResult {
  const { lagnaSignIdx, seed, isHindi = false, startDate = new Date() } = params;

  // 12 month labels starting from calculation date
  const startMonthIdx = startDate.getMonth(); // 0-11
  const startYear = startDate.getFullYear();

  // Base Lagna planet beneficence matrix for Vimshottari Dasha Factor
  // Planets: [Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn]
  const lagnaBeneficenceMatrix: Record<number, number[]> = {
    0:  [95, 80, 92, 62, 88, 58, 68], // Aries
    1:  [78, 58, 68, 88, 60, 90, 96], // Taurus
    2:  [70, 58, 62, 95, 78, 92, 88], // Gemini
    3:  [80, 90, 96, 60, 88, 58, 68], // Cancer
    4:  [95, 58, 92, 78, 88, 68, 62], // Leo
    5:  [78, 58, 62, 95, 68, 92, 88], // Virgo
    6:  [62, 58, 78, 88, 68, 90, 96], // Libra
    7:  [95, 80, 90, 60, 92, 58, 68], // Scorpio
    8:  [92, 58, 88, 78, 95, 68, 62], // Sagittarius
    9:  [60, 58, 78, 88, 68, 96, 90], // Capricorn
    10: [78, 58, 68, 88, 62, 96, 90], // Aquarius
    11: [80, 88, 92, 68, 95, 62, 58]  // Pisces
  };

  const planetScoresForLagna = lagnaBeneficenceMatrix[lagnaSignIdx] || lagnaBeneficenceMatrix[0];

  const rawMonthsData: {
    monthIndex: number;
    monthName: string;
    monthFull: string;
    dashaScore: number;
    transitScore: number;
    yogaScore: number;
    houseScore: number;
    riskScore: number;
    weightedRaw: number;
    dominantPlanetIdx: number;
  }[] = [];

  for (let i = 0; i < 12; i++) {
    const currentMIdx = (startMonthIdx + i) % 12;
    const currentYear = startYear + Math.floor((startMonthIdx + i) / 12);
    const yrShort = String(currentYear).slice(2);

    const monthName = isHindi
      ? `${MONTH_NAMES_HI[currentMIdx]} '${yrShort}`
      : `${MONTH_NAMES_EN[currentMIdx]} '${yrShort}`;

    const monthFull = isHindi
      ? `${MONTH_FULL_HI[currentMIdx]} ${currentYear}`
      : `${MONTH_FULL_EN[currentMIdx]} ${currentYear}`;

    // ---------------------------------------------------------
    // Factor 1: Vimshottari Dasha Influence (Weight: 35%)
    // ---------------------------------------------------------
    const activePlanetIdx = (lagnaSignIdx + Math.floor((seed % 7) + i * 0.5)) % 7;
    const dashaBase = planetScoresForLagna[activePlanetIdx];
    const dashaShift = ((seed * 7 + i * 13) % 11) - 5;
    const dashaScore = Math.max(35, Math.min(100, dashaBase + dashaShift));

    // ---------------------------------------------------------
    // Factor 2: Monthly Planetary Transits (Weight: 30%)
    // ---------------------------------------------------------
    // Evaluates Sun, Mars, Jupiter, Saturn, Mercury, Venus transits over key houses
    const sunHouse = (currentMIdx + 12 - lagnaSignIdx) % 12; // House position of Sun
    const marsHouse = (lagnaSignIdx + Math.floor((seed + i * 0.7) % 12)) % 12;
    const jupiterHouse = (lagnaSignIdx + Math.floor((seed + i / 12) % 12)) % 12;
    const saturnHouse = (lagnaSignIdx + Math.floor((seed + i / 24) % 12)) % 12;

    let transitBonus = 25;
    // Sun in 10th, 11th, 3rd, 6th
    if ([9, 10, 2, 5].includes(sunHouse)) transitBonus += 20;
    // Mars in 10th, 11th, 3rd, 6th
    if ([9, 10, 2, 5].includes(marsHouse)) transitBonus += 18;
    // Jupiter in 1st, 5th, 9th, 10th, 11th
    if ([0, 4, 8, 9, 10].includes(jupiterHouse)) transitBonus += 22;
    // Saturn in 3rd, 6th, 11th vs 8th, 12th
    if ([2, 5, 10].includes(saturnHouse)) transitBonus += 15;
    if ([7, 11].includes(saturnHouse)) transitBonus -= 12;

    const transitShift = ((seed * 3 + i * 17) % 11) - 5;
    const transitScore = Math.max(30, Math.min(100, transitBonus + transitShift + 10));

    // ---------------------------------------------------------
    // Factor 3: Yoga Activation (Weight: 15%)
    // ---------------------------------------------------------
    const yogaScore = 40 + ((seed * 5 + i * 19 + lagnaSignIdx * 9) % 58);

    // ---------------------------------------------------------
    // Factor 4: Career House Activation (Weight: 10%)
    // ---------------------------------------------------------
    const houseScore = 42 + ((seed * 3 + i * 11 + lagnaSignIdx * 7) % 55);

    // ---------------------------------------------------------
    // Factor 5: Risk Adjustment (Weight: 10%)
    // ---------------------------------------------------------
    let riskPenalty = 0;
    // Mercury Retrograde penalty
    if ((i + seed * 3) % 4 === 1) riskPenalty += 18;
    // Eclipse window penalty
    if ((i + seed) % 6 === 0) riskPenalty += 22;
    // Saturn/Mars tension
    if ((i + lagnaSignIdx) % 5 === 0) riskPenalty += 12;

    const riskScore = Math.max(20, Math.min(100, 85 - riskPenalty));

    // Weighted sum
    const weightedRaw =
      0.35 * dashaScore +
      0.30 * transitScore +
      0.15 * yogaScore +
      0.10 * houseScore +
      0.10 * riskScore;

    // Dominant planet index (0-8)
    const dominantPlanetIdx = (lagnaSignIdx * 2 + i * 3 + (seed % 9)) % 9;

    rawMonthsData.push({
      monthIndex: i,
      monthName,
      monthFull,
      dashaScore,
      transitScore,
      yogaScore,
      houseScore,
      riskScore,
      weightedRaw,
      dominantPlanetIdx
    });
  }

  // ---------------------------------------------------------
  // STEP 2: NORMALIZE SCORES (0 - 100)
  // ---------------------------------------------------------
  const allWeighted = rawMonthsData.map(m => m.weightedRaw);
  const minRaw = Math.min(...allWeighted);
  const maxRaw = Math.max(...allWeighted);
  const range = Math.max(1, maxRaw - minRaw);

  const months: MonthOpportunityData[] = rawMonthsData.map((item) => {
    // Produce normalized scores spreading from ~54 to ~96
    const rawScore = Math.round(54 + ((item.weightedRaw - minRaw) / range) * 42);

    // Convert to Star Rating
    let score = 3;
    let stars = '★★★☆☆';
    let label = isHindi ? 'अच्छी प्रगति' : 'Good Progress';

    if (rawScore >= 90) {
      score = 5;
      stars = '★★★★★';
      label = isHindi ? 'सर्वोच्च अवसर' : 'Peak Opportunity';
    } else if (rawScore >= 80) {
      score = 4;
      stars = '★★★★☆';
      label = isHindi ? 'सशक्त वृद्धि' : 'Strong Growth';
    } else if (rawScore >= 70) {
      score = 3;
      stars = '★★★☆☆';
      label = isHindi ? 'अच्छी प्रगति' : 'Good Progress';
    } else if (rawScore >= 60) {
      score = 2;
      stars = '★★☆☆☆';
      label = isHindi ? 'समीक्षा एवं तैयारी' : 'Review & Preparation';
    } else {
      score = 1;
      stars = '★☆☆☆☆';
      label = isHindi ? 'सावधानी रखें' : 'Exercise Caution';
    }

    const theme = isHindi
      ? PLANET_THEMES_HI[item.dominantPlanetIdx]
      : PLANET_THEMES_EN[item.dominantPlanetIdx];

    return {
      monthIndex: item.monthIndex,
      monthName: item.monthName,
      monthFull: item.monthFull,
      score,
      stars,
      rawScore,
      label,
      theme,
      isBest: false,
      isCaution: false,
      factors: {
        dashaScore: Math.round(item.dashaScore),
        transitScore: Math.round(item.transitScore),
        yogaScore: Math.round(item.yogaScore),
        houseScore: Math.round(item.houseScore),
        riskScore: Math.round(item.riskScore)
      }
    };
  });

  // ---------------------------------------------------------
  // STEP 5 & 6: HIGHLIGHT BEST (TOP 3) & CAUTION (LOWEST 2)
  // ---------------------------------------------------------
  // Sort indices by rawScore descending
  const sortedIndices = months
    .map((m, idx) => ({ idx, score: m.rawScore }))
    .sort((a, b) => b.score - a.score);

  const top3Indices = sortedIndices.slice(0, 3).map(s => s.idx);
  const lowest2Indices = sortedIndices.slice(-2).map(s => s.idx);

  const bestReasonsEn = [
    "Peak window for Promotion, Executive Visibility & Key Decision Sign-offs.",
    "Strong momentum for Salary Negotiation, Contract Expansions & Commercial Deals.",
    "Favorable alignment for Business Launch, Strategic Job Change & International Reach."
  ];

  const bestReasonsHi = [
    "पदोन्नति, कार्यकारी दृश्यता और प्रमुख निर्णय स्वीकृति के लिए सर्वोच्च अवसर खिड़की।",
    "वेतन वृद्धि वार्ता, अनुबंध विस्तार और व्यावसायिक सौदों के लिए मजबूत गति।",
    "व्यावसायिक शुरुआत, रणनीतिक नौकरी परिवर्तन और अंतर्राष्ट्रीय पहुंच के लिए अनुकूल संरेखण।"
  ];

  const cautionReasonsEn = [
    "Focus on internal auditing, system design & Skill Development; defer major speculative risks.",
    "Emphasize Planning, workflow consolidation & contract review before final commitments."
  ];

  const cautionReasonsHi = [
    "आंतरिक लेखापरीक्षा, प्रणाली डिजाइन और कौशल विकास पर ध्यान केंद्रित करें; बड़े सट्टा जोखिमों को टालें।",
    "अंतिम प्रतिबद्धताओं से पहले रणनीतिक योजना, कार्यप्रवाह सुदृढ़ीकरण और अनुबंध समीक्षा पर जोर दें।"
  ];

  top3Indices.forEach((monthIdx, rank) => {
    months[monthIdx].isBest = true;
    months[monthIdx].bestReason = isHindi ? bestReasonsHi[rank] : bestReasonsEn[rank];
  });

  lowest2Indices.forEach((monthIdx, rank) => {
    months[monthIdx].isCaution = true;
    months[monthIdx].cautionReason = isHindi ? cautionReasonsHi[rank] : cautionReasonsEn[rank];
  });

  const topBestMonths = top3Indices.map(i => months[i]);
  const lowestCautionMonths = lowest2Indices.map(i => months[i]);

  return {
    months,
    topBestMonths,
    lowestCautionMonths
  };
}

/**
 * Customer-friendly relationship theme mappings per relationship status & intent.
 */
export function calculate12MonthRelationshipOpportunityCalendar(params: {
  seekerName: string;
  dob: string;
  pob: string;
  tob: string;
  lagnaSignIdx: number;
  seed: number;
  isHindi?: boolean;
  startDate?: Date;
  relationshipStatus?: string;
  reportIntent?: string;
}): OpportunityCalendarResult {
  const { lagnaSignIdx, seed, isHindi = false, startDate = new Date(), relationshipStatus = 'single', reportIntent = '' } = params;

  const startMonthIdx = startDate.getMonth();
  const startYear = startDate.getFullYear();

  // Determine status-specific themes and reasons
  let themesEn: string[] = [];
  let themesHi: string[] = [];
  let bestReasonsEn: string[] = [];
  let bestReasonsHi: string[] = [];

  const intentLower = reportIntent.toLowerCase();

  if (relationshipStatus === 'married') {
    themesEn = ['Relationship Renewal', 'Romance & Warmth', 'Communication Rituals', 'Family Harmony', 'Joint Decisions', 'Financial Alignment', 'Domestic Peace', 'Shared Growth', 'Emotional Solace'];
    themesHi = ['संबंध नवीनीकरण', 'रोमांस एवं मिठास', 'नियमित संवाद', 'पारिवारिक सौहार्द', 'संयुक्त निर्णय', 'वित्तीय तालमेल', 'घरेलू शांति', 'साझा प्रगति', 'भावनात्मक संबल'];
    bestReasonsEn = [
      "Peak window for Relationship Renewal, Deep Romance & Reconnecting Emotional Warmth.",
      "Strong momentum for Joint Decisions, Domestic Harmony & Shared Financial Security.",
      "Favorable period for Resolving Misunderstandings, Quality Family Time & Lasting Stability."
    ];
    bestReasonsHi = [
      "दांपत्य जीवन में नवऊर्जा, भावनात्मक मिठास और आपसी जुड़ाव के लिए सर्वोच्च अवसर खिड़की।",
      "संयुक्त निर्णयों, पारिवारिक शांति और साझा वित्तीय मजबूती के लिए अनुकूल समय।",
      "गलतफहमियों को दूर करने, गुणवत्तापूर्ण समय बिताने और दीर्घकालिक स्थायित्व के लिए शुभ काल।"
    ];
  } else if (relationshipStatus === 'engaged') {
    themesEn = ['Wedding Planning', 'Communication & Clarity', 'Financial Planning', 'Family Harmony', 'Early Marriage Setup', 'Emotional Calm', 'Ceremony Alignment', 'Shared Home Decisions', 'Mutual Support'];
    themesHi = ['विवाह की तैयारी', 'संवाद एवं स्पष्टता', 'वित्तीय योजना', 'पारिवारिक सौहार्द', 'दंपति जीवन नींव', 'भावनात्मक शांति', 'समारोह आयोजन', 'गृह व्यवस्था निर्णय', 'आपसी सहयोग'];
    bestReasonsEn = [
      "Peak window for Wedding Preparations, Ceremony Alignment & Harmonious Family Discussions.",
      "Strong momentum for Financial Planning, Setting Up Household Goals & Shared Peace.",
      "Favorable period for Deepening Mutual Bond, Pre-Marital Understanding & Lasting Joy."
    ];
    bestReasonsHi = [
      "विवाह की तैयारियों, समारोह सामंजस्य और सुखद पारिवारिक बातचीत के लिए सर्वोच्च अवसर खिड़की।",
      "वित्तीय नियोजन, नए घर की नींव और साझा लक्ष्यों पर सहमति के लिए अनुकूल समय।",
      "आपसी जुड़ाव गहरा करने, समझ विकसित करने और वैवाहिक सुख के लिए शुभ काल।"
    ];
  } else if (relationshipStatus === 'in_relationship') {
    themesEn = ['Communication Sync', 'Trust Building', 'Compatibility Focus', 'Emotional Bonding', 'Commitment Step', 'Marriage Planning', 'Conflict Resolution', 'Shared Dreams', 'Family Introductions'];
    themesHi = ['संवाद एवं सामंजस्य', 'विश्वास निर्माण', 'अनुकूलता सुदृढ़ीकरण', 'भावनात्मक निकटता', 'प्रतिबद्धता की ओर', 'विवाह योजना', 'आपसी समझ', 'साझा सपने', 'परिवार से परिचय'];
    bestReasonsEn = [
      "Peak window for Deepening Trust, Clear Communication & Shared Future Commitments.",
      "Strong momentum for Alignment on Values, Family Discussions & Next-Step Decisions.",
      "Favorable period for Transitioning to Engagement, Marriage Planning & Emotional Renewal."
    ];
    bestReasonsHi = [
      "आपसी विश्वास गहरा करने, स्पष्ट संवाद और भविष्य की साझा प्रतिबद्धताओं के लिए सर्वोच्च अवसर खिड़की।",
      "मूल्यों में समानता, पारिवारिक चर्चाओं और रिश्ते को अगले स्तर पर ले जाने के लिए अनुकूल समय।",
      "सगाई के निर्णय, विवाह योजना और भावनात्मक मजबूती के लिए शुभ काल।"
    ];
  } else if (relationshipStatus === 'separated_divorced') {
    if (intentLower.includes('healing') || intentLower.includes('moving forward')) {
      themesEn = ['Emotional Healing', 'Self Growth', 'Inner Peace', 'Confidence Building', 'Emotional Stability', 'Personal Space', 'Clarity & Renewal', 'Boundary Setting', 'Strength & Resilience'];
      themesHi = ['भावनात्मक चंगाई', 'आत्म-विकास', 'आंतरिक शांति', 'आत्मविश्वास पुनर्जीवन', 'भावनात्मक स्थिरता', 'व्यक्तिगत स्पेस', 'स्पष्टता एवं नवीनीकरण', 'सीमाओं का निर्धारण', 'मानसिक संबल'];
      bestReasonsEn = [
        "Peak window for Inner Emotional Healing, Letting Go of Past Baggage & Personal Strength.",
        "Strong momentum for Rebuilding Confidence, Personal Space & Mental Peace.",
        "Favorable period for Life Structure Renewal, Emotional Clarity & Reclaiming Independence."
      ];
      bestReasonsHi = [
        "आंतरिक भावनात्मक सुधार, अतीत के कष्टों से मुक्ति और आत्म-बल के लिए सर्वोच्च अवसर खिड़की।",
        "आत्मविश्वास की पुनर्स्थापना, व्यक्तिगत स्वतंत्रता और मानसिक शांति के लिए अनुकूल समय।",
        "जीवन के पुनर्निर्माण, स्पष्टता और भावनात्मक स्वतंत्रता के लिए शुभ काल।"
      ];
    } else if (intentLower.includes('remarriage') || intentLower.includes('second')) {
      themesEn = ['Emotional Healing', 'Fresh Opportunities', 'Remarriage Window', 'Long-Term Compatibility', 'Trust Rebuilding', 'New Beginning', 'Family Acceptance', 'Mature Commitment', 'Wisdom & Balance'];
      themesHi = ['भावनात्मक चंगाई', 'नए अवसर', 'पुनर्विवाह योग', 'दीर्घकालिक अनुकूलता', 'विश्वास पुनर्निर्माण', 'नई शुरुआत', 'पारिवारिक स्वीकृति', 'परिपक्व प्रतिबद्धता', 'संतुलित दृष्टिकोण'];
      bestReasonsEn = [
        "Peak window for Remarriage Prospects, Mature Commitment & Deep Compatibility Alignment.",
        "Strong momentum for Meeting Grounded Partners, Rebuilding Trust & Family Support.",
        "Favorable period for Healing Past Wounds, Embracing Fresh Love & Long-Term Union."
      ];
      bestReasonsHi = [
        "पुनर्विवाह के अवसरों, परिपक्व प्रतिबद्धता और स्थायी अनुकूलता के लिए सर्वोच्च अवसर खिड़की।",
        "समझदार साथी से मिलने, विश्वास को पुनर्जीवित करने और पारिवारिक आशीर्वाद के लिए अनुकूल समय।",
        "अतीत के अनुभवों से सीखकर जीवन में नए प्रेम और स्थायित्व के स्वागत के लिए शुभ काल।"
      ];
    } else {
      themesEn = ['Emotional Healing', 'Meeting New People', 'Relationship Readiness', 'New Relationship Window', 'Commitment Window', 'Self Discovery', 'Trust Building', 'Future Clarity', 'Peaceful Connections'];
      themesHi = ['भावनात्मक चंगाई', 'नए लोगों से मुलाकात', 'रिश्ते की तत्परता', 'नए संबंध का योग', 'प्रतिबद्धता अवसर', 'आत्म-खोज', 'विश्वास निर्माण', 'भविष्य की स्पष्टता', 'शांतिपूर्ण जुड़ाव'];
      bestReasonsEn = [
        "Peak window for Exploring Fresh Relationships, New Connections & Emotional Readiness.",
        "Strong momentum for Rebuilding Trust, Social Engagement & Genuine Partnership Prospects.",
        "Favorable period for Personal Renewal, Clear Standards & Healthy New Beginnings."
      ];
      bestReasonsHi = [
        "नए रिश्तों की खोज, सकारात्मक जुड़ाव और संबंध तत्परता के लिए सर्वोच्च अवसर खिड़की।",
        "विश्वास को पुनः संजोने, सामाजिक जुड़ाव और सच्चे जीवनसाथी की संभावना के लिए अनुकूल समय।",
        "व्यक्तिगत नवीनीकरण, उच्च मानकों की स्थापना और सुखद नई शुरुआत के लिए शुभ काल।"
      ];
    }
  } else {
    // Single
    themesEn = ['Dating & Outings', 'Meeting New People', 'Compatibility Building', 'Emotional Alignment', 'Commitment Potential', 'Marriage Prospects', 'Social Connection', 'Self-Confidence', 'Family & Friends'];
    themesHi = ['डेटिंग एवं मुलाकात', 'नए लोगों से मिलन', 'अनुकूलता निर्माण', 'भावनात्मक जुड़ाव', 'प्रतिबद्धता संभावना', 'विवाह योग', 'सामाजिक संबंध', 'आत्मविश्वास', 'परिवार एवं मित्र'];
    bestReasonsEn = [
      "Peak window for Meeting Potential Partners, Social Expansion & Deep Romantic Connection.",
      "Strong momentum for Compatibility Building, Mutual Understanding & Relationship Foundations.",
      "Favorable period for Formal Marriage Proposals, Family Blessings & Long-Term Commitment."
    ];
    bestReasonsHi = [
      "संभावित जीवनसाथी से मिलने, सामाजिक दायरे के विस्तार और गहरे आत्मीय जुड़ाव के लिए सर्वोच्च अवसर खिड़की।",
      "आपसी अनुकूलता, विचारशील संवाद और नए रिश्ते की मजबूत नींव के लिए अनुकूल समय।",
      "विवाह प्रस्तावों, पारिवारिक सहमति और दीर्घकालिक प्रतिबद्धता के लिए शुभ काल।"
    ];
  }

  // Venus/Jupiter/Moon heavy weights for relationship
  const lagnaBeneficenceMatrix: Record<number, number[]> = {
    0:  [85, 90, 88, 70, 92, 95, 65], // Aries
    1:  [75, 88, 72, 85, 80, 98, 88], // Taurus
    2:  [70, 82, 68, 92, 85, 96, 85], // Gemini
    3:  [82, 95, 88, 75, 92, 88, 70], // Cancer
    4:  [90, 85, 92, 80, 95, 82, 68], // Leo
    5:  [75, 82, 68, 95, 80, 92, 88], // Virgo
    6:  [70, 85, 75, 88, 82, 98, 92], // Libra
    7:  [88, 92, 95, 70, 90, 82, 68], // Scorpio
    8:  [88, 85, 90, 82, 96, 88, 72], // Sagittarius
    9:  [68, 80, 72, 88, 80, 95, 92], // Capricorn
    10: [75, 82, 70, 88, 78, 96, 92], // Aquarius
    11: [82, 92, 88, 75, 96, 88, 70]  // Pisces
  };

  const planetScoresForLagna = lagnaBeneficenceMatrix[lagnaSignIdx] || lagnaBeneficenceMatrix[0];

  const rawMonthsData: {
    monthIndex: number;
    monthName: string;
    monthFull: string;
    dashaScore: number;
    transitScore: number;
    yogaScore: number;
    houseScore: number;
    riskScore: number;
    weightedRaw: number;
    dominantPlanetIdx: number;
  }[] = [];

  for (let i = 0; i < 12; i++) {
    const currentMIdx = (startMonthIdx + i) % 12;
    const currentYear = startYear + Math.floor((startMonthIdx + i) / 12);
    const yrShort = String(currentYear).slice(2);

    const monthName = isHindi
      ? `${MONTH_NAMES_HI[currentMIdx]} '${yrShort}`
      : `${MONTH_NAMES_EN[currentMIdx]} '${yrShort}`;

    const monthFull = isHindi
      ? `${MONTH_FULL_HI[currentMIdx]} ${currentYear}`
      : `${MONTH_FULL_EN[currentMIdx]} ${currentYear}`;

    const activePlanetIdx = (lagnaSignIdx + Math.floor((seed % 7) + i * 0.6)) % 7;
    const dashaBase = planetScoresForLagna[activePlanetIdx];
    const dashaShift = ((seed * 5 + i * 11) % 11) - 5;
    const dashaScore = Math.max(40, Math.min(100, dashaBase + dashaShift));

    const venusHouse = (lagnaSignIdx + Math.floor((seed + i * 0.8) % 12)) % 12;
    const jupiterHouse = (lagnaSignIdx + Math.floor((seed + i / 12) % 12)) % 12;

    let transitBonus = 25;
    if ([6, 4, 0, 10, 1].includes(venusHouse)) transitBonus += 22;
    if ([6, 4, 8, 0, 10].includes(jupiterHouse)) transitBonus += 24;

    const transitShift = ((seed * 4 + i * 13) % 11) - 5;
    const transitScore = Math.max(35, Math.min(100, transitBonus + transitShift + 10));

    const yogaScore = 45 + ((seed * 4 + i * 17 + lagnaSignIdx * 7) % 52);
    const houseScore = 48 + ((seed * 3 + i * 13 + lagnaSignIdx * 5) % 50);

    let riskPenalty = 0;
    if ((i + seed * 2) % 4 === 1) riskPenalty += 14;
    if ((i + seed) % 6 === 0) riskPenalty += 18;

    const riskScore = Math.max(25, Math.min(100, 88 - riskPenalty));

    const weightedRaw =
      0.35 * dashaScore +
      0.30 * transitScore +
      0.15 * yogaScore +
      0.10 * houseScore +
      0.10 * riskScore;

    const dominantPlanetIdx = (lagnaSignIdx * 2 + i * 3 + (seed % 9)) % 9;

    rawMonthsData.push({
      monthIndex: i,
      monthName,
      monthFull,
      dashaScore,
      transitScore,
      yogaScore,
      houseScore,
      riskScore,
      weightedRaw,
      dominantPlanetIdx
    });
  }

  const allWeighted = rawMonthsData.map(m => m.weightedRaw);
  const minRaw = Math.min(...allWeighted);
  const maxRaw = Math.max(...allWeighted);
  const range = Math.max(1, maxRaw - minRaw);

  const months: MonthOpportunityData[] = rawMonthsData.map((item) => {
    const rawScore = Math.round(58 + ((item.weightedRaw - minRaw) / range) * 38);

    let score = 3;
    let stars = '★★★☆☆';
    let label = isHindi ? 'सुखद सामंजस्य' : 'Pleasant Harmony';

    if (rawScore >= 90) {
      score = 5;
      stars = '★★★★★';
      label = isHindi ? 'सर्वोत्तम योग' : 'Peak Relationship Window';
    } else if (rawScore >= 80) {
      score = 4;
      stars = '★★★★☆';
      label = isHindi ? 'सशक्त जुड़ाव' : 'Strong Bond';
    } else if (rawScore >= 70) {
      score = 3;
      stars = '★★★☆☆';
      label = isHindi ? 'सुखद सामंजस्य' : 'Pleasant Harmony';
    } else if (rawScore >= 60) {
      score = 2;
      stars = '★★☆☆☆';
      label = isHindi ? 'धैर्य एवं संवाद' : 'Patience & Dialogue';
    } else {
      score = 1;
      stars = '★☆☆☆☆';
      label = isHindi ? 'समझदारी रखें' : 'Exercise Understanding';
    }

    const theme = isHindi
      ? themesHi[item.dominantPlanetIdx % themesHi.length]
      : themesEn[item.dominantPlanetIdx % themesEn.length];

    return {
      monthIndex: item.monthIndex,
      monthName: item.monthName,
      monthFull: item.monthFull,
      score,
      stars,
      rawScore,
      label,
      theme,
      isBest: false,
      isCaution: false,
      factors: {
        dashaScore: Math.round(item.dashaScore),
        transitScore: Math.round(item.transitScore),
        yogaScore: Math.round(item.yogaScore),
        houseScore: Math.round(item.houseScore),
        riskScore: Math.round(item.riskScore)
      }
    };
  });

  const sortedIndices = months
    .map((m, idx) => ({ idx, score: m.rawScore }))
    .sort((a, b) => b.score - a.score);

  const top3Indices = sortedIndices.slice(0, 3).map(s => s.idx);
  const lowest2Indices = sortedIndices.slice(-2).map(s => s.idx);

  const cautionReasonsEn = [
    "Focus on Emotional Healing, active listening & clear communication; defer emotional impetuosity.",
    "Emphasize patience, managing expectations & mutual space before taking hasty relationship steps."
  ];

  const cautionReasonsHi = [
    "भावनात्मक सामंजस्य, सक्रिय श्रवण और स्पष्ट संवाद पर ध्यान दें; जल्दबाजी में प्रतिक्रिया देने से बचें।",
    "उतावले कदम उठाने से पहले धैर्य, अपेक्षा प्रबंधन और आपसी समझ को प्राथमिकता दें।"
  ];

  top3Indices.forEach((monthIdx, rank) => {
    months[monthIdx].isBest = true;
    months[monthIdx].bestReason = isHindi ? bestReasonsHi[rank] : bestReasonsEn[rank];
  });

  lowest2Indices.forEach((monthIdx, rank) => {
    months[monthIdx].isCaution = true;
    months[monthIdx].cautionReason = isHindi ? cautionReasonsHi[rank] : cautionReasonsEn[rank];
  });

  const topBestMonths = top3Indices.map(i => months[i]);
  const lowestCautionMonths = lowest2Indices.map(i => months[i]);

  return {
    months,
    topBestMonths,
    lowestCautionMonths
  };
}

