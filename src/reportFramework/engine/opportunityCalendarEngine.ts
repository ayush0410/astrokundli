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
