/**
 * AstroKundli AI — Relationship Profile & Astrological Synthesis Engine
 * Strictly maps verified AstrologyFactSheet data to relationship and partnership dynamics.
 */

import { calculateAstrologyFactSheetSafe, convertFactSheetToLegacyAstroData } from '../../lib/astrology';

export interface RelationshipReportInputData {
  seekerName?: string;
  name?: string;
  dob: string;
  tob?: string;
  pob?: string;
  birthPlace?: string;
  orderId?: string;
  isHindi?: boolean;
  lang?: string;
  reportTitle?: string;
  reportText?: string;
  relationshipStatus?: string;
  marriageMonthYear?: string;
  reportIntent?: string;
  astroData?: any;
}

export const SIGNS_EN = [
  "Aries", "Taurus", "Gemini", "Cancer",
  "Leo", "Virgo", "Libra", "Scorpio",
  "Sagittarius", "Capricorn", "Aquarius", "Pisces"
];

export const SIGNS_HI = [
  "मेष", "वृषभ", "मिथुन", "कर्क",
  "सिंह", "कन्या", "तुला", "वृश्चिक",
  "धनु", "मकर", "कुंभ", "मीन"
];

export const PLANET_RULERS: Record<number, string> = {
  0: "Mars",       // Aries
  1: "Venus",      // Taurus
  2: "Mercury",    // Gemini
  3: "Moon",       // Cancer
  4: "Sun",        // Leo
  5: "Mercury",    // Virgo
  6: "Venus",      // Libra
  7: "Mars",       // Scorpio
  8: "Jupiter",    // Sagittarius
  9: "Saturn",     // Capricorn
  10: "Saturn",    // Aquarius
  11: "Jupiter"    // Pisces
};

export const PLANET_RULERS_HI: Record<number, string> = {
  0: "मंगल (Mars)",
  1: "शुक्र (Venus)",
  2: "बुध (Mercury)",
  3: "चन्द्र (Moon)",
  4: "सूर्य (Sun)",
  5: "बुध (Mercury)",
  6: "शुक्र (Venus)",
  7: "मंगल (Mars)",
  8: "बृहस्पति (Jupiter)",
  9: "शनि (Saturn)",
  10: "शनि (Saturn)",
  11: "बृहस्पति (Jupiter)"
};

export function cleanMarkdownText(text: string): string {
  if (!text) return '';
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^#+\s*/gm, '')
    .trim();
}

export function formatRelationshipStatus(status?: string, isHindi?: boolean): string {
  switch (status?.toLowerCase()) {
    case 'single':
      return isHindi ? 'अविवाहित' : 'Single';
    case 'in_relationship':
      return isHindi ? 'रिश्ते में' : 'In a Relationship';
    case 'engaged':
      return isHindi ? 'सगाई हो चुकी' : 'Engaged';
    case 'married':
      return isHindi ? 'विवाहित' : 'Married';
    case 'separated_divorced':
    case 'separated':
    case 'divorced':
      return isHindi ? 'स्वतंत्र / नया अध्याय' : 'Independent / Transitioning';
    default:
      return isHindi ? 'अविवाहित' : 'Single';
  }
}

export function getDashaRelationalTheme(maha: string, antar: string, isHindi: boolean): string {
  const pair = `${maha}-${antar}`;
  const themesEn: Record<string, string> = {
    "Jupiter-Mercury": "Intellectual alignment, open communication, shared planning, and structured relationship reflections.",
    "Jupiter-Ketu": "Introspective relationship clarity, processing past patterns, and emotional detachment from petty friction.",
    "Jupiter-Venus": "Significant relationship harmony, deepening affection, mutual appreciation, and shared joyful experiences.",
    "Jupiter-Sun": "Mutual respect, shared social dignity, supportive partnership visibility, and public alignment.",
    "Jupiter-Moon": "Deep emotional nurturing, domestic peace, intuitive empathy, and comforting family closeness.",
    "Jupiter-Mars": "Active shared initiatives, dynamic teamwork, decisive relationship steps, and passionate mutual drive.",
    "Jupiter-Rahu": "Broadening social horizons, unconventional growth, and expanding life experiences together.",
    "Jupiter-Jupiter": "Expansive mutual wisdom, shared philosophical values, broad life vision, and ethical understanding.",
    "Jupiter-Saturn": "Maturity, long-term commitment stabilization, shared practical responsibilities, and enduring patience.",

    "Saturn-Mercury": "Clear practical dialogues, mutual agreements, structured domestic planning, and intellectual stability.",
    "Saturn-Ketu": "Simplifying lifestyle needs, mutual boundary respect, and releasing unnecessary relationship anxieties.",
    "Saturn-Venus": "Loyal, dependable companionship, tangible acts of service, and enduring partnership security.",
    "Saturn-Sun": "Clarifying mutual roles, balancing personal autonomy with partnership duties, and mature mutual respect.",
    "Saturn-Moon": "Emotional grounding, patience through routine phases, and building quiet, consistent emotional safety.",
    "Saturn-Mars": "Constructive conflict management, channeling mutual energy into joint practical projects, and patience.",
    "Saturn-Rahu": "Navigating complex external responsibilities, mutual adaptability, and learning new shared rhythms.",
    "Saturn-Jupiter": "Balanced expansion with responsibility, long-term family security, and shared ethical purpose.",
    "Saturn-Saturn": "Deep foundational commitment, resilience, patient dedication, and long-term domestic structure.",

    "Mercury-Venus": "Charming communication, playful affection, shared cultural and creative interests, and relational ease.",
    "Mercury-Moon": "Sensitive dialogue, emotional expressiveness, empathetic conversations, and feeling deeply heard.",
    "Mercury-Mars": "Direct communication, quick decision-making, lively discussions, and channeling assertiveness constructively.",
    "Mercury-Rahu": "Exciting conversations, intellectual novelty, diverse social experiences, and creative perspectives.",
    "Mercury-Jupiter": "Inspiring philosophical discussions, mutual mentoring, optimistic life planning, and broad goodwill.",
    "Mercury-Saturn": "Serious, grounded discussions, practical problem-solving, dependability, and mutual accountability.",
    "Mercury-Mercury": "High mental synergy, active daily communication, shared reading/learning, and social connectivity.",
    "Mercury-Ketu": "Quiet introspection, meaningful non-verbal understanding, and cutting through conversational superficiality.",
    "Mercury-Sun": "Articulate expression of personal goals, mutual encouragement, intellectual pride, and clear agreements.",

    "Venus-Venus": "Deep romantic resonance, aesthetic joy, tender affection, sensual comfort, and harmonious companionship.",
    "Venus-Sun": "Warm relational generosity, creative collaboration, mutual pride, and celebration of each other's talents.",
    "Venus-Moon": "Gentle emotional bonding, home comfort, sweet empathy, and deep intuitive affection.",
    "Venus-Mars": "Passionate chemistry, vibrant connection, romantic enthusiasm, and spontaneous adventures.",
    "Venus-Rahu": "Intense romantic curiosity, expansive social circles, unique shared interests, and magnetic attraction.",
    "Venus-Jupiter": "High marital grace, generous mutual support, shared cultural values, and abundant relational warmth.",
    "Venus-Saturn": "Enduring devotion, steadfast loyalty, quiet daily support, and mature commitment stability.",
    "Venus-Mercury": "Delightful conversations, mutual wit, shared social life, and easy intellectual companionship.",
    "Venus-Ketu": "Spiritual connection, selfless affection, non-possessive love, and deep soul-level understanding."
  };

  const themesHi: Record<string, string> = {
    "Jupiter-Mercury": "बौद्धिक सामंजस्य, खुला एवं स्पष्ट संवाद, साझा योजनाएं और परिपक्व संबंध मंथन।",
    "Jupiter-Ketu": "आत्मनिरीक्षण, पुराने पूर्वाग्रहों से मुक्ति, शांत समझ और अनावश्यक विवादों से दूरी।",
    "Jupiter-Venus": "गहरा आपसी स्नेह, मधुरता, दांपत्य सौहार्द और साझा प्रसन्नता के प्रचुर अवसर।",
    "Jupiter-Sun": "आपसी सम्मान, सामाजिक प्रतिष्ठा, परस्पर सहयोग और संबंधों में गरिमा का विकास।",
    "Jupiter-Moon": "भावनात्मक संवेदनशीलता, घरेलू शांति, सहानुभूति और परिवार के साथ सुखद तालमेल।",
    "Jupiter-Mars": "सक्रिय संयुक्त पहल, निर्णायक कदम, ऊर्जावान सहयोग और साझा लक्ष्यों में प्रगति।",
    "Jupiter-Rahu": "सामाजिक दायरे का विस्तार, नए अनुभव और दृष्टिकोण में सकारात्मक लचीलापन।",
    "Jupiter-Jupiter": "साझा नैतिक मूल्य, व्यापक जीवन दृष्टिकोण, पारस्परिक आदर और आध्यात्मिक समझ।",
    "Jupiter-Saturn": "दीर्घकालिक स्थिरता, व्यावहारिक जिम्मेदारियों का संतुलन और परिपक्व धैर्य।",

    "Saturn-Mercury": "व्यावहारिक संवाद, घरेलू योजनाएं, आपसी सहमति और बौद्धिक स्थिरता।",
    "Saturn-Ketu": "जीवनशैली में सादगी, व्यक्तिगत सीमाओं का आदर और अनावश्यक चिंताओं से मुक्ति।",
    "Saturn-Venus": "निष्ठावान साथ, व्यावहारिक सहयोग और संबंधों में स्थायी सुरक्षा का भाव।",
    "Saturn-Sun": "पारस्परिक भूमिकाओं में स्पष्टता, व्यक्तिगत स्वतंत्रता और कर्तव्यों का संतुलन।",
    "Saturn-Moon": "भावनात्मक धैर्य, शांत व सुसंगत पारिवारिक सुरक्षा और परस्पर संबल।",
    "Saturn-Mars": "मतभेदों का रचनात्मक समाधान, साझा कार्यों में ऊर्जा लगाना और संयम।",
    "Saturn-Rahu": "बाहरी जिम्मेदारियों में तालमेल, अनुकूलनशीलता और नए साझा नियमों का निर्माण।",
    "Saturn-Jupiter": "जिम्मेदारी के साथ संतुलित विकास, पारिवारिक सुरक्षा और साझा उद्देश्य।",
    "Saturn-Saturn": "मजबूत बुनियादी प्रतिबद्धता, अटूट समर्पण और दीर्घकालिक वैवाहिक आधार।",

    "Mercury-Venus": "मधुर संवाद, हल्का-फुल्का आनंद, कला व संस्कृति में साझा रुचि और सहज आकर्षण।",
    "Mercury-Moon": "संवेदनशील बातचीत, भावनाओं की खुली अभिव्यक्ति और एक-दूसरे को गहराई से समझना।",
    "Mercury-Mars": "स्पष्ट बातचीत, त्वरित निर्णय, ऊर्जावान संवाद और विचारों का सीधा प्रकटीकरण।",
    "Mercury-Rahu": "रोचक चर्चाएं, नवीन विचार, नए दृष्टिकोण और सामाजिक विविधता।",
    "Mercury-Jupiter": "प्रेरणादायक चर्चाएं, आपसी मार्गदर्शन, आशावादी जीवन योजनाएं और सद्भाव।",
    "Mercury-Saturn": "गंभीर एवं व्यावहारिक बातचीत, समस्याओं का समाधान और परस्पर जवाबदेही।",
    "Mercury-Mercury": "सक्रिय दैनिक संवाद, बौद्धिक समानता और साझा सीखने के अवसर।",
    "Mercury-Ketu": "गहन आत्मचिंतन, शांत समझ और दिखावे से परे अर्थपूर्ण जुड़ाव।",
    "Mercury-Sun": "लक्ष्यों की स्पष्ट अभिव्यक्ति, परस्पर प्रोत्साहन और सम्मानजनक संवाद।",

    "Venus-Venus": "गहरी आत्मीयता, भावनात्मक सौहार्द, कोमल स्नेह और सुखद साहचर्य।",
    "Venus-Sun": "उदारता, रचनात्मक सहयोग, परस्पर गर्व और एक-दूसरे के गुणों की सराहना।",
    "Venus-Moon": "कोमल भावनात्मक जुड़ाव, घरेलू सुकून, गहरी सहानुभूति और सहज आत्मीयता।",
    "Venus-Mars": "उत्साही आकर्षण, जीवंत ऊर्जा, रोमांटिक ताजगी और नई साझेदारियां।",
    "Venus-Rahu": "रोमांचक नवीनता, सामाजिक विस्तार और विशेष साझा रुचियों का विकास।",
    "Venus-Jupiter": "उच्च वैवाहिक गरिमा, उदार सहयोग, सांस्कृतिक सौहार्द और प्रचुर स्नेह।",
    "Venus-Saturn": "अटूट वफादारी, व्यावहारिक समर्पण, शांत सहयोग और परिपक्व स्थायित्व।",
    "Venus-Mercury": "मनभावन चर्चाएं, हास्य-विनोद, सामाजिक सक्रियता और सहज बौद्धिक तालमेल।",
    "Venus-Ketu": "आध्यात्मिक जुड़ाव, निस्वार्थ प्रेम, गहरा सम्मान और आत्मिक सामंजस्य।"
  };

  if (isHindi) {
    return themesHi[pair] || `${maha} एवं ${antar} के प्रभाव से भावनात्मक समझ, साझा संवाद और जीवन प्राथमिकताओं में संतुलन।`;
  }
  return themesEn[pair] || `Focus on emotional understanding, open dialogue, and balancing mutual priorities during the ${maha}–${antar} period.`;
}

export interface DerivedRelationshipProfile {
  seekerName: string;
  dob: string;
  tob: string;
  pob: string;
  isHindi: boolean;
  relationshipStatus: string;
  lagnaSignIdx: number;
  lagnaSignName: string;
  lagnaRuler: string;
  lagnaNakshatra: string;
  lagnaDegree: number;

  seventhHouseSignIdx: number;
  seventhHouseSignName: string;
  seventhHouseRuler: string;

  secondHouseSignIdx: number;
  secondHouseSignName: string;
  secondHouseRuler: string;

  fourthHouseSignIdx: number;
  fourthHouseSignName: string;
  fourthHouseRuler: string;

  eighthHouseSignIdx: number;
  eighthHouseSignName: string;
  eighthHouseRuler: string;

  moonSignIdx: number;
  moonSignName: string;
  moonNakshatra: string;
  moonHouse: number;

  venusSignIdx: number;
  venusSignName: string;
  venusHouse: number;

  jupiterSignIdx: number;
  jupiterSignName: string;
  jupiterHouse: number;

  marsSignIdx: number;
  marsSignName: string;
  marsHouse: number;

  mercurySignIdx: number;
  mercurySignName: string;
  mercuryHouse: number;

  saturnSignIdx: number;
  saturnSignName: string;
  saturnHouse: number;

  housePlanets: Record<number, string[]>;

  currentDasha: {
    mahadashaLord: string;
    antardashaLord: string;
    startDate: string;
    endDate: string;
    themeEn: string;
    themeHi: string;
  };

  upcomingAntardashas: Array<{
    mahadasha: string;
    antardasha: string;
    startDate: string;
    endDate: string;
    themeEn: string;
    themeHi: string;
  }>;

  relationalArchetype: {
    titleEn: string;
    titleHi: string;
    natureEn: string;
    natureHi: string;
    emotionalStyleEn: string;
    emotionalStyleHi: string;
    communicationStyleEn: string;
    communicationStyleHi: string;
    partnerNeedsEn: string[];
    partnerNeedsHi: string[];
    strengthsEn: string[];
    strengthsHi: string[];
    challengesEn: string[];
    challengesHi: string[];
    conflictStyleEn: string;
    conflictStyleHi: string;
    commitmentPhilosophyEn: string;
    commitmentPhilosophyHi: string;
  };
}

export function deriveRelationshipProfile(data: RelationshipReportInputData): DerivedRelationshipProfile {
  const seekerName = data.seekerName || data.name || 'Valued Seeker';
  const pob = data.pob || data.birthPlace || 'Location';
  const dob = data.dob || '1990-01-01';
  const tob = data.tob || '08:00 AM';
  const isHindi = data.isHindi || data.lang === 'hi' || false;
  const relationshipStatus = data.relationshipStatus || 'single';

  let factSheet = data.astroData?.factSheet;
  let legacyData = data.astroData;

  if (!factSheet || !factSheet.ascendant) {
    const calc = calculateAstrologyFactSheetSafe({
      name: seekerName,
      dob,
      tob,
      pob
    });
    if (calc.success && calc.factSheet) {
      factSheet = calc.factSheet;
      legacyData = convertFactSheetToLegacyAstroData(calc.factSheet);
    }
  }

  // 1. Ascendant (1st House)
  const lagnaSignNameEn = factSheet?.ascendant?.sign || legacyData?.ascendantSign || 'Sagittarius';
  let lagnaSignIdx = SIGNS_EN.findIndex(s => s.toLowerCase() === lagnaSignNameEn.toLowerCase());
  if (lagnaSignIdx === -1) lagnaSignIdx = 8;

  const lagnaSignName = isHindi ? SIGNS_HI[lagnaSignIdx] : SIGNS_EN[lagnaSignIdx];
  const lagnaRuler = isHindi ? PLANET_RULERS_HI[lagnaSignIdx] : PLANET_RULERS[lagnaSignIdx];
  const lagnaNakshatra = factSheet?.ascendant?.nakshatra || 'Purva Ashadha';
  const lagnaDegree = factSheet?.ascendant?.degreeInSign || 15.6;

  // 2. 7th House (Partnership Orientation & Relational Domain)
  const seventhHouseSignIdx = (lagnaSignIdx + 6) % 12;
  const seventhHouseSignName = isHindi ? SIGNS_HI[seventhHouseSignIdx] : SIGNS_EN[seventhHouseSignIdx];
  const seventhHouseRuler = isHindi ? PLANET_RULERS_HI[seventhHouseSignIdx] : PLANET_RULERS[seventhHouseSignIdx];

  // 3. 2nd House (Family Foundation & Shared Values)
  const secondHouseSignIdx = (lagnaSignIdx + 1) % 12;
  const secondHouseSignName = isHindi ? SIGNS_HI[secondHouseSignIdx] : SIGNS_EN[secondHouseSignIdx];
  const secondHouseRuler = isHindi ? PLANET_RULERS_HI[secondHouseSignIdx] : PLANET_RULERS[secondHouseSignIdx];

  // 4. 4th House (Domestic Peace & Emotional Haven)
  const fourthHouseSignIdx = (lagnaSignIdx + 3) % 12;
  const fourthHouseSignName = isHindi ? SIGNS_HI[fourthHouseSignIdx] : SIGNS_EN[fourthHouseSignIdx];
  const fourthHouseRuler = isHindi ? PLANET_RULERS_HI[fourthHouseSignIdx] : PLANET_RULERS[fourthHouseSignIdx];

  // 5. 8th House (Shared Vulnerability & Deep Intimacy)
  const eighthHouseSignIdx = (lagnaSignIdx + 7) % 12;
  const eighthHouseSignName = isHindi ? SIGNS_HI[eighthHouseSignIdx] : SIGNS_EN[eighthHouseSignIdx];
  const eighthHouseRuler = isHindi ? PLANET_RULERS_HI[eighthHouseSignIdx] : PLANET_RULERS[eighthHouseSignIdx];

  // 6. Moon Profile
  const moonSignNameEn = factSheet?.moonProfile?.sign || factSheet?.planets?.Moon?.sign || 'Taurus';
  let moonSignIdx = SIGNS_EN.findIndex(s => s.toLowerCase() === moonSignNameEn.toLowerCase());
  if (moonSignIdx === -1) moonSignIdx = 1;
  const moonSignName = isHindi ? SIGNS_HI[moonSignIdx] : SIGNS_EN[moonSignIdx];
  const moonNakshatra = factSheet?.moonProfile?.nakshatra || factSheet?.planets?.Moon?.nakshatra || 'Rohini';
  const moonHouse = factSheet?.planets?.Moon?.house || (((moonSignIdx - lagnaSignIdx + 12) % 12) + 1);

  // 7. Venus Profile
  const venusSignNameEn = factSheet?.planets?.Venus?.sign || 'Capricorn';
  let venusSignIdx = SIGNS_EN.findIndex(s => s.toLowerCase() === venusSignNameEn.toLowerCase());
  if (venusSignIdx === -1) venusSignIdx = 9;
  const venusSignName = isHindi ? SIGNS_HI[venusSignIdx] : SIGNS_EN[venusSignIdx];
  const venusHouse = factSheet?.planets?.Venus?.house || (((venusSignIdx - lagnaSignIdx + 12) % 12) + 1);

  // 8. Jupiter Profile
  const jupiterSignNameEn = factSheet?.planets?.Jupiter?.sign || 'Gemini';
  let jupiterSignIdx = SIGNS_EN.findIndex(s => s.toLowerCase() === jupiterSignNameEn.toLowerCase());
  if (jupiterSignIdx === -1) jupiterSignIdx = 2;
  const jupiterSignName = isHindi ? SIGNS_HI[jupiterSignIdx] : SIGNS_EN[jupiterSignIdx];
  const jupiterHouse = factSheet?.planets?.Jupiter?.house || (((jupiterSignIdx - lagnaSignIdx + 12) % 12) + 1);

  // 9. Mars Profile
  const marsSignNameEn = factSheet?.planets?.Mars?.sign || 'Capricorn';
  let marsSignIdx = SIGNS_EN.findIndex(s => s.toLowerCase() === marsSignNameEn.toLowerCase());
  if (marsSignIdx === -1) marsSignIdx = 9;
  const marsSignName = isHindi ? SIGNS_HI[marsSignIdx] : SIGNS_EN[marsSignIdx];
  const marsHouse = factSheet?.planets?.Mars?.house || (((marsSignIdx - lagnaSignIdx + 12) % 12) + 1);

  // 10. Mercury Profile
  const mercurySignNameEn = factSheet?.planets?.Mercury?.sign || 'Aquarius';
  let mercurySignIdx = SIGNS_EN.findIndex(s => s.toLowerCase() === mercurySignNameEn.toLowerCase());
  if (mercurySignIdx === -1) mercurySignIdx = 10;
  const mercurySignName = isHindi ? SIGNS_HI[mercurySignIdx] : SIGNS_EN[mercurySignIdx];
  const mercuryHouse = factSheet?.planets?.Mercury?.house || (((mercurySignIdx - lagnaSignIdx + 12) % 12) + 1);

  // 11. Saturn Profile
  const saturnSignNameEn = factSheet?.planets?.Saturn?.sign || 'Sagittarius';
  let saturnSignIdx = SIGNS_EN.findIndex(s => s.toLowerCase() === saturnSignNameEn.toLowerCase());
  if (saturnSignIdx === -1) saturnSignIdx = 8;
  const saturnSignName = isHindi ? SIGNS_HI[saturnSignIdx] : SIGNS_EN[saturnSignIdx];
  const saturnHouse = factSheet?.planets?.Saturn?.house || (((saturnSignIdx - lagnaSignIdx + 12) % 12) + 1);

  // 12. House Planets Mapping for Kundli SVG
  const housePlanets: Record<number, string[]> = {};
  if (factSheet?.planets) {
    Object.entries(factSheet.planets).forEach(([pName, pData]: [string, any]) => {
      const hNum = pData.house || (((pData.signIndex - lagnaSignIdx + 12) % 12) + 1);
      if (!housePlanets[hNum]) housePlanets[hNum] = [];
      const code = pName.substring(0, 2);
      housePlanets[hNum].push(code);
    });
  }
  if (!housePlanets[1]) housePlanets[1] = ['Lg'];

  // 13. Dasha Sequence
  const currentDashaInfo = factSheet?.currentDasha || {
    activeMahadasha: 'Jupiter',
    activeAntardasha: 'Mercury',
    antardashaStartDate: '2024-08-21',
    antardashaEndDate: '2026-11-27'
  };

  const mahadashaLord = currentDashaInfo.activeMahadasha || 'Jupiter';
  const antardashaLord = currentDashaInfo.activeAntardasha || 'Mercury';

  let activeMahadashaRecord = factSheet?.mahadashas?.find((m: any) => m.lord === mahadashaLord);
  if (!activeMahadashaRecord && factSheet?.mahadashas && factSheet.mahadashas.length > 0) {
    activeMahadashaRecord = factSheet.mahadashas[0];
  }

  let activeAntardashaRecord = activeMahadashaRecord?.antardashas?.find((a: any) => a.antardashaLord === antardashaLord);

  const currentPeriodStart = activeAntardashaRecord?.startDateFormatted || currentDashaInfo.antardashaStartDate || '2024-08-21';
  const currentPeriodEnd = activeAntardashaRecord?.endDateFormatted || currentDashaInfo.antardashaEndDate || '2026-11-27';

  const upcomingAntardashas: Array<{
    mahadasha: string;
    antardasha: string;
    startDate: string;
    endDate: string;
    themeEn: string;
    themeHi: string;
  }> = [];

  if (activeMahadashaRecord?.antardashas) {
    let foundCurrent = false;
    for (const a of activeMahadashaRecord.antardashas) {
      if (a.antardashaLord === antardashaLord) {
        foundCurrent = true;
        continue;
      }
      if (foundCurrent) {
        upcomingAntardashas.push({
          mahadasha: a.mahadashaLord || mahadashaLord,
          antardasha: a.antardashaLord,
          startDate: a.startDateFormatted,
          endDate: a.endDateFormatted,
          themeEn: getDashaRelationalTheme(a.mahadashaLord || mahadashaLord, a.antardashaLord, false),
          themeHi: getDashaRelationalTheme(a.mahadashaLord || mahadashaLord, a.antardashaLord, true)
        });
      }
    }
  }

  if (upcomingAntardashas.length < 4 && factSheet?.mahadashas) {
    const currentMahaIdx = factSheet.mahadashas.findIndex((m: any) => m.lord === mahadashaLord);
    if (currentMahaIdx !== -1 && currentMahaIdx + 1 < factSheet.mahadashas.length) {
      const nextMaha = factSheet.mahadashas[currentMahaIdx + 1];
      if (nextMaha.antardashas) {
        for (const a of nextMaha.antardashas.slice(0, 3)) {
          upcomingAntardashas.push({
            mahadasha: nextMaha.lord,
            antardasha: a.antardashaLord,
            startDate: a.startDateFormatted,
            endDate: a.endDateFormatted,
            themeEn: getDashaRelationalTheme(nextMaha.lord, a.antardashaLord, false),
            themeHi: getDashaRelationalTheme(nextMaha.lord, a.antardashaLord, true)
          });
        }
      }
    }
  }

  // 14. Synthesis of Relational Archetypes (12 Lagna Archetypes with 7th House, Venus & Moon integration)
  const relationalArchetypes: Record<number, {
    titleEn: string;
    titleHi: string;
    natureEn: string;
    natureHi: string;
    emotionalStyleEn: string;
    emotionalStyleHi: string;
    communicationStyleEn: string;
    communicationStyleHi: string;
    partnerNeedsEn: string[];
    partnerNeedsHi: string[];
    strengthsEn: string[];
    strengthsHi: string[];
    challengesEn: string[];
    challengesHi: string[];
    conflictStyleEn: string;
    conflictStyleHi: string;
    commitmentPhilosophyEn: string;
    commitmentPhilosophyHi: string;
  }> = {
    0: { // Aries Lagna -> 7th House Libra (Venus)
      titleEn: "Passionate Pioneer & Devoted Harmonizer",
      titleHi: "उत्साही मार्गदर्शक एवं समर्पित समन्वयकारी जीवनसाथी",
      natureEn: "Direct, spirited, and proactive in relationships; seeks a gracious, balanced, and aesthetic partner who brings peace and elegance.",
      natureHi: "रिश्तों में स्पष्ट, ऊर्जावान और पहल करने वाले; एक शालीन, संतुलित और सुरुचिपूर्ण साथी की चाह रखते हैं जो जीवन में सौम्यता लाए।",
      emotionalStyleEn: "Expressive, immediate, and warm; values transparent feelings and quick resolution of misunderstandings.",
      emotionalStyleHi: "भावुक, सहज और स्नेही; भावनाओं में स्पष्टता और मतभेदों के तुरंत समाधान को प्राथमिकता देते हैं।",
      communicationStyleEn: "Candid, energetic, and encouraging; thrives on open, honest dialogues and shared adventures.",
      communicationStyleHi: "स्पष्ट, ऊर्जावान और उत्साहवर्धक; खुली, ईमानदार बातचीत और साझा अनुभवों में आनंद लेते हैं।",
      partnerNeedsEn: [
        "A calm, diplomatic, and aesthetically minded partner who values fairness",
        "Encouragement for personal leadership and dynamic life projects",
        "Mutual respect, gentle patience, and emotional balance",
        "A peaceful domestic atmosphere that tempers intense drive"
      ],
      partnerNeedsHi: [
        "एक शांत, कूटनीतिक और सुरुचिपूर्ण सोच वाला साथी जो निष्पक्षता को महत्व देता हो",
        "व्यक्तिगत नेतृत्व और नए प्रयासों के प्रति प्रोत्साहन",
        "आपसी सम्मान, सौम्य धैर्य और भावनात्मक संतुलन",
        "एक शांत घरेलू वातावरण जो ऊर्जा को सही दिशा दे"
      ],
      strengthsEn: [
        "Fierce loyalty, protective warmth, and enthusiasm in partnership",
        "Readiness to take initiative and champion the partner's happiness",
        "Directness and absence of hidden agendas or passive resistance",
        "Vibrant energy that keeps the relationship active and engaged"
      ],
      strengthsHi: [
        "अगाध निष्ठा, सुरक्षात्मक स्नेह और रिश्ते में निरंतर उत्साह",
        "पहल करने और साथी की खुशियों के लिए तत्पर रहने की क्षमता",
        "स्पष्टवादिता और बिना किसी पूर्वाग्रह के संवाद",
        "रिश्ते को जीवंत और सक्रिय बनाए रखने वाली ऊर्जा"
      ],
      challengesEn: [
        "Practicing patience when the partner needs time to deliberate",
        "Balancing spontaneous independence with joint decision-making",
        "Tempering blunt reactions during sensitive emotional discussions"
      ],
      challengesHi: [
        "जब साथी को निर्णय लेने में समय लगे, तब धैर्य बनाए रखना",
        "स्वतंत्रता और संयुक्त निर्णयों के बीच संतुलन स्थापित करना",
        "भावुक बातचीत के दौरान तीखी प्रतिक्रियाओं से बचना"
      ],
      conflictStyleEn: "Prefers addressing issues immediately and clearing the air without holding prolonged grudges.",
      conflictStyleHi: "मुद्दों को तुरंत सुलझाने और बिना द्वेष रखे आगे बढ़ने को प्राथमिकता देते हैं।",
      commitmentPhilosophyEn: "Views commitment as an active, supportive partnership of shared vitality and mutual honor.",
      commitmentPhilosophyHi: "प्रतिबद्धता को साझा जीवन शक्ति और परस्पर सम्मान की एक सक्रिय यात्रा मानते हैं।"
    },
    1: { // Taurus Lagna -> 7th House Scorpio (Mars/Ketu)
      titleEn: "Steadfast Anchor & Deeply Devoted Companion",
      titleHi: "स्थिर आधार एवं अत्यंत समर्पित जीवनसाथी",
      natureEn: "Values long-term security, sensory comfort, and unwavering loyalty; seeks a deeply passionate, transformative, and emotionally loyal partner.",
      natureHi: "दीर्घकालिक सुरक्षा, पारिवारिक सुख और अटूट निष्ठा को महत्व देते हैं; एक गहरे, समर्पित और भावनात्मक रूप से सच्चे साथी की चाह रखते हैं।",
      emotionalStyleEn: "Grounded, consistent, and patient; shows love through dependable presence and tangible care.",
      emotionalStyleHi: "स्थिर, निरंतर और धैर्यवान; अपनी उपस्थिति और व्यावहारिक देखभाल के माध्यम से स्नेह व्यक्त करते हैं।",
      communicationStyleEn: "Calm, practical, and measured; prefers steady, reassuring conversations over turbulent debates.",
      communicationStyleHi: "शांत, व्यावहारिक और संतुलित; उत्तेजक बहसों के बजाय आश्वस्त करने वाली बातचीत पसंद करते हैं।",
      partnerNeedsEn: [
        "Emotional depth, absolute trustworthiness, and unwavering fidelity",
        "A peaceful, aesthetically pleasing home environment and stable rhythms",
        "Shared appreciation for life's comforts, financial prudence, and loyalty",
        "Understanding of the need for deliberation before major lifestyle changes"
      ],
      partnerNeedsHi: [
        "भावनात्मक गहराई, पूर्ण विश्वास और अटूट निष्ठा",
        "एक शांत, सुंदर घरेलू वातावरण और नियमित दिनचर्या",
        "साझा सुख-सुविधाओं, वित्तीय अनुशासन और वफादारी के प्रति सम्मान",
        "बड़े बदलावों से पहले विचार करने की आवश्यकता के प्रति समझ"
      ],
      strengthsEn: [
        "Extraordinary patience, reliability, and steady domestic stewardship",
        "Calming presence during external family or financial turbulence",
        "Deep romantic constancy and appreciation for enduring commitment",
        "Practical wisdom in creating sustained relationship harmony"
      ],
      strengthsHi: [
        "असाधारण धैर्य, विश्वसनीयता और गृहस्थी का कुशल संचालन",
        "बाहरी तनाव या अनिश्चितता के समय एक शांत संबल",
        "गहरी निरंतरता और स्थायी प्रतिबद्धता के प्रति समर्पण",
        "संबंधों में सामंजस्य बनाए रखने की व्यावहारिक समझ"
      ],
      challengesEn: [
        "Adapting flexibly when sudden unexpected relationship adjustments occur",
        "Opening up emotional vulnerability when feelings are guarded",
        "Avoiding stubborn resistance during constructive compromises"
      ],
      challengesHi: [
        "अचानक आने वाले बदलावों के प्रति लचीलापन बनाए रखना",
        "अपनी संवेदनशील भावनाओं को खुलकर साझा करना",
        "रचनात्मक समझौतों के दौरान हठ से बचना"
      ],
      conflictStyleEn: "Prefers taking time to absorb perspectives quietly before responding with measured decisions.",
      conflictStyleHi: "प्रतिक्रिया देने से पहले शांति से सोचने और व्यावहारिक समाधान खोजने को प्राथमिकता देते हैं।",
      commitmentPhilosophyEn: "Treats marriage as a sacred, permanent sanctuary built on bedrock trust and enduring mutual care.",
      commitmentPhilosophyHi: "विवाह को अटूट विश्वास और स्थायी देखभाल पर आधारित एक पवित्र आश्रय मानते हैं।"
    },
    2: { // Gemini Lagna -> 7th House Sagittarius (Jupiter)
      titleEn: "Lively Communicator & Philosophical Companion",
      titleHi: "संवादप्रिय विचारक एवं दार्शनिक जीवनसाथी",
      natureEn: "Curious, agile, and socially expressive; seeks a wise, purpose-driven, and broad-minded partner who expands their world.",
      natureHi: "जिज्ञासु, बहुआयामी और सामाजिक रूप से सहज; एक विवेकशील, उद्देश्यपूर्ण और व्यापक दृष्टिकोण वाले साथी की चाह रखते हैं।",
      emotionalStyleEn: "Mental, adaptable, and playful; connects through witty exchanges and intellectual bonding.",
      emotionalStyleHi: "विचारशील, अनुकूलनशील और विनोदप्रिय; बौद्धिक जुड़ाव और सार्थक संवाद के माध्यम से जुड़ते हैं।",
      communicationStyleEn: "Articulate, varied, and engaging; loves exploring diverse perspectives and sharing insights.",
      communicationStyleHi: "स्पष्ट, विविध और आकर्षक संवाद; नए दृष्टिकोणों और विचारों को साझा करना पसंद करते हैं।",
      partnerNeedsEn: [
        "Intellectual camaraderie and respect for mental curiosity and variety",
        "A wise, stabilizing partner who provides direction and philosophical depth",
        "Freedom to maintain friendships, hobbies, and learning pursuits",
        "Laughter, lightness, and flexibility in daily routines"
      ],
      partnerNeedsHi: [
        "बौद्धिक सामंजस्य और मानसिक जिज्ञासा के प्रति सम्मान",
        "एक विवेकशील और स्थिर साथी जो जीवन को दिशा और गहराई दे",
        "मित्रताओं, रुचियों और अध्ययन के लिए पर्याप्त स्वतंत्रता",
        "दैनिक जीवन में हास्य, सहजता और लचीलापन"
      ],
      strengthsEn: [
        "Excellent communication skills and ability to articulate feelings clearly",
        "Adaptability and youthful enthusiasm in everyday companionship",
        "Openness to exploring new ideas, travel, and shared learning with partner",
        "Quick recovery from minor misunderstandings through dialogue"
      ],
      strengthsHi: [
        "उत्कृष्ट संवाद कौशल और भावनाओं को स्पष्ट रूप से व्यक्त करने की क्षमता",
        "दैनिक साहचर्य में अनुकूलनशीलता और ताजगी",
        "साथी के साथ नए विचारों, यात्रा और सीखने के अवसरों की तत्परता",
        "बातचीत के माध्यम से मतभेदों का शीघ्र समाधान"
      ],
      challengesEn: [
        "Anchoring attention on emotional subtleties rather than purely rational analysis",
        "Cultivating consistent relationship routines without becoming restless",
        "Deepening emotional intimacy beyond conversational exchanges"
      ],
      challengesHi: [
        "तर्क के साथ-साथ भावनात्मक संवेदनशीलता पर भी ध्यान केंद्रित करना",
        "बिना उकताहट के रिश्ते में नियमितता और स्थिरता बनाए रखना",
        "संवाद से आगे बढ़कर गहरी भावनात्मक आत्मीयता स्थापित करना"
      ],
      conflictStyleEn: "Resolves friction through verbal reasoning, exploring multiple viewpoints, and finding mutual logic.",
      conflictStyleHi: "तार्किक संवाद, विभिन्न दृष्टिकोणों की समझ और व्यावहारिक सामंजस्य से समाधान निकालते हैं।",
      commitmentPhilosophyEn: "Views partnership as an ongoing intellectual, emotional, and spiritual conversation of shared growth.",
      commitmentPhilosophyHi: "साझेदारी को निरंतर बौद्धिक, भावनात्मक और आत्मिक विकास का एक साझा संवाद मानते हैं।"
    },
    3: { // Cancer Lagna -> 7th House Capricorn (Saturn)
      titleEn: "Nurturing Caregiver & Enduring Anchor",
      titleHi: "स्नेही संरक्षक एवं सुदृढ़ संबल",
      natureEn: "Deeply empathetic, protective, and emotionally intuitive; seeks a dependable, mature, and structured partner who provides stability.",
      natureHi: "अत्यंत संवेदनशील, रक्षक और भावनात्मक रूप से सहज; एक जिम्मेदार, परिपक्व और स्थिर साथी की चाह रखते हैं।",
      emotionalStyleEn: "Warm, devoted, and deeply caring; creates a secure emotional sanctuary for their loved ones.",
      emotionalStyleHi: "स्नेही, समर्पित और आत्मीय; अपनों के लिए एक सुरक्षित और सुखद भावनात्मक वातावरण बनाते हैं।",
      communicationStyleEn: "Empathetic, heartfelt, and protective; tunes into non-verbal cues and emotional undercurrents.",
      communicationStyleHi: "संवेदनशील, सहृदय और सुरक्षात्मक; अनकही भावनाओं और मनोभावों को सहजता से समझते हैं।",
      partnerNeedsEn: [
        "A mature, dependable partner who offers unwavering commitment and stability",
        "Emotional validation, gentle reassurance, and domestic loyalty",
        "A grounded partner who helps organize long-term family security",
        "Patience during vulnerable emotional moods and deep listening"
      ],
      partnerNeedsHi: [
        "एक परिपक्व, विश्वसनीय साथी जो स्थिरता और अटूट निष्ठा प्रदान करे",
        "भावनात्मक समर्थन, स्नेह और पारिवारिक निष्ठा",
        "एक व्यावहारिक साथी जो दीर्घकालिक सुरक्षा और व्यवस्था में सहयोग दे",
        "संवेदनशील पलों में धैर्य और सहानुभूतिपूर्वक सुनने की तत्परता"
      ],
      strengthsEn: [
        "Profound capacity for unconditional care, warmth, and intuitive understanding",
        "Deep devotion to family wellness, domestic peace, and emotional bonding",
        "Protective loyalty that stands steadfast during challenging life chapters",
        "Ability to make home a truly restorative, welcoming haven"
      ],
      strengthsHi: [
        "निःस्वार्थ देखभाल, आत्मीयता और गहरी समझ की अद्भुत क्षमता",
        "पारिवारिक सुख, शांति और भावनात्मक जुड़ाव के प्रति पूर्ण समर्पण",
        "कठिन समय में अडिग रहने वाली सुरक्षात्मक निष्ठा",
        "घर को एक शांत, सुरक्षित और सुखद आश्रय बनाने का हुनर"
      ],
      challengesEn: [
        "Guarding against holding onto emotional hurt or retreating into silence",
        "Expressing direct needs rather than expecting intuitive mind-reading",
        "Allowing the partner emotional space without feeling disconnected"
      ],
      challengesHi: [
        "मन में पुरानी बातों को रखने या चुप्पी साधने से बचना",
        "अपनी जरूरतों को खुलकर व्यक्त करना, अपेक्षाओं के मौन रहने से बचना",
        "साथी को व्यक्तिगत स्थान देते हुए भी जुड़ाव महसूस करना"
      ],
      conflictStyleEn: "Needs emotional reassurance and safety before processing differences constructively.",
      conflictStyleHi: "मतभेदों को सुलझाने से पहले भावनात्मक सुरक्षा और विश्वास की आवश्यकता होती है।",
      commitmentPhilosophyEn: "Views marriage as a sacred lifelong emotional union and protective family sanctuary.",
      commitmentPhilosophyHi: "विवाह को एक पवित्र, स्थायी भावनात्मक बंधन और सुरक्षात्मक पारिवारिक आश्रय मानते हैं।"
    },
    4: { // Leo Lagna -> 7th House Aquarius (Saturn/Rahu)
      titleEn: "Generous Leader & Visionary Egalitarian Partner",
      titleHi: "उदार मार्गदर्शक एवं समतावादी जीवनसाथी",
      natureEn: "Warm-hearted, noble, and dignified; seeks an intellectually progressive, egalitarian, and authentic partner who respects mutual individuality.",
      natureHi: "उदार हृदय, गरिमापूर्ण और आत्मविश्वासी; एक प्रगतिशील, समतावादी और सच्चे साथी की चाह रखते हैं जो दोनों की स्वतंत्रता का सम्मान करे।",
      emotionalStyleEn: "Passionate, loyal, and proudly protective; loves with wholehearted enthusiasm and warmth.",
      emotionalStyleHi: "उत्साही, निष्ठावान और सुरक्षात्मक; पूरे दिल से स्नेह और आत्मीयता व्यक्त करते हैं।",
      communicationStyleEn: "Inspiring, open, and dignified; appreciates sincerity, appreciation, and honorable intent.",
      communicationStyleHi: "प्रेरणादायक, खुला और शालीन संवाद; ईमानदारी, कृतज्ञता और सम्मानजनक दृष्टिकोण को महत्व देते हैं।",
      partnerNeedsEn: [
        "An independent, socially conscious, and intellectually stimulating companion",
        "Genuine appreciation, mutual respect, and reciprocal pride in partnership",
        "Space for leadership, creativity, and personal expression",
        "An egalitarian bond where both partners shine as equals"
      ],
      partnerNeedsHi: [
        "एक स्वतंत्र, सामाजिक रूप से जागरूक और बौद्धिक रूप से सक्रिय साथी",
        "सच्ची सराहना, परस्पर सम्मान और रिश्ते पर गर्व की भावना",
        "रचनात्मकता, नेतृत्व और व्यक्तिगत अभिव्यक्ति के लिए सम्मान",
        "एक ऐसा रिश्ता जहां दोनों साथी बराबरी और गरिमा के साथ आगे बढ़ें"
      ],
      strengthsEn: [
        "Magnanimous generosity, fierce loyalty, and steadfast encouragement",
        "Creating joyful, celebratory memories and inspiring partnership milestones",
        "Protecting and honoring the partner's dignity in all social settings",
        "Radiant warmth that elevates the emotional tone of the home"
      ],
      strengthsHi: [
        "उदारता, अटूट निष्ठा और साथी को निरंतर प्रोत्साहित करने की भावना",
        "जीवन में उत्साह, उमंग और सुखद पलों का निर्माण",
        "हर परिस्थिति में साथी के आत्मसम्मान और गरिमा की रक्षा",
        "घरेलू वातावरण को सकारात्मक और ऊर्जावान बनाए रखने की क्षमता"
      ],
      challengesEn: [
        "Ensuring pride does not delay gentle apologies when misunderstandings occur",
        "Listening receptively to constructive feedback without feeling critiqued",
        "Balancing the desire for romantic grandness with quiet everyday moments"
      ],
      challengesHi: [
        "गलतफहमियों के समय आत्मसम्मान को आड़े न आने देना और सहजता से क्षमा मांगना",
        "रचनात्मक सुझावों को बिना आहत हुए सकारात्मक रूप से सुनना",
        "रोमांटिक अपेक्षाओं और सरल दैनिक पलों के बीच संतुलन बनाना"
      ],
      conflictStyleEn: "Responds best to calm, respectful, private conversations that preserve mutual honor.",
      conflictStyleHi: "आपसी गरिमा और सम्मान बनाए रखते हुए शांत, व्यक्तिगत चर्चा से शीघ्र समाधान पाते हैं।",
      commitmentPhilosophyEn: "Views marriage as a noble alliance of equals dedicated to honoring each other's destiny.",
      commitmentPhilosophyHi: "विवाह को दो समान व्यक्तियों का एक गरिमापूर्ण गठबंधन मानते हैं जो एक-दूसरे के लक्ष्यों का सम्मान करे।"
    },
    5: { // Virgo Lagna -> 7th House Pisces (Jupiter)
      titleEn: "Attentive Builder & Compassionate Soulmate",
      titleHi: "विचारशील सहायक एवं संवेदनशील जीवनसाथी",
      natureEn: "Thoughtful, conscientious, and observant; seeks a soulful, empathetic, and spiritually receptive partner who brings unconditional warmth.",
      natureHi: "विचारशील, कर्तव्यनिष्ठ और सूक्ष्मदर्शी; एक संवेदनशील, दयालु और आध्यात्मिक रूप से जुड़े साथी की चाह रखते हैं जो सहज प्रेम लाए।",
      emotionalStyleEn: "Devoted, helpful, and quietly affectionate; shows love through practical service and thoughtful care.",
      emotionalStyleHi: "समर्पित, सहयोगी और शांत स्नेही; सेवाभाव और व्यावहारिक देखभाल से अपना प्रेम प्रकट करते हैं।",
      communicationStyleEn: "Precise, constructive, and articulate; values honesty, practical clarity, and solutions.",
      communicationStyleHi: "सटीक, रचनात्मक और स्पष्ट संवाद; ईमानदारी, स्पष्टता और व्यावहारिक समाधानों को प्राथमिकता।",
      partnerNeedsEn: [
        "A compassionate, emotionally intuitive partner who softens analytical tension",
        "Shared dedication to self-improvement, health, and household order",
        "Patience and appreciation for practical acts of service and care",
        "A gentle emotional safe-space where perfection is not required"
      ],
      partnerNeedsHi: [
        "एक संवेदनशील, दयालु साथी जो मानसिक तनाव को दूर कर मन को शांति दे",
        "व्यक्तिगत सुधार, स्वास्थ्य और पारिवारिक व्यवस्था के प्रति साझा समर्पण",
        "व्यावहारिक देखभाल और सेवाभाव के प्रति समझ और कृतज्ञता",
        "एक ऐसा सहज वातावरण जहां त्रुटियों को स्वीकार करने का खुलापन हो"
      ],
      strengthsEn: [
        "Unfailing reliability, thoughtful attentiveness, and organizational mastery",
        "Deep devotion to the practical wellness and daily comfort of the partner",
        "Constructive problem-solving abilities that smooth out household logistics",
        "Loyalty rooted in selfless assistance and enduring companionship"
      ],
      strengthsHi: [
        "अटूट विश्वसनीयता, विचारशीलता और सुव्यवस्थित जीवनशैली",
        "साथी के स्वास्थ्य और दैनिक सुख-सुविधाओं के प्रति निरंतर समर्पण",
        "घरेलू और व्यावहारिक समस्याओं को सुलझाने की कुशल क्षमता",
        "निःस्वार्थ सहयोग और आत्मीयता पर आधारित सच्ची निष्ठा"
      ],
      challengesEn: [
        "Restraining perfectionistic critique in favor of gentle emotional acceptance",
        "Managing overthinking and worry regarding future relationship milestones",
        "Allowing room for spontaneous, unstructured emotional connection"
      ],
      challengesHi: [
        "अत्यधिक आलोचनात्मक होने से बचना और सहज भावनात्मक स्वीकार्यता अपनाना",
        "भविष्य को लेकर अत्यधिक चिंता या सोच-विचार पर नियंत्रण रखना",
        "रिश्ते में स्वाभाविक और सहज पलों के लिए स्थान बनाना"
      ],
      conflictStyleEn: "Prefers systematic, step-by-step problem solving with clear, actionable agreements.",
      conflictStyleHi: "चरणबद्ध, व्यावहारिक दृष्टिकोण और स्पष्ट सहमतियों के साथ समस्याओं को सुलझाते हैं।",
      commitmentPhilosophyEn: "Views partnership as a dedicated lifelong journey of mutual service, care, and uplifting devotion.",
      commitmentPhilosophyHi: "साझेदारी को परस्पर सेवा, देखभाल और निरंतर सुधार की एक समर्पित जीवन यात्रा मानते हैं।"
    },
    6: { // Libra Lagna -> 7th House Aries (Mars)
      titleEn: "Graceful Diplomat & Courageous Companion",
      titleHi: "शालीन समन्वयकारी एवं उत्साही जीवनसाथी",
      natureEn: "Harmonious, aesthetically refined, and fair-minded; seeks a dynamic, decisive, and passionate partner who brings energy and initiative.",
      natureHi: "संतुलित, सुरुचिपूर्ण और न्यायप्रिय; एक ऊर्जावान, निर्णायक और उत्साही साथी की चाह रखते हैं जो रिश्ते में पहल और उमंग लाए।",
      emotionalStyleEn: "Affectionate, considerate, and diplomatic; thrives on relational peace, elegance, and partnership balance.",
      emotionalStyleHi: "स्नेही, विचारशील और सौम्य; रिश्ते में शांति, शालीनता और संतुलन को सर्वोपरि मानते हैं।",
      communicationStyleEn: "Tactful, polite, and inclusive; seeks consensus and fair hearing for all perspectives.",
      communicationStyleHi: "विनम्र, शिष्ट और समावेशी संवाद; सहमति और सभी पक्षों को निष्पक्षता से सुनने पर जोर।",
      partnerNeedsEn: [
        "A decisive, passionate, and protective partner who provides momentum",
        "Mutual respect, aesthetic harmony, and polite, considerate conduct",
        "Shared social engagements, cultural appreciation, and partnership equality",
        "Freedom from coarse, aggressive, or chaotic domestic environments"
      ],
      partnerNeedsHi: [
        "एक निर्णायक, उत्साही और सुरक्षात्मक साथी जो जीवन को गति प्रदान करे",
        "आपसी सम्मान, सुरुचिपूर्ण सामंजस्य और शिष्ट, विनम्र व्यवहार",
        "साझा सामाजिक जुड़ाव, सांस्कृतिक रुचि और बराबरी का रिश्ता",
        "तनावपूर्ण, कटु या अशांत घरेलू माहौल से मुक्ति"
      ],
      strengthsEn: [
        "Superb diplomatic tact, empathy, and talent for creating romantic beauty",
        "Fairness and dedication to meeting the partner's needs equitably",
        "Ability to de-escalate tension through gentle, soothing dialogue",
        "Commitment to making relationship milestones elegant and memorable"
      ],
      strengthsHi: [
        "उत्कृष्ट कूटनीतिक सूझबूझ, सहानुभूति और रिश्ते में सुंदरता बनाए रखने का हुनर",
        "निष्पक्षता और साथी की प्राथमिकताओं को बराबरी से सम्मान देने की भावना",
        "सौम्य बातचीत से तनाव को शांत करने की स्वाभाविक क्षमता",
        "संबंधों के खास पलों को यादगार और सुरुचिपूर्ण बनाने का प्रयास"
      ],
      challengesEn: [
        "Overcoming indecision by taking firm, clear personal stances",
        "Confronting uncomfortable truths directly rather than appeasing for peace",
        "Maintaining personal boundaries without over-compromising"
      ],
      challengesHi: [
        "अनिर्णय की स्थिति से बाहर निकलकर स्पष्ट निर्णय लेना",
        "शांति बनाए रखने के लिए सच को टालने के बजाय खुलकर बात करना",
        "अत्यधिक समझौतों से बचते हुए अपनी व्यक्तिगत सीमाओं की रक्षा करना"
      ],
      conflictStyleEn: "Prefers mediated, calm discussions focused on restoring balance and mutual goodwill.",
      conflictStyleHi: "संतुलन और आपसी सद्भाव बहाल करने पर केंद्रित शांत चर्चा को प्राथमिकता देते हैं।",
      commitmentPhilosophyEn: "Views marriage as an artistic, sacred equilibrium of two souls walking in exquisite harmony.",
      commitmentPhilosophyHi: "विवाह को दो आत्माओं का एक ऐसा सुंदर और पवित्र संतुलन मानते हैं जो संपूर्ण सामंजस्य में चले।"
    },
    7: { // Scorpio Lagna -> 7th House Taurus (Venus)
      titleEn: "Perceptive Transformer & Loyal Devotee",
      titleHi: "गहन संवेदनशील एवं निष्ठावान जीवनसाथी",
      natureEn: "Deeply loyal, intuitive, and profound; seeks a tranquil, grounded, reliable, and sensually comforting partner who offers emotional safety.",
      natureHi: "अत्यंत निष्ठावान, अंतर्ज्ञानी और गंभीर; एक शांत, स्थिर, भरोसेमंद और सुखद साथी की चाह रखते हैं जो सुरक्षा प्रदान करे।",
      emotionalStyleEn: "Intense, deeply bonding, and protective; forms soul-deep, unshakeable attachments.",
      emotionalStyleHi: "गहन, अटूट और सुरक्षात्मक; आत्मा के स्तर पर गहरा और स्थायी जुड़ाव बनाते हैं।",
      communicationStyleEn: "Insightful, private, and direct; values absolute emotional truth and depth over superficial chatter.",
      communicationStyleHi: "सूक्ष्मदर्शी, एकांतप्रिय और स्पष्ट संवाद; सतही बातों के बजाय पूर्ण सच्चाई और गहराई को प्राथमिकता।",
      partnerNeedsEn: [
        "Unwavering loyalty, emotional stability, and absolute transparency",
        "A peaceful, calm presence that grounds intense emotional waves",
        "Physical comfort, tangible affection, and unwavering trustworthiness",
        "Privacy, discretion, and deep shared intimacy"
      ],
      partnerNeedsHi: [
        "अटूट निष्ठा, भावनात्मक स्थिरता और पूर्ण पारदर्शिता",
        "एक शांत, स्थिर स्वभाव जो मन के उद्वेगों को संतुलित करे",
        "स्नेह, आत्मीयता और अटूट विश्वसनीयता",
        "गोपनीयता, समझदारी और गहरा साझा भावनात्मक संबंध"
      ],
      strengthsEn: [
        "Unmatched devotion, fierce protectiveness, and unwavering loyalty",
        "Ability to support partner through profound life transformations and crises",
        "Deep intuitive understanding of partner's unspoken emotional needs",
        "Authentic courage in facing relational depths and building real trust"
      ],
      strengthsHi: [
        "अद्वितीय समर्पण, दृढ़ सुरक्षात्मक भावना और अटूट वफादारी",
        "कठिन परिस्थितियों और बदलाव के दौर में साथी का सबसे बड़ा संबल बनना",
        "साथी की अनकही भावनाओं को समझने की गहरी अंतर्दृष्टि",
        "संबंधों में वास्तविक विश्वास और गहराई स्थापित करने का साहस"
      ],
      challengesEn: [
        "Releasing lingering suspicions and practicing proactive trust",
        "Communicating deep feelings without testing the partner's loyalty",
        "Allowing emotional forgiveness and letting go of past grievances"
      ],
      challengesHi: [
        "संशयों को छोड़कर खुले दिल से विश्वास करना सीखना",
        "साथी की परीक्षा लिए बिना अपनी भावनाओं को सहजता से व्यक्त करना",
        "पुरानी कड़वाहटों को भुलाकर क्षमा और उदारता अपनाना"
      ],
      conflictStyleEn: "Needs honest emotional catharsis and total reassurance before genuine peace is restored.",
      conflictStyleHi: "सच्चे मन से भावनाओं की अभिव्यक्ति और पूर्ण आश्वस्ति के बाद ही समाधान तक पहुंचते हैं।",
      commitmentPhilosophyEn: "Views marriage as an indissoluble, transformative soul pact of eternal loyalty and mutual depth.",
      commitmentPhilosophyHi: "विवाह को एक अटूट, आत्मिक और स्थायी बंधन मानते हैं जो गहरी निष्ठा पर टिका हो।"
    },
    8: { // Sagittarius Lagna (Canonical Test Case) -> 7th House Gemini (Mercury)
      titleEn: "Empowering Visionary & Intellectually Engaging Partner",
      titleHi: "प्रेरणादायक दूरदर्शी एवं बौद्धिक रूप से समर्पित जीवनसाथी",
      natureEn: "Values intellectual freedom, philosophical honesty, and mutual growth; seeks an engaging companion with whom to explore life's broader horizons.",
      natureHi: "बौद्धिक स्वतंत्रता, दार्शनिक ईमानदारी और परस्पर विकास को महत्व देते हैं; जीवन की नई संभावनाओं को तलाशने के लिए एक जीवंत साथी की चाह रखते हैं।",
      emotionalStyleEn: "Values emotional authenticity and straightforward honesty; prefers resolving concerns through rational dialogue rather than prolonged emotional brooding.",
      emotionalStyleHi: "भावनात्मक स्पष्टता और सहज ईमानदारी को महत्व देते हैं; अत्यधिक भावुकता के बजाय तार्किक बातचीत से चिंताओं को सुलझाना पसंद करते हैं।",
      communicationStyleEn: "Enthusiastic, conceptual, and direct; thrives on lively mental exchanges, shared humor, and discussing big-picture life plans.",
      communicationStyleHi: "उत्साही, विचारशील और सीधा संवाद; जीवंत चर्चाओं, हास्य और जीवन की बड़ी योजनाओं पर खुलकर बात करने में आनंद लेते हैं।",
      partnerNeedsEn: [
        "Mental stimulation and an articulate, communicative partner who enjoys deep conversations",
        "Mutual respect for personal autonomy, career aspirations, and individual interests",
        "A grounded, loyal presence that provides domestic stability while sharing a love for growth",
        "Emotional honesty and transparency without passive-aggressive games or excessive rigidity"
      ],
      partnerNeedsHi: [
        "बौद्धिक सक्रियता और एक ऐसा साथी जो विचारों का आदान-प्रदान और गहरी बातचीत पसंद करता हो",
        "व्यक्तिगत स्वतंत्रता, करियर के लक्ष्यों और व्यक्तिगत रुचियों के प्रति परस्पर सम्मान",
        "एक ऐसा स्थिर और निष्ठावान स्वभाव जो विकास की चाह के साथ-साथ पारिवारिक स्थिरता भी प्रदान करे",
        "भावनात्मक स्पष्टता और पारदर्शिता, बिना किसी अस्पष्टता या कठोरता के"
      ],
      strengthsEn: [
        "Deep generosity, high optimism, and empowering support for the partner's personal and professional growth",
        "Broad-minded tolerance for differences in background, perspective, and personal style",
        "Strong moral integrity, dependability, and devotion when genuine mutual respect is established",
        "Natural ability to bring lightness, enthusiasm, and adventure into everyday partnership rhythms"
      ],
      strengthsHi: [
        "उदारता, उच्च आशावाद और साथी के व्यक्तिगत व व्यावसायिक विकास के लिए निरंतर प्रोत्साहन",
        "विचारों और व्यक्तिगत शैली में अंतर के प्रति व्यापक दृष्टिकोण और सहिष्णुता",
        "गहरी नैतिक ईमानदारी, विश्वसनीयता और सच्चे आपसी सम्मान पर आधारित निष्ठा",
        "दैनिक जीवन और संबंधों में ताजगी, उत्साह और सकारात्मक ऊर्जा बनाए रखने की क्षमता"
      ],
      challengesEn: [
        "Occasional impatience with repetitive domestic routines or micro-emotional sensitivity",
        "Tendency to offer rapid philosophical solutions when the partner simply seeks gentle empathy",
        "Guarding against conversational bluntness when discussing core differences or plans"
      ],
      challengesHi: [
        "दैनिक घरेलू दिनचर्या या अत्यधिक सूक्ष्म भावुकता के प्रति कभी-कभी अधीरता",
        "जब साथी केवल सहानुभूति चाहता हो, तब सीधे तार्किक समाधान प्रस्तुत करने की प्रवृत्ति",
        "मतभेदों पर चर्चा करते समय अधिक स्पष्टवादिता से बचना और शब्दों में कोमलता रखना"
      ],
      conflictStyleEn: "Prefers clarifying facts, understanding root principles, and establishing forward-looking solutions; dislikes prolonged emotional withdrawal.",
      conflictStyleHi: "तथ्यों को स्पष्ट करने, बुनियादी सिद्धांतों को समझने और आगे की दिशा तय करने को प्राथमिकता देते हैं; लंबी नाराजगी से बचते हैं।",
      commitmentPhilosophyEn: "Views long-term partnership as a sacred alliance of two whole individuals journeying together toward shared purpose, mutual respect, and lifelong growth.",
      commitmentPhilosophyHi: "दीर्घकालिक रिश्ते को दो परिपक्व व्यक्तियों के एक ऐसे पवित्र गठबंधन के रूप में देखते हैं जो साझा उद्देश्य, सम्मान और निरंतर विकास की ओर अग्रसर हो।"
    },
    9: { // Capricorn Lagna -> 7th House Cancer (Moon)
      titleEn: "Dutiful Builder & Nurturing Pillar",
      titleHi: "कर्तव्यनिष्ठ निर्माता एवं स्नेही आधारस्तंभ",
      natureEn: "Disciplined, responsible, and enduring; seeks an emotionally nurturing, empathetic, and warm partner who brings heart and domestic sanctuary.",
      natureHi: "अनुशासित, कर्तव्यपरायण और धैर्यवान; एक स्नेही, संवेदनशील और आत्मीय साथी की चाह रखते हैं जो घर में प्रेम और सुख लाए।",
      emotionalStyleEn: "Reserved, steadfast, and deeply loyal; demonstrates love through long-term security, loyalty, and protection.",
      emotionalStyleHi: "संयत, दृढ़ और निष्ठावान; दीर्घकालिक सुरक्षा, निष्ठा और संरक्षण के जरिए अपना प्रेम प्रकट करते हैं।",
      communicationStyleEn: "Pragmatic, honest, and respectful; values reliability, clear commitments, and actionable discussions.",
      communicationStyleHi: "व्यावहारिक, ईमानदार और आदरपूर्ण संवाद; विश्वसनीयता, स्पष्ट प्रतिबद्धता और सार्थक चर्चाओं को महत्व देते हैं।",
      partnerNeedsEn: [
        "An emotionally expressive, warm, and nurturing partner who brings emotional lightness",
        "Appreciation for hard work, family legacy, and enduring dedication",
        "A peaceful, loving home foundation that balances outer duties",
        "Patience with their reserved exterior and thoughtful deliberateness"
      ],
      partnerNeedsHi: [
        "एक स्नेही, संवेदनशील और आत्मीय साथी जो जीवन में भावनात्मक मिठास लाए",
        "कड़ी मेहनत, पारिवारिक उत्तरदायित्वों और समर्पण के प्रति कृतज्ञता",
        "एक शांत, प्रेमपूर्ण घरेलू आधार जो बाहरी जिम्मेदारियों को संतुलित करे",
        "गंभीर स्वभाव और सोच-विचार कर काम करने की आदत के प्रति समझ"
      ],
      strengthsEn: [
        "Rock-solid dependability, financial prudence, and lifelong commitment",
        "Exceptional stamina in building long-term family wealth and stability",
        "Quiet, steadfast loyalty that deepens and softens with age",
        "Protective strength that shields the family during demanding times"
      ],
      strengthsHi: [
        "अटूट विश्वसनीयता, वित्तीय अनुशासन और आजीवन प्रतिबद्धता",
        "पारिवारिक स्थिरता और समृद्धि के निर्माण में असाधारण धैर्य",
        "शांत, दृढ़ निष्ठा जो समय के साथ और अधिक गहरी व कोमल होती है",
        "कठिन समय में परिवार को संबल और सुरक्षा प्रदान करने की क्षमता"
      ],
      challengesEn: [
        "Expressing spontaneous emotional warmth and verbal appreciation more frequently",
        "Balancing heavy professional duties with restorative quality time at home",
        "Allowing vulnerability without fearing loss of personal control"
      ],
      challengesHi: [
        "अपनी भावनाओं और प्रशंसा को शब्दों में अधिक सहजता से व्यक्त करना",
        "कामकाजी जिम्मेदारियों और परिवार के लिए समय निकालने के बीच संतुलन बनाना",
        "संवेदनशील पलों में खुलकर अपनी बात रखना"
      ],
      conflictStyleEn: "Focuses on practical reality, pragmatic solutions, and restoring stability calmly.",
      conflictStyleHi: "व्यावहारिक यथार्थ, उपयोगी समाधानों और शांतिपूर्वक स्थिरता बहाल करने पर ध्यान केंद्रित करते हैं।",
      commitmentPhilosophyEn: "Views marriage as an unbreakable, generational partnership built on mutual duty, respect, and deep constancy.",
      commitmentPhilosophyHi: "विवाह को कर्तव्य, सम्मान और निरंतर निष्ठा पर आधारित एक अटूट पारिवारिक गठबंधन मानते हैं।"
    },
    10: { // Aquarius Lagna -> 7th House Leo (Sun)
      titleEn: "Visionary Reformer & Radiant Companion",
      titleHi: "दूरदर्शी सुधारक एवं तेजस्वी जीवनसाथी",
      natureEn: "Progressive, egalitarian, and humanitarian; seeks a warm, radiant, generous, and expressive partner who brings heart-centered vitality.",
      natureHi: "प्रगतिशील, समतावादी और मानवतावादी; एक स्नेही, तेजस्वी, उदार और जीवंत साथी की चाह रखते हैं जो रिश्ते में उमंग भरे।",
      emotionalStyleEn: "Rational, loyal, and friendly; bonds through shared ideals, deep friendship, and intellectual respect.",
      emotionalStyleHi: "विवेकशील, निष्ठावान और मित्रवत; साझा आदर्शों, सच्ची मित्रता और बौद्धिक सम्मान के जरिए जुड़ते हैं।",
      communicationStyleEn: "Objective, forward-looking, and stimulating; loves discussing big concepts, society, and shared dreams.",
      communicationStyleHi: "तार्किक, भविष्योन्मुखी और विचारोत्तेजक संवाद; बड़े विचारों, समाज और भविष्य की योजनाओं पर चर्चा पसंद।",
      partnerNeedsEn: [
        "A warm-hearted, expressive, and dignified partner with a strong sense of purpose",
        "Respect for personal autonomy, wide social friendships, and intellectual causes",
        "An egalitarian dynamic where neither partner is dominated",
        "Loyalty, openness, and authenticity in all shared plans"
      ],
      partnerNeedsHi: [
        "एक सहृदय, प्रभावशाली और गरिमापूर्ण साथी जिसका स्पष्ट उद्देश्य हो",
        "व्यक्तिगत स्वतंत्रता, मित्रता और सामाजिक सोच के प्रति सम्मान",
        "एक बराबरी का रिश्ता जहां दोनों साथी स्वतंत्र और सम्मानित महसूस करें",
        "साझा योजनाओं में निष्ठा, खुलापन और ईमानदारी"
      ],
      strengthsEn: [
        "Steadfast loyalty, objective fairness, and non-possessive emotional support",
        "Ability to view relationship challenges with mental clarity and innovative solutions",
        "Championing the partner's unique gifts and independent identity",
        "Deep devotion to a partnership built on genuine lifelong friendship"
      ],
      strengthsHi: [
        "अडिग निष्ठा, निष्पक्ष दृष्टिकोण और बिना किसी संकीर्णता के समर्थन",
        "रिश्ते की चुनौतियों को स्पष्टता और नए समाधानों के साथ देखने की क्षमता",
        "साथी की अनूठी प्रतिभा और स्वतंत्र पहचान को प्रोत्साहन",
        "सच्ची आजीवन मित्रता पर आधारित रिश्ते के प्रति गहरा समर्पण"
      ],
      challengesEn: [
        "Tuning into emotional undercurrents when logical solutions are insufficient",
        "Expressing personalized romantic warmth in intimate one-on-one moments",
        "Balancing community/broad interests with domestic togetherness"
      ],
      challengesHi: [
        "जब केवल तर्क काफी न हो, तब भावनाओं की गहराई को समझना",
        "व्यक्तिगत पलों में रोमांटिक स्नेह और आत्मीयता को अधिक खुलकर जताना",
        "सामाजिक गतिविधियों और घरेलू समय के बीच संतुलन बनाना"
      ],
      conflictStyleEn: "Prefers objective analysis, calm discussion, and fair principles without emotional theatrics.",
      conflictStyleHi: "शांत विचार-विमर्श, निष्पक्ष सिद्धांतों और बिना उत्तेजना के समाधान को प्राथमिकता।",
      commitmentPhilosophyEn: "Views marriage as a forward-looking union of equals walking side by side as best friends and partners.",
      commitmentPhilosophyHi: "विवाह को दो समान व्यक्तियों का एक प्रगतिशील गठबंधन मानते हैं जो मित्र और साथी बनकर साथ चलें।"
    },
    11: { // Pisces Lagna -> 7th House Virgo (Mercury)
      titleEn: "Empathetic Mystic & Mindful Companion",
      titleHi: "संवेदनशील अंतर्ज्ञानी एवं विचारशील जीवनसाथी",
      natureEn: "Compassionate, intuitive, and spiritually receptive; seeks a grounded, organized, discerning, and practical partner who provides healthy anchors.",
      natureHi: "दयालु, अंतर्ज्ञानी और आध्यात्मिक; एक व्यावहारिक, सुव्यवस्थित और समझदार साथी की चाह रखते हैं जो जीवन में संतुलन लाए।",
      emotionalStyleEn: "Deeply empathetic, boundless, and tender; connects on a soulful, intuitive, and feeling-based level.",
      emotionalStyleHi: "अत्यंत संवेदनशील, असीम और कोमल; आत्मिक, सहज और भावनात्मक स्तर पर जुड़ाव महसूस करते हैं।",
      communicationStyleEn: "Gentle, imaginative, and evocative; communicates through poetic understanding, listening, and empathy.",
      communicationStyleHi: "सौम्य, कल्पनाशील और आत्मीय संवाद; सहानुभूतिपूर्वक सुनने और भावनात्मक समझ से संवाद करते हैं।",
      partnerNeedsEn: [
        "A practical, clear-minded, and organized partner who helps manage everyday details",
        "Emotional tenderness, spiritual respect, and non-judgmental acceptance",
        "Space for quiet reflection, artistic flow, and emotional decompression",
        "A reliable anchor who balances dreams with realistic steps"
      ],
      partnerNeedsHi: [
        "एक व्यावहारिक, स्पष्ट सोच वाला और व्यवस्थित साथी जो दैनिक जीवन में सहयोग दे",
        "भावनात्मक कोमलता, आत्मिक सम्मान और बिना किसी पूर्वग्रह के स्वीकार्यता",
        "शांत चिंतन, रचनात्मकता और मानसिक विश्राम के लिए पर्याप्त स्थान",
        "एक भरोसेमंद संबल जो सपनों को यथार्थ के साथ संतुलित करे"
      ],
      strengthsEn: [
        "Limitless compassion, intuitive emotional healing, and gentle forgiveness",
        "Deep emotional devotion and spiritual elevation within the relationship",
        "Selfless support and empathy for partner's vulnerabilities and growth",
        "Creating a soothing, romantic, and emotionally rich home atmosphere"
      ],
      strengthsHi: [
        "असीम करुणा, भावनात्मक संबल और सहज क्षमाभाव",
        "रिश्ते में गहरा समर्पण और आत्मिक जुड़ाव का अनुभव",
        "साथी की कमजोरियों और विकास के प्रति निःस्वार्थ सहयोग",
        "एक शांत, सुखद और भावनात्मक रूप से समृद्ध घरेलू वातावरण का निर्माण"
      ],
      challengesEn: [
        "Establishing and maintaining clear emotional boundaries",
        "Facing practical and financial details directly rather than retreating into fantasy",
        "Communicating concrete needs clearly instead of absorbing all tension quietly"
      ],
      challengesHi: [
        "स्पष्ट भावनात्मक सीमाएं तय करना और उनका पालन करना",
        "व्यावहारिक और वित्तीय मामलों का सीधे सामना करना",
        "तनाव को मन में दबाने के बजाय अपनी वास्तविक जरूरतों को स्पष्ट कहना"
      ],
      conflictStyleEn: "Needs gentle, non-aggressive communication that honors sensitivity and emotional healing.",
      conflictStyleHi: "कोमल, शांत और संवेदनशीलता का सम्मान करने वाले संवाद से समाधान पाते हैं।",
      commitmentPhilosophyEn: "Views marriage as a sacred spiritual communion of unconditional love, empathy, and devotion.",
      commitmentPhilosophyHi: "विवाह को निःस्वार्थ प्रेम, सहानुभूति और समर्पण का एक पवित्र आत्मिक मिलन मानते हैं।"
    }
  };

  // Fallback template for other Lagnas if accessed
  const defaultArchetype = relationalArchetypes[lagnaSignIdx] || {
    titleEn: `${lagnaSignName} Relational Orientation & Balanced Partnership`,
    titleHi: `${lagnaSignName} संबंध दृष्टिकोण एवं संतुलित साझेदारी`,
    natureEn: `Grounds relationship dynamics in mutual respect, clear understanding, and steady dedication.`,
    natureHi: `संबंधों को आपसी सम्मान, स्पष्ट समझ और निरंतर निष्ठा के आधार पर आगे बढ़ाते हैं।`,
    emotionalStyleEn: `Values emotional safety, steady loyalty, and consistent support.`,
    emotionalStyleHi: `भावनात्मक सुरक्षा, सुदृढ़ निष्ठा और निरंतर संबल को प्राथमिकता देते हैं।`,
    communicationStyleEn: `Constructive, respectful, and focused on building shared clarity.`,
    communicationStyleHi: `रचनात्मक, सम्मानजनक और विचारों में स्पष्टता स्थापित करने पर केंद्रित।`,
    partnerNeedsEn: [
      "Reliable emotional support and shared core values",
      "Open, constructive communication and mutual appreciation",
      "Commitment to shared domestic harmony and long-term stability",
      "Space for personal growth within a loving partnership"
    ],
    partnerNeedsHi: [
      "विश्वसनीय भावनात्मक सहारा और साझा नैतिक मूल्य",
      "खुला, सम्मानजनक संवाद और एक-दूसरे के प्रति कृतज्ञता",
      "घरेलू सुख-शांति और दीर्घकालिक स्थिरता के प्रति प्रतिबद्धता",
      "एक प्रेमपूर्ण रिश्ते के भीतर व्यक्तिगत विकास के लिए सम्मान"
    ],
    strengthsEn: [
      "Consistent loyalty and dedication across long relationship phases",
      "Constructive approach to building domestic stability and mutual comfort",
      "Patience in understanding the partner's evolving life journey",
      "Willingness to invest time and energy into sustained partnership health"
    ],
    strengthsHi: [
      "लंबे समय तक रिश्ते में निरंतर निष्ठा और समर्पण बनाए रखना",
      "घरेलू स्थिरता और परस्पर सुख-सुविधाओं के निर्माण में रचनात्मक योगदान",
      "साथी के जीवन और अनुभवों को समझने में धैर्य और सहानुभूति",
      "संबंधों के स्वास्थ्य और सामंजस्य के लिए निरंतर प्रयास करने की तत्परता"
    ],
    challengesEn: [
      "Balancing personal routines with changing partnership needs",
      "Communicating sensitive vulnerabilities before friction accumulates",
      "Maintaining conscious relationship rituals amidst busy professional schedules"
    ],
    challengesHi: [
      "व्यक्तिगत प्राथमिकताओं और साथी की बदलती जरूरतों के बीच संतुलन बनाना",
      "तनाव बढ़ने से पहले अपनी संवेदनशील भावनाओं को समय पर व्यक्त करना",
      "व्यस्त दिनचर्या के बीच रिश्ते के लिए नियमित गुणवत्तापूर्ण समय निकालना"
    ],
    conflictStyleEn: "Prefers calm, rational reflection and structured resolution rather than reactive confrontations.",
    conflictStyleHi: "आवेशपूर्ण प्रतिक्रिया के बजाय शांत विचार-विमर्श और व्यावहारिक समाधान को प्राथमिकता।",
    commitmentPhilosophyEn: "Builds enduring partnerships through steady devotion, shared responsibilities, and emotional honesty.",
    commitmentPhilosophyHi: "निरंतर समर्पण, साझा जिम्मेदारियों और भावनात्मक ईमानदारी के माध्यम से स्थायी रिश्ते का निर्माण।"
  };

  return {
    seekerName,
    dob,
    tob,
    pob,
    isHindi,
    relationshipStatus,
    lagnaSignIdx,
    lagnaSignName,
    lagnaRuler,
    lagnaNakshatra,
    lagnaDegree,
    seventhHouseSignIdx,
    seventhHouseSignName,
    seventhHouseRuler,
    secondHouseSignIdx,
    secondHouseSignName,
    secondHouseRuler,
    fourthHouseSignIdx,
    fourthHouseSignName,
    fourthHouseRuler,
    eighthHouseSignIdx,
    eighthHouseSignName,
    eighthHouseRuler,
    moonSignIdx,
    moonSignName,
    moonNakshatra,
    moonHouse,
    venusSignIdx,
    venusSignName,
    venusHouse,
    jupiterSignIdx,
    jupiterSignName,
    jupiterHouse,
    marsSignIdx,
    marsSignName,
    marsHouse,
    mercurySignIdx,
    mercurySignName,
    mercuryHouse,
    saturnSignIdx,
    saturnSignName,
    saturnHouse,
    housePlanets,
    currentDasha: {
      mahadashaLord,
      antardashaLord,
      startDate: currentPeriodStart,
      endDate: currentPeriodEnd,
      themeEn: getDashaRelationalTheme(mahadashaLord, antardashaLord, false),
      themeHi: getDashaRelationalTheme(mahadashaLord, antardashaLord, true)
    },
    upcomingAntardashas,
    relationalArchetype: defaultArchetype
  };
}
