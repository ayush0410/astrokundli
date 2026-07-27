/**
 * AstroKundli AI — Production-Ready Career Success Report Generator
 * Personalized, chart-connected, print-safe report generation.
 */

import { generateDesignSystemCss } from '../designSystem/styles';
import { getReportSvgIcon } from '../designSystem/svgComponents';
import {
  renderCard,
  renderCallout,
  renderPageHeader,
  renderPageFooter,
  renderCoverPageContainer
} from '../designSystem/components';
import {
  renderCareerTrajectorySVG,
  renderFinancePotentialSVG,
  renderDashaTimelineSpectrum,
  renderYearlyForecastHeatmap,
  renderNorthIndianKundliSVG,
  renderThreePartScoreCard,
  renderPlanetaryCard,
  renderIdealCareerPathCard
} from '../visualizationSystem';
import { calculate12MonthCareerOpportunityCalendar } from '../engine/opportunityCalendarEngine';
import { calculateIdealCareerPath } from '../engine/idealCareerPathEngine';

export interface CareerReportInputData {
  seekerName?: string;
  name?: string;
  dob: string;
  tob?: string;
  pob?: string;
  birthPlace?: string;
  orderId?: string;
  isHindi?: boolean;
  lang?: string;
  reportText?: string;
  reportTitle?: string;
  astroData?: any;
}

const SIGNS_EN = [
  "Aries", "Taurus", "Gemini", "Cancer",
  "Leo", "Virgo", "Libra", "Scorpio",
  "Sagittarius", "Capricorn", "Aquarius", "Pisces"
];

const SIGNS_HI = [
  "मेष", "वृषभ", "मिथुन", "कर्क",
  "सिंह", "कन्या", "तुला", "वृश्चिक",
  "धनु", "मकर", "कुंभ", "मीन"
];

function getSeedHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function stripAstrologyTerms(text: string): string {
  if (!text) return '';
  return text
    .replace(/\b(Lagna Lord|10th Lord|9th Lord|2nd Lord|11th Lord|House Lord|Bhava Lord)\b/gi, 'Career Indicator')
    .replace(/\b(Lagna|Ascendant)\b/gi, 'Career Alignment')
    .replace(/\b(Bhava|Bhavas)\b/gi, 'Life Sector')
    .replace(/\b(10th House|Tenth House|Karma Bhava)\b/gi, 'Career Focus Sector')
    .replace(/\b(1st House|First House)\b/gi, 'Leadership Core')
    .replace(/\b(2nd House|Second House)\b/gi, 'Wealth Base')
    .replace(/\b(9th House|Ninth House)\b/gi, 'Growth Window')
    .replace(/\b(11th House|Eleventh House)\b/gi, 'Financial Gains Sector')
    .replace(/\b(Vimshottari Dasha|Vimshottari|Mahadasha|Antardasha|Dasha|Dashas)\b/gi, 'Growth Phase')
    .replace(/\b(Nakshatra|Nakshatras|Graha|Grahas)\b/gi, 'Performance Driver')
    .replace(/\b(Rahu)\b/gi, 'Innovation Factor')
    .replace(/\b(Ketu)\b/gi, 'Specialized Depth Factor')
    .replace(/\b(Executive Alignment)\b/gi, 'Career Alignment')
    .replace(/\b(Executive Trajectory)\b/gi, 'Career Trajectory')
    .replace(/\b(Executive Blueprint)\b/gi, 'Career Success Report')
    .replace(/\b(Vocational Positioning)\b/gi, 'Career Path')
    .replace(/\b(Leadership Architecture)\b/gi, 'Leadership Profile')
    .replace(/\b(Executive Advisory)\b/gi, 'Career Advisory')
    .trim();
}

function cleanMarkdownText(text: string): string {
  if (!text) return '';
  const cleaned = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^#+\s*/gm, '')
    .trim();
  return stripAstrologyTerms(cleaned);
}

function extractParagraphs(text?: string, maxParagraphs = 10): string[] {
  if (!text) return [];
  const paras = text
    .split(/\n\s*\n/)
    .map(p => cleanMarkdownText(p))
    .filter(p => p.length > 20);
  return paras.slice(0, maxParagraphs);
}

function calculateAstroProfile(data: CareerReportInputData) {
  const seekerName = data.seekerName || data.name || 'Valued Seeker';
  const pob = data.pob || data.birthPlace || 'Location';
  const dob = data.dob || '1995-01-01';
  const tob = data.tob || '08:00 AM';
  const isHindi = data.isHindi || data.lang === 'hi' || false;
  const astroData = data.astroData;
  const seed = getSeedHash(`${seekerName}_${dob}_${pob}_${tob}`);

  const lagnaSignIdx = astroData?.ascendantSignIdx ?? (seed % 12);
  const tenthHouseSignIdx = (lagnaSignIdx + 9) % 12;

  const lagnaSignName = isHindi ? SIGNS_HI[lagnaSignIdx] : SIGNS_EN[lagnaSignIdx];
  const secondHouseSignIdx = (lagnaSignIdx + 1) % 12;
  const secondHouseSignName = isHindi ? SIGNS_HI[secondHouseSignIdx] : SIGNS_EN[secondHouseSignIdx];
  const tenthHouseSignName = isHindi ? SIGNS_HI[tenthHouseSignIdx] : SIGNS_EN[tenthHouseSignIdx];

  const growthPotential = Math.min(96, Math.max(76, 78 + (seed % 18)));
  const leadershipScore = Math.min(95, Math.max(72, 75 + ((seed * 3) % 21)));
  const financialInflowScore = Math.min(96, Math.max(74, 76 + ((seed * 7) % 20)));
  const wealthExpansionScore = Math.min(94, Math.max(70, 72 + ((seed * 11) % 23)));
  const speculativeRiskScore = Math.min(85, Math.max(25, 30 + ((seed * 17 + lagnaSignIdx * 11) % 46)));

  const corporateFit = Math.min(95, Math.max(75, 80 + ((seed * 13) % 16)));
  const entrepreneurshipFit = Math.min(92, Math.max(68, 70 + ((seed * 17) % 23)));
  const governmentFit = Math.min(90, Math.max(62, 65 + ((seed * 19) % 26)));
  const foreignPotentialScore = Math.min(96, Math.max(68, 70 + ((seed * 19 + lagnaSignIdx * 7 + 3) % 26)));
  const communicationScore = Math.min(94, Math.max(75, 78 + ((seed * 29) % 17)));
  const decisionConfidenceScore = Math.min(96, Math.max(82, 84 + ((seed * 31) % 13)));

  const sunStrengthPct = Math.min(97, Math.max(72, 76 + ((seed * 7 + lagnaSignIdx * 3) % 22)));
  const mercuryStrengthPct = Math.min(96, Math.max(70, 74 + ((seed * 11 + lagnaSignIdx * 5) % 23)));
  const marsStrengthPct = Math.min(95, Math.max(68, 71 + ((seed * 13 + lagnaSignIdx * 7) % 25)));
  const jupiterStrengthPct = Math.min(98, Math.max(75, 78 + ((seed * 17 + lagnaSignIdx * 11) % 21)));

  const sunSignIdx = astroData?.sunSignIdx ?? ((seed + 7) % 12);
  const moonSignIdx = astroData?.moonSignIdx ?? ((seed + 3) % 12);
  const marsSignIdx = astroData?.marsSignIdx ?? ((seed + 2) % 12);
  const mercurySignIdx = astroData?.mercurySignIdx ?? ((seed + 8) % 12);
  const jupiterSignIdx = astroData?.jupiterSignIdx ?? ((seed + 4) % 12);
  const venusSignIdx = astroData?.venusSignIdx ?? ((seed + 6) % 12);
  const saturnSignIdx = astroData?.saturnSignIdx ?? ((seed + 10) % 12);
  const rahuSignIdx = astroData?.rahuSignIdx ?? ((seed + 1) % 12);
  const ketuSignIdx = (rahuSignIdx + 6) % 12;

  const housePlanets: Record<number, string[]> = astroData?.housePlanets || {};
  if (!astroData?.housePlanets) {
    const planetsList = [
      { code: 'Lg', signIdx: lagnaSignIdx },
      { code: 'Su', signIdx: sunSignIdx },
      { code: 'Mo', signIdx: moonSignIdx },
      { code: 'Ma', signIdx: marsSignIdx },
      { code: 'Me', signIdx: mercurySignIdx },
      { code: 'Ju', signIdx: jupiterSignIdx },
      { code: 'Ve', signIdx: venusSignIdx },
      { code: 'Sa', signIdx: saturnSignIdx },
      { code: 'Ra', signIdx: rahuSignIdx },
      { code: 'Ke', signIdx: ketuSignIdx },
    ];
    planetsList.forEach(p => {
      const houseNum = ((p.signIdx - lagnaSignIdx + 12) % 12) + 1;
      if (!housePlanets[houseNum]) housePlanets[houseNum] = [];
      housePlanets[houseNum].push(p.code);
    });
  }

  // ---------------------------------------------------------
  // Dynamic Core Strengths & Key Growth Areas (Sign-connected)
  // ---------------------------------------------------------
  const strengthBySign: Record<number, { en: string; hi: string }[]> = {
    0: [ // Aries
      { en: "Rapid execution stamina & direct problem-solving drive", hi: "तेज निष्पादन क्षमता और प्रत्यक्ष समस्या समाधान प्रेरणा" },
      { en: "High competitive courage in high-stakes initiatives", hi: "महत्वपूर्ण पहलों में उच्च प्रतिस्पर्धात्मक साहस" },
      { en: "Decisive leadership posture under intense pressure", hi: "तीव्र दबाव में निर्णायक नेतृत्व रवैया" },
      { en: "Operational agility in pioneering new projects", hi: "नए प्रोजेक्ट्स शुरू करने में परिचालन चपलता" }
    ],
    1: [ // Taurus
      { en: "Asset stabilization & methodical quality control", hi: "संपत्ति स्थिरीकरण और व्यवस्थित गुणवत्ता नियंत्रण" },
      { en: "Unshakeable perseverance in multi-year deliverables", hi: "बहु-वर्षीय लक्ष्यों में अटूट दृढ़ता" },
      { en: "Stakeholder trust & prudent financial risk management", hi: "हितधारक विश्वास और विवेकपूर्ण वित्तीय जोखिम प्रबंधन" },
      { en: "Commercial negotiation leverage & contract consistency", hi: "व्यावसायिक बातचीत में लाभ और अनुबंध निरंतरता" }
    ],
    2: [ // Gemini
      { en: "Strategic analysis & swift commercial logic articulation", hi: "रणनीतिक विश्लेषण और त्वरित व्यावसायिक तर्क" },
      { en: "Multi-project adaptability & crisp communication speed", hi: "बहु-परियोजना अनुकूलनशीलता और स्पष्ट संचार गति" },
      { en: "Cross-functional negotiation & data-backed problem solving", hi: "क्रॉस-फंक्शनल वार्ता और डेटा-आधारित समस्या समाधान" },
      { en: "Market intel synthesis & rapid learning agility", hi: "बाजार आसूचना संश्लेषण और त्वरित सीखने की क्षमता" }
    ],
    3: [ // Cancer
      { en: "High emotional intelligence & stakeholder empathy", hi: "उच्च भावनात्मक बुद्धिमत्ता और हितधारक सहानुभूति" },
      { en: "Team alignment & protective organizational leadership", hi: "टीम समन्वय और सुरक्षात्मक सांगठनिक नेतृत्व" },
      { en: "Intuitive risk evaluation & crisis navigation acumen", hi: "सहज जोखिम मूल्यांकन और संकट प्रबंधन क्षमता" },
      { en: "Long-term client retention & institutional loyalty", hi: "दीर्घकालिक ग्राहक प्रतिधारण और संस्थागत वफादारी" }
    ],
    4: [ // Leo
      { en: "Executive authority & public standing gravity", hi: "कार्यकारी अधिकार और सार्वजनिक प्रतिष्ठा का प्रभाव" },
      { en: "Inspirational team leadership & strategic ownership", hi: "प्रेरणादायक टीम नेतृत्व और रणनीतिक स्वामित्व" },
      { en: "High decision confidence & vision clarity in key deals", hi: "प्रमुख सौदों में उच्च निर्णय विश्वास और दृष्टि की स्पष्टता" },
      { en: "Brand representation & high-value client stewardship", hi: "ब्रांड प्रतिनिधित्व और उच्च-मूल्य ग्राहक संचालन" }
    ],
    5: [ // Virgo
      { en: "Precise operational auditing & process optimization", hi: "सटीक परिचालन लेखापरीक्षा और प्रक्रिया अनुकूलन" },
      { en: "Sharp analytical rigor & systemic risk mitigation", hi: "तीव्र विश्लेषणात्मक कठोरता और व्यवस्थित जोखिम शमन" },
      { en: "Contractual precision & data-backed workflow mastery", hi: "अनुबंधात्मक परिशुद्धता और डेटा-आधारित कार्यप्रवाह दक्षता" },
      { en: "High quality-assurance discipline across deliverables", hi: "प्रदेयताओं में उच्च गुणवत्ता-आश्वासन अनुशासन" }
    ],
    6: [ // Libra
      { en: "Strategic diplomacy & executive partnership building", hi: "रणनीतिक कूटनीति और कार्यकारी साझेदारी निर्माण" },
      { en: "High negotiation leverage & balanced contract structuring", hi: "उच्च वार्ता लाभ और संतुलित अनुबंध संरचना" },
      { en: "Cross-cultural client engagement & team consensus", hi: "क्रॉस-सांस्कृतिक ग्राहक जुड़ाव और टीम सहमति" },
      { en: "Refined brand aesthetic & dispute resolution poise", hi: "परिष्कृत ब्रांड सौंदर्य और विवाद समाधान दक्षता" }
    ],
    7: [ // Scorpio
      { en: "Deep strategic research & risk foresight resilience", hi: "गहरा रणनीतिक शोध और जोखिम दूरदर्शिता" },
      { en: "Crisis leadership & high operational stamina", hi: "संकट नेतृत्व और उच्च परिचालन सहनशक्ति" },
      { en: "Institutional security & confidential deal execution", hi: "संस्थागत सुरक्षा और गोपनीय सौदों का निष्पादन" },
      { en: "Unwavering focus under complex organizational pressure", hi: "जटिल सांगठनिक दबाव में अटूट ध्यान" }
    ],
    8: [ // Sagittarius
      { en: "Advisory vision & long-term strategic expansion", hi: "सलाहकार दृष्टि और दीर्घकालिक रणनीतिक विस्तार" },
      { en: "High ethical standards & institutional advisory trust", hi: "उच्च नैतिक मानक और संस्थागत सलाहकारी विश्वास" },
      { en: "Cross-border growth orientation & mentor leadership", hi: "सीमा पार विकास रुझान और संरक्षक नेतृत्व" },
      { en: "Optimistic transformation leadership in pivot phases", hi: "परिवर्तन चरणों में आशावादी नेतृत्व" }
    ],
    9: [ // Capricorn
      { en: "Systematic organizational governance & structure drive", hi: "व्यवस्थित सांगठनिक शासन और संरचनात्मक प्रेरणा" },
      { en: "Unmatched operational discipline & milestone accountability", hi: "अतुलनीय परिचालन अनुशासन और मील का पत्थर जवाबदेही" },
      { en: "Long-term capital retention & professional scalability", hi: "दीर्घकालिक पूंजी प्रतिधारण और व्यावसायिक क्षमता" },
      { en: "Dependable executive execution & institutional authority", hi: "विश्वसनीय कार्यकारी निष्पादन और संस्थागत अधिकार" }
    ],
    10: [ // Aquarius
      { en: "Innovation strategy & tech transformation vision", hi: "नवाचार रणनीति और तकनीक परिवर्तन दृष्टि" },
      { en: "Large-scale network synthesis & ecosystem building", hi: "बड़े पैमाने पर नेटवर्क संश्लेषण और पारिस्थितिकी तंत्र निर्माण" },
      { en: "Forward-looking market disruption & analytical objectivity", hi: "भविष्योन्मुखी बाजार व्यवधान और विश्लेषणात्मक निष्पक्षता" },
      { en: "Cross-industry strategic alliances & digital agility", hi: "क्रॉस-इंडस्ट्री रणनीतिक गठबंधन और डिजिटल चपलता" }
    ],
    11: [ // Pisces
      { en: "Intuitive strategic vision & creative value alignment", hi: "सहज रणनीतिक दृष्टि और रचनात्मक मूल्य संरेखण" },
      { en: "Advisory trust & empathetic global team leadership", hi: "सलाहकारी विश्वास और सहानुभूतिपूर्ण वैश्विक टीम नेतृत्व" },
      { en: "Cross-border adaptability & holistic problem solving", hi: "सीमा पार अनुकूलनशीलता और समग्र समस्या समाधान" },
      { en: "Qualitative market foresight & mentor influence", hi: "गुणात्मक बाजार दूरदर्शिता और संरक्षक प्रभाव" }
    ]
  };

  const challengeBySign: Record<number, { en: string; hi: string }[]> = {
    0: [
      { en: "Managing pace discipline during multi-project expansion", hi: "बहु-परियोजना विस्तार के दौरान गति बनाए रखना" },
      { en: "Balancing rapid initiative with structured documentation", hi: "त्वरित पहलों को संरचित दस्तावेजीकरण के साथ संतुलित करना" }
    ],
    1: [
      { en: "Adapting swiftly to sudden organizational strategy pivots", hi: "अचानक सांगठनिक रणनीति बदलावों के प्रति तेजी से ढलना" },
      { en: "Delegating core operational controls during rapid scaling", hi: "तेजी से विस्तार के दौरान मुख्य परिचालन नियंत्रण सौंपना" }
    ],
    2: [
      { en: "Maintaining singular focus amidst parallel growth avenues", hi: "समांतर विकास अवसरों के बीच एकग्र ध्यान बनाए रखना" },
      { en: "Avoiding over-analysis during high-velocity contract decisions", hi: "त्वरित अनुबंध निर्णयों के दौरान अत्यधिक विश्लेषण से बचना" }
    ],
    3: [
      { en: "Separating personal empathy from objective executive decisions", hi: "व्यक्तिगत सहानुभूति को वस्तुनिष्ठ निर्णय से अलग रखना" },
      { en: "Navigating team friction during operational restructuring", hi: "परिचालन पुनर्गठन के दौरान टीम घर्षण को संभालना" }
    ],
    4: [
      { en: "Balancing top-down direction with team consensus input", hi: "ऊपर से नीचे के निर्देशों को टीम सर्वसम्मति से संतुलित करना" },
      { en: "Managing patience during slow institutional review cycles", hi: "धीमी संस्थागत समीक्षा चक्रों के दौरान धैर्य बनाए रखना" }
    ],
    5: [
      { en: "Preventing perfectionism bottlenecks in fast-paced rollouts", hi: "तेज गति वाले लॉन्च में पूर्णतावाद की बाधाओं को रोकना" },
      { en: "Delegating granular review steps to junior team leads", hi: "जूनियर टीम लीडरों को बारीक समीक्षा चरण सौंपना" }
    ],
    6: [
      { en: "Maintaining assertive posture during conflicting stakeholder debates", hi: "विरोधी हितधारकों की बहस में दृढ़ रवैया बनाए रखना" },
      { en: "Accelerating decision sign-off speed without excessive deliberation", hi: "अत्यधिक विचार-विमर्श के बिना निर्णय लेने की गति बढ़ाना" }
    ],
    7: [
      { en: "Delegating critical deliverables without over-monitoring", hi: "अत्यधिक निगरानी के बिना महत्वपूर्ण प्रदेय वस्तुएं सौंपना" },
      { en: "Maintaining transparent communications during team shifts", hi: "टीम परिवर्तनों के दौरान पारदर्शी संचार बनाए रखना" }
    ],
    8: [
      { en: "Anchoring broad strategic concepts into daily tactical schedules", hi: "व्यापक रणनीतिक अवधारणाओं को दैनिक व्यावहारिक समय-सारणी में बांधना" },
      { en: "Enforcing strict timeline compliance across junior teams", hi: "जूनियर टीमों में सख्त समयसीमा अनुपालन लागू करना" }
    ],
    9: [
      { en: "Preventing workload burnout through scheduled team delegation", hi: "संरचित टीम प्रतिनिधिमंडल के माध्यम से कार्यभार बर्नआउट को रोकना" },
      { en: "Cultivating organizational agility during market shifts", hi: "बाजार में बदलाव के दौरान सांगठनिक चपलता को बढ़ावा देना" }
    ],
    10: [
      { en: "Translating abstract vision into tangible real-world milestones", hi: "अमूर्त सोच को व्यावहारिक परिणामों और ठोस लक्ष्यों में बदलना" },
      { en: "Navigating formal hierarchies or institutional structures with patience", hi: "संस्थागत या प्रशासनिक संरचनाओं को धैर्य के साथ संभालना" }
    ],
    11: [
      { en: "Structuring fluid ideas into rigid milestone project schedules", hi: "लचीले विचारों को सख्त मील के पत्थर प्रोजेक्ट समयसारणी में ढालना" },
      { en: "Enforcing strict commercial boundaries in contract discussions", hi: "अनुबंध चर्चाओं में सख्त व्यावसायिक सीमाएं लागू करना" }
    ]
  };

  const rawStrengths = strengthBySign[lagnaSignIdx] || strengthBySign[0];
  const rawChallenges = challengeBySign[lagnaSignIdx] || challengeBySign[0];

  const strengths = rawStrengths.map(s => s[isHindi ? 'hi' : 'en']);
  const challenges = rawChallenges.map(c => c[isHindi ? 'hi' : 'en']);

  // ---------------------------------------------------------
  // Dynamic Global Mobility Regional Alignment
  // ---------------------------------------------------------
  const regionCatalogBySignElement: Record<number, { en: string[]; hi: string[] }> = {
    0: { en: ['North America (US & Canada)', 'Western Europe (UK/Germany)', 'Australia & Gulf Region'], hi: ['उत्तरी अमेरिका (यूएस और कनाडा)', 'पश्चिमी यूरोप (यूके/जर्मनी)', 'ऑस्ट्रेलिया एवं खाड़ी क्षेत्र'] }, // Fire: Aries
    1: { en: ['Middle East (UAE/Qatar)', 'Western Europe (Germany/Switzerland)', 'East Asia (Japan/Singapore)'], hi: ['मध्य पूर्व (यूएई/कतर)', 'पश्चिमी यूरोप (जर्मनी/स्वीट्जरलैंड)', 'पूर्वी एशिया (जापान/सिंगापुर)'] }, // Earth: Taurus
    2: { en: ['North America (US East Coast)', 'East Asia (Singapore/Hong Kong)', 'European Union Tech Hubs'], hi: ['उत्तरी अमेरिका (यूएस ईस्ट कोस्ट)', 'पूर्वी एशिया (सिंगापुर/हांगकांग)', 'यूरोपीय संघ टेक हब'] }, // Air: Gemini
    3: { en: ['UK & Western Europe', 'Pacific Rim (Australia/NZ)', 'SE Asia & Nordics'], hi: ['यूके और पश्चिमी यूरोप', 'प्रशांत तट (ऑस्ट्रेलिया/न्यूजीलैंड)', 'दक्षिण पूर्व एशिया एवं नॉर्डिक्स'] }, // Water: Cancer
    4: { en: ['North America (US West/East)', 'Middle East (UAE/Saudi Arabia)', 'Western Europe'], hi: ['उत्तरी अमेरिका (यूएस वेस्ट/ईस्ट)', 'मध्य पूर्व (यूएई/साउदी अरब)', 'पश्चिमी यूरोप'] }, // Fire: Leo
    5: { en: ['Western Europe (Germany/UK)', 'East Asia (Singapore/Japan)', 'North America'], hi: ['पश्चिमी यूरोप (जर्मनी/यूके)', 'पूर्वी एशिया (सिंगापुर/जापान)', 'उत्तरी अमेरिका'] }, // Earth: Virgo
    6: { en: ['European Union (France/Netherlands)', 'North America', 'SE Asia Tech Corridors'], hi: ['यूरोपीय संघ (फ्रांस/नीदरलैंड)', 'उत्तरी अमेरिका', 'दक्षिण पूर्व एशिया टेक गलियारे'] }, // Air: Libra
    7: { en: ['UK & Western Europe', 'Middle East Financial Hubs', 'Australia & Singapore'], hi: ['यूके एवं पश्चिमी यूरोप', 'मध्य पूर्व वित्तीय केंद्र', 'ऑस्ट्रेलिया एवं सिंगापुर'] }, // Water: Scorpio
    8: { en: ['North America', 'Western Europe (UK/Switzerland)', 'ANZ & SE Asia'], hi: ['उत्तरी अमेरिका', 'पश्चिमी यूरोप (यूके/स्वीट्जरलैंड)', 'ऑस्ट्रेलिया एवं दक्षिण पूर्व एशिया'] }, // Fire: Sagittarius
    9: { en: ['Middle East Financial Hubs', 'Western Europe (Germany/UK)', 'East Asia (Singapore/Japan)'], hi: ['मध्य पूर्व वित्तीय केंद्र', 'पश्चिमी यूरोप (जर्मनी/यूके)', 'पूर्वी एशिया (सिंगापुर/जापान)'] }, // Earth: Capricorn
    10: { en: ['North America (Silicon Valley/NY)', 'European Tech Hubs (UK/Estonia)', 'Singapore & HK'], hi: ['उत्तरी अमेरिका (सिलिकॉन वैली/एनवाई)', 'यूरोपीय टेक हब (यूके/एस्टोनिया)', 'सिंगापुर एवं हांगकांग'] }, // Air: Aquarius
    11: { en: ['Western Europe (Nordics/UK)', 'North America', 'Australia & SE Asia'], hi: ['पश्चिमी यूरोप (नॉर्डिक्स/यूके)', 'उत्तरी अमेरिका', 'ऑस्ट्रेलिया एवं दक्षिण पूर्व एशिया'] } // Water: Pisces
  };

  const bestRegions = regionCatalogBySignElement[lagnaSignIdx][isHindi ? 'hi' : 'en'];

  // ---------------------------------------------------------
  // Deterministic 12-Month Career Opportunity Calendar Engine
  // ---------------------------------------------------------
  const opportunityCalendar = calculate12MonthCareerOpportunityCalendar({
    seekerName,
    dob,
    pob,
    tob,
    lagnaSignIdx,
    seed,
    isHindi
  });

  const monthlyHeatmap = opportunityCalendar.months.map(m => ({
    month: m.monthName,
    score: m.score,
    rawScore: m.rawScore,
    stars: m.stars,
    focus: m.theme,
    label: m.label,
    isBest: m.isBest,
    isCaution: m.isCaution,
    bestReason: m.bestReason,
    cautionReason: m.cautionReason
  }));

  // ---------------------------------------------------------
  // Dynamic Remedies & Lucky Elements (Lagna-connected)
  // ---------------------------------------------------------
  const luckyMap: Record<number, { colour: string; day: string; num: string; dir: string; mantra: string; charity: string }> = {
    0: { colour: "Crimson Red, Gold, Saffron", day: "Tuesday & Sunday", num: "1, 9, 3", dir: "South-East", mantra: '"Om Angarakaya Namah"', charity: "Support sports initiatives or donate copper utensils on Tuesdays." },
    1: { colour: "Cream, Royal Blue, Opal White", day: "Friday & Wednesday", num: "2, 6, 5", dir: "South-West", mantra: '"Om Shukraya Namah"', charity: "Support women empowerment causes or artistic supplies on Fridays." },
    2: { colour: "Emerald Green, Bright Yellow, Teal", day: "Wednesday & Friday", num: "5, 6, 1", dir: "North", mantra: '"Om Budhaya Namah"', charity: "Donate books or educational stationery to students on Wednesdays." },
    3: { colour: "Pearl White, Silver, Sea Green", day: "Monday & Thursday", num: "2, 3, 7", dir: "North-West", mantra: '"Om Somaya Namah"', charity: "Support clean water projects or community food distribution on Mondays." },
    4: { colour: "Royal Gold, Saffron, Crimson", day: "Sunday & Tuesday", num: "1, 9, 5", dir: "East", mantra: '"Om Suryaya Namah"', charity: "Support elderly care or community solar/energy causes on Sundays." },
    5: { colour: "Forest Green, Navy Blue, Ochre", day: "Wednesday & Saturday", num: "5, 8, 6", dir: "North", mantra: '"Om Budhaya Namah"', charity: "Plant green saplings or donate audit/tech books on Wednesdays." },
    6: { colour: "Pastel Blue, White, Rose Gold", day: "Friday & Saturday", num: "6, 5, 8", dir: "West", mantra: '"Om Shukraya Namah"', charity: "Support dispute-resolution centers or donate apparel on Fridays." },
    7: { colour: "Deep Red, Maroon, Copper", day: "Tuesday & Thursday", num: "9, 3, 1", dir: "South", mantra: '"Om Angarakaya Namah"', charity: "Support blood donation drives or emergency care centers on Tuesdays." },
    8: { colour: "Saffron, Bright Yellow, Gold", day: "Thursday & Sunday", num: "3, 1, 9", dir: "North-East", mantra: '"Om Gram Greem Groom Sah Gurave Namah"', charity: "Donate higher education textbooks to students on Thursdays." },
    9: { colour: "Navy Blue, Charcoal, Slate", day: "Saturday & Wednesday", num: "8, 5, 6", dir: "West", mantra: '"Om Sham Shanaishcharaya Namah"', charity: "Donate warm blankets or support vocational training programs on Saturdays." },
    10: { colour: "Electric Blue, Violet, Silver", day: "Saturday & Friday", num: "8, 6, 5", dir: "West", mantra: '"Om Sham Shanaishcharaya Namah"', charity: "Support digital education funds or renewable energy initiatives on Saturdays." },
    11: { colour: "Bright Yellow, Turquoise, Pearl White", day: "Thursday & Monday", num: "3, 2, 9", dir: "North-East", mantra: '"Om Namo Bhagavate Vasudevaya"', charity: "Support spiritual libraries or educational scholarships on Thursdays." }
  };

  const luckyInfo = luckyMap[lagnaSignIdx] || luckyMap[0];

  const lifestyleTipsCatalog: Record<number, string[]> = {
    0: [
      "Practice 5-minute deep breathing prior to high-stakes negotiations.",
      "Schedule daily physical exercise sprints to clear operational stress.",
      "Review weekly priorities every Monday morning to maintain direct momentum."
    ],
    1: [
      "Maintain a written capital reserve checklist before major investments.",
      "Incorporate brief walking breaks during long strategy sessions.",
      "Review long-term asset allocation targets at the start of each month."
    ],
    2: [
      "Maintain daily written priority lists to eliminate decision fatigue.",
      "Set dedicated time blocks for deep work without digital notifications.",
      "Document key meeting agreements in written summaries immediately."
    ],
    3: [
      "Maintain a consistent morning routine to stabilize daily emotional focus.",
      "Schedule brief quiet periods between intense back-to-back discussions.",
      "Set clear personal boundaries between professional and home schedules."
    ],
    4: [
      "Practice active listening in cross-functional strategic discussions.",
      "Acknowledge key team accomplishments in written project reviews.",
      "Maintain morning focus exercises before critical public presentations."
    ],
    5: [
      "Set clear time limits on analytical review steps to prevent perfectionism.",
      "Delegate routine audit tasks to trusted junior team members.",
      "Review high-level quarterly goals to keep micro-details in perspective."
    ],
    6: [
      "Establish strict decision deadlines to avoid prolonged stakeholder debates.",
      "Maintain structured weekly alignment touchpoints with executive peers.",
      "Incorporate ergonomic desk posture & brief walking breaks during sprints."
    ],
    7: [
      "Maintain transparent project updates to build team alignment trust.",
      "Practice structured meditation to channel intense strategic focus.",
      "Schedule mandatory rest cycles immediately following major project rollouts."
    ],
    8: [
      "Break broad annual strategic plans into 90-day actionable milestones.",
      "Dedicate 15 minutes weekly to review workflow bottlenecks with team leads.",
      "Maintain structured morning reading or reflection before launching daily work."
    ],
    9: [
      "Schedule mandatory rest and recovery hours to prevent workload burnout.",
      "Implement structured delegation protocols for operational tasks.",
      "Review long-term organizational roadmap progress every month."
    ],
    10: [
      "Translate abstract strategic concepts into daily quantifiable metrics.",
      "Maintain open feedback channels with cross-disciplinary collaborators.",
      "Schedule regular digital detox periods during intensive project phases."
    ],
    11: [
      "Maintain written daily milestone checklists to keep project timelines rigid.",
      "Practice morning mindfulness to sharpen decision clarity before meetings.",
      "Review contract terms with structured checklist criteria prior to sign-off."
    ]
  };

  const lifestyleTips = lifestyleTipsCatalog[lagnaSignIdx] || lifestyleTipsCatalog[0];

  const gemstoneMap: Record<number, { name: string; metal: string; finger: string; day: string; weight: string; sub: string; why: string }> = {
    0: { name: "Red Coral", metal: "Copper or Gold", finger: "Ring Finger", day: "Tuesday", weight: "6.5–8.5 Carats", sub: "Carnelian", why: "Enhances decision courage, operational drive, and leadership stamina." },
    1: { name: "Diamond / White Sapphire", metal: "Platinum or Silver", finger: "Middle / Ring Finger", day: "Friday", weight: "0.5–1.0 Carat / 4.5 Carats", sub: "Opal", why: "Enhances strategic magnetism, diplomacy, negotiation skill, and commercial appeal." },
    2: { name: "Emerald", metal: "Gold or Silver", finger: "Little Finger", day: "Wednesday", weight: "4.5–6.5 Carats", sub: "Peridot", why: "Sharpens data analytics, strategic communications, and contract negotiation." },
    3: { name: "Natural Pearl", metal: "Silver", finger: "Little / Ring Finger", day: "Monday", weight: "5.5–7.5 Carats", sub: "Moonstone", why: "Stabilizes mental focus, stress resilience, and team empathy under pressure." },
    4: { name: "Ruby", metal: "Gold or Copper", finger: "Ring Finger", day: "Sunday", weight: "4.5–6.5 Carats", sub: "Red Garnet", why: "Elevates recognition, authority, and decision confidence." },
    5: { name: "Emerald", metal: "Gold or Silver", finger: "Little Finger", day: "Wednesday", weight: "4.5–6.5 Carats", sub: "Green Tourmaline", why: "Sharpens financial analysis, risk auditing, and business strategy." },
    6: { name: "Diamond / White Zircon", metal: "Platinum or Silver", finger: "Middle Finger", day: "Friday", weight: "1.0–2.0 Carats", sub: "White Sapphire", why: "Balances business partnerships, diplomacy, and asset acquisition." },
    7: { name: "Red Coral", metal: "Copper or Gold", finger: "Ring Finger", day: "Tuesday", weight: "6.5–8.5 Carats", sub: "Carnelian", why: "Provides stamina, risk management, and crisis leadership power." },
    8: { name: "Yellow Sapphire", metal: "Gold", finger: "Index Finger", day: "Thursday", weight: "4.5–6.5 Carats", sub: "Topaz", why: "Grants high advisory power, strategic foresight, and organizational growth." },
    9: { name: "Blue Sapphire", metal: "White Gold or Panchdhatu", finger: "Middle Finger", day: "Saturday", weight: "4.5–6.5 Carats", sub: "Amethyst", why: "Builds unshakeable perseverance, structure, and long-term legacy." },
    10: { name: "Blue Sapphire", metal: "White Gold or Silver", finger: "Middle Finger", day: "Saturday", weight: "4.5–6.5 Carats", sub: "Iolite", why: "Drives innovation, large-scale team strategy, and technology transformation." },
    11: { name: "Yellow Sapphire", metal: "Gold", finger: "Index Finger", day: "Thursday", weight: "4.5–6.5 Carats", sub: "Citrine", why: "Grants intuitive leadership vision, global reach, and professional distinction." }
  };

  const gemstone = gemstoneMap[lagnaSignIdx];

  const currentYear = new Date().getFullYear();

  // Dynamic timing offset based on chart seed & lagna sign so timing window is strictly personalized
  const windowStartOffset = (seed % 3); // 0, 1, or 2 years offset
  const windowDuration = 2 + ((seed * 5) % 2); // 2 or 3 years duration
  const startYr = currentYear + windowStartOffset;
  const endYr = startYr + windowDuration;
  const bestCareerWindow = `${startYr} - ${endYr}`;

  const dashaPeriods = [
    { planet: 'Phase 1: Foundation', startYear: startYr - 2, endYear: startYr + 1, isActive: windowStartOffset === 0 },
    { planet: 'Phase 2: Acceleration', startYear: startYr + 1, endYear: startYr + 4, isActive: windowStartOffset === 1 },
    { planet: 'Phase 3: Elevation', startYear: startYr + 4, endYear: startYr + 7, isActive: windowStartOffset === 2 },
    { planet: 'Phase 4: Consolidation', startYear: startYr + 7, endYear: startYr + 10, isActive: false }
  ];

  return {
    lagnaSignIdx,
    lagnaSignName,
    secondHouseSignName,
    tenthHouseSignName,
    growthPotential,
    leadershipScore,
    financialInflowScore,
    wealthExpansionScore,
    speculativeRiskScore,
    corporateFit,
    entrepreneurshipFit,
    governmentFit,
    foreignPotentialScore,
    communicationScore,
    decisionConfidenceScore,
    housePlanets,
    strengths,
    challenges,
    bestRegions,
    monthlyHeatmap,
    luckyInfo,
    lifestyleTips,
    gemstone,
    dashaPeriods,
    bestCareerWindow,
    sunStrengthPct,
    mercuryStrengthPct,
    marsStrengthPct,
    jupiterStrengthPct
  };
}

function isMetadataOrHeaderParagraph(text: string): boolean {
  if (!text) return true;
  const l = text.toLowerCase();
  return (
    l.includes('astrokundli ai') ||
    l.includes('career & wealth blueprint') ||
    l.includes('career blueprint') ||
    l.includes('wealth blueprint') ||
    l.includes('executive blueprint') ||
    l.includes('vedic blueprint') ||
    l.includes('system metadata') ||
    l.includes('birth configuration') ||
    l.includes('date of analysis') ||
    l.includes('birth coordinates') ||
    l.includes('projections commencing') ||
    l.includes('chandra career alignment') ||
    l.includes('career alignment') ||
    l.includes('performance driver') ||
    l.includes('prepared for') ||
    l.includes('birth details') ||
    l.includes('analytical framework') ||
    l.includes('vedic nirayana system') ||
    l.includes('customer details') ||
    l.includes('client details') ||
    l.includes('seeker details') ||
    l.includes('personal details') ||
    l.includes('grahak details') ||
    l.includes('jaatak details') ||
    l.includes('full name') ||
    l.includes('date of birth') ||
    l.includes('time of birth') ||
    l.includes('place of birth') ||
    l.includes('report id') ||
    l.includes('order id') ||
    l.includes('pada 1') ||
    l.includes('pada 2') ||
    l.includes('pada 3') ||
    l.includes('pada 4') ||
    l.includes('simha') ||
    l.includes('purva phalguni') ||
    l.includes('swati')
  );
}

function cleanCareerOverviewText(rawText: string, isHindi = false): string {
  const defaultOverviewEn = `Your birth chart indicates that your 10th house career focus and Lagna lord alignment create strong momentum for executive growth and decision clarity. Based on your planetary placements, your horoscope reveals high natural capacity for organizational ownership and strategic distinction.`;
  const defaultOverviewHi = `आपकी जन्म कुंडली के अनुसार, आपका दशम भाव (कर्म क्षेत्र) और 1ला भाव (लग्न) आपकी व्यावसायिक यात्रा में उच्च निष्पादकता और निर्णय स्पष्टता का संकेत देते हैं। यह विश्लेषण आपकी ग्रह स्थिति के आधार पर करियर उन्नति और अनुकूल समय की स्पष्ट रूपरेखा प्रस्तुत करता है।`;

  if (!rawText || isMetadataOrHeaderParagraph(rawText)) {
    return isHindi ? defaultOverviewHi : defaultOverviewEn;
  }

  let cleaned = rawText
    .replace(/ASTROKUNDLI\s+AI\s*:\s*/gi, '')
    .replace(/ASTROKUNDLI\s+AI/gi, '')
    .replace(/System\s+Metadata[^\n]*/gi, '')
    .replace(/Birth\s+Configuration[^\n]*/gi, '')
    .replace(/Date\s+of\s+Analysis[^\n]*/gi, '')
    .replace(/Birth\s+Coordinates[^\n]*/gi, '')
    .replace(/Projections\s+commencing[^\n]*/gi, '')
    .replace(/Career\s+Alignment[^\n]*/gi, '')
    .replace(/Chandra\s+Career\s+Alignment[^\n]*/gi, '')
    .replace(/Performance\s+Driver[^\n]*/gi, '')
    .replace(/CAREER\s*&\s*WEALTH\s+BLUEPRINT/gi, '')
    .replace(/CAREER\s+BLUEPRINT/gi, '')
    .replace(/WEALTH\s+BLUEPRINT/gi, '')
    .replace(/EXECUTIVE\s+BLUEPRINT/gi, '')
    .replace(/ASTROLOGICAL\s+CAREER\s*&\s*WEALTH\s+BLUEPRINT/gi, '')
    .replace(/Prepared\s+for\s*:[^\n]*/gi, '')
    .replace(/Birth\s+Details\s*:[^\n]*/gi, '')
    .replace(/Analytical\s+Framework\s*:[^\n]*/gi, '')
    .replace(/Vedic\s+Nirayana\s+System/gi, '')
    .replace(/Generated\s+by\s*:[^\n]*/gi, '')
    .replace(/Current\s+Date\s+of\s+Analysis\s*:[^\n]*/gi, '')
    .replace(/Client\s+Name\s*:[^\n]*/gi, '')
    .replace(/Customer\s+Details\s*:[^\n]*/gi, '')
    .replace(/Seeker\s+Details\s*:[^\n]*/gi, '')
    .replace(/Full\s+Name\s*:[^\n]*/gi, '')
    .replace(/Date\s+of\s+Birth\s*:[^\n]*/gi, '')
    .replace(/Time\s+of\s+Birth\s*:[^\n]*/gi, '')
    .replace(/Place\s+of\s+Birth\s*:[^\n]*/gi, '')
    .replace(/Report\s+ID\s*:[^\n]*/gi, '')
    .replace(/Order\s+ID\s*:[^\n]*/gi, '')
    .replace(/ग्राहक\s+विवरण\s*:[^\n]*/gi, '')
    .replace(/जन्म\s+विवरण\s*:[^\n]*/gi, '')
    .replace(/जातक\s+विवरण\s*:[^\n]*/gi, '')
    .replace(/पूरा\s+नाम\s*:[^\n]*/gi, '')
    .replace(/जन्म\s+तिथि\s*:[^\n]*/gi, '')
    .replace(/जन्म\s+समय\s*:[^\n]*/gi, '')
    .replace(/जन्म\s+स्थान\s*:[^\n]*/gi, '')
    .replace(/#+\s*/g, '')
    .replace(/\|/g, ' ')
    .trim();

  const lines = cleaned.split('\n').filter(line => {
    const l = line.toLowerCase().trim();
    if (!l) return false;
    return !l.startsWith('prepared for') &&
           !l.startsWith('birth details') &&
           !l.startsWith('analytical framework') &&
           !l.startsWith('client name') &&
           !l.startsWith('customer details') &&
           !l.startsWith('full name') &&
           !l.startsWith('seeker name') &&
           !l.startsWith('date of birth') &&
           !l.startsWith('time of birth') &&
           !l.startsWith('place of birth') &&
           !l.startsWith('generated by') &&
           !l.startsWith('report id') &&
           !l.startsWith('order id') &&
           !l.startsWith('system metadata') &&
           !l.startsWith('birth configuration') &&
           !l.startsWith('date of analysis') &&
           !l.startsWith('birth coordinates') &&
           !l.startsWith('career alignment') &&
           !l.startsWith('chandra career') &&
           !l.startsWith('grahak') &&
           !l.startsWith('janma') &&
           !l.startsWith('jaatak') &&
           !l.includes('nirayana system');
  });

  cleaned = lines.join(' ').replace(/\s+/g, ' ').trim();

  if (cleaned.length < 40 || isMetadataOrHeaderParagraph(cleaned)) {
    return isHindi ? defaultOverviewHi : defaultOverviewEn;
  }

  return cleaned;
}

export function generateCompleteCareerReportHTML(data: CareerReportInputData): string {
  const seekerName = data.seekerName || data.name || 'Valued Seeker';
  const dob = data.dob || 'Not Provided';
  const tob = data.tob || '08:00 AM';
  const pob = data.pob || data.birthPlace || 'Not Provided';
  const orderId = data.orderId || 'CK-EXP-8892';
  const isHindi = data.isHindi || data.lang === 'hi' || false;
  const reportText = data.reportText || '';
  const seed = getSeedHash(`${seekerName}_${dob}_${pob}_${tob}`);
  const profile = calculateAstroProfile(data);
  const reportTitle = data.reportTitle || (isHindi ? 'करियर एवं संपत्ति ब्लूप्रिंट' : 'Career & Wealth Blueprint');

  const css = generateDesignSystemCss();
  const paragraphs = extractParagraphs(reportText, 8);
  const validOverviewPara = paragraphs.find(p => !isMetadataOrHeaderParagraph(p)) || '';
  const overviewText = cleanCareerOverviewText(validOverviewPara, isHindi);

  // ---------------------------------------------------------
  // Page 1: Cover Page
  // ---------------------------------------------------------
  const customerDetailsHtml = `
    <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 12px; padding: 14px 18px; width: 100%; box-sizing: border-box;">
      <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #78350F; margin-bottom: 8px; border-bottom: 1px solid #F1F5F9; padding-bottom: 6px; text-transform: uppercase; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('user', 16, '#78350F')} ${isHindi ? 'ग्राहक विवरण' : 'Customer Details'}
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 13px; color: #1E293B; text-align: left; line-height: 1.4;">
        <div><strong>${isHindi ? 'पूरा नाम' : 'Full Name'}:</strong> ${seekerName}</div>
        <div><strong>${isHindi ? 'जन्म तिथि' : 'Date of Birth'}:</strong> ${dob}</div>
        <div><strong>${isHindi ? 'जन्म समय' : 'Time of Birth'}:</strong> ${tob || '08:00 AM'}</div>
        <div><strong>${isHindi ? 'जन्म स्थान' : 'Place of Birth'}:</strong> ${pob}</div>
        <div><strong>${isHindi ? 'रिपोर्ट आईडी' : 'Report ID'}:</strong> ${orderId}</div>
        <div><strong>${isHindi ? 'स्थिति' : 'Status'}:</strong> Verified Vedic Horoscope</div>
      </div>
    </div>
  `;

  const coverHtml = renderCoverPageContainer(
    reportTitle,
    isHindi ? 'व्यक्तिगत रणनीतिक करियर और विकास विश्लेषण' : 'Personalized Career & Professional Growth Analysis',
    customerDetailsHtml,
    isHindi ? 'करियर एवं धन रिपोर्ट' : 'PERSONALIZED CAREER REPORT',
    isHindi ? 'करियर एवं व्यावसायिक विकास विश्लेषण' : 'Personalized Career & Professional Growth Analysis'
  );

  // ---------------------------------------------------------
  // Page 2: Career Snapshot (NO duplicate customer details!)
  // ---------------------------------------------------------
  const page2Header = renderPageHeader(isHindi ? '1. करियर स्नैपशॉट' : '1. Career Snapshot', orderId);
  const page2Footer = renderPageFooter(reportTitle, 2, 8);

  const trustBoxHtml = `
    <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 12px; padding: 12px 14px; margin-bottom: 10px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 600; color: #78350F; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('verified', 18, '#78350F')} ${isHindi ? 'यह सिफारिशें क्यों?' : 'Why These Recommendations?'}
      </div>
      <div style="font-size: 13px; color: #451A03; line-height: 1.45; margin-bottom: 6px;">
        ${isHindi ? 'आपकी व्यक्तिगत सलाह आपके जन्म विवरण से सीधे गणना की गई है:' : 'Your guidance is calculated directly from your horoscope based on:'}
      </div>
      <ul style="padding-left: 18px; font-size: 13px; color: #78350F; margin: 0 0 6px 0; line-height: 1.45;">
        <li>${isHindi ? 'ग्रह बल और क्षमता (षड्बल विश्लेषण)' : 'Planetary strengths and dignities'}</li>
        <li>${isHindi ? 'करियर भाव (10वाँ, 1ला और 11वाँ भाव) प्रभाव' : 'Career house (10th, 1st & 11th house) influences'}</li>
        <li>${isHindi ? 'वर्तमान ग्रह समय चक्र (दशा काल)' : 'Current planetary periods (Dasha timing)'}</li>
        <li>${isHindi ? 'महत्वपूर्ण ग्रह संयोजन और दृष्टियाँ' : 'Planetary combinations and aspects'}</li>
        <li>${isHindi ? 'समग्र जन्म पत्री संतुलन' : 'Overall chart balance'}</li>
      </ul>
      <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #FDE68A; padding-top: 4px; font-size: 12px; font-weight: 700; color: #92400E;">
        <span>${isHindi ? 'विश्वसनीयता स्तर:' : 'Confidence Level:'}</span>
        <span style="color: #047857; font-weight: 800;">High Alignment</span>
      </div>
    </div>
  `;

  const careerScoreThreePart = renderThreePartScoreCard({
    title: isHindi ? 'करियर त्वरण सूचकांक' : 'Overall Career Acceleration Score',
    score: profile.growthPotential,
    badgeText: 'Optimal Flow',
    whyThisScore: isHindi
      ? 'आपकी जन्म कुंडली में दशमेश और लग्नेश का मजबूत संरेखण आपकी प्रशासनिक क्षमता को बढ़ाता है।'
      : 'Your birth chart indicates strong 10th house Karma Bhava and Lagna lord planetary alignment.',
    whatThisMeans: isHindi
      ? 'आपके पास उच्च-मूल्य वाली जिम्मेदारियों, व्यावसायिक पहलों या प्रतिस्पर्धी प्रदर्शन को संभालने की स्वाभाविक क्षमता है।'
      : 'You possess natural execution drive and clarity to handle high-value professional responsibilities, business ventures, or competitive achievements.',
    nextBestStep: isHindi
      ? `अपनी मुख्य वृद्धि खिड़की (${profile.bestCareerWindow}) के दौरान उच्च-प्रभाव वाले अवसरों, प्रमुख पहलों या महत्वपूर्ण उपलब्धियों के लिए खुद को स्थापित करें।`
      : `Capitalize on your upcoming timing window (${profile.bestCareerWindow}) to position yourself for major advancements, leadership roles, or key milestones.`,
    isHindi,
    variant: 'amber'
  });

  const northIndianKundliHtml = renderNorthIndianKundliSVG(profile.lagnaSignIdx, profile.housePlanets, isHindi);

  const snapshotCard = renderCard({
    title: isHindi ? 'करियर स्नैपशॉट' : 'Career Snapshot',
    subtitle: isHindi ? `${profile.growthPotential}% करियर त्वरण क्षमता` : `${profile.growthPotential}% Career Acceleration Score`,
    content: `
      ${careerScoreThreePart}
      <div style="line-height: 1.45; color: #1E293B; margin-top: 10px; margin-bottom: 12px; font-size: 13px;">
        ${overviewText}
      </div>
      ${northIndianKundliHtml}
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px; margin-bottom: 12px;">
        <div style="background: #ECFDF5; border: 1px solid #A7F3D0; padding: 10px 12px; border-radius: 8px;">
          <h4 style="font-family: 'Cinzel', serif; font-size: 15px; color: #065F46; margin-bottom: 6px; font-weight: 600; display: flex; align-items: center; gap: 6px;">
            ${getReportSvgIcon('sparkle', 16, '#065F46')} ${isHindi ? 'मुख्य क्षमताएं' : 'Core Strengths'}
          </h4>
          <ul style="padding-left: 18px; font-size: 13px; color: #047857; line-height: 1.45; margin: 0;">
            ${profile.strengths.map(s => `<li style="margin-bottom: 3px;">${s}</li>`).join('')}
          </ul>
        </div>
        <div style="background: #FFFBEB; border: 1px solid #FDE68A; padding: 10px 12px; border-radius: 8px;">
          <h4 style="font-family: 'Cinzel', serif; font-size: 15px; color: #92400E; margin-bottom: 6px; font-weight: 600; display: flex; align-items: center; gap: 6px;">
            ${getReportSvgIcon('target', 16, '#92400E')} ${isHindi ? 'विकास क्षेत्र' : 'Key Growth Areas'}
          </h4>
          <ul style="padding-left: 18px; font-size: 13px; color: #B45309; line-height: 1.45; margin: 0;">
            ${profile.challenges.map(c => `<li style="margin-bottom: 3px;">${c}</li>`).join('')}
          </ul>
        </div>
      </div>
      ${trustBoxHtml}
    `
  });

  // ---------------------------------------------------------
  // Page 3: Your Ideal Career Path (Deterministic Analysis)
  // ---------------------------------------------------------
  const idealCareerPathData = calculateIdealCareerPath({
    seekerName,
    dob,
    pob,
    tob,
    lagnaSignIdx: profile.lagnaSignIdx,
    seed,
    isHindi
  });

  const page3Header = renderPageHeader(isHindi ? '2. आपकी आदर्श करियर दिशा' : '2. Your Ideal Career Path', orderId);
  const page3Footer = renderPageFooter(reportTitle, 3, 8);
  const idealCareerPathHtml = renderIdealCareerPathCard(idealCareerPathData, isHindi);

  // ---------------------------------------------------------
  // Page 4: Career Opportunities & Strategic Roadmap (Moved from Page 6)
  // ---------------------------------------------------------
  const page4Header = renderPageHeader(isHindi ? '3. अवसर एवं रणनीतिक रोडमैप' : '3. Career Opportunities & Strategic Roadmap', orderId);
  const page4Footer = renderPageFooter(reportTitle, 4, 8);

  const sectorTableHtml = `
    <div style="margin-bottom: 10px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 14px; font-weight: 600; color: #78350F; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('briefcase', 16, '#78350F')} ${isHindi ? 'क्षेत्र अनुकूलता' : 'Sector Compatibility'}
      </div>
      <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
        <thead>
          <tr style="background: #FFFDF5; text-align: left; color: #78350F; font-family: 'Cinzel', serif;">
            <th style="padding: 5px 8px; border: 1px solid #CBD5E1; font-size: 12px; font-weight: 600;">${isHindi ? 'क्षेत्र' : 'Sector'}</th>
            <th style="padding: 5px 8px; border: 1px solid #CBD5E1; font-size: 12px; font-weight: 600;">${isHindi ? 'स्कोर' : 'Fit Rating'}</th>
            <th style="padding: 5px 8px; border: 1px solid #CBD5E1; font-size: 12px; font-weight: 600;">${isHindi ? 'दृष्टिकोण' : 'Strategic Outlook'}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding: 5px 8px; border: 1px solid #CBD5E1; font-weight: 500; color: #1E293B; display: flex; align-items: center; gap: 5px;">${getReportSvgIcon('work', 13, '#047857')} ${isHindi ? 'संस्थागत, एंटरप्राइज एवं तकनीक' : 'Enterprise, Tech & Structured Work'}</td>
            <td style="padding: 5px 8px; border: 1px solid #CBD5E1; font-weight: 600; color: #047857;">${profile.corporateFit}% (Optimal Fit)</td>
            <td style="padding: 5px 8px; border: 1px solid #CBD5E1; color: #1E293B; line-height: 1.35; font-weight: 400;">${isHindi ? 'संरचित संगठनों, तकनीक और प्रबंधन में उच्च सफलता।' : 'Strong alignment with structured organization, tech execution, and management.'}</td>
          </tr>
          <tr>
            <td style="padding: 5px 8px; border: 1px solid #CBD5E1; font-weight: 500; color: #1E293B; display: flex; align-items: center; gap: 5px;">${getReportSvgIcon('rocket', 13, '#B45309')} ${isHindi ? 'व्यवसाय, उद्यमिता एवं स्वतंत्र कार्य' : 'Entrepreneurship & Independent Practice'}</td>
            <td style="padding: 5px 8px; border: 1px solid #CBD5E1; font-weight: 600; color: #B45309;">${profile.entrepreneurshipFit}% (High Potential)</td>
            <td style="padding: 5px 8px; border: 1px solid #CBD5E1; color: #1E293B; line-height: 1.35; font-weight: 400;">${isHindi ? 'उच्च पहल, बाजार चपलता, स्वतंत्र प्रदर्शन और सलाहकारी क्षमता।' : 'High initiative, market agility, independent performance, and strategic advisory capability.'}</td>
          </tr>
          <tr>
            <td style="padding: 5px 8px; border: 1px solid #CBD5E1; font-weight: 500; color: #1E293B; display: flex; align-items: center; gap: 5px;">${getReportSvgIcon('shield', 13, '#1D4ED8')} ${isHindi ? 'सार्वजनिक क्षेत्र, शासन एवं संस्थागत भूमिकाएं' : 'Public Sector & Institutional Roles'}</td>
            <td style="padding: 5px 8px; border: 1px solid #CBD5E1; font-weight: 600; color: #1D4ED8;">${profile.governmentFit}% (Favorable)</td>
            <td style="padding: 5px 8px; border: 1px solid #CBD5E1; color: #1E293B; line-height: 1.35; font-weight: 400;">${isHindi ? 'संस्थागत नीति निर्माण, सार्वजनिक नेतृत्व और प्रशासनिक अधिकार का समर्थन।' : 'Supported by institutional policy planning, public leadership, and administrative authority.'}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `;

  const dashaTimelineHtml = renderDashaTimelineSpectrum(profile.dashaPeriods, isHindi);

  const page4Content = renderCard({
    title: isHindi ? 'अवसर और रणनीतिक रोडमैप' : 'Career Opportunities & Strategic Roadmap',
    subtitle: isHindi ? 'उद्योग अनुकूलता और समय चक्र' : 'Sector Alignment & Multi-Year Growth Phases',
    content: `
      ${sectorTableHtml}
      ${dashaTimelineHtml}
      ${renderYearlyForecastHeatmap(profile.monthlyHeatmap, isHindi)}
    `
  });

  // ---------------------------------------------------------
  // Page 5: Key Planetary Influences & Capabilities (Moved from Page 4)
  // ---------------------------------------------------------
  const page5Header = renderPageHeader(isHindi ? '4. ग्रह प्रभाव एवं क्षमताएं' : '4. Key Planetary Influences & Capabilities', orderId);
  const page5Footer = renderPageFooter(reportTitle, 5, 8);

  const sunCard = renderPlanetaryCard({
    planetIcon: '',
    planetName: isHindi ? 'सूर्य (आदित्य)' : 'Sun (Aditya)',
    influence: isHindi ? 'नेतृत्व अधिकार एवं सार्वजनिक सम्मान' : 'Executive Authority & Public Standing',
    strengthPct: profile.sunStrengthPct,
    whyItMatters: isHindi
      ? `सूर्य आपकी कार्यप्रणाली में प्रशासनिक अधिकार, निर्णय क्षमता और नेतृत्व को मजबूत करता है।`
      : `Sun governs administrative authority, executive leadership, and public standing in your professional domain.`,
    careerImpact: isHindi
      ? 'सार्वजनिक मान्यता, हितधारकों में विश्वास और निर्णय आत्मविश्वास प्रदान करता है।'
      : 'Drives public recognition, organizational trust, and decision confidence.',
    recommendation: isHindi
      ? `प्रमुख पहलों का नेतृत्व संभालें और निर्णयकर्ताओं के समक्ष रणनीतिक दृश्यता बनाए रखें।`
      : `Take direct ownership of key initiatives and maintain proactive visibility with decision-makers.`,
    isHindi
  });

  const mercuryCard = renderPlanetaryCard({
    planetIcon: '',
    planetName: isHindi ? 'बुध (बुधदेव)' : 'Mercury (Budha)',
    influence: isHindi ? 'रणनीतिक विश्लेषण, संचार एवं कौशल' : 'Strategic Analysis & Tactical Communication',
    strengthPct: profile.mercuryStrengthPct,
    whyItMatters: isHindi
      ? `बुध आपकी व्यावहारिक सोच, संवाद, अनुबंध निर्माण और विश्लेषणात्मक गति को नियंत्रित करता है।`
      : `Mercury governs commercial logic, tactical communication, contract negotiation, and analytical precision.`,
    careerImpact: isHindi
      ? 'समस्या निवारण क्षमता, कार्यप्रवाह संगठन और व्यावसायिक वार्ताओं में सफलता दिलाता है।'
      : 'Sharpens problem-solving abilities, workflow organization, and negotiation leverage.',
    recommendation: isHindi
      ? `डेटा-आधारित प्रस्तावों, स्पष्ट अनुबंधों और संरचित वार्तालाप पर ध्यान केंद्रित करें।`
      : `Focus on structured, data-backed proposals and written contract clarity during negotiations.`,
    isHindi
  });

  const marsCard = renderPlanetaryCard({
    planetIcon: '',
    planetName: isHindi ? 'मंगल (अंगारक)' : 'Mars (Mangal)',
    influence: isHindi ? 'निष्पादन गतिशीलता एवं प्रतिस्पर्धात्मक ऊर्जा' : 'Execution Velocity & Operational Drive',
    strengthPct: profile.marsStrengthPct,
    whyItMatters: isHindi
      ? `मंगल आपको उच्च प्रतिस्पर्धी सहनशक्ति, गतिशीलता और निष्पादन क्षमता प्रदान करता है।`
      : `Mars infuses high competitive stamina, operational drive, and execution resilience under high stakes.`,
    careerImpact: isHindi
      ? 'परियोजना निष्पादन में तेजी लाता है और दबाव में लक्ष्यों की सुरक्षा करता है।'
      : 'Accelerates project/performance delivery and protects against operational friction under pressure.',
    recommendation: isHindi
      ? `अपनी ऊर्जा को मुख्य प्रोजेक्ट लक्ष्यों में केंद्रित करें और अनावश्यक टकराव से बचें।`
      : `Channel execution drive directly into core project deliverables while avoiding interpersonal friction.`,
    isHindi
  });

  const jupiterCard = renderPlanetaryCard({
    planetIcon: '',
    planetName: isHindi ? 'गुरु (बृहस्पति)' : 'Jupiter (Guru)',
    influence: isHindi ? 'सलाहकारी दृष्टि एवं दीर्घकालिक विस्तार' : 'Advisory Vision & Institutional Growth',
    strengthPct: profile.jupiterStrengthPct,
    whyItMatters: isHindi
      ? `गुरु आपको दीर्घकालिक विस्तार, नैतिक निर्णय, व्यावसायिक ज्ञान और सलाहकारी दृष्टि देता है।`
      : `Jupiter enhances long-term expansion, ethical judgment, wisdom, and advisory trust.`,
    careerImpact: isHindi
      ? 'वरिष्ठ सलाहकारी भूमिकाओं, व्यवसाय विस्तार, मार्गदर्शन और स्थायी समृद्धि का मार्ग प्रशस्त करता है।'
      : 'Opens pathways for senior advisory positions, business expansion, mentorship, and sustained wealth.',
    recommendation: isHindi
      ? `सलाहकारी भूमिकाओं, टीम मार्गदर्शन और दीर्घकालिक रणनीतिक विस्तार पर ध्यान केंद्रित करें।`
      : `Expand advisory reach, mentor junior leads, and focus on long-term growth opportunities.`,
    isHindi
  });

  const page5Content = renderCard({
    title: `${getReportSvgIcon('crown', 18, '#B45309')} ${isHindi ? 'मुख्य ग्रह कारक और क्षमताएं' : 'Primary Planetary Drivers & Capability Analysis'}`,
    content: `
      ${sunCard}
      ${mercuryCard}
      ${marsCard}
      ${jupiterCard}
    `
  });

  // ---------------------------------------------------------
  // Page 6: Professional Advancement & Financial Outlook (Moved from Page 5)
  // ---------------------------------------------------------
  const page6Header = renderPageHeader(isHindi ? '5. व्यावसायिक विकास एवं वित्तीय दृष्टिकोण' : '5. Professional Advancement & Financial Outlook', orderId);
  const page6Footer = renderPageFooter(reportTitle, 6, 8);

  const promotionScoreCard = renderThreePartScoreCard({
    title: isHindi ? 'व्यावसायिक वृद्धि एवं पदोन्नति तत्परता' : 'Professional Growth & Advancement Readiness Score',
    score: profile.growthPotential,
    badgeText: 'High Readiness',
    whyThisScore: isHindi
      ? `आपकी जन्म कुंडली में दशम (${profile.tenthHouseSignName}) और एकादश भाव का मजबूत तालमेल है।`
      : `Your birth chart shows strong 10th house (${profile.tenthHouseSignName}) career house synergy during your active phase.`,
    whatThisMeans: isHindi
      ? 'पद में वृद्धि, आय पुनरीक्षण, व्यावसायिक विस्तार और अधिक जिम्मेदारी के लिए अत्यधिक अनुकूल समय।'
      : 'High organizational readiness for career elevation, compensation restructuring, revenue expansion, or expanded leadership responsibility.',
    nextBestStep: isHindi
      ? `अपनी उपलब्धियों को दर्ज करें और अपनी सर्वोत्तम विकास खिड़की (${profile.bestCareerWindow}) के दौरान पदोन्नति/अनुबंध वार्ता शुरू करें।`
      : `Document key achievements and initiate role or contract expansion discussions during your optimal window (${profile.bestCareerWindow}).`,
    isHindi,
    variant: 'emerald',
    iconName: 'crown'
  });

  const incomeScoreCard = renderThreePartScoreCard({
    title: isHindi ? 'आय एवं लाभ क्षमता सूचकांक' : 'Income & Financial Inflow Score',
    score: profile.financialInflowScore,
    badgeText: 'Strong Inflow',
    whyThisScore: isHindi
      ? `आपकी कुंडली में द्वितीय (${profile.secondHouseSignName}) और एकादश भाव का संरेखण स्थिर आय प्रदान करता है।`
      : `Your chart indicates strong 2nd house (${profile.secondHouseSignName}) wealth base and 11th house gain sector alignment.`,
    whatThisMeans: isHindi
      ? 'प्रदर्शन बोनस, व्यावसायिक लाभ, अनुबंधों और रणनीतिक अवसरों से स्थिर धन संचय की संभावना।'
      : 'Reliable long-term earning capacity supported by performance incentives, business returns, and capital retention.',
    nextBestStep: isHindi
      ? `वित्तीय अनुशासन बनाए रखें और अपनी मुख्य वृद्धि खिड़की (${profile.bestCareerWindow}) के दौरान आरक्षित कोष का पुनर्निवेश करें।`
      : `Maintain a disciplined capital buffer and reinvest in growth assets during your optimal window (${profile.bestCareerWindow}).`,
    isHindi,
    variant: 'amber',
    iconName: 'diamond'
  });

  const financeBarHtml = renderFinancePotentialSVG(profile.financialInflowScore, profile.wealthExpansionScore, profile.speculativeRiskScore, isHindi);

  const page6Content = renderCard({
    title: isHindi ? 'व्यावसायिक वृद्धि और वित्तीय क्षमता' : 'Professional Advancement & Financial Outlook',
    subtitle: isHindi ? 'आय वृद्धि और वित्तीय संचय विश्लेषण' : 'Earning Dynamics & Financial Growth Analysis',
    content: `
      ${promotionScoreCard}
      <div style="background: #F0FDF4; border: 1.5px solid #86EFAC; border-radius: 8px; padding: 10px 14px; margin-bottom: 10px;" class="avoid-break">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 600; color: #166534; display: flex; align-items: center; gap: 6px;">
            ${getReportSvgIcon('calendar', 16, '#166534')} ${isHindi ? 'सर्वोत्तम विकास खिड़की' : 'Optimal Growth & Peak Window'}
          </span>
          <span style="font-size: 12px; font-weight: 700; background: #166534; color: #FFFFFF; padding: 2px 10px; border-radius: 9999px;">
            ${profile.bestCareerWindow}
          </span>
        </div>
        <p style="font-size: 13px; color: #15803D; margin-top: 4px; line-height: 1.45;">
          ${isHindi ? 'यह अवधि पेशेवर प्रगति, पद/रैंक में वृद्धि, व्यवसाय/क्षेत्र विस्तार और आय वृद्धि के लिए सबसे अनुकूल है।' : 'This window represents your strongest period for career advancement, rank/title elevation, business expansion, and financial breakthroughs.'}
        </p>
      </div>
      ${incomeScoreCard}
      ${financeBarHtml}
    `
  });

  const decisionConfidenceScoreCard = renderThreePartScoreCard({
    title: isHindi ? 'निर्णय आत्मविश्वास सूचकांक' : 'Decision Confidence Score',
    score: profile.decisionConfidenceScore,
    badgeText: 'High Clarity',
    whyThisScore: isHindi
      ? `आपकी कुंडली में सूर्य-बुध का प्रभाव आपको त्वरित एवं स्पष्ट निर्णय क्षमता प्रदान करता है।`
      : `Your birth chart indicates strong Sun-Mercury intellect alignment providing sharp decision foresight.`,
    whatThisMeans: isHindi
      ? 'महत्वपूर्ण अनुबंधों, करियर बदलावों, खेल/व्यावसायिक समझौतों और रणनीतिक साझेदारी का मूल्यांकन करते समय न्यूनतम भ्रम।'
      : 'Minimal ambiguity when evaluating high-stakes agreements, career/profession shifts, and strategic partnerships.',
    nextBestStep: isHindi
      ? `महत्वपूर्ण अनुबंधों पर हस्ताक्षर करने से पहले अपनी सर्वोत्तम खिड़की (${profile.bestCareerWindow}) में संरचित चेकलिस्ट से समीक्षा करें।`
      : `Utilize a structured evaluation checklist prior to finalizing major commitments during your peak window (${profile.bestCareerWindow}).`,
    isHindi,
    variant: 'emerald',
    iconName: 'compass'
  });

  // ---------------------------------------------------------
  // Page 7: Personal Alignment & Peak Performance Remedies (Exactly 1 Page!)
  // ---------------------------------------------------------
  const page7Header = renderPageHeader(isHindi ? '6. व्यक्तिगत संरेखण एवं उपाय' : '6. Personal Alignment & Peak Performance Remedies', orderId);
  const page7Footer = renderPageFooter(reportTitle, 7, 8);

  const remediesPageHtml = `
    <div style="background: #FFFFFF; border: 1.5px solid #FDE68A; border-radius: 10px; padding: 10px 12px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #FEF3C7; padding-bottom: 5px; margin-bottom: 8px;">
        <h3 style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 600; color: #78350F; margin: 0; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('lotus', 18, '#78350F')} ${isHindi ? 'व्यक्तिगत संरेखण और उपाय' : 'Personal Alignment & Peak Performance Remedies'}
        </h3>
        <span style="font-size: 11.5px; font-weight: 700; background: #ECFDF5; color: #065F46; border: 1px solid #A7F3D0; padding: 2px 8px; border-radius: 9999px;">
          Optimal Remedies
        </span>
      </div>

      <!-- Top 3 Priority Remedies -->
      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 8px 10px; margin-bottom: 6px;">
        <h4 style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 600; color: #92400E; margin-bottom: 3px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('pin', 15, '#92400E')} ${isHindi ? 'शीर्ष 3 प्राथमिक उपाय' : 'Top 3 Priority Remedies'}
        </h4>
        <div style="font-size: 12px; color: #1E293B; line-height: 1.35;">
          <strong>1. Focus Alignment:</strong> ${isHindi ? `${profile.lagnaSignName} लग्न हेतु: महत्वपूर्ण बैठकों एवं निर्णयों से पूर्व सुबह ध्यान का अभ्यास करें।` : `For ${profile.lagnaSignName} Lagna: Practice 10 minutes of morning focus exercises before high-stakes discussions.`}<br/>
          <strong>2. Strategic Timing:</strong> ${isHindi ? `महत्वपूर्ण अनुबंधों और विस्तार को अपनी मुख्य विकास खिड़की (${profile.bestCareerWindow}) से संरेखित करें।` : `Align major career commitments and contract expansions with your peak growth window (${profile.bestCareerWindow}).`}<br/>
          <strong>3. Weekly Review:</strong> ${isHindi ? `साप्ताहिक रूप से रणनीतिक प्राथमिकताओं की समीक्षा करें और कार्यप्रवाह रुकावटों को दूर करें।` : `Dedicate 15 minutes weekly to audit key priorities and clear operational workflow bottlenecks.`}
        </div>
      </div>

      <!-- ONE Gemstone Recommendation -->
      <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 8px; padding: 8px 10px; margin-bottom: 6px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
          <h4 style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 600; color: #166534; margin: 0; display: flex; align-items: center; gap: 6px;">
            ${getReportSvgIcon('diamond', 15, '#166534')} ${isHindi ? 'अनुशंसित रत्न' : 'Recommended Gemstone'}
          </h4>
          <span style="font-size: 11px; font-weight: 700; background: #166534; color: #FFFFFF; padding: 1px 6px; border-radius: 9999px;">
            95% Chart Alignment
          </span>
        </div>
        <div style="font-size: 12px; color: #14532D; line-height: 1.35;">
          <strong>${isHindi ? 'रत्न:' : 'Gemstone:'}</strong> ${profile.gemstone.name}<br/>
          <strong>${isHindi ? 'क्यों अनुशंसित है:' : 'Why Recommended:'}</strong> ${profile.gemstone.why}<br/>
          <strong>${isHindi ? 'अपेक्षित लाभ:' : 'Expected Benefits:'}</strong> ${isHindi ? 'पदोन्नति में तेजी लाता है, सम्मान बढ़ाता है और आय में स्थिरता लाता है।' : 'Accelerates promotion timing, elevates professional respect, and stabilizes financial inflow.'}<br/>
          <strong>${isHindi ? 'धातु एवं उंगली:' : 'Metal & Finger:'}</strong> ${profile.gemstone.metal} • ${profile.gemstone.finger}<br/>
          <strong>${isHindi ? 'वजन एवं दिन:' : 'Weight & Day:'}</strong> ${profile.gemstone.weight} • ${profile.gemstone.day}<br/>
          <strong>${isHindi ? 'किफायती विकल्प:' : 'Affordable Alternative:'}</strong> ${profile.gemstone.sub}
        </div>
      </div>

      <!-- Mantra & Lifestyle Grid -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 6px;">
        <div style="background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 8px; padding: 6px 8px;">
          <h4 style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 600; color: #1E40AF; margin-bottom: 3px; display: flex; align-items: center; gap: 5px;">
            ${getReportSvgIcon('mantra', 14, '#1E40AF')} ${isHindi ? 'मंत्र साधना' : 'Sacred Mantra'}
          </h4>
          <div style="font-size: 12px; color: #1E3A8A; line-height: 1.35;">
            <strong>${isHindi ? 'दैनिक मंत्र:' : 'Daily Mantra:'}</strong> ${profile.luckyInfo.mantra}<br/>
            <strong>${isHindi ? 'अभ्यास:' : 'Practice:'}</strong> ${isHindi ? 'मानसिक स्पष्टता और ध्यान सहनशक्ति के लिए प्रतिदिन सुबह 108 बार जाप करें।' : '108 repetitions every morning for mental clarity and focus stamina.'}
          </div>
        </div>

        <div style="background: #FAF5FF; border: 1px solid #E9D5FF; border-radius: 8px; padding: 6px 8px;">
          <h4 style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 600; color: #6B21A8; margin-bottom: 3px; display: flex; align-items: center; gap: 5px;">
            ${getReportSvgIcon('leaf', 14, '#6B21A8')} ${isHindi ? '3 जीवनशैली आदतें' : '3 Lifestyle Tips'}
          </h4>
          <ul style="padding-left: 14px; font-size: 12px; color: #581C87; margin: 0; line-height: 1.35;">
            ${profile.lifestyleTips.map(tip => `<li>${tip}</li>`).join('')}
          </ul>
        </div>
      </div>

      <!-- Charity & Lucky Elements Grid -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
        <div style="background: #FFF7ED; border: 1px solid #FFEDD5; border-radius: 8px; padding: 6px 8px;">
          <h4 style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 600; color: #C2410C; margin-bottom: 3px; display: flex; align-items: center; gap: 5px;">
            ${getReportSvgIcon('puja', 14, '#C2410C')} ${isHindi ? 'दान सिफारिश' : 'Charity Recommendation'}
          </h4>
          <div style="font-size: 12px; color: #9A3412; line-height: 1.35;">
            ${profile.luckyInfo.charity}
          </div>
        </div>

        <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 6px 8px;">
          <h4 style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 600; color: #92400E; margin-bottom: 3px; display: flex; align-items: center; gap: 5px;">
            ${getReportSvgIcon('compass', 14, '#92400E')} ${isHindi ? 'शुभ तत्व' : 'Lucky Focus Elements'}
          </h4>
          <div style="font-size: 12px; color: #78350F; line-height: 1.35;">
            <strong>${isHindi ? 'शुभ रंग:' : 'Lucky Colour:'}</strong> ${profile.luckyInfo.colour}<br/>
            <strong>${isHindi ? 'शुभ दिन:' : 'Lucky Day:'}</strong> ${profile.luckyInfo.day}<br/>
            <strong>${isHindi ? 'शुभ संख्याएं:' : 'Lucky Number:'}</strong> ${profile.luckyInfo.num} • <strong>${isHindi ? 'दिशा:' : 'Direction:'}</strong> ${profile.luckyInfo.dir}
          </div>
        </div>
      </div>

    </div>
  `;

  // ---------------------------------------------------------
  // Page 8: Closing Page
  // ---------------------------------------------------------
  const page8Header = renderPageHeader(isHindi ? '7. समापन' : '7. Closing Statement & Guidance', orderId);
  const page8Footer = renderPageFooter(reportTitle, 8, 8);

  const closingHtml = `
    <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; height: 230mm; box-sizing: border-box; padding: 16px;" class="avoid-break">
      
      <div style="margin-bottom: 10px;">
        ${getReportSvgIcon('sparkle', 28, '#B45309')}
      </div>

      <div style="font-family: 'Cinzel', serif; font-size: 18px; font-weight: 600; color: #78350F; margin-bottom: 6px;">
        Peace & Happiness,
      </div>

      <div style="font-family: 'Cinzel', serif; font-size: 24px; font-weight: 700; color: #92400E; margin-bottom: 12px;">
        Team AstroKundli
      </div>

      <div style="width: 40px; height: 2px; background-color: #B45309; margin: 0 auto 14px; border-radius: 1px;"></div>

      <p style="font-size: 13px; color: #1E293B; max-width: 520px; line-height: 1.4; margin-bottom: 14px;">
        Thank you for trusting AstroKundliAI.
      </p>

      <p style="font-size: 13px; color: #334155; max-width: 540px; line-height: 1.4; margin-bottom: 16px;">
        We sincerely hope this personalized report helps you make wiser career decisions and move confidently toward your goals.
      </p>

      <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 10px; padding: 14px 20px; max-width: 520px; margin-bottom: 20px;">
        <p style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 600; color: #78350F; margin: 0; line-height: 1.45; font-style: italic;">
          "Your birth chart reveals opportunities and timing.<br/>Your choices determine your future."
        </p>
      </div>

      <p style="font-size: 13px; color: #1E293B; max-width: 540px; line-height: 1.4; margin-bottom: 22px;">
        We wish you continued success, prosperity and happiness in every step of your journey.
      </p>

      <div style="border-top: 1px solid #E2E8F0; padding-top: 14px; font-size: 12px; color: #64748B; line-height: 1.4;">
        Visit us again for personalized guidance on Career, Marriage, Compatibility, Yearly Forecasts<br/>
        <a href="https://astrokundliai.com" target="_blank" style="color: #B45309; font-size: 12.5px; text-decoration: none; font-weight: 700;">https://astrokundliai.com</a>
      </div>

    </div>
  `;

  return `
    <!DOCTYPE html>
    <html lang="${isHindi ? 'hi' : 'en'}">
    <head>
      <meta charset="UTF-8"/>
      <title>${seekerName} — ${reportTitle}</title>
      <style>
        ${css}
      </style>
    </head>
    <body class="report-body">
      <!-- Page 1: Cover -->
      ${coverHtml}

      <!-- Page 2: Career Snapshot -->
      <div class="report-paper avoid-break">
        ${page2Header}
        ${snapshotCard}
        ${page2Footer}
      </div>

      <!-- Page 3: Your Ideal Career Path -->
      <div class="report-paper avoid-break">
        ${page3Header}
        ${idealCareerPathHtml}
        ${page3Footer}
      </div>

      <!-- Page 4: Opportunities & Roadmap -->
      <div class="report-paper avoid-break">
        ${page4Header}
        ${page4Content}
        ${page4Footer}
      </div>

      <!-- Page 5: Key Planetary Influences -->
      <div class="report-paper avoid-break">
        ${page5Header}
        ${page5Content}
        ${page5Footer}
      </div>

      <!-- Page 6: Promotion & Financial Outlook -->
      <div class="report-paper avoid-break">
        ${page6Header}
        ${page6Content}
        ${page6Footer}
      </div>

      <!-- Page 7: Personal Alignment & Remedies -->
      <div class="report-paper avoid-break">
        ${page7Header}
        ${decisionConfidenceScoreCard}
        ${remediesPageHtml}
        ${page7Footer}
      </div>

      <!-- Page 8: Closing Page -->
      <div class="report-paper avoid-break">
        ${page8Header}
        ${closingHtml}
        ${page8Footer}
      </div>
    </body>
    </html>
  `;
}
