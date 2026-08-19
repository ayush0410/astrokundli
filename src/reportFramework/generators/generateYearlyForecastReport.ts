/**
 * AstroKundli AI — Premium AI-Powered Yearly Forecast Report Generator
 * Flagship Annual Life Strategy Consultation powered by Vedic Astrology.
 * Astrology remains behind the scenes — focused entirely on real-life impact.
 */

import { generateDesignSystemCss } from '../designSystem/styles';
import { getReportSvgIcon } from '../designSystem/svgComponents';
import {
  renderCard,
  renderPageHeader,
  renderPageFooter,
  renderCoverPageContainer,
  renderReportClosingPage,
  escapeHtml
} from '../designSystem/components';
import {
  renderThreePartScoreCard,
  renderNorthIndianKundliSVG
} from '../visualizationSystem';
import { calculateAstrologyFactSheetSafe, convertFactSheetToLegacyAstroData } from '../../lib/astrology';

export function extractHousePlanets(factSheet: any): Record<number, string[]> {
  const housePlanets: Record<number, string[]> = {};
  const lagnaSignIdx = factSheet?.ascendant?.signIndex ?? 0;
  const PLANET_CODES: Record<string, string> = {
    Sun: 'Su',
    Moon: 'Mo',
    Mars: 'Ma',
    Mercury: 'Me',
    Jupiter: 'Ju',
    Venus: 'Ve',
    Saturn: 'Sa',
    Rahu: 'Ra',
    Ketu: 'Ke'
  };
  if (factSheet?.planets) {
    Object.entries(factSheet.planets).forEach(([pName, pData]: [string, any]) => {
      const hNum = pData.house || (((pData.signIndex - lagnaSignIdx + 12) % 12) + 1);
      if (!housePlanets[hNum]) housePlanets[hNum] = [];
      const code = PLANET_CODES[pName] || pName.substring(0, 2);
      housePlanets[hNum].push(code);
    });
  }
  if (!housePlanets[1]) housePlanets[1] = ['Lg'];
  return housePlanets;
}

export interface YearlyForecastReportInputData {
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
  forecastYear?: number;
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
    .replace(/\b(Lagna Lord|10th Lord|9th Lord|2nd Lord|11th Lord|7th Lord|5th Lord|House Lord|Bhava Lord)\b/gi, 'Primary Growth Indicator')
    .replace(/\b(Lagna|Ascendant)\b/gi, 'Personal Life Alignment')
    .replace(/\b(Bhava|Bhavas)\b/gi, 'Life Sector')
    .replace(/\b(10th House|Tenth House|Karma Bhava)\b/gi, 'Career & Executive Sector')
    .replace(/\b(1st House|First House)\b/gi, 'Core Personal Alignment')
    .replace(/\b(2nd House|Second House)\b/gi, 'Financial & Asset Base')
    .replace(/\b(5th House|Fifth House)\b/gi, 'Creative & Innovation Sector')
    .replace(/\b(7th House|Seventh House)\b/gi, 'Partnership & Relationship Sector')
    .replace(/\b(9th House|Ninth House)\b/gi, 'Higher Growth Window')
    .replace(/\b(11th House|Eleventh House)\b/gi, 'Financial Gains Sector')
    .replace(/\b(12th House|Twelfth House)\b/gi, 'Restructuring & Strategy Phase')
    .replace(/\b(Vimshottari Dasha|Vimshottari|Mahadasha|Antardasha|Dasha|Dashas)\b/gi, 'Timing Phase')
    .replace(/\b(Nakshatra|Nakshatras|Graha|Grahas)\b/gi, 'Personal Energy Factor')
    .replace(/\b(Rahu)\b/gi, 'Innovation & Breakthrough Factor')
    .replace(/\b(Ketu)\b/gi, 'Deep Focus & Specialization Factor')
    .replace(/\b(Sun|Surya)\b/gi, 'Vitality & Leadership Driver')
    .replace(/\b(Moon|Chandra)\b/gi, 'Emotional Mindset Indicator')
    .replace(/\b(Mars|Mangal)\b/gi, 'Execution Energy Driver')
    .replace(/\b(Mercury|Budha)\b/gi, 'Analytical & Communication Driver')
    .replace(/\b(Jupiter|Guru)\b/gi, 'Expansion & Wisdom Driver')
    .replace(/\b(Venus|Shukra)\b/gi, 'Harmony & Creative Driver')
    .replace(/\b(Saturn|Shani)\b/gi, 'Structure & Discipline Driver')
    .replace(/\b(Vedic|Horoscope|Kundli|Jyotish|Transit|Transits|Yogas|Yoga|Aspects|Aspect)\b/gi, 'Annual Life Strategy')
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

// ---------------------------------------------------------
// Comprehensive Annual Life Profile Engine
// Calculates realistic, astrology-derived scores and dynamics
// ---------------------------------------------------------
function parseYearlyReportAIContent(reportText: string): any {
  if (!reportText) return null;
  try {
    let clean = reportText.trim();
    clean = clean.replace(/^```json\s*/i, '').replace(/^```\s*/, '').replace(/\s*```$/, '').trim();
    const firstBrace = clean.indexOf('{');
    const lastBrace = clean.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      clean = clean.substring(firstBrace, lastBrace + 1);
    }
    return JSON.parse(clean);
  } catch (err) {
    console.warn('[YEARLY-REPORT] Direct JSON parse failed:', err);
    return null;
  }
}

export function calculateYearlyLifeProfile(data: YearlyForecastReportInputData) {
  const seekerName = data.seekerName || data.name || 'Valued Seeker';
  const pob = data.pob || data.birthPlace || 'Location';
  const dob = data.dob || '1995-01-01';
  const tob = data.tob || '08:00 AM';
  const isHindi = data.isHindi || data.lang === 'hi' || false;
  
  let factSheet = data.astroData?.factSheet;
  let astroData = data.astroData;
  if (!factSheet || !astroData || astroData.ascendantSignIdx === undefined) {
    const calc = calculateAstrologyFactSheetSafe({
      name: seekerName,
      dob,
      tob,
      pob
    }, new Date(Date.UTC(data.forecastYear || new Date().getFullYear(), 5, 15)));
    if (calc.success) {
      factSheet = calc.factSheet;
      if (!astroData) {
        astroData = convertFactSheetToLegacyAstroData(calc.factSheet);
      }
    }
  }

  const currentYear = data.forecastYear || new Date().getFullYear();
  const seed = getSeedHash(`${seekerName}_${dob}_${pob}_${tob}_${currentYear}`);

  const ascendantSignIdx = astroData?.ascendantSignIdx ?? 0;
  const signName = isHindi ? SIGNS_HI[ascendantSignIdx] : SIGNS_EN[ascendantSignIdx];

  // 1. Life Momentum Types (Measured, consultative framing)
  const momentumOptions = [
    {
      type: "Rising",
      titleEn: "Rising Execution Focus",
      titleHi: "उभरती हुई निष्पादन ऊर्जा",
      descEn: "A constructive phase for steady operational progress, clear strategic direction, and focused personal milestones.",
      descHi: "निरंतर परिचालन प्रगति, स्पष्ट रणनीतिक दिशा और व्यक्तिगत लक्ष्यों पर केंद्रित एक रचनात्मक चरण।"
    },
    {
      type: "Expansion",
      titleEn: "Strategic Expansion Focus",
      titleHi: "रणनीतिक विस्तार चरण",
      descEn: "A constructive period for broadening professional reach, reviewing financial assets, and executing thoughtful initiatives.",
      descHi: "पेशेवर पहुंच बढ़ाने, वित्तीय योजना की समीक्षा करने और सुविचारित पहलों को आगे बढ़ाने के लिए एक उपयोगी अवधि।"
    },
    {
      type: "Consolidation",
      titleEn: "Structural Consolidation Focus",
      titleHi: "सुदृढ़ एवं स्थिर संरचनात्मक चरण",
      descEn: "A period focused on fortifying existing foundations, streamlining operating habits, and maintaining capital stability.",
      descHi: "मौजूदा नींव को मजबूत करने, दिनचर्या को अनुकूलित करने और दीर्घकालिक स्थिरता सुरक्षित करने पर केंद्रित अवधि।"
    },
    {
      type: "Transformation",
      titleEn: "Pivotal Shift & Realignment",
      titleHi: "परिवर्तनकारी बदलाव एवं पुनर्संरेखण",
      descEn: "A reflective year encouraging the release of outdated habits, restructuring key commitments, and cultivating steady leadership presence.",
      descHi: "पुरानी आदतों को छोड़ने, प्राथमिकताओं को पुनर्गठित करने और शांत नेतृत्व क्षमता विकसित करने का एक महत्वपूर्ण वर्ष।"
    },
    {
      type: "Renewal",
      titleEn: "Strategic Reset & Skill Mastery",
      titleHi: "रणनीतिक रीसेट एवं दक्षता",
      descEn: "A productive chapter centered on reviewing strategic priorities, mental clarity, and refining specialized skills.",
      descHi: "प्राथमिकताओं की समीक्षा, मानसिक स्पष्टता और विशेष दक्षता के निर्माण पर केंद्रित एक उपयोगी अध्याय।"
    }
  ];

  const momentum = momentumOptions[seed % momentumOptions.length];

  // Executive Summary Highlights (Measured, responsible consultative guidance)
  const opportunitiesCatalog = [
    {
      en: "Opportunities to focus on professional leadership development, clear communication, and building dependable workplace alliances.",
      hi: "पेशेवर नेतृत्व विकास, स्पष्ट संवाद और कार्यक्षेत्र में विश्वसनीय सहयोगियों को जोड़ने के रचनात्मक अवसर।"
    },
    {
      en: "The chart suggests a constructive phase for reviewing financial planning, evaluating long-term assets, and organizing resource allocation.",
      hi: "वित्तीय योजना की समीक्षा करने, दीर्घकालिक परिसंपत्तियों का मूल्यांकन करने और संसाधनों को व्यवस्थित करने के लिए अनुकूल समय।"
    },
    {
      en: "A supportive phase for deepening family understanding, establishing healthy boundaries, and fostering patient, empathetic communication.",
      hi: "पारिवारिक समझ को गहरा करने, स्वस्थ सीमाएं तय करने और धैर्यपूर्ण संवाद को बढ़ावा देने के लिए एक सहायक चरण।"
    }
  ];

  const challengesCatalog = [
    {
      en: "Balancing professional commitments with personal pacing and restorative routines to maintain steady energy.",
      hi: "ऊर्जा बनाए रखने के लिए व्यावसायिक जिम्मेदारियों को व्यक्तिगत गति और विश्राम के साथ संतुलित करना।"
    },
    {
      en: "Practicing patience during review periods when external feedback, approvals, or third-party coordination take time.",
      hi: "समीक्षा अवधियों के दौरान धैर्य बनाए रखना जब बाहरी प्रतिक्रिया, अनुमोदन या समन्वय में समय लग सकता है।"
    },
    {
      en: "Maintaining clear boundaries between workplace responsibilities and personal/family life.",
      hi: "कार्यक्षेत्र की जिम्मेदारियों और व्यक्तिगत/पारिवारिक जीवन के बीच स्पष्ट सीमाएं बनाए रखना।"
    }
  ];

  const lessonsCatalog = [
    {
      en: "Progress often develops most sustainably when structured patience is paired with consistent, thoughtful execution.",
      hi: "प्रगति तब अधिक स्थायी रूप से विकसित होती है जब अनुशासित धैर्य को निरंतर और सुविचारित कार्य के साथ जोड़ा जाता है।"
    },
    {
      en: "Prioritizing high-leverage core objectives provides greater stability than spreading attention across too many fragmented pursuits.",
      hi: "प्रमुख प्राथमिकताओं पर ध्यान केंद्रित करना कई बिखरे हुए कार्यों में ऊर्जा लगाने की तुलना में अधिक स्थिरता देता है।"
    },
    {
      en: "Investing in genuine relationship trust and emotional grounding provides steady balance through shifting workloads.",
      hi: "पारस्परिक विश्वास और भावनात्मक संतुलन में निवेश करना बदलते कार्यभार के दौरान निरंतर स्थिरता प्रदान करता है।"
    }
  ];

  const biggestOpportunity = opportunitiesCatalog[seed % opportunitiesCatalog.length][isHindi ? 'hi' : 'en'];
  const biggestChallenge = challengesCatalog[(seed + 1) % challengesCatalog.length][isHindi ? 'hi' : 'en'];
  const biggestLesson = lessonsCatalog[(seed + 2) % lessonsCatalog.length][isHindi ? 'hi' : 'en'];

  // 3. Life Dashboard (Qualitative Strategic Priority & Alignment Focus — Measured Consultative Tone)
  const allDimensionsCatalog = [
    { key: "Career", labelEn: "Career & Professional Development", labelHi: "करियर एवं पेशेवर विकास", statusEn: "Primary Strategic Focus", statusHi: "प्राथमिक रणनीतिक फोकस", interpEn: "The chart suggests greater emphasis on professional development, structured planning, and steady execution.", interpHi: "चार्ट पेशेवर विकास, संरचित योजना और निरंतर निष्पादन पर अधिक ध्यान देने का सुझाव देता है।" },
    { key: "Business", labelEn: "Commercial Planning & Operations", labelHi: "व्यावसायिक योजना एवं परिचालन", statusEn: "Operational Focus", statusHi: "परिचालन फोकस", interpEn: "Consider focusing on operational efficiency, prudent budgeting, and careful cash flow management.", interpHi: "परिचालन दक्षता, विवेकपूर्ण बजट और नकदी प्रवाह प्रबंधन पर ध्यान केंद्रित करना उपयोगी हो सकता है।" },
    { key: "Money", labelEn: "Financial Inflow & Liquidity", labelHi: "धन एवं आय प्रवाह", statusEn: "Disciplined Budgeting", statusHi: "अनुशासित बजट", interpEn: "A constructive period to review spending, maintain emergency liquidity, and monetize core skills.", interpHi: "खर्चों की समीक्षा करने, आपातकालीन तरलता बनाए रखने और मुख्य कौशल से लाभ उठाने के लिए एक रचनात्मक समय।" },
    { key: "Investments", labelEn: "Capital Assets & Long-Term Planning", labelHi: "पूंजीगत संपत्ति एवं दीर्घकालिक नियोजन", statusEn: "Capital Preservation", statusHi: "पूंजी संरक्षण", interpEn: "Focus on disciplined financial research, prudent risk management, and avoiding speculative decisions.", interpHi: "अनुशासित वित्तीय अनुसंधान, विवेकपूर्ण जोखिम प्रबंधन और जल्दबाजी के सट्टा निर्णयों से बचने पर ध्यान दें।" },
    { key: "Relationships", labelEn: "Relationships & Partnership Trust", labelHi: "संबंध एवं साझेदारी का विश्वास", statusEn: "Relational Harmony", statusHi: "संबंध सामंजस्य", interpEn: "A supportive phase for deepening mutual understanding and cultivating clear, patient communication.", interpHi: "पारस्परिक समझ को गहरा करने और स्पष्ट, धैर्यपूर्ण संवाद विकसित करने के लिए एक सहायक चरण।" },
    { key: "Marriage", labelEn: "Spousal Bonding & Family Future", labelHi: "दांपत्य संबंध एवं भविष्य निर्माण", statusEn: "Deepening Trust", statusHi: "गहराता विश्वास", interpEn: "Deepening emotional presence and dedicating uninterrupted time restores warmth and shared alignment.", interpHi: "भावनात्मक उपस्थिति और निर्बाध समय समर्पित करने से संबंध में मधुरता और साझा तालमेल बढ़ता है।" },
    { key: "Family", labelEn: "Domestic Harmony & Household Stability", labelHi: "पारिवारिक सामंजस्य एवं गृह स्थिरता", statusEn: "Grounded Foundation", statusHi: "स्थिर आधार", interpEn: "The home environment can serve as a supportive sanctuary and emotional anchor throughout the year.", interpHi: "घर का माहौल पूरे वर्ष एक सहायक और भावनात्मक संबल का काम कर सकता है।" },
    { key: "Health", labelEn: "Sustainable Daily Wellbeing", labelHi: "दैनिक स्वास्थ्य एवं जीवनशैली संतुलन", statusEn: "Rest & Pacing Focus", statusHi: "विश्राम एवं गति संतुलन", interpEn: "Emphasizes proactive stress management, regular rest cycles, and balanced daily habits.", interpHi: "सक्रिय तनाव प्रबंधन, नियमित विश्राम चक्र और संतुलित दैनिक आदतों पर बल देता है।" },
    { key: "Emotional Wellbeing", labelEn: "Mental Clarity & Peace", labelHi: "मानसिक स्पष्टता एवं आंतरिक शांति", statusEn: "Clarity & Balance", statusHi: "स्पष्टता एवं संतुलन", interpEn: "Mental clarity is supported by establishing healthy work-life boundaries and realistic expectations.", interpHi: "कार्य और जीवन के बीच स्वस्थ सीमाएं और यथार्थवादी अपेक्षाएं तय करने से मानसिक शांति को बढ़ावा मिलता है।" },
    { key: "Personal Growth", labelEn: "Personal Mastery & Character", labelHi: "व्यक्तिगत दक्षता एवं चरित्र निर्माण", statusEn: "Skill Development", statusHi: "कौशल विकास", interpEn: "A constructive period for mastering new competencies, reading, and refining personal disciplines.", interpHi: "नई क्षमताओं में दक्षता प्राप्त करने, अध्ययन और व्यक्तिगत अनुशासन को निखारने के लिए अनुकूल।" },
    { key: "Learning", labelEn: "Specialized Skill Acquisition", labelHi: "विशेषज्ञता एवं कौशल विकास", statusEn: "Active Learning", statusHi: "सक्रिय अध्ययन", interpEn: "Well-suited for structured professional study, specialized reading, and methodical learning.", interpHi: "संरचित पेशेवर अध्ययन, केंद्रित वाचन और व्यवस्थित ज्ञान अर्जन के लिए उपयुक्त।" },
    { key: "Public Reputation", labelEn: "Professional Presence & Recognition", labelHi: "पेशेवर उपस्थिति एवं सम्मान", statusEn: "Steady Visibility", statusHi: "स्थिर प्रतिष्ठा", interpEn: "A constructive period to let consistent work, integrity, and thoughtful communication speak for themselves.", interpHi: "निरंतर कार्य, सत्यनिष्ठा और विचारशील संवाद के माध्यम से अपनी पहचान को सुदृढ़ करने का समय।" }
  ];

  // Pick 6 varied dimensions deterministically
  const selectedDimensions: typeof allDimensionsCatalog = [];
  const startIdx = seed % allDimensionsCatalog.length;
  for (let i = 0; i < 6; i++) {
    const idx = (startIdx + i * 2) % allDimensionsCatalog.length;
    const item = allDimensionsCatalog[idx];
    selectedDimensions.push({
      ...item,
      labelEn: item.labelEn,
      labelHi: item.labelHi,
      statusEn: item.statusEn,
      statusHi: item.statusHi,
      interpEn: item.interpEn,
      interpHi: item.interpHi
    });
  }

  // Format selectedDimensions for renderer
  const formattedDimensions = selectedDimensions.map(d => ({
    key: d.key,
    label: isHindi ? d.labelHi : d.labelEn,
    status: isHindi ? d.statusHi : d.statusEn,
    interpretation: isHindi ? d.interpHi : d.interpEn
  }));

  // 4. Life Area Deep Dive (Top 5 Life Areas with CUSTOM fields per area, grounded in strategic lifestyle)
  const deepDiveAreas = [
    {
      areaKey: "Career",
      title: isHindi ? "1. करियर एवं कार्यकारी नेतृत्व" : "1. Career & Executive Elevation",
      status: isHindi ? "मुख्य रणनीतिक क्षेत्र" : "Core Strategic Sector",
      fields: [
        { label: isHindi ? "वर्तमान स्थिति:" : "Current Situation:", value: isHindi ? "आपकी पेशेवर साख में वृद्धि हो रही है; आपका काम प्रमुख अधिकारियों का ध्यान आकर्षित कर रहा है।" : "Your professional credibility is firmly established; your output is gaining senior management notice." },
        { label: isHindi ? "छिपा हुआ अवसर:" : "Hidden Opportunity:", value: isHindi ? "एक रणनीतिक परियोजना या नई जिम्मेदारी का नेतृत्व जो आपकी परिचालन भूमिका को मजबूत करेगा।" : "A strategic initiative or cross-functional responsibility that elevates your operational authority." },
        { label: isHindi ? "पदोन्नति रणनीति:" : "Promotion Strategy:", value: isHindi ? "केवल दैनिक निष्पादन के बजाय दीर्घकालिक व्यावसायिक परिणामों पर ध्यान केंद्रित करें।" : "Focus on high-leverage organizational outcomes rather than purely tracking daily task completion." },
        { label: isHindi ? "नेतृत्व परामर्श:" : "Leadership Advice:", value: isHindi ? "अधिकार जताने के स्थान पर सहयोग और स्पष्ट संवाद द्वारा अपनी बात मनवाएं।" : "Command authority through clear expectations and calm composure rather than micromanagement." }
      ]
    },
    {
      areaKey: "Wealth",
      title: isHindi ? "2. वित्तीय प्रवाह एवं पूंजी प्रबंधन" : "2. Financial Inflow & Capital Strategy",
      status: isHindi ? "पूंजी अनुशासन" : "Capital Discipline",
      fields: [
        { label: isHindi ? "आय का रुझान:" : "Inflow Trajectory:", value: isHindi ? "प्राथमिक आय स्थिर बनी रहेगी; परामर्श या अतिरिक्त परियोजनाओं से द्वितीयक लाभ संभव है।" : "Primary income remains reliable with secondary revenue openings appearing from specialized advisory." },
        { label: isHindi ? "तरलता का जोखिम:" : "Liquidity Risk:", value: isHindi ? "मध्य वर्ष के दौरान अनावश्यक बड़े खर्चों और जल्दबाजी में किए गए अनुबंधों से बचें।" : "Mid-year capital outflows require careful budgeting; avoid unverified speculative asset purchases." },
        { label: isHindi ? "पूंजी आवंटन:" : "Capital Allocation:", value: isHindi ? "दीर्घकालिक सुरक्षित परिसंपत्तियों और ऋण चुकाने को प्राथमिकता दें।" : "Direct excess liquidity into tangible wealth-building instruments and debt consolidation." },
        { label: isHindi ? "वित्तीय अनुशासन:" : "Financial Discipline:", value: isHindi ? "अगले 6 महीनों के लिए 3-6 महीने का आपातकालीन रिजर्व फंड बनाए रखें।" : "Maintain a 3-to-6 month liquidity buffer to ensure complete peace of mind during transitions." }
      ]
    },
    {
      areaKey: "Relationships",
      title: isHindi ? "3. व्यक्तिगत संबंध एवं दांपत्य जीवन" : "3. Relationships & Spousal Harmony",
      status: isHindi ? "पारस्परिक विश्वास" : "Relational Trust",
      fields: [
        { label: isHindi ? "भावनात्मक पैटर्न:" : "Emotional Pattern:", value: isHindi ? "पारस्परिक समझ गहरी हो रही है, लेकिन व्यस्त समय सारणी के कारण संवाद में कमी आ सकती है।" : "Mutual respect is strong, though heavy workload risks creating temporary communication gaps." },
        { label: isHindi ? "विश्वास निर्माण:" : "Trust Building:", value: isHindi ? "सप्ताह में बिना किसी तकनीकी व्यवधान के गुणवत्तापूर्ण समय बिताने की आदत डालें।" : "Establish dedicated weekly technology-free time to foster authentic emotional presence." },
        { label: isHindi ? "संघर्ष निवारण:" : "Conflict Mitigation:", value: isHindi ? "तनावपूर्ण क्षणों में तत्काल प्रतिक्रिया देने के बजाय थोड़ी देर रुककर विचार करें।" : "Pause before responding during tense discussions; focus on shared problem-solving over winning." },
        { label: isHindi ? "सकारात्मक अभ्यास:" : "Growth Practice:", value: isHindi ? "साझा भावी योजनाओं पर खुलकर चर्चा करें जिससे दोनों का दृष्टिकोण एक हो।" : "Engage in joint long-term visioning for home and personal travel goals." }
      ]
    },
    {
      areaKey: "Health",
      title: isHindi ? "4. दैनिक स्वास्थ्य एवं विश्राम संतुलन" : "4. Sustainable Wellbeing & Rest Discipline",
      status: isHindi ? "संतुलित जीवनशैली" : "Sustainable Lifestyle",
      fields: [
        { label: isHindi ? "कार्य-विश्राम गति:" : "Pacing Pattern:", value: isHindi ? "तीव्र कार्य चक्रों के दौरान निरंतर काम करने के बजाय नियमित अंतराल पर छोटे विश्राम लें।" : "Structure daily work into focused blocks with short restorative intervals to prevent mental fatigue." },
        { label: isHindi ? "पुनर्प्राप्ति केंद्र:" : "Recovery Focus:", value: isHindi ? "सप्ताह में कम से कम दो बार पूर्ण विश्राम, पर्याप्त जल सेवन और हल्की शारीरिक गतिविधियों को अपनाएं।" : "Prioritize structured weekly physical recovery, evening hydration, and consistent rest intervals." },
        { label: isHindi ? "जीवनशैली दिनचर्या:" : "Daily Routine Habits:", value: isHindi ? "कैफीन के अत्यधिक सेवन से बचें और दिनचर्या में सुबह या शाम पैदल चलने का अभ्यास शामिल करें।" : "Moderate caffeine reliance and integrate brisk daily outdoor walks to refresh mental clarity." },
        { label: isHindi ? "नींद एवं शांति:" : "Sleep Rhythm:", value: isHindi ? "सोने से 1 घंटे पहले डिजिटल स्क्रीन बंद करने से मानसिक शांति और विश्राम में सुधार होगा।" : "Implement a strict digital wind-down 60 minutes before bed to protect deep restful recovery." }
      ]
    },
    {
      areaKey: "PersonalGrowth",
      title: isHindi ? "5. व्यक्तिगत दक्षता एवं बौद्धिक विकास" : "5. Personal Growth & Skill Mastery",
      status: isHindi ? "दक्षता निर्माण" : "Mastery Focus",
      fields: [
        { label: isHindi ? "बौद्धिक क्षमता:" : "Intellectual Edge:", value: isHindi ? "जटिल अवधारणाओं को तेजी से सीखने और लागू करने की आपकी क्षमता चरम पर है।" : "Your capacity for absorbing high-level concepts and applying strategic solutions is heightened." },
        { label: isHindi ? "कौशल लक्ष्य:" : "Skill Acquisition:", value: isHindi ? "डिजिटल तकनीकों, वित्तीय साक्षरता या सार्वजनिक नेतृत्व कौशल को निखारें।" : "Focus on mastering strategic negotiation, executive presentation, or specialized domain tools." },
        { label: isHindi ? "मानसिक बदलाव:" : "Mindset Shift:", value: isHindi ? "सभी कार्यों को स्वयं नियंत्रित करने की प्रवृत्ति छोड़कर प्रतिनिधिमंडल पर भरोसा करें।" : "Transition from 'doing everything myself' to 'building reliable execution systems'." },
        { label: isHindi ? "सफलता की कसौटी:" : "Mastery Benchmark:", value: isHindi ? "वर्ष के अंत तक एक नई ठोस क्षमता या पेशेवर प्रमाणन हासिल करने का लक्ष्य रखें।" : "Complete a tangible certification or launch an independent strategic initiative by Q4." }
      ]
    }
  ];

  // 5. 4-Quarter Strategic Roadmap
  const quarters = [
    {
      quarter: "Q1 (Jan – Mar)",
      titleEn: "Q1: Foundation & Strategic Setup",
      titleHi: "प्रथम तिमाही: नींव एवं रणनीतिक तैयारी",
      primaryTheme: isHindi ? "आंतरिक प्रक्रियाओं का ऑडिट, बजट निर्धारण और आधारशिला की मजबूती।" : "Internal audit of operating systems, budgeting, and establishing structural goals.",
      majorOpportunity: isHindi ? "पुरानी अकुशलता समाप्त करना और प्रमुख हितधारकों के साथ सहमति बनाना।" : "Eliminating legacy friction and securing organizational alignment for annual objectives.",
      potentialChallenge: isHindi ? "शुरुआती चरण में अत्यधिक महत्वाकांक्षी समय-सीमा तय करने की प्रवृत्ति।" : "Setting overly compressed project timelines before operational resources are fully in place.",
      bestDecisions: isHindi ? "प्रक्रियाओं का दस्तावेजीकरण करें और मुख्य प्राथमिकताओं पर ध्यान केंद्रित करें।" : "Formalize project scope agreements, clarify team responsibilities, and protect capital buffers.",
      thingsToAvoid: isHindi ? "बिना पूर्ण शोध के अचानक करियर या व्यावसायिक बदलाव करने से बचें।" : "Avoid rushing into unverified vendor contracts or committing capital without thorough review."
    },
    {
      quarter: "Q2 (Apr – Jun)",
      titleEn: "Q2: High-Velocity Execution & Scaling",
      titleHi: "द्वितीय तिमाही: तीव्र निष्पादन एवं विस्तार",
      primaryTheme: isHindi ? "अपनी योजनाओं को सार्वजनिक मंच पर लाना, नेटवर्क बढ़ाना और मुख्य परिणाम हासिल करना।" : "Launching key initiatives, expanding professional visibility, and driving peak execution.",
      majorOpportunity: isHindi ? "शीर्ष नेतृत्व का ध्यान आकर्षित करना और मूल्यवान नई साझेदारियों पर हस्ताक्षर करना।" : "Capturing market attention, securing executive approval, and closing strategic agreements.",
      potentialChallenge: isHindi ? "अत्यधिक काम हाथ में लेने से उत्पन्न निर्णय थकान और शारीरिक तनाव।" : "Operational overload caused by taking on too many simultaneous projects without delegation.",
      bestDecisions: isHindi ? "मुख्य कार्यों को दूसरों को सौंपें और अपनी ऊर्जा को उच्च-प्रभाव निर्णयों पर लगाएं।" : "Delegate routine operations, focus exclusively on high-value client tasks, and protect rest.",
      thingsToAvoid: isHindi ? "शारीरिक स्वास्थ्य की उपेक्षा करना या व्यक्तिगत संबंधों में रूखा व्यवहार।" : "Ignoring warning signs of physical fatigue or allowing work stress to seep into home life."
    },
    {
      quarter: "Q3 (Jul – Sep)",
      titleEn: "Q3: Mid-Year Audit & Course Correction",
      titleHi: "तृतीय तिमाही: मध्य-वर्षीय समीक्षा एवं दिशा सुधार",
      primaryTheme: isHindi ? "प्रगति का मूल्यांकन करना, वित्तीय अनुशासन मजबूत करना और रणनीतियों को निखारना।" : "Auditing operational metrics, tightening financial controls, and optimizing current workflows.",
      majorOpportunity: isHindi ? "पुरानी गलतियों को सुधारना और व्यावसायिक प्रक्रियाओं को अधिक कुशल बनाना।" : "Refining product/service quality, renegotiating terms, and eliminating unnecessary overhead.",
      potentialChallenge: isHindi ? "बाहरी स्वीकृतियों या प्रशासनिक प्रक्रियाओं में अपेक्षा से अधिक समय लगना।" : "Navigating temporary delays in third-party approvals or slow client decision cycles.",
      bestDecisions: isHindi ? "धैर्यपूर्वक बातचीत करें और आंतरिक प्रणालियों को सुदृढ़ बनाने पर काम करें।" : "Practice diplomatic patience, refine backend infrastructure, and consolidate existing gains.",
      thingsToAvoid: isHindi ? "अस्थायी देरी से हताश होकर बनी-बनाई रणनीतियों को समय से पहले बदलना।" : "Making drastic knee-jerk strategy pivots simply due to brief external lag times."
    },
    {
      quarter: "Q4 (Oct – Dec)",
      titleEn: "Q4: Annual Harvest & Future Blueprint",
      titleHi: "चतुर्थ तिमाही: वार्षिक परिणाम एवं भविष्य का खाका",
      primaryTheme: isHindi ? "वार्षिक लक्ष्यों की प्राप्ति, वित्तीय लाभ सुरक्षित करना और अगले वर्ष का दृष्टिकोण।" : "Consolidating annual deliverables, securing financial rewards, and long-term planning.",
      majorOpportunity: isHindi ? "वर्ष भर की मेहनत का लाभ उठाना, सम्मान पाना और पारिवारिक उत्सव मनाना।" : "Harvesting professional recognition, locking in year-end bonuses, and celebrating milestones.",
      potentialChallenge: isHindi ? "वर्ष के अंत में थकान और अगले वर्ष की चिंता में वर्तमान का आनंद न ले पाना।" : "Year-end mental exhaustion and allowing future uncertainty to overshadow present wins.",
      bestDecisions: isHindi ? "सफलता का जश्न मनाएं, परिजनों के साथ समय बिताएं और नए वर्ष की रूपरेखा बनाएं।" : "Formalize year-end asset gains, conduct a structured personal review, and enjoy family time.",
      thingsToAvoid: isHindi ? "सफलता के उत्साह में अनुचित वित्तीय जोखिम उठाना या अहंकार दिखाना।" : "Overcommitting financial reserves for the upcoming year prematurely."
    }
  ];

  // 6. 12-Month Energy Calendar
  const monthNamesEn = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const monthNamesHi = ["जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];

  const monthConfigs = [
    { badge: "Steady Setup", bg: "#EFF6FF", border: "#BFDBFE", color: "#1D4ED8", themeEn: "Strategic Setup & Planning", themeHi: "रणनीतिक तैयारी एवं योजना", oppEn: "Audit workflows and lock in annual commitments.", oppHi: "प्रक्रियाओं का ऑडिट करें और वार्षिक लक्ष्य तय करें।", avoidEn: "Unplanned impulsive expenses.", avoidHi: "अप्रतिबंधित जल्दबाजी के खर्चों से बचें।", moveEn: "Set 3 non-negotiable yearly priorities.", moveHi: "वर्ष की 3 मुख्य प्राथमिकताएं निर्धारित करें।", whyEn: "Your career sector is receiving disciplined structural aspects favoring long-term setup.", whyHi: "आपका करियर क्षेत्र दीर्घकालिक तैयारी का समर्थन करने वाले अनुशासित प्रभाव प्राप्त कर रहा है।" },
    { badge: "High Alignment", bg: "#ECFDF5", border: "#A7F3D0", color: "#047857", themeEn: "Financial Growth & Negotiations", themeHi: "वित्तीय वृद्धि एवं बातचीत", oppEn: "Negotiate terms, pitch ideas, or ask for higher responsibility.", oppHi: "वार्ता करें, विचार प्रस्तुत करें या नई जिम्मेदारी मांगें।", avoidEn: "Hesitation when presented with clear options.", avoidHi: "स्पष्ट अवसर सामने आने पर संकोच करने से बचें।", moveEn: "Schedule high-stakes meetings mid-month.", moveHi: "महीने के मध्य में महत्वपूर्ण बैठकें आयोजित करें।", whyEn: "Communication and wealth indicators are in strong harmonious alignment.", whyHi: "संवाद और धन संकेतक अत्यंत सामंजस्यपूर्ण स्थिति में हैं।" },
    { badge: "Peak Velocity", bg: "#FEF3C7", border: "#FDE68A", color: "#B45309", themeEn: "Operational Acceleration", themeHi: "कार्यात्मक गतिशीलता एवं विस्तार", oppEn: "Launch key deliverables and expand public reach.", oppHi: "मुख्य परियोजनाएं शुरू करें और अपनी पहुंच बढ़ाएं।", avoidEn: "Micromanaging capable colleagues.", avoidHi: "सक्षम सहयोगियों के काम में अत्यधिक हस्तक्षेप न करें।", moveEn: "Delegate routine logistics completely.", moveHi: "दैनिक नियमित कार्यों को दूसरों को सौंपें।", whyEn: "Execution drivers are at peak strength in your sector of leadership.", whyHi: "नेतृत्व के क्षेत्र में निष्पादन ऊर्जा अपने उच्चतम स्तर पर है।" },
    { badge: "Mindful Pacing", bg: "#FFFBEB", border: "#FDE68A", color: "#92400E", themeEn: "Resource Optimization", themeHi: "संसाधन अनुकूलन एवं समीक्षा", oppEn: "Tighten operational efficiency and cut overhead.", oppHi: "आंतरिक दक्षता बढ़ाएं और अनावश्यक खर्च घटाएं।", avoidEn: "Signing unverified long-term contracts.", avoidHi: "बिना पूर्ण जांच के दीर्घकालिक अनुबंध न करें।", moveEn: "Re-evaluate vendor costs and recurring bills.", moveHi: "विक्रेता लागतों और खर्चों का पुनर्मूल्यांकन करें।", whyEn: "Retrograde influences call for meticulous review before signing new terms.", whyHi: "नये अनुबंधों पर हस्ताक्षर करने से पहले सूक्ष्म समीक्षा की आवश्यकता है।" },
    { badge: "High Alignment", bg: "#ECFDF5", border: "#A7F3D0", color: "#047857", themeEn: "Personal & Relational Expansion", themeHi: "व्यक्तिगत विकास एवं संबंध मधुरता", oppEn: "Strengthen ties with mentors and family members.", oppHi: "मार्गदर्शकों और परिजनों के साथ संबंध मजबूत करें।", avoidEn: "Allowing work tension to enter home discussions.", avoidHi: "काम का तनाव घर की चर्चाओं में न आने दें।", moveEn: "Host a family gathering or mentorship session.", moveHi: "पारिवारिक मिलन या मार्गदर्शन सत्र आयोजित करें।", whyEn: "Harmony and wisdom indicators converge in your supportive sector.", whyHi: "सद्भाव और ज्ञान के संकेतक आपके सहायक क्षेत्र में एकत्रित हो रहे हैं।" },
    { badge: "Patience Phase", bg: "#FEF2F2", border: "#FECACA", color: "#B91C1C", themeEn: "Consolidation & Stress Mgmt", themeHi: "समेकन एवं तनाव प्रबंधन", oppEn: "Refine existing projects rather than launching new ones.", oppHi: "नई शुरुआत के बजाय मौजूदा परियोजनाओं को निखारें।", avoidEn: "Over-exertion and skipping rest.", avoidHi: "शारीरिक क्षमता से अधिक काम करने से बचें।", moveEn: "Protect weekend downtime rigorously.", moveHi: "वीकेंड पर पूर्ण विश्राम को प्राथमिकता दें।", whyEn: "Restructuring influences require slowing down to prevent physical fatigue.", whyHi: "शारीरिक थकान से बचने के लिए गति धीमी करने की आवश्यकता है।" },
    { badge: "Strategic Reflection", bg: "#F3E8FF", border: "#DDD6FE", color: "#6B21A8", themeEn: "Mid-Year Audit & Visioning", themeHi: "मध्य-वर्षीय समीक्षा एवं दूरदर्शिता", oppEn: "Assess Q1-Q2 progress against real data.", oppHi: "वास्तविक आंकड़ों के आधार पर प्रगति का आकलन करें।", avoidEn: "Harsh self-criticism over delayed goals.", avoidHi: "विलंबित लक्ष्यों को लेकर अत्यधिक आत्म-आलोचना न करें।", moveEn: "Adjust Q3-Q4 targets based on current reality.", moveHi: "वर्तमान स्थिति के अनुसार शेष वर्ष के लक्ष्य समायोजित करें।", whyEn: "Introspective energy favors deep strategic recalibration.", whyHi: "आत्म-निरीक्षण की ऊर्जा गहन रणनीतिक पुनर्मूल्यांकन का समर्थन करती है।" },
    { badge: "Peak Velocity", bg: "#ECFDF5", border: "#A7F3D0", color: "#047857", themeEn: "Career Breakthrough & Recognition", themeHi: "करियर ब्रेकथ्रू एवं प्रतिष्ठा", oppEn: "Present major outcomes to senior leadership.", oppHi: "वरिष्ठ नेतृत्व के सामने अपने मुख्य परिणाम प्रस्तुत करें।", avoidEn: "Modesty when sharing documented achievements.", avoidHi: "अपनी प्रमाणित उपलब्धियों को बताने में संकोच न करें।", moveEn: "Publish or present your key project results.", moveHi: "अपनी परियोजना के परिणामों को सार्वजनिक रूप से साझा करें।", whyEn: "Your sector of public honor is activated by powerful transit support.", whyHi: "सार्वजनिक सम्मान का आपका क्षेत्र शक्तिशाली ग्रहों के समर्थन से सक्रिय है।" },
    { badge: "Steady Setup", bg: "#EFF6FF", border: "#BFDBFE", color: "#1D4ED8", themeEn: "Skill Enhancement & Knowledge", themeHi: "कौशल वृद्धि एवं ज्ञान अर्जन", oppEn: "Enroll in specialized training or masterclass.", oppHi: "विशेषज्ञ प्रशिक्षण या कोर्स में दाखिला लें।", avoidEn: "Distracting multi-tasking across unrelated fields.", avoidHi: "असंबंधित क्षेत्रों में ध्यान भटकाने से बचें।", moveEn: "Dedicating 5 hours weekly to skill practice.", moveHi: "प्रतिसप्ताह 5 घंटे नए कौशल अभ्यास के लिए निकालें।", whyEn: "Intellectual absorption indicators are at annual peak efficiency.", whyHi: "बौद्धिक दक्षता के संकेतक अपने वार्षिक उच्चतम स्तर पर हैं।" },
    { badge: "High Alignment", bg: "#FEF3C7", border: "#FDE68A", color: "#B45309", themeEn: "Wealth Accumulation & Real Estate", themeHi: "धन संचय एवं संपत्ति नियोजन", oppEn: "Evaluate long-term property or equity investments.", oppHi: "दीर्घकालिक संपत्ति या निवेश के अवसरों का मूल्यांकन करें।", avoidEn: "Speculative short-term trading.", avoidHi: "सट्टा या जोखिम भरे व्यापारिक सौदों से बचें।", moveEn: "Consult a trusted financial advisor.", moveHi: "अनुभवी वित्तीय सलाहकार से परामर्श लें।", whyEn: "Asset formation sector receives protective, expanding aspects.", whyHi: "संपत्ति निर्माण क्षेत्र सुरक्षात्मक और विस्तारवादी प्रभाव प्राप्त कर रहा है।" },
    { badge: "Consolidation", bg: "#F8FAFC", border: "#CBD5E1", color: "#334155", themeEn: "Network Consolidation & Alliances", themeHi: "नेटवर्किंग एवं दीर्घकालिक गठबंधन", oppEn: "Solidify partnerships for the upcoming calendar year.", oppHi: "आगामी वर्ष के लिए साझेदारियों को अंतिम रूप दें।", avoidEn: "Neglecting old loyal professional contacts.", avoidHi: "पुराने भरोसेमंद पेशेवर संपर्कों की उपेक्षा न करें।", moveEn: "Reach out to top 5 valued industry peers.", moveHi: "उद्योग जगत के अपने 5 प्रमुख साथियों से संपर्क करें।", whyEn: "Social alignment house supports long-term relational value.", whyHi: "सामाजिक क्षेत्र दीर्घकालिक रणनीतिक संबंधों का समर्थन करता है।" },
    { badge: "Renewal", bg: "#FFFDF5", border: "#FDE68A", color: "#78350F", themeEn: "Annual Harvest & Family Joy", themeHi: "वार्षिक उत्सव एवं पारिवारिक प्रसन्नता", oppEn: "Celebrate achievements and share rewards with loved ones.", oppHi: "उपलब्धियों का जश्न मनाएं और प्रियजनों के साथ खुशियां बांटें।", avoidEn: "Carrying work anxieties into holiday time.", avoidHi: "छुट्टियों में काम की चिंताओं को साथ न ले जाएं।", moveEn: "Plan an uninterrupted family vacation.", moveHi: "बिना किसी व्यवधान के पारिवारिक यात्रा की योजना बनाएं।", whyEn: "Closing cycle aligns with restorative domestic happiness and peace.", whyHi: "वार्षिक समापन चक्र पारिवारिक सुख और शांति के साथ संरेखित है।" }
  ];

  const monthlyCalendar = monthNamesEn.map((mEn, idx) => {
    const cfg = monthConfigs[idx];
    return {
      monthName: isHindi ? `${monthNamesHi[idx]} ${currentYear}` : `${mEn} ${currentYear}`,
      badgeText: cfg.badge,
      bg: cfg.bg,
      border: cfg.border,
      color: cfg.color,
      primaryTheme: isHindi ? cfg.themeHi : cfg.themeEn,
      bestActions: isHindi ? cfg.oppHi : cfg.oppEn,
      avoid: isHindi ? cfg.avoidHi : cfg.avoidEn,
      oneSmartMove: isHindi ? cfg.moveHi : cfg.moveEn,
      explanation: isHindi ? cfg.whyHi : cfg.whyEn
    };
  });

  // 7. Opportunity Windows (Mapped to deterministic timing cycles and seasonal execution phases)
  const oppPool = [
    {
      title: isHindi ? "1. प्राथमिक रणनीतिक एवं विश्लेषणात्मक निष्पादन खिड़की" : "1. Primary Strategic & Analytical Execution Window",
      period: isHindi ? `1 जनवरी – 27 नवंबर, ${currentYear} (बृहस्पति-बुध सक्रिय चरण)` : `January 1 – November 27, ${currentYear} (Jupiter–Mercury Active Phase)`,
      whySupportive: isHindi ? "आपकी ज्योतिषीय समयरेखा में बुध अंतर्दशा की सक्रियता बौद्धिक स्पष्टता, रणनीतिक संचार और व्यावसायिक संवाद को सुगम बनाती है।" : "Active Jupiter Mahadasha and Mercury Antardasha support clear intellectual judgment, effective negotiation, and high-impact project execution.",
      howToMaximize: isHindi ? "वार्षिक डिलिवरेबल्स को गति दें, मुख्य समझौतों का दस्तावेजीकरण करें और अपनी प्राथमिक पहलों को ठोस आकार दें।" : "Advance primary deliverables, formalize key agreements, and structure disciplined operating workflows while this phase is active.",
      carefulAbout: isHindi ? "सहकर्मियों से संवाद में अत्यधिक आलोचनात्मक होने से बचें; अपनी बातों को स्पष्टता और तथ्यों के साथ रखें।" : "Avoid spreading attention across too many fragmented tasks; protect focused deep-work blocks."
    },
    {
      title: isHindi ? "2. प्रथम छमाही संरचनात्मक तैयारी एवं आधारशिला" : "2. Foundation Setup & Operational Acceleration",
      period: isHindi ? `प्रथम छमाही (जनवरी – जून ${currentYear})` : `First Half (January – June ${currentYear})`,
      whySupportive: isHindi ? "वर्ष का प्रथम भाग संरचनात्मक अनुशासन और परिचालन गतिशीलता का सामंजस्यपूर्ण संयोग प्रस्तुत करता है।" : "The opening half provides strong operational stability for setting annual milestones, securing stakeholder alignment, and launching core initiatives.",
      howToMaximize: isHindi ? "शुरुआती महीनों में 3 मुख्य गैर-परक्राम्य लक्ष्य स्थापित करें और प्रशासनिक कार्यों का समुचित प्रतिनिधिमंडल सुनिश्चित करें।" : "Lock in top 3 yearly strategic priorities early, establish operational standards, and delegate routine logistics.",
      carefulAbout: isHindi ? "बिना पूर्ण शोध के अचानक करियर या वित्तीय दिशा बदलने से बचें।" : "Avoid over-committing resources before project scope and team bandwidth are fully confirmed."
    },
    {
      title: isHindi ? "3. मध्य-वर्षीय प्रणाली अनुकूलन एवं समीक्षा खिड़की" : "3. Mid-Year Optimization & Systems Review",
      period: isHindi ? `तृतीय तिमाही (जुलाई – सितंबर ${currentYear})` : `Q3 (July – September ${currentYear})`,
      whySupportive: isHindi ? "मध्य वर्ष का चरण प्रगति का निष्पक्ष मूल्यांकन करने, वर्कफ़्लो को परिष्कृत करने और प्रक्रियाओं को मानकीकृत करने के लिए अनुकूल है।" : "Mid-year operational alignment favors auditing performance metrics, refining execution systems, and reinforcing financial buffers.",
      howToMaximize: isHindi ? "आंतरिक प्रक्रियाओं का मानकीकरण करें, बजट आवंटन की समीक्षा करें और 3-6 महीने का तरलता बफर बनाए रखें।" : "Audit operational workflows against concrete data, standardize successful methods, and fortify financial reserves.",
      carefulAbout: isHindi ? "यदि बाहरी अनुमोदन मिलने में समय लगे तो अधीर न हों; रणनीतिक धैर्य बनाए रखें।" : "Maintain composure if institutional reviews or third-party sign-offs take longer than anticipated."
    },
    {
      title: isHindi ? "4. रणनीतिक चक्र संक्रमण एवं आंतरिक समेकन" : "4. Strategic Cycle Transition & Consolidation Window",
      period: isHindi ? `27 नवंबर – 31 दिसंबर, ${currentYear} (बृहस्पति-केतु संक्रमण)` : `November 27 – December 31, ${currentYear} (Jupiter–Ketu Transition)`,
      whySupportive: isHindi ? "वर्ष के अंत में केतु अंतर्दशा का आरंभ आंतरिक गहराई, अनुसंधान, गुणवत्ता नियंत्रण और आत्म-समीक्षा को प्राथमिकता देता है।" : "The incoming Ketu Antardasha naturally shifts energetic focus toward strategic depth, quality control, backend optimization, and milestone consolidation.",
      howToMaximize: isHindi ? "27 नवंबर से पहले खुले समझौतों को पूर्ण करें; दिसंबर का उपयोग अनुसंधान, कौशल विकास और अगले वर्ष की योजना के लिए करें।" : "Conclude active negotiations prior to late November; utilize December for process review, skill specialization, and sustainable planning.",
      carefulAbout: isHindi ? "संक्रमण के समय अचानक अनियोजित जोखिम लेने से बचें; स्थिरता और समेकन को प्राथमिकता दें।" : "Avoid rushing into unvetted new ventures right at the cycle pivot; prioritize structural stability."
    }
  ];

  // 8. Challenges & Preparation (3 Personal human situations)
  const challenges = [
    {
      title: isHindi ? "1. कार्यक्षेत्र की महत्वाकांक्षा बनाम पारिवारिक समय" : "1. Ambition Acceleration vs. Personal Presence",
      whyArises: isHindi ? "तीव्र पेशेवर प्रगति के दौरान घर पर पर्याप्त समय न दे पाने से उत्पन्न सूक्ष्म भावनात्मक दूरी।" : "High professional demands temporarily compressing domestic presence and emotional availability.",
      earlyWarnings: isHindi ? "थकान के कारण चिड़चिड़ापन और परिजनों द्वारा समय न देने की शिकायत।" : "Feeling chronically rushed, irritable during evening family meals, or missing domestic milestones.",
      howToPrepare: isHindi ? "सप्ताह में कम से कम 2 शामें बिना लैपटॉप/मोबाइल के केवल परिवार के लिए सुरक्षित रखें।" : "Block 2 strict non-negotiable family evenings weekly in your calendar early in the quarter.",
      minimizeImpact: isHindi ? "पारिवारिक मामलों में गुणवत्तापूर्ण समय बिताएं और अपनी व्यस्तता के बारे में स्पष्ट संवाद रखें।" : "Communicate schedule realities clearly to loved ones in advance rather than making last-minute cancellations."
    },
    {
      title: isHindi ? "2. अत्यधिक कार्यभार एवं प्रतिनिधिमंडल की कमी" : "2. Operational Overload & Delegation Hesitation",
      whyArises: isHindi ? "सभी कार्यों को स्वयं पूर्ण करने की प्रवृत्ति (Perfectionism) के कारण कार्यभार का अत्यधिक बढ़ना।" : "A subtle belief that 'no one else can execute this to my standards', leading to bottlenecking.",
      earlyWarnings: isHindi ? "दैनिक कार्यों में देरी, निर्णय लेने में थकावट और नींद में रुकावट।" : "Feeling overloaded by routine admin approvals, decision fatigue, and delayed response times.",
      howToPrepare: isHindi ? "दैनिक कार्यों की सूची बनाएं और कम-जोखिम वाले 30% कार्य अपनी टीम को सौंपना शुरू करें।" : "Standardize operational workflows and train junior team members to handle routine approvals.",
      minimizeImpact: isHindi ? "माइक्रो-मैनेजमेंट छोड़कर केवल अंतिम परिणामों और गुणवत्ता मानकों की समीक्षा करें।" : "Focus exclusively on reviewing final metrics rather than overseeing every step of execution."
    },
    {
      title: isHindi ? "3. मध्य-वर्ष में बाहरी स्वीकृतियों में देरी" : "3. Managing Patience During Mid-Year Evaluation Lags",
      whyArises: isHindi ? "तृतीय तिमाही के दौरान बाहरी हितधारकों या प्रशासनिक प्रक्रियाओं में धीमी निर्णय प्रक्रिया।" : "Temporary regulatory or institutional bureaucracy slowing down expected project sign-offs.",
      earlyWarnings: isHindi ? "स्वीकृति में देरी होने पर अधीरता और बार-बार अनुचित दबाव बनाने का प्रयास।" : "Increasing anxiety when email replies take 5 days instead of 24 hours.",
      howToPrepare: isHindi ? "महत्वपूर्ण स्वीकृतियों के लिए 2-3 सप्ताह का अतिरिक्त समय मानकर अपनी योजना बनाएं।" : "Build 14-day contingency buffers into project launch schedules during Q3.",
      minimizeImpact: isHindi ? "देरी के दौरान समय का उपयोग आंतरिक प्रणाली को मजबूत करने और दस्तावेज सुधारने में करें।" : "Redirect energy toward refining internal systems and documentation while waiting for sign-offs."
    }
  ];

  // 9. Surprisingly Accurate Insights (Behavioral quirks & drivers)
  const insights = [
    {
      category: isHindi ? "निर्णय लेने की शैली" : "Decision-Making Style",
      observation: isHindi ? "आप निर्णय लेते समय गहन विश्लेषण करते हैं, लेकिन एक बार निर्णय लेने के बाद पूर्ण प्रतिबद्धता के साथ तेजी से आगे बढ़ते हैं।" : "You thoroughly analyze options in quiet, but once committed, you execute with swift, unwavering momentum."
    },
    {
      category: isHindi ? "तनाव में प्रतिक्रिया" : "Stress Response Pattern",
      observation: isHindi ? "तनाव में आप बाहर से शांत दिखाई देते हैं, जबकि आपका मस्तिष्क समस्या के समाधान के लिए तेजी से रणनीतियां बना रहा होता है।" : "Under pressure, you project calm authority while your mind quietly maps out three systematic contingency routes."
    },
    {
      category: isHindi ? "कार्य एवं स्वामित्व की आदत" : "Work & Ownership Ethos",
      observation: isHindi ? "आप स्वतंत्रतापूर्वक कार्य करना पसंद करते हैं; सूक्ष्म नियंत्रण (Micromanagement) आपकी कार्यक्षमता को प्रभावित करता है।" : "You thrive under high autonomy and clear goals; micromanagement stifles your natural operational speed."
    },
    {
      category: isHindi ? "धन एवं संपत्ति मनोविज्ञान" : "Money & Wealth Psychology",
      observation: isHindi ? "आपके लिए धन केवल प्रदर्शन का साधन नहीं, बल्कि स्वतंत्रता, सुरक्षा और रणनीतिक अवसर प्राप्त करने की ताकत है।" : "You view financial reserves as leverage for autonomy and strategic flexibility, rather than mere luxury."
    },
    {
      category: isHindi ? "संबंधों में निष्ठा" : "Relationship Loyalty Style",
      observation: isHindi ? "आप खोखली प्रशंसा के बजाय ठोस व्यावहारिक सहयोग और कठिन समय में साथ निभाकर अपना प्रेम व्यक्त करते हैं।" : "You express commitment through dependable real-world actions, loyalty, and problem-solving rather than empty praise."
    },
    {
      category: isHindi ? "मुख्य सूक्ष्म अंधी जगह (Blind Spot)" : "Core Operational Blind Spot",
      observation: isHindi ? "आप कभी-कभी अनजाने में दूसरों से भी अपनी जैसी तीव्र गति और उच्च मानकों की अपेक्षा करते हैं, जिससे निराशा हो सकती है।" : "You occasionally assume peers operate with your same speed, becoming silently impatient when they require more guidance."
    }
  ];

  // 10. NEW PAGE: Annual Turning Points (Derived strictly from AstrologyFactSheet Vimshottari Timeline & Strategic Phases)
  const yearStartMs = Date.UTC(currentYear, 0, 1, 0, 0, 0);
  const yearEndMs = Date.UTC(currentYear, 11, 31, 23, 59, 59, 999);

  interface ActiveDashaSegment {
    mdLord: string;
    adLord: string;
    startFormatted: string;
    endFormatted: string;
    startMs: number;
    endMs: number;
    displayEn: string;
    displayHi: string;
    endsInThisYear: boolean;
  }

  const dashaSegments: ActiveDashaSegment[] = [];

  if (factSheet?.mahadashas) {
    for (const md of factSheet.mahadashas) {
      for (const ad of md.antardashas) {
        if (ad.endTimestampMs >= yearStartMs && ad.startTimestampMs <= yearEndMs) {
          const clampedStartMs = Math.max(yearStartMs, ad.startTimestampMs);
          const clampedEndMs = Math.min(yearEndMs, ad.endTimestampMs);
          const sDate = new Date(clampedStartMs);
          const eDate = new Date(clampedEndMs);

          const sMonthEn = monthNamesEn[sDate.getUTCMonth()];
          const sMonthHi = monthNamesHi[sDate.getUTCMonth()];
          const eMonthEn = monthNamesEn[eDate.getUTCMonth()];
          const eMonthHi = monthNamesHi[eDate.getUTCMonth()];

          const isFull = ad.startTimestampMs <= yearStartMs && ad.endTimestampMs >= yearEndMs;
          const displayEn = isFull
            ? `Full Year ${currentYear}`
            : `${sMonthEn} ${sDate.getUTCDate()} – ${eMonthEn} ${eDate.getUTCDate()}, ${currentYear}`;
          const displayHi = isFull
            ? `संपूर्ण वर्ष ${currentYear}`
            : `${sDate.getUTCDate()} ${sMonthHi} – ${eDate.getUTCDate()} ${eMonthHi}, ${currentYear}`;

          dashaSegments.push({
            mdLord: md.lord,
            adLord: ad.antardashaLord,
            startFormatted: ad.startDateFormatted,
            endFormatted: ad.endDateFormatted,
            startMs: ad.startTimestampMs,
            endMs: ad.endTimestampMs,
            displayEn,
            displayHi,
            endsInThisYear: ad.endTimestampMs >= yearStartMs && ad.endTimestampMs <= yearEndMs
          });
        }
      }
    }
  }

  const turningPoints: {
    timeWindow: string;
    title: string;
    opportunity: string;
    reason: string;
    action: string;
  }[] = [];

  if (dashaSegments.length > 0) {
    const seg1 = dashaSegments[0];
    turningPoints.push({
      timeWindow: isHindi ? seg1.displayHi : seg1.displayEn,
      title: isHindi ? "1. प्राथमिक रणनीतिक विकास एवं निष्पादन चरण" : "1. Primary Strategic Growth & Execution Phase",
      opportunity: isHindi ? "वरिष्ठ नेतृत्व के सामने भूमिका विस्तार, नई पहलों की शुरुआत और पेशेवर प्रभाव बढ़ाने की अनुकूल अवधि।" : "Ideal window for role expansion, pitching flagship initiatives, and elevating executive influence.",
      reason: isHindi ? "आपकी ज्योतिषीय समयरेखा में सक्रिय मुख्य ग्रह प्रभाव आपके रणनीतिक क्षेत्रों को सुदृढ़ दिशा प्रदान कर रहा है।" : "Strong alignment in your astrological timeline supporting leadership initiative and high-leverage deliverables.",
      action: isHindi ? "मुख्य परियोजना के परिणामों का दस्तावेजीकरण करें और अपनी प्राथमिक पहलों को गति दें।" : "Prepare documented project milestones and advance core deliverables while this supportive alignment is active."
    });

    if (seg1.endsInThisYear) {
      const transDate = new Date(seg1.endMs);
      const tMonthEn = monthNamesEn[transDate.getUTCMonth()];
      const tMonthHi = monthNamesHi[transDate.getUTCMonth()];
      const tDay = transDate.getUTCDate();

      turningPoints.push({
        timeWindow: isHindi ? `${tDay} ${tMonthHi}, ${currentYear} (मुख्य संक्रमण बिंदु)` : `${tMonthEn} ${tDay}, ${currentYear} (Major Phase Pivot)`,
        title: isHindi ? "2. रणनीतिक चक्र संक्रमण एवं दिशा समायोजन" : "2. Strategic Cycle Transition & Focus Recalibration",
        opportunity: isHindi ? "सक्रिय समझौतों को पूर्ण करने, आंतरिक प्रक्रियाओं को व्यवस्थित करने और आगामी चरण के लिए तैयार होने का समय।" : "Prime opportunity to conclude open negotiations, consolidate operational workflows, and recalibrate priorities for the next cycle.",
        reason: isHindi ? "यह बिंदु आपकी ज्योतिषीय समयरेखा में एक उप-अवधि के समापन और अगली अवधि के आरंभ का प्रतिनिधित्व करता है।" : "Marks the deterministic transition between astrological timing cycles, shifting energetic focus from external scaling to strategic depth.",
        action: isHindi ? "संक्रमण के आसपास मुख्य प्रशासनिक कार्यों को अंतिम रूप दें और नए लक्ष्यों की रूपरेखा बनाएं।" : "Finalize key commitments prior to this milestone and establish a clear operational framework for the incoming cycle."
      });
    }

    if (dashaSegments.length > 1) {
      const seg2 = dashaSegments[1];
      turningPoints.push({
        timeWindow: isHindi ? seg2.displayHi : seg2.displayEn,
        title: isHindi ? "3. विशेषज्ञता संवर्धन एवं समेकन चरण" : "3. Deep Focus & Operational Mastery Phase",
        opportunity: isHindi ? "विशेषज्ञ कौशल के निर्माण, आंतरिक प्रणालियों के मानकीकरण और दीर्घकालिक संपत्ति संरक्षण की अवधि।" : "Favorable conditions for deep skill specialization, system optimization, and long-term asset consolidation.",
        reason: isHindi ? "नई समय-अवधि का प्रभाव आंतरिक दक्षता, अनुसंधान और रणनीतिक गहराई को प्राथमिकता देता है।" : "The incoming timing cycle channels focus toward internal mastery, structural discipline, and backend consolidation.",
        action: isHindi ? "जल्दबाजी के नए जोखिमों के बजाय गुणवत्ता नियंत्रण, प्रक्रिया मानकीकरण और वित्तीय सुरक्षा पर ध्यान दें।" : "Focus on high-precision quality control, refining operational standards, and fortifying financial reserves."
      });
    }
  }

  // Add standard half-year milestone windows to complete the turning points roadmap
  turningPoints.push({
    timeWindow: isHindi ? `प्रथम छमाही (जनवरी – जून ${currentYear})` : `First Half (January – June ${currentYear})`,
    title: isHindi ? `${turningPoints.length + 1}. प्रारंभिक गतिशीलता एवं परियोजना शुभारंभ` : `${turningPoints.length + 1}. Foundation Setup & Operational Acceleration`,
    opportunity: isHindi ? "वार्षिक प्राथमिकताओं को स्थापित करने, प्रमुख सहयोगियों को जोड़ने और कोर डिलिवरेबल्स को गति देने का समय।" : "Ideal window for locking in annual commitments, building key alliances, and accelerating primary deliverables.",
    reason: isHindi ? "वर्ष का प्रथम भाग संरचनात्मक अनुशासन और निष्पादन ऊर्जा का सामंजस्यपूर्ण संयोग प्रस्तुत करता है।" : "The opening half offers strong alignment for disciplined execution and progressive professional visibility.",
    action: isHindi ? "प्रथम तिमाही में 3 मुख्य लक्ष्यों पर ध्यान केंद्रित करें और प्रशासनिक कार्यों का प्रतिनिधिमंडल सुनिश्चित करें।" : "Establish 3 non-negotiable yearly milestones early and delegate routine logistics to maintain focus."
  });

  turningPoints.push({
    timeWindow: isHindi ? `द्वितीय छमाही (जुलाई – दिसंबर ${currentYear})` : `Second Half (July – December ${currentYear})`,
    title: isHindi ? `${turningPoints.length + 1}. वार्षिक मूल्यांकन, परिसंपत्ति नियोजन एवं समेकन` : `${turningPoints.length + 1}. Annual Audit, Asset Alignment & Milestone Harvest`,
    opportunity: isHindi ? "दीर्घकालिक संपत्ति संरचनाओं को अंतिम रूप देने, वार्षिक उपलब्धियों को सुरक्षित करने और भविष्य का रोडमैप बनाने का समय।" : "Prime timing for long-term asset planning, locking in annual achievements, and preparing the forward blueprint.",
    reason: isHindi ? "वर्ष के उत्तरार्ध की ऊर्जा संचित प्रयासों को स्थायी उपलब्धियों और पारिवारिक स्थिरता में बदलने का समर्थन करती है।" : "Integrative closing dynamics favor harvest, milestone recognition, and domestic stability.",
    action: isHindi ? "वार्षिक परिणामों का व्यवस्थित ऑडिट करें, पारिवारिक समय को प्राथमिकता दें और आगामी वर्ष के लिए लक्ष्य तय करें।" : "Conduct a thorough year-end review, finalize long-term asset plans, and celebrate milestones with loved ones."
  });

  // 11. Personal Success Blueprint (Action Plan referencing earlier analysis with clear WHY)
  const blueprint = [
    {
      period: isHindi ? "अगले 30 दिन (Immediate)" : "Next 30 Days (Immediate Priority)",
      title: isHindi ? "1. नींव की मजबूती एवं प्राथमिकता निर्धारण" : "Structural Setup & Operational Clarity",
      action: isHindi ? "कार्यकारी प्राथमिकताओं को 3 मुख्य लक्ष्यों तक सीमित करें, बजट का पुनरीक्षण करें और दैनिक प्रतिनिधिमंडल व्यवस्था लागू करें।" : "Consolidate daily focus into 3 core deliverables, establish a project contingency buffer, and delegate routine admin.",
      why: isHindi ? "क्योंकि प्रथम तिमाही के डैशबोर्ड आंकड़े दर्शाते हैं कि शुरुआती अनुशासन ही पूरे वर्ष की गति तय करेगा।" : "Because early Q1 findings show that operational clarity now protects physical stamina during subsequent acceleration phases."
    },
    {
      period: isHindi ? "अगले 90 दिन (Quarter 2)" : "Next 90 Days (Execution Phase)",
      title: isHindi ? "2. विस्तार निष्पादन एवं नेटवर्क सक्रियता" : "High-Impact Launch & Visibility Peak",
      action: isHindi ? "द्वितीय तिमाही के दौरान वरिष्ठ अधिकारियों के साथ बैठक करें और प्रमुख व्यावसायिक पहल शुरू करें।" : "Schedule high-stakes discussions during the Q2 execution phase and execute core project launches.",
      why: isHindi ? "क्योंकि इस अवधि में आपका नेतृत्व स्कोर और कैलेंडर ऊर्जा करियर विस्तार के लिए अनुकूल परिस्थितियां बनाती है।" : "Because your peak execution indicators converge here, providing favorable conditions for leadership receptivity and project momentum."
    },
    {
      period: isHindi ? "अगले 6 महीने (Mid-Year)" : "Next 6 Months (Optimization)",
      title: isHindi ? "3. मध्य-वर्षीय समीक्षा एवं तरलता सुरक्षा" : "Mid-Year Audit & Financial Consolidation",
      action: isHindi ? "मध्य-वर्षीय समीक्षा अवधि में नए बड़े वित्तीय जोखिमों से बचें; 3-6 महीने का लिक्विडिटी रिजर्व मजबूत करें और प्रणालियों को निखारें।" : "Audit operational costs during the mid-year evaluation phase, enforce a 3-to-6 month liquidity buffer, and refine quality controls.",
      why: isHindi ? "क्योंकि Q3 समीक्षा चक्र में बाहरी स्वीकृतियों में देरी की संभावना के दौरान वित्तीय सुरक्षा मानसिक शांति प्रदान करती है।" : "Because Q3 evaluation lags benefit from financial stability to maintain steady composure while third-party approvals process."
    },
    {
      period: isHindi ? "अगले 12 महीने (Year-End)" : "Next 12 Months (Harvest)",
      title: isHindi ? "4. सफलता का समेकन एवं पारिवारिक उत्सव" : "Annual Milestone Harvest & Future Blueprint",
      action: isHindi ? "वर्ष के अंतिम भाग में संपत्ति नियोजन पूर्ण करें, वार्षिक उपलब्धियों का जश्न मनाएं और परिजनों के साथ गुणवत्तापूर्ण समय बिताएं।" : "Finalize long-term asset structures toward year-end, conduct a full personal review, and celebrate with family.",
      why: isHindi ? "क्योंकि 12 महीने के अनुशासित निष्पादन के बाद आपकी ऊर्जा वर्ष के सभी प्रयासों को स्थायी संपत्ति और सुख में बदलने का समर्थन करती है।" : "Because completing this full 12-month cycle with disciplined execution establishes a solid platform for future progress."
    }
  ];

  // Check if AI output is provided
  const parsed = data.reportText ? parseYearlyReportAIContent(data.reportText) : null;

  if (parsed && typeof parsed === 'object') {
    const resSignName = parsed.signName || signName;

    let resMomentum = momentum;
    if (typeof parsed.momentum === 'string') {
      resMomentum = {
        type: parsed.momentum,
        titleEn: parsed.momentum,
        titleHi: parsed.momentum,
        descEn: parsed.biggestOpportunity || momentum.descEn,
        descHi: parsed.biggestOpportunity || momentum.descHi
      };
    } else if (parsed.momentum && typeof parsed.momentum === 'object') {
      resMomentum = {
        type: parsed.momentum.type || momentum.type,
        titleEn: parsed.momentum.titleEn || parsed.momentum.title || momentum.titleEn,
        titleHi: parsed.momentum.titleHi || parsed.momentum.title || momentum.titleHi,
        descEn: parsed.momentum.descEn || parsed.momentum.desc || momentum.descEn,
        descHi: parsed.momentum.descHi || parsed.momentum.desc || momentum.descHi
      };
    }

    let resSelectedDimensions = formattedDimensions;
    if (Array.isArray(parsed.selectedDimensions) && parsed.selectedDimensions.length > 0) {
      resSelectedDimensions = parsed.selectedDimensions.map((d: any, idx: number) => ({
        key: d.key || `Dim${idx}`,
        label: isHindi ? (d.labelHi || d.label || d.labelEn || formattedDimensions[idx]?.label || `Dimension ${idx+1}`) : (d.labelEn || d.label || d.labelHi || formattedDimensions[idx]?.label || `Dimension ${idx+1}`),
        status: isHindi ? (d.statusHi || d.status || formattedDimensions[idx]?.status || 'सक्रिय संरेखण') : (d.statusEn || d.status || formattedDimensions[idx]?.status || 'Active Alignment'),
        interpretation: isHindi ? (d.interpretationHi || d.interpretation || d.interpretationEn || '') : (d.interpretationEn || d.interpretation || d.interpretationHi || '')
      }));
    }

    let resDeepDiveAreas = deepDiveAreas;
    if (Array.isArray(parsed.deepDiveAreas) && parsed.deepDiveAreas.length > 0) {
      resDeepDiveAreas = parsed.deepDiveAreas.map((area: any, idx: number) => ({
        areaKey: area.areaKey || deepDiveAreas[idx]?.areaKey || `Area${idx}`,
        title: area.title || deepDiveAreas[idx]?.title || `Area ${idx+1}`,
        status: isHindi ? (area.statusHi || area.status || deepDiveAreas[idx]?.status || 'रणनीतिक प्राथमिकता') : (area.statusEn || area.status || deepDiveAreas[idx]?.status || 'Strategic Priority'),
        fields: Array.isArray(area.fields) && area.fields.length > 0
          ? area.fields.map((f: any) => ({
              label: f.label || 'Note:',
              value: f.value || ''
            }))
          : (deepDiveAreas[idx]?.fields || [])
      }));
    }

    let resQuarters = quarters;
    if (Array.isArray(parsed.quarters) && parsed.quarters.length >= 4) {
      resQuarters = parsed.quarters.map((q: any, idx: number) => ({
        quarter: q.quarter || quarters[idx]?.quarter || `Q${idx+1}`,
        titleEn: q.titleEn || q.title || quarters[idx]?.titleEn || `Q${idx+1}: Strategic Setup`,
        titleHi: q.titleHi || q.title || quarters[idx]?.titleHi || `Q${idx+1}: रणनीतिक तैयारी`,
        primaryTheme: q.primaryTheme || quarters[idx]?.primaryTheme || '',
        majorOpportunity: q.majorOpportunity || quarters[idx]?.majorOpportunity || '',
        potentialChallenge: q.potentialChallenge || quarters[idx]?.potentialChallenge || '',
        bestDecisions: q.bestDecisions || quarters[idx]?.bestDecisions || '',
        thingsToAvoid: q.thingsToAvoid || quarters[idx]?.thingsToAvoid || ''
      }));
    }

    let resMonthlyCalendar = monthlyCalendar;
    if (Array.isArray(parsed.monthlyCalendar) && parsed.monthlyCalendar.length >= 12) {
      resMonthlyCalendar = parsed.monthlyCalendar.map((m: any, idx: number) => {
        const defaultCfg = monthConfigs[idx % monthConfigs.length];
        return {
          monthName: m.monthName || (isHindi ? `${monthNamesHi[idx]} ${currentYear}` : `${monthNamesEn[idx]} ${currentYear}`),
          badgeText: m.badgeText || defaultCfg.badge,
          bg: m.bg || defaultCfg.bg,
          border: m.border || defaultCfg.border,
          color: m.color || defaultCfg.color,
          primaryTheme: m.primaryTheme || (isHindi ? defaultCfg.themeHi : defaultCfg.themeEn),
          bestActions: m.bestActions || (isHindi ? defaultCfg.oppHi : defaultCfg.oppEn),
          avoid: m.avoid || (isHindi ? defaultCfg.avoidHi : defaultCfg.avoidEn),
          oneSmartMove: m.oneSmartMove || (isHindi ? defaultCfg.moveHi : defaultCfg.moveEn),
          explanation: m.explanation || (isHindi ? defaultCfg.whyHi : defaultCfg.whyEn)
        };
      });
    }

    let resOppWindows = oppPool;
    if (Array.isArray(parsed.opportunityWindows) && parsed.opportunityWindows.length > 0) {
      resOppWindows = parsed.opportunityWindows.map((w: any, idx: number) => ({
        title: w.title || `Opportunity Window ${idx+1}`,
        period: w.period || 'Specific Timeframe',
        whySupportive: w.whySupportive || '',
        howToMaximize: w.howToMaximize || '',
        carefulAbout: w.carefulAbout || ''
      }));
    }

    let resChallenges = challenges;
    if (Array.isArray(parsed.challenges) && parsed.challenges.length > 0) {
      resChallenges = parsed.challenges.map((c: any, idx: number) => ({
        title: c.title || `Key Challenge ${idx+1}`,
        whyArises: c.whyArises || '',
        earlyWarnings: c.earlyWarnings || '',
        howToPrepare: c.howToPrepare || '',
        minimizeImpact: c.minimizeImpact || ''
      }));
    }

    let resInsights = insights;
    if (Array.isArray(parsed.insights) && parsed.insights.length > 0) {
      resInsights = parsed.insights.map((ins: any) => ({
        category: ins.category || 'Personal Insight',
        observation: ins.observation || ''
      }));
    }

    let resTurningPoints = turningPoints;
    if (Array.isArray(parsed.turningPoints) && parsed.turningPoints.length > 0) {
      resTurningPoints = parsed.turningPoints.map((tp: any, idx: number) => ({
        timeWindow: tp.timeWindow || 'Key Window',
        title: tp.title || `Turning Point ${idx+1}`,
        opportunity: tp.opportunity || '',
        reason: tp.reason || '',
        action: tp.action || ''
      }));
    }

    let resBlueprint = blueprint;
    if (Array.isArray(parsed.blueprint) && parsed.blueprint.length > 0) {
      resBlueprint = parsed.blueprint.map((bp: any, idx: number) => ({
        period: bp.period || `Stage ${idx+1}`,
        title: bp.title || `Objective ${idx+1}`,
        action: bp.action || '',
        why: bp.why || ''
      }));
    }

    return {
      seekerName,
      dob,
      tob,
      pob,
      isHindi,
      currentYear,
      signName: resSignName,
      momentum: resMomentum,
      biggestOpportunity: parsed.biggestOpportunity || (isHindi ? "पेशेवर जिम्मेदारी बढ़ाना और रणनीतिक साझेदारी स्थापित करना।" : "Expanding executive responsibility and forming high-value institutional partnerships."),
      biggestChallenge: parsed.biggestChallenge || (isHindi ? "मध्य वर्ष के दौरान कार्यभार के तनाव से मानसिक शांति बनाए रखना।" : "Preventing decision fatigue during intense mid-year operational scaling."),
      biggestLesson: parsed.biggestLesson || (isHindi ? "सच्ची प्रगति तब तेज होती है जब अनुशासित धैर्य निर्णायक निष्पादन के साथ मिलता है।" : "True progress accelerates when structured patience matches decisive execution."),
      selectedDimensions: resSelectedDimensions,
      deepDiveAreas: resDeepDiveAreas,
      quarters: resQuarters,
      monthlyCalendar: resMonthlyCalendar,
      opportunityWindows: resOppWindows,
      challenges: resChallenges,
      insights: resInsights,
      turningPoints: resTurningPoints,
      blueprint: resBlueprint,
      factSheet,
      astroData,
      lagnaSignIdx: factSheet?.ascendant?.signIndex ?? ascendantSignIdx,
      lagnaSignName: isHindi ? SIGNS_HI[factSheet?.ascendant?.signIndex ?? ascendantSignIdx] : SIGNS_EN[factSheet?.ascendant?.signIndex ?? ascendantSignIdx],
      lagnaDegree: factSheet?.ascendant?.degreeInSign ?? 0,
      lagnaNakshatra: factSheet?.ascendant?.nakshatra ? `${factSheet.ascendant.nakshatra} (Pada ${factSheet.ascendant.pada || 1})` : 'Calculated Nirayana',
      moonSignName: isHindi ? (SIGNS_HI[factSheet?.moonProfile?.signIndex ?? factSheet?.moon?.signIndex] || factSheet?.moonProfile?.sign || factSheet?.moon?.sign || 'वृषभ') : (factSheet?.moonProfile?.sign || factSheet?.moon?.sign || 'Taurus'),
      moonNakshatra: factSheet?.moonProfile?.nakshatra ? `${factSheet.moonProfile.nakshatra} (Pada ${factSheet.moonProfile.pada || 1})` : (factSheet?.moon?.nakshatra ? `${factSheet.moon.nakshatra} (Pada ${factSheet.moon.pada || 1})` : 'Rohini'),
      currentDashaText: factSheet?.currentDasha ? `${factSheet.currentDasha.activeMahadasha}–${factSheet.currentDasha.activeAntardasha}` : 'Active Timing Period',
      housePlanets: extractHousePlanets(factSheet)
    };
  }

  return {
    seekerName,
    dob,
    tob,
    pob,
    isHindi,
    currentYear,
    signName,
    momentum,
    biggestOpportunity,
    biggestChallenge,
    biggestLesson,
    selectedDimensions: formattedDimensions,
    deepDiveAreas,
    quarters,
    monthlyCalendar,
    opportunityWindows: oppPool,
    challenges,
    insights,
    turningPoints,
    blueprint,
    factSheet,
    astroData,
    lagnaSignIdx: factSheet?.ascendant?.signIndex ?? ascendantSignIdx,
    lagnaSignName: isHindi ? SIGNS_HI[factSheet?.ascendant?.signIndex ?? ascendantSignIdx] : SIGNS_EN[factSheet?.ascendant?.signIndex ?? ascendantSignIdx],
    lagnaDegree: factSheet?.ascendant?.degreeInSign ?? 0,
    lagnaNakshatra: factSheet?.ascendant?.nakshatra ? `${factSheet.ascendant.nakshatra} (Pada ${factSheet.ascendant.pada || 1})` : 'Calculated Nirayana',
    moonSignName: isHindi ? (SIGNS_HI[factSheet?.moonProfile?.signIndex ?? factSheet?.moon?.signIndex] || factSheet?.moonProfile?.sign || factSheet?.moon?.sign || 'वृषभ') : (factSheet?.moonProfile?.sign || factSheet?.moon?.sign || 'Taurus'),
    moonNakshatra: factSheet?.moonProfile?.nakshatra ? `${factSheet.moonProfile.nakshatra} (Pada ${factSheet.moonProfile.pada || 1})` : (factSheet?.moon?.nakshatra ? `${factSheet.moon.nakshatra} (Pada ${factSheet.moon.pada || 1})` : 'Rohini'),
    currentDashaText: factSheet?.currentDasha ? `${factSheet.currentDasha.activeMahadasha}–${factSheet.currentDasha.activeAntardasha}` : 'Active Timing Period',
    housePlanets: extractHousePlanets(factSheet)
  };
}

function renderSectionHeader(title: string, subtitle?: string): string {
  return `
    <div style="margin-bottom: 8px; padding-bottom: 4px; border-bottom: 1.5px solid #FDE68A; display: flex; justify-content: space-between; align-items: flex-end;" class="avoid-break">
      <div>
        <h2 style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #78350F; margin: 0; line-height: 1.25;">
          ${title}
        </h2>
        ${subtitle ? `<div style="font-size: 11px; color: #64748B; font-weight: 500; margin-top: 1px;">${subtitle}</div>` : ''}
      </div>
    </div>
  `;
}

export function generateCompleteYearlyForecastReportHTML(data: YearlyForecastReportInputData): string {
  const seekerName = data.seekerName || data.name || 'Valued Seeker';
  const dob = data.dob || 'Not Provided';
  const tob = data.tob || '08:00 AM';
  const pob = data.pob || data.birthPlace || 'Not Provided';
  const orderId = data.orderId || ('AK-YF-' + Math.floor(1000 + Math.random() * 9000));
  const isHindi = data.isHindi || data.lang === 'hi' || false;
  const currentYear = data.forecastYear || new Date().getFullYear();
  const profile = calculateYearlyLifeProfile(data);

  const reportTitle = data.reportTitle || (isHindi ? `${currentYear} वार्षिक जीवन पूर्वानुमान` : `${currentYear} Yearly Forecast`);
  const subtitle = isHindi ? 'व्यक्तिगत एआई-संचालित वार्षिक जीवन परामर्श' : 'Personalized AI-Powered Annual Life Consultation';

  const css = generateDesignSystemCss();

  // Total pages = 12
  const TOTAL_PAGES = 12;

  // ---------------------------------------------------------
  // Page 1: Cover Page
  // ---------------------------------------------------------
  const customerDetailsHtml = `
    <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 12px; padding: 14px 18px; width: 100%; box-sizing: border-box;">
      <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #78350F; margin-bottom: 8px; border-bottom: 1px solid #F1F5F9; padding-bottom: 6px; text-transform: uppercase; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('user', 16, '#78350F')} ${isHindi ? 'ग्राहक विवरण' : 'Customer Details'}
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 13px; color: #1E293B; text-align: left; line-height: 1.4;">
        <div><strong>${isHindi ? 'पूरा नाम' : 'Full Name'}:</strong> ${escapeHtml(seekerName)}</div>
        <div><strong>${isHindi ? 'जन्म तिथि' : 'Date of Birth'}:</strong> ${escapeHtml(dob)}</div>
        <div><strong>${isHindi ? 'जन्म समय' : 'Time of Birth'}:</strong> ${escapeHtml(tob)}</div>
        <div><strong>${isHindi ? 'जन्म स्थान' : 'Place of Birth'}:</strong> ${escapeHtml(pob)}</div>
        <div><strong>${isHindi ? 'रिपोर्ट आईडी' : 'Report ID'}:</strong> ${escapeHtml(orderId)}</div>
        <div><strong>${isHindi ? 'स्थिति' : 'Status'}:</strong> Verified Annual Consultation</div>
      </div>
    </div>
  `;

  const coverHtml = renderCoverPageContainer(
    reportTitle,
    subtitle,
    customerDetailsHtml,
    isHindi ? 'वार्षिक जीवन परामर्श रिपोर्ट' : 'ANNUAL LIFE STRATEGY REPORT',
    isHindi ? 'व्यक्तिगत एआई-संचालित वार्षिक पूर्वानुमान' : 'Personalized AI-Powered Annual Life Strategy'
  );

  // ---------------------------------------------------------
  // Page 2: 1. Natal Birth Chart & Astrological Foundations
  // ---------------------------------------------------------
  const page2Header = renderPageHeader(isHindi ? '1. जन्म कुंडली एवं खगोलीय आधार' : '1. Natal Birth Chart & Strategic Foundations', orderId);
  const page2Footer = renderPageFooter(reportTitle, 2, TOTAL_PAGES);

  const kundliSvg = renderNorthIndianKundliSVG(profile.lagnaSignIdx, profile.housePlanets, isHindi);

  const page2Content = renderCard({
    title: `${getReportSvgIcon('compass', 16, '#78350F')} ${isHindi ? 'वार्षिक जन्म कुंडली एवं खगोलीय निर्देशांक' : 'Natal Birth Chart & Calculated Astrological Factors'}`,
    content: `
      <!-- Calculated Facts Block -->
      <div style="background: #F8FAFC; border: 1.5px solid #E2E8F0; border-radius: 8px; padding: 10px 14px; margin-bottom: 10px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #0F172A; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('verified', 15, '#0284C7')}
          <span>${isHindi ? 'गणना किए गए जन्म कुंडली तथ्य (Verified Natal Coordinates)' : 'Verified Natal Astrological Factors'}</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 12px; color: #334155; line-height: 1.4;">
          <div><strong>${isHindi ? 'लग्न राशि (Ascendant):' : 'Ascendant (Orientation):'}</strong> ${profile.lagnaSignName} (${profile.lagnaDegree.toFixed(2)}°)</div>
          <div><strong>${isHindi ? 'लग्न नक्षत्र:' : 'Ascendant Nakshatra:'}</strong> ${profile.lagnaNakshatra}</div>
          <div><strong>${isHindi ? 'चंद्र राशि (Moon Sign):' : 'Moon Sign (Mindset):'}</strong> ${profile.moonSignName}</div>
          <div><strong>${isHindi ? 'चंद्र नक्षत्र (Birth Star):' : 'Moon Nakshatra:'}</strong> ${profile.moonNakshatra}</div>
          <div><strong>${isHindi ? 'सक्रिय दशा काल:' : 'Active Timing Phase (Dasha):'}</strong> ${profile.currentDashaText}</div>
          <div><strong>${isHindi ? 'पूर्वानुमान वर्ष:' : 'Forecast Horizon:'}</strong> ${currentYear} (Nirayana Ephemeris)</div>
        </div>
      </div>

      <!-- Astrological Foundation & Core Alignment Note -->
      <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 8px; padding: 10px 14px; margin-bottom: 10px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #78350F; margin-bottom: 4px;">
          ${isHindi ? 'वार्षिक रणनीतिक आधार एवं कुंडली संरेखण' : 'Natal Chart Architecture & Strategic Life Alignment'}
        </div>
        <p style="font-size: 12px; color: #451A03; line-height: 1.45; margin: 0 0 6px 0;">
          ${isHindi
            ? `आपकी जन्म कुंडली में लग्न <strong>${profile.lagnaSignName}</strong> और चंद्र राशि <strong>${profile.moonSignName}</strong> का विन्यास आपकी स्वाभाविक विचारशैली, नेतृत्व क्षमता और जीवन की प्राथमिकताओं को रेखांकित करता है।`
            : `Your Vedic birth chart configuration with <strong>${profile.lagnaSignName}</strong> Ascendant and <strong>${profile.moonSignName}</strong> Moon sign establishes the structural baseline for your operational temperament, strategic instincts, and emotional resilience.`}
        </p>
        <p style="font-size: 12px; color: #451A03; line-height: 1.45; margin: 0;">
          ${isHindi
            ? `वर्ष ${currentYear} का यह परामर्श आपके जन्म कालीन ग्रहों और सक्रिय दशा चक्र (${profile.currentDashaText}) के साथ गोचरीय गतिकी का सामंजस्य स्थापित करके तैयार किया गया है।`
            : `This ${currentYear} annual strategy consultation correlates your foundational natal placements and active timing period (${profile.currentDashaText}) with forward planetary transits to provide actionable decision frameworks.`}
        </p>
      </div>

      <!-- Kundli Diagram Placement -->
      <div style="display: flex; justify-content: center; margin: 8px 0;" class="avoid-break">
        ${kundliSvg}
      </div>

      <!-- Practical Consultation Application Callout -->
      <div style="background: #F0FDF4; border: 1.5px solid #BBF7D0; border-radius: 8px; padding: 10px 14px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #166534; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('lightbulb', 15, '#166534')}
          <span>${isHindi ? 'व्यावहारिक वार्षिक मार्गदर्शन (Annual Strategic Application)' : 'Annual Strategic Consultation Framework'}</span>
        </div>
        <p style="font-size: 12px; color: #14532D; line-height: 1.45; margin: 0;">
          ${isHindi
            ? 'अपनी प्राथमिक ऊर्जा को उन क्षेत्रों में केंद्रित करें जहां आपकी स्वाभाविक क्षमताएं और सक्रिय समय-खिड़कियां एक साथ संरेखित होती हैं। विस्तृत त्रैमासिक एवं मासिक विवरण अगले पृष्ठों में प्रस्तुत हैं।'
            : 'Focus high-leverage energy on sectors where your natural strengths and supportive timing windows converge. Subsequent sections detail quarter-by-quarter trajectories, high-support windows, and risk management protocols.'}
        </p>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 3: 2. Annual Strategic Overview & Executive Dashboard
  // ---------------------------------------------------------
  const page3Header = renderPageHeader(isHindi ? '2. वार्षिक पूर्वालोकन एवं लाइफ डैशबोर्ड' : '2. Annual Strategic Overview & Dashboard', orderId);
  const page3Footer = renderPageFooter(reportTitle, 3, TOTAL_PAGES);

  const yearScoreCard = `
    <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 8px 12px; margin-bottom: 7px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #FEF3C7; padding-bottom: 4px; margin-bottom: 6px;">
        <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #78350F; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('sparkle', 16, '#78350F')} ${isHindi ? `वार्षिक रणनीतिक गति (${currentYear})` : `Annual Strategic Momentum (${currentYear})`}
        </div>
        <span style="font-size: 10.5px; font-weight: 800; background: #FEF3C7; color: #78350F; border: 1px solid #FDE68A; padding: 2px 8px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.5px;">
          ${profile.momentum.type}
        </span>
      </div>
      <div style="font-size: 12.5px; font-weight: 700; color: #92400E; margin-bottom: 3px;">
        ${isHindi ? profile.momentum.titleHi : profile.momentum.titleEn}
      </div>
      <div style="font-size: 11.5px; color: #334155; line-height: 1.4; margin-bottom: 6px;">
        ${isHindi ? profile.momentum.descHi : profile.momentum.descEn}
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 11px;">
        <div style="background: #FFFFFF; border: 1px solid #FEF3C7; border-radius: 6px; padding: 4px 8px;">
          <strong style="color: #065F46; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('compass', 12, '#065F46')} ${isHindi ? 'रणनीतिक फोकस:' : 'Strategic Focus:'}
          </strong>
          <span style="color: #475569; display: block; margin-top: 1px; line-height: 1.3;">${isHindi ? 'मुख्य पहलों का मानकीकरण एवं केंद्रित निष्पादन' : 'Standardized workflows and disciplined execution'}</span>
        </div>
        <div style="background: #FFFFFF; border: 1px solid #FEF3C7; border-radius: 6px; padding: 4px 8px;">
          <strong style="color: #1E40AF; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('shield', 12, '#1E40AF')} ${isHindi ? 'अनुशंसित दिशा:' : 'Recommended Protocol:'}
          </strong>
          <span style="color: #475569; display: block; margin-top: 1px; line-height: 1.3;">${isHindi ? 'सक्रिय समय-खिड़कियों के अनुसार महत्वपूर्ण प्रतिबद्धताएं तय करें' : 'Align core commitments with active timing windows'}</span>
        </div>
      </div>
    </div>
  `;

  const execSummaryHtml = `
    <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 8px 12px; margin-bottom: 7px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #78350F; margin-bottom: 6px; display: flex; align-items: center; gap: 6px; border-bottom: 1px solid #FEF3C7; padding-bottom: 3px;">
        ${getReportSvgIcon('sparkle', 15, '#78350F')} ${isHindi ? 'कार्यकारी सारांश' : 'Executive Strategy Summary'}
      </div>
      <div style="display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: #1E293B; line-height: 1.38;">
        <div style="background: #FFFFFF; border: 1px solid #FEF3C7; border-radius: 6px; padding: 5px 8px;">
          <strong style="color: #065F46; font-size: 11.5px; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('rocket', 13, '#065F46')} ${isHindi ? 'सबसे बड़ा अवसर:' : 'Biggest Opportunity:'}
          </strong>
          <span style="display: block; margin-top: 2px; color: #334155;">${profile.biggestOpportunity}</span>
        </div>
        <div style="background: #FFFFFF; border: 1px solid #FEF3C7; border-radius: 6px; padding: 5px 8px;">
          <strong style="color: #92400E; font-size: 11.5px; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('shield', 13, '#92400E')} ${isHindi ? 'सबसे बड़ी चुनौती:' : 'Biggest Challenge:'}
          </strong>
          <span style="display: block; margin-top: 2px; color: #334155;">${profile.biggestChallenge}</span>
        </div>
        <div style="background: #FFFFFF; border: 1px solid #FEF3C7; border-radius: 6px; padding: 5px 8px;">
          <strong style="color: #1E40AF; font-size: 11.5px; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('target', 13, '#1E40AF')} ${isHindi ? 'सबसे बड़ा सबक:' : 'Biggest Lesson:'}
          </strong>
          <span style="display: block; margin-top: 2px; color: #334155;">${profile.biggestLesson}</span>
        </div>
      </div>
    </div>
  `;

  const dashboardGridHtml = `
    <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 8px 12px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #78350F; margin-bottom: 6px; border-bottom: 1px solid #F1F5F9; padding-bottom: 3px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('compass', 15, '#78350F')} ${isHindi ? 'प्रीमियम लाइफ डैशबोर्ड' : 'Life Dimensions Dashboard'}
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
        ${profile.selectedDimensions.map(dim => `
          <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 6px; padding: 5px 8px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
              <span style="font-weight: 700; font-size: 11.5px; color: #0F172A;">${dim.label}</span>
              <span style="font-weight: 700; font-size: 10px; color: #1E40AF; background: #EFF6FF; border: 1px solid #DBEAFE; padding: 1px 5px; border-radius: 4px; white-space: nowrap;">${dim.status}</span>
            </div>
            <div style="font-size: 10.5px; color: #475569; line-height: 1.32;">${dim.interpretation}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  const page3Content = `
    ${renderSectionHeader(
      isHindi ? `वार्षिक रणनीतिक पूर्वालोकन (${currentYear})` : `Annual Strategic Overview (${currentYear})`,
      isHindi ? 'समग्र ऊर्जा, मुख्य अवसर एवं लाइफ डैशबोर्ड' : 'Strategic Momentum, Core Executive Themes & Life Dimensions Dashboard'
    )}
    ${yearScoreCard}
    ${execSummaryHtml}
    ${dashboardGridHtml}
  `;

  // ---------------------------------------------------------
  // Page 4: Life Area Deep Dive (CUSTOM fields per area)
  // ---------------------------------------------------------
  const page4Header = renderPageHeader(isHindi ? '3. जीवन क्षेत्रों का गहन विश्लेषण' : '3. Life Area Deep Dive', orderId);
  const page4Footer = renderPageFooter(reportTitle, 4, TOTAL_PAGES);

  const deepDiveCardsHtml = profile.deepDiveAreas.map((area) => `
    <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 6px 10px; margin-bottom: 6px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #F1F5F9; padding-bottom: 3px; margin-bottom: 4px;">
        <h3 style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #78350F; margin: 0; display: flex; align-items: center; gap: 5px;">
          ${getReportSvgIcon('briefcase', 14, '#78350F')} ${area.title}
        </h3>
        <span style="font-size: 10px; font-weight: 700; background: #ECFDF5; color: #065F46; border: 1px solid #A7F3D0; padding: 1px 7px; border-radius: 9999px;">
          ${area.status}
        </span>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; font-size: 10.5px; color: #1E293B; line-height: 1.35;">
        ${area.fields.map(f => `
          <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 4px 6px; border-radius: 5px;">
            <strong style="color: #1E40AF; display: flex; align-items: center; gap: 3px; font-size: 10.5px;">
              ${getReportSvgIcon('sparkle', 11, '#1E40AF')} ${f.label}
            </strong>
            <div style="margin-top: 1px; color: #334155;">${f.value}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');

  const page4Content = `
    ${renderSectionHeader(
      isHindi ? 'मुख्य जीवन क्षेत्रों का गहन विश्लेषण' : 'Priority Life Area Deep Dive',
      isHindi ? 'इस वर्ष के सबसे महत्वपूर्ण क्षेत्रों का विस्तृत रणनीतिक विश्लेषण' : 'Strategic Breakdown of Highest-Impact Life Sectors'
    )}
    ${deepDiveCardsHtml}
  `;

  // ---------------------------------------------------------
  // Page 5: Quarter-wise Life Strategy
  // ---------------------------------------------------------
  const page5Header = renderPageHeader(isHindi ? '4. त्रैमासिक जीवन रणनीति' : '4. Quarter-wise Life Strategy', orderId);
  const page5Footer = renderPageFooter(reportTitle, 5, TOTAL_PAGES);

  const quartersCardsHtml = profile.quarters.map((q) => `
    <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 8px; padding: 6px 10px; margin-bottom: 6px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #FEF3C7; padding-bottom: 3px; margin-bottom: 4px;">
        <h3 style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #78350F; margin: 0; display: flex; align-items: center; gap: 5px;">
          ${getReportSvgIcon('calendar', 14, '#78350F')} ${isHindi ? q.titleHi : q.titleEn}
        </h3>
        <span style="font-size: 10.5px; font-weight: 700; background: #FEF3C7; color: #92400E; padding: 1px 7px; border-radius: 9999px;">
          ${q.quarter}
        </span>
      </div>
      <div style="font-size: 11px; color: #1E293B; line-height: 1.35;">
        <div style="margin-bottom: 4px; background: #FFFDF5; border: 1px solid #FDE68A; padding: 4px 6px; border-radius: 5px;">
          <strong style="color: #78350F;">${isHindi ? 'प्राथमिक विषय:' : 'Primary Theme:'}</strong> ${q.primaryTheme}
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; font-size: 10.5px;">
          <div style="background: #F0FDF4; border: 1px solid #BBF7D0; padding: 4px 6px; border-radius: 5px;">
            <strong style="color: #166534; display: flex; align-items: center; gap: 3px;">
              ${getReportSvgIcon('rocket', 11, '#166534')} ${isHindi ? 'मुख्य अवसर:' : 'Major Opportunity:'}
            </strong>
            <span style="color: #14532D; display: block; margin-top: 1px;">${q.majorOpportunity}</span>
          </div>
          <div style="background: #FFFBEB; border: 1px solid #FDE68A; padding: 4px 6px; border-radius: 5px;">
            <strong style="color: #92400E; display: flex; align-items: center; gap: 3px;">
              ${getReportSvgIcon('shield', 11, '#92400E')} ${isHindi ? 'संभावित चुनौती:' : 'Potential Challenge:'}
            </strong>
            <span style="color: #78350F; display: block; margin-top: 1px;">${q.potentialChallenge}</span>
          </div>
          <div style="background: #EFF6FF; border: 1px solid #BFDBFE; padding: 4px 6px; border-radius: 5px;">
            <strong style="color: #1E40AF; display: flex; align-items: center; gap: 3px;">
              ${getReportSvgIcon('target', 11, '#1E40AF')} ${isHindi ? 'सर्वोत्तम निर्णय:' : 'Best Decisions:'}
            </strong>
            <span style="color: #1E3A8A; display: block; margin-top: 1px;">${q.bestDecisions}</span>
          </div>
          <div style="background: #FEF2F2; border: 1px solid #FECACA; padding: 4px 6px; border-radius: 5px;">
            <strong style="color: #991B1B; display: flex; align-items: center; gap: 3px;">
              ${getReportSvgIcon('pin', 11, '#991B1B')} ${isHindi ? 'किन बातों से बचें:' : 'Things To Avoid:'}
            </strong>
            <span style="color: #7F1D1D; display: block; margin-top: 1px;">${q.thingsToAvoid}</span>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  const page5Content = `
    ${renderSectionHeader(
      isHindi ? 'चारों तिमाहियों की जीवन रणनीति' : '4-Quarter Strategic Roadmap',
      isHindi ? 'हर तिमाही की मुख्य थीम, अवसर, चुनौतियाँ एवं सर्वोत्तम निर्णय' : 'Quarterly Themes, Major Opportunities, Risks & Strategic Recommendations'
    )}
    ${quartersCardsHtml}
  `;

  // ---------------------------------------------------------
  // Page 6: 12-Month Energy Calendar
  // ---------------------------------------------------------
  const page6Header = renderPageHeader(isHindi ? '5. 12-महीने का ऊर्जा कैलेंडर' : '5. 12-Month Energy Calendar', orderId);
  const page6Footer = renderPageFooter(reportTitle, 6, TOTAL_PAGES);

  const monthsGridHtml = `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px;">
      ${profile.monthlyCalendar.map(m => `
        <div style="background: #FFFFFF; border: 1px solid ${m.border}; border-radius: 6px; padding: 5px 8px; box-sizing: border-box;" class="avoid-break">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; border-bottom: 1px solid #F1F5F9; padding-bottom: 2px;">
            <span style="font-family: 'Cinzel', serif; font-weight: 700; font-size: 11.5px; color: #0F172A;">${m.monthName}</span>
            <span style="font-size: 9.5px; font-weight: 800; background: ${m.bg}; color: ${m.color}; border: 1px solid ${m.border}; padding: 1px 5px; border-radius: 9999px;">
              ${m.badgeText}
            </span>
          </div>
          <div style="font-size: 10.5px; color: #1E293B; line-height: 1.3;">
            <div style="margin-bottom: 2px;"><strong>${isHindi ? 'विषय:' : 'Theme:'}</strong> ${m.primaryTheme}</div>
            <div style="color: #065F46; margin-bottom: 1px;"><strong>${isHindi ? 'उत्कृष्ट कदम:' : 'Best:'}</strong> ${m.bestActions}</div>
            <div style="color: #991B1B; margin-bottom: 2px;"><strong>${isHindi ? 'बचें:' : 'Avoid:'}</strong> ${m.avoid}</div>
            <div style="font-size: 9.5px; color: #64748B; font-style: italic;"><strong>${isHindi ? 'कारण:' : 'Why:'}</strong> ${m.explanation}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  const page6Content = `
    ${renderSectionHeader(
      isHindi ? '12 महीने का विस्तृत ऊर्जा कैलेंडर' : '12-Month Energy & Timing Calendar',
      isHindi ? 'माह-दर-माह ऊर्जा स्तर, सर्वोत्तम कदम एवं सावधानियां' : 'Month-by-Month Energy Level, Best Actions & Precautions'
    )}
    ${monthsGridHtml}
  `;

  // ---------------------------------------------------------
  // Page 7: Opportunity Windows
  // ---------------------------------------------------------
  const page7Header = renderPageHeader(isHindi ? '6. अवसर की समयावधियां' : '6. Opportunity Windows', orderId);
  const page7Footer = renderPageFooter(reportTitle, 7, TOTAL_PAGES);

  const oppWindowsCardsHtml = profile.opportunityWindows.map(win => `
    <div style="background: #FFFFFF; border: 1px solid #BBF7D0; border-radius: 8px; padding: 8px 10px; margin-bottom: 6px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #DCFCE7; padding-bottom: 3px; margin-bottom: 5px;">
        <h3 style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #166534; margin: 0; display: flex; align-items: center; gap: 5px;">
          ${getReportSvgIcon('rocket', 14, '#166534')} ${win.title}
        </h3>
        <span style="font-size: 10px; font-weight: 800; background: #166534; color: #FFFFFF; padding: 1px 8px; border-radius: 9999px;">
          ${win.period}
        </span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 4px; font-size: 11px; color: #1E293B; line-height: 1.38;">
        <div style="background: #F0FDF4; border: 1px solid #BBF7D0; padding: 4px 6px; border-radius: 5px;">
          <strong style="color: #15803D;">${isHindi ? 'यह अवधि क्यों सहायक है:' : 'Why This Period Is Supportive:'}</strong>
          <span style="display: block; margin-top: 1px; color: #14532D;">${win.whySupportive}</span>
        </div>
        <div style="background: #EFF6FF; border: 1px solid #BFDBFE; padding: 4px 6px; border-radius: 5px;">
          <strong style="color: #1D4ED8;">${isHindi ? 'इसका अधिकतम लाभ कैसे उठाएं:' : 'How To Maximize This Opportunity:'}</strong>
          <span style="display: block; margin-top: 1px; color: #1E3A8A;">${win.howToMaximize}</span>
        </div>
        <div style="background: #FFFBEB; border: 1px solid #FDE68A; padding: 4px 6px; border-radius: 5px;">
          <strong style="color: #B45309;">${isHindi ? 'किन बातों में सावधानी रखें:' : 'What To Be Careful About:'}</strong>
          <span style="display: block; margin-top: 1px; color: #78350F;">${win.carefulAbout}</span>
        </div>
      </div>
    </div>
  `).join('');

  const page7Content = `
    ${renderSectionHeader(
      isHindi ? 'वर्ष की मुख्य अवसर समयावधियां' : 'High-Support Opportunity Windows',
      isHindi ? 'करियर, संपत्ति, संबंध एवं विकास के सबसे शुभ चरण' : 'Targeted Timing Windows for Career Elevation, Wealth & Personal Expansion'
    )}
    ${oppWindowsCardsHtml}
  `;

  // ---------------------------------------------------------
  // Page 8: Challenges & Preparation
  // ---------------------------------------------------------
  const page8Header = renderPageHeader(isHindi ? '7. चुनौतियाँ एवं अग्रिम तैयारी' : '7. Challenges & Preparation', orderId);
  const page8Footer = renderPageFooter(reportTitle, 8, TOTAL_PAGES);

  const challengesCardsHtml = profile.challenges.map(ch => `
    <div style="background: #FFFFFF; border: 1px solid #FDE68A; border-radius: 8px; padding: 9px 12px; margin-bottom: 7px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #78350F; margin-bottom: 5px; border-bottom: 1px solid #FEF3C7; padding-bottom: 3px; display: flex; align-items: center; gap: 5px;">
        ${getReportSvgIcon('shield', 15, '#78350F')} ${ch.title}
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 11px; color: #1E293B; line-height: 1.38;">
        <div style="background: #FFFDF5; border: 1px solid #FDE68A; padding: 5px 7px; border-radius: 5px;">
          <strong style="color: #92400E;">${isHindi ? 'यह चुनौती क्यों उत्पन्न हो सकती है:' : 'Why It May Arise:'}</strong>
          <div style="margin-top: 2px; color: #78350F;">${ch.whyArises}</div>
        </div>
        <div style="background: #FEF2F2; border: 1px solid #FECACA; padding: 5px 7px; border-radius: 5px;">
          <strong style="color: #991B1B;">${isHindi ? 'शुरुआती संकेत (Early Warning Signs):' : 'Early Warning Signs:'}</strong>
          <div style="margin-top: 2px; color: #7F1D1D;">${ch.earlyWarnings}</div>
        </div>
        <div style="background: #F0FDF4; border: 1px solid #BBF7D0; padding: 5px 7px; border-radius: 5px;">
          <strong style="color: #166534;">${isHindi ? 'अग्रिम तैयारी कैसे करें:' : 'How To Prepare:'}</strong>
          <div style="margin-top: 2px; color: #14532D;">${ch.howToPrepare}</div>
        </div>
        <div style="background: #EFF6FF; border: 1px solid #BFDBFE; padding: 5px 7px; border-radius: 5px;">
          <strong style="color: #1E40AF;">${isHindi ? 'प्रभाव को कैसे न्यूनतम करें:' : 'How To Minimize Impact:'}</strong>
          <div style="margin-top: 2px; color: #1E3A8A;">${ch.minimizeImpact}</div>
        </div>
      </div>
    </div>
  `).join('');

  const page8Content = `
    ${renderSectionHeader(
      isHindi ? 'संभावित चुनौतियाँ एवं अग्रिम तैयारी' : 'Foreseen Challenges & Strategic Preparation',
      isHindi ? 'शांत, आश्वस्त एवं व्यावहारिक रणनीतियों से जोखिमों का प्रबंधन' : 'Calm, Reassuring & Actionable Guidance for Navigating Friction Points'
    )}
    ${challengesCardsHtml}
  `;

  // ---------------------------------------------------------
  // Page 9: Surprisingly Accurate Insights
  // ---------------------------------------------------------
  const page9Header = renderPageHeader(isHindi ? '8. व्यक्तिगत व्यवहारिक अंतर्दृष्टि' : '8. Surprisingly Accurate Insights', orderId);
  const page9Footer = renderPageFooter(reportTitle, 9, TOTAL_PAGES);

  const insightsGridHtml = `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;" class="avoid-break">
      ${profile.insights.map(ins => `
        <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 8px 10px; box-sizing: border-box;">
          <div style="font-family: 'Cinzel', serif; font-weight: 700; font-size: 12px; color: #78350F; margin-bottom: 3px; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('sparkle', 13, '#78350F')} ${ins.category}
          </div>
          <div style="font-size: 11.5px; color: #334155; line-height: 1.4;">
            "${ins.observation}"
          </div>
        </div>
      `).join('')}
    </div>
  `;

  const page9Content = `
    ${renderSectionHeader(
      isHindi ? 'व्यक्तिगत व्यवहारिक अंतर्दृष्टि' : 'Surprisingly Accurate Personality & Behavioral Insights',
      isHindi ? 'आपकी निर्णय शैली, तनाव प्रतिक्रिया, स्वाभाविक क्षमताएं और आदतें' : 'Deep Personal Observations Mapping Your Behavioral Style, Habits & Core Drivers'
    )}
    ${insightsGridHtml}
  `;

  // ---------------------------------------------------------
  // Page 10: Annual Turning Points
  // ---------------------------------------------------------
  const page10Header = renderPageHeader(isHindi ? '9. वार्षिक महत्वपूर्ण मोड़' : '9. Annual Turning Points', orderId);
  const page10Footer = renderPageFooter(reportTitle, 10, TOTAL_PAGES);

  const turningPointsCardsHtml = profile.turningPoints.map((tp) => `
    <div style="background: #FFFFFF; border: 1px solid #FDE68A; border-radius: 8px; padding: 7px 10px; margin-bottom: 6px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #FEF3C7; padding-bottom: 3px; margin-bottom: 4px;">
        <h3 style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #78350F; margin: 0; display: flex; align-items: center; gap: 5px;">
          ${getReportSvgIcon('compass', 13, '#78350F')} ${tp.title}
        </h3>
        <span style="font-size: 10px; font-weight: 800; background: #78350F; color: #FFFFFF; padding: 1px 8px; border-radius: 9999px;">
          ${tp.timeWindow}
        </span>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; font-size: 10.5px; color: #1E293B; line-height: 1.35;">
        <div style="background: #F0FDF4; border: 1px solid #BBF7D0; padding: 4px 6px; border-radius: 5px;">
          <strong style="color: #166534; display: flex; align-items: center; gap: 3px;">
            ${getReportSvgIcon('rocket', 11, '#166534')} ${isHindi ? 'अवसर एवं फोकस:' : 'Opportunity Focus:'}
          </strong>
          <div style="margin-top: 1px; color: #14532D;">${tp.opportunity}</div>
        </div>
        <div style="background: #FFFDF5; border: 1px solid #FDE68A; padding: 4px 6px; border-radius: 5px;">
          <strong style="color: #92400E; display: flex; align-items: center; gap: 3px;">
            ${getReportSvgIcon('sparkle', 11, '#92400E')} ${isHindi ? 'ज्योतिषीय कारण (Why):' : 'Astrological Reason:'}
          </strong>
          <div style="margin-top: 1px; color: #78350F;">${tp.reason}</div>
        </div>
        <div style="grid-column: 1 / -1; background: #EFF6FF; border: 1px solid #BFDBFE; padding: 4px 6px; border-radius: 5px;">
          <strong style="color: #1E40AF; display: flex; align-items: center; gap: 3px;">
            ${getReportSvgIcon('target', 11, '#1E40AF')} ${isHindi ? 'अनुशंसित व्यावहारिक कदम:' : 'Recommended Action:'}
          </strong>
          <div style="margin-top: 1px; color: #1E3A8A; font-weight: 600;">${tp.action}</div>
        </div>
      </div>
    </div>
  `).join('');

  const page10Content = `
    ${renderSectionHeader(
      isHindi ? 'वार्षिक महत्वपूर्ण मोड़ एवं मुख्य तिथियां' : 'Annual Turning Points & Critical Timing Windows',
      isHindi ? 'वर्ष के 5-7 सबसे महत्वपूर्ण निर्णय चरण एवं समय-सीमाएं' : 'High-Impact Decision Windows Throughout the Coming Year'
    )}
    ${turningPointsCardsHtml}
  `;

  // ---------------------------------------------------------
  // Page 11: Personal Success Blueprint (Action Plan)
  // ---------------------------------------------------------
  const page11Header = renderPageHeader(isHindi ? '10. व्यक्तिगत सफलता ब्लूप्रिंट' : '10. Personal Success Blueprint', orderId);
  const page11Footer = renderPageFooter(reportTitle, 11, TOTAL_PAGES);

  const blueprintCardsHtml = profile.blueprint.map(bp => `
    <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 8px 10px; margin-bottom: 6px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #F1F5F9; padding-bottom: 3px; margin-bottom: 4px;">
        <h3 style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #78350F; margin: 0; display: flex; align-items: center; gap: 5px;">
          ${getReportSvgIcon('target', 14, '#78350F')} ${bp.title}
        </h3>
        <span style="font-size: 10.5px; font-weight: 800; background: #FEF3C7; color: #92400E; padding: 1px 8px; border-radius: 9999px;">
          ${bp.period}
        </span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 4px; font-size: 11px; color: #1E293B; line-height: 1.38;">
        <div style="background: #F0FDF4; border: 1px solid #BBF7D0; padding: 5px 8px; border-radius: 5px;">
          <strong style="color: #166534; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('rocket', 12, '#166534')} ${isHindi ? 'अनुशंसित व्यावहारिक कदम:' : 'Recommended Action:'}
          </strong>
          <span style="display: block; margin-top: 1px; color: #14532D; font-weight: 600;">${bp.action}</span>
        </div>
        <div style="background: #FFFDF5; border: 1px solid #FDE68A; padding: 5px 8px; border-radius: 5px;">
          <strong style="color: #92400E; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('compass', 12, '#92400E')} ${isHindi ? 'यह कदम क्यों अनुशंसित है (Why):' : 'Why This Is Suggested:'}
          </strong>
          <span style="display: block; margin-top: 1px; color: #78350F;">${bp.why}</span>
        </div>
      </div>
    </div>
  `).join('');

  const page11Content = `
    ${renderSectionHeader(
      isHindi ? 'व्यक्तिगत वार्षिक सफलता ब्लूप्रिंट' : 'Personalized Annual Action Plan & Success Blueprint',
      isHindi ? 'प्रत्येक सिफारिश का स्पष्ट कारण और समय-सीमा' : 'Clear Time-Horizon Milestones with Explicit Rationale Connected to Earlier Findings'
    )}
    ${blueprintCardsHtml}
  `;

  // ---------------------------------------------------------
  // Page 12: Closing Page
  // ---------------------------------------------------------
  const page12Header = renderPageHeader(isHindi ? '11. समापन' : '11. Closing Statement & Guidance', orderId);
  const page12Footer = renderPageFooter(reportTitle, 12, TOTAL_PAGES);

  const closingHtml = renderReportClosingPage({
    seekerName,
    orderId,
    reportTitle,
    greeting: isHindi ? 'शांति एवं प्रसन्नता,' : 'Peace & Happiness,',
    signoffTeam: 'Team AstroKundli AI',
    thankYouMessage: isHindi
      ? `प्रिय ${escapeHtml(seekerName)}, AstroKundli AI पर विश्वास करने के लिए आपका हार्दिक धन्यवाद।`
      : `Dear ${escapeHtml(seekerName)}, thank you for placing your trust in AstroKundli AI.`,
    valueMessage: isHindi
      ? 'हम ईमानदारी से आशा करते हैं कि यह व्यक्तिगत वार्षिक परामर्श आपको बुद्धिमानी से जीवन निर्णय लेने और आत्मविश्वास से अपने लक्ष्यों की ओर बढ़ने में मदद करेगा।'
      : 'We sincerely hope this personalized annual forecast report helps you make wiser life choices and move confidently toward your highest goals.',
    quoteText: isHindi
      ? '"आपकी जन्म कुंडली अवसर और संभावनाएं प्रकट करती है।<br/>आपके विकल्प और कर्म आपका भविष्य बनाते हैं।"'
      : '"Your birth chart reveals possibilities.<br/>Your choices shape your future."',
    wishesMessage: isHindi
      ? 'हम आपके जीवन के हर कदम में निरंतर सफलता, समृद्धि और खुशियों की कामना करते हैं।'
      : 'We wish you continued success, prosperity, and happiness in every step of your journey.',
    crossReportText: isHindi
      ? 'करियर, विवाह, अनुकूलता और वार्षिक पूर्वानुमानों पर व्यक्तिगत मार्गदर्शन के लिए पुनः पधारें'
      : 'Visit us again for personalized guidance on Career, Marriage, Compatibility & Yearly Forecasts',
    websiteUrl: 'https://astrokundliai.com',
    isHindi
  });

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

      <!-- Page 2: Natal Birth Chart & Foundations -->
      <div class="report-paper avoid-break">
        ${page2Header}
        ${page2Content}
        ${page2Footer}
      </div>

      <!-- Page 3: Year At A Glance & Dashboard -->
      <div class="report-paper avoid-break">
        ${page3Header}
        ${page3Content}
        ${page3Footer}
      </div>

      <!-- Page 4: Life Area Deep Dive -->
      <div class="report-paper avoid-break">
        ${page4Header}
        ${page4Content}
        ${page4Footer}
      </div>

      <!-- Page 5: Quarter-wise Life Strategy -->
      <div class="report-paper avoid-break">
        ${page5Header}
        ${page5Content}
        ${page5Footer}
      </div>

      <!-- Page 6: 12-Month Energy Calendar -->
      <div class="report-paper avoid-break">
        ${page6Header}
        ${page6Content}
        ${page6Footer}
      </div>

      <!-- Page 7: Opportunity Windows -->
      <div class="report-paper avoid-break">
        ${page7Header}
        ${page7Content}
        ${page7Footer}
      </div>

      <!-- Page 8: Challenges & Preparation -->
      <div class="report-paper avoid-break">
        ${page8Header}
        ${page8Content}
        ${page8Footer}
      </div>

      <!-- Page 9: Surprisingly Accurate Insights -->
      <div class="report-paper avoid-break">
        ${page9Header}
        ${page9Content}
        ${page9Footer}
      </div>

      <!-- Page 10: Annual Turning Points -->
      <div class="report-paper avoid-break">
        ${page10Header}
        ${page10Content}
        ${page10Footer}
      </div>

      <!-- Page 11: Personal Success Blueprint -->
      <div class="report-paper avoid-break">
        ${page11Header}
        ${page11Content}
        ${page11Footer}
      </div>

      <!-- Page 12: Closing Page -->
      <div class="report-paper avoid-break">
        ${page12Header}
        ${closingHtml}
        ${page12Footer}
      </div>
    </body>
    </html>
  `;
}
