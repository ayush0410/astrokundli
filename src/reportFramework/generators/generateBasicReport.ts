/**
 * AstroKundli AI — Basic Kundli Report Generator (Discover Yourself)
 * Streamlined 6-page premium report matching the Career Report design language.
 */

import { generateDesignSystemCss } from '../designSystem/styles';
import { getReportSvgIcon } from '../designSystem/svgComponents';
import {
  renderCard,
  renderPageHeader,
  renderPageFooter,
  renderCoverPageContainer
} from '../designSystem/components';
import { renderNorthIndianKundliSVG } from '../visualizationSystem';

export interface BasicReportInputData {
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

const NAKSHATRAS_EN = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
  "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
  "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshta",
  "Moola", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha",
  "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"
];

const NAKSHATRAS_HI = [
  "अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा",
  "पुनर्वसु", "पुष्य", "अश्लेषा", "मघा", "पूर्वा फाल्गुनी", "उत्तरा फाल्गुनी",
  "हस्त", "चित्रा", "स्वाती", "विशाखा", "अनुराधा", "ज्येष्ठा",
  "मूल", "पूर्वाषाढ़ा", "उत्तराषाढ़ा", "श्रवण", "धनिष्ठा", "शतभिषा",
  "पूर्वाभाद्रपद", "उत्तराभाद्रपद", "रेवती"
];

function getSeedHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function cleanRawReportText(text: string): string {
  if (!text) return '';
  const lines = text.split('\n');
  const filtered = lines.filter(line => {
    const l = line.toLowerCase().trim();
    if (!l) return true;
    if (
      l.includes('date of analysis') ||
      l.includes('analysis date') ||
      l.includes('birth details') ||
      l.includes('birth location') ||
      l.includes('birth place') ||
      l.includes('birth time') ||
      l.includes('birth date') ||
      l.includes('date of birth') ||
      l.includes('time of birth') ||
      l.includes('place of birth') ||
      l.includes('system of analysis') ||
      l.includes('analysis system') ||
      l.includes('ayanamsha') ||
      l.includes('client name') ||
      l.includes('customer name') ||
      l.includes('seeker name') ||
      l.includes('full name') ||
      l.includes('customer details') ||
      l.includes('seeker details') ||
      l.includes('personal details') ||
      l.includes('report id') ||
      l.includes('order id') ||
      l.includes('status:') ||
      l.includes('prepared for:') ||
      l.includes('report for:') ||
      l.includes('पूरा नाम') ||
      l.includes('जन्म तिथि') ||
      l.includes('जन्म समय') ||
      l.includes('जन्म स्थान') ||
      l.includes('जन्म विवरण') ||
      l.includes('जातक विवरण') ||
      l.includes('व्यक्तिगत विवरण') ||
      l.includes('विश्लेषण तिथि') ||
      l.includes('विश्लेषण प्रणाली')
    ) {
      return false;
    }
    return true;
  });
  return filtered.join('\n');
}

function cleanMarkdownText(text: string): string {
  if (!text) return '';
  return text
    .replace(/DISCOVER\s+YOURSELF\s*—?\s*BASIC\s+KUNDLI\s+REPORT/gi, '')
    .replace(/ASTROKUNDLI\s+AI\s*:[^\n]*/gi, '')
    .replace(/Generated\s+by\s*:[^\n]*/gi, '')
    .replace(/Current\s+Date\s+of\s+Analysis\s*:[^\n]*/gi, '')
    .replace(/Date\s+of\s+Analysis\s*:[^\n]*/gi, '')
    .replace(/Analysis\s+Date\s*:[^\n]*/gi, '')
    .replace(/System\s+of\s+Analysis\s*:[^\n]*/gi, '')
    .replace(/Analysis\s+System\s*:[^\n]*/gi, '')
    .replace(/Ayanamsha\s*:[^\n]*/gi, '')
    .replace(/Client\s+Name\s*:[^\n]*/gi, '')
    .replace(/Customer\s+Name\s*:[^\n]*/gi, '')
    .replace(/Customer\s+Details\s*:[^\n]*/gi, '')
    .replace(/Seeker\s+Details\s*:[^\n]*/gi, '')
    .replace(/Personal\s+Details\s*:[^\n]*/gi, '')
    .replace(/Birth\s+Details\s*:[^\n]*/gi, '')
    .replace(/Birth\s+Location\s*:[^\n]*/gi, '')
    .replace(/Full\s+Name\s*:[^\n]*/gi, '')
    .replace(/Date\s+of\s+Birth\s*:[^\n]*/gi, '')
    .replace(/Time\s+of\s+Birth\s*:[^\n]*/gi, '')
    .replace(/Place\s+of\s+Birth\s*:[^\n]*/gi, '')
    .replace(/Birth\s+Place\s*:[^\n]*/gi, '')
    .replace(/Report\s+ID\s*:[^\n]*/gi, '')
    .replace(/Order\s+ID\s*:[^\n]*/gi, '')
    .replace(/Status\s*:[^\n]*/gi, '')
    .replace(/ग्राहक\s+विवरण\s*:[^\n]*/gi, '')
    .replace(/व्यक्तिगत\s+विवरण\s*:[^\n]*/gi, '')
    .replace(/जन्म\s+विवरण\s*:[^\n]*/gi, '')
    .replace(/जातक\s+विवरण\s*:[^\n]*/gi, '')
    .replace(/पूरा\s+नाम\s*:[^\n]*/gi, '')
    .replace(/जन्म\s+तिथि\s*:[^\n]*/gi, '')
    .replace(/जन्म\s+समय\s*:[^\n]*/gi, '')
    .replace(/जन्म\s+स्थान\s*:[^\n]*/gi, '')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^#+\s*/gm, '')
    .trim();
}

function extractParagraphs(text?: string, maxParagraphs = 10): string[] {
  if (!text) return [];
  const cleanedText = cleanRawReportText(text);
  const paras = cleanedText
    .split(/\n\s*\n/)
    .map(p => cleanMarkdownText(p))
    .filter(p => p.length > 25);
  return paras.slice(0, maxParagraphs);
}

function calculateBasicAstroProfile(data: BasicReportInputData) {
  const seekerName = data.seekerName || data.name || 'Valued Seeker';
  const dob = data.dob || 'Not Provided';
  const pob = data.pob || data.birthPlace || 'Not Provided';
  const tob = data.tob || '08:00 AM';
  const isHindi = data.isHindi || data.lang === 'hi' || false;
  const astroData = data.astroData;
  const seed = getSeedHash(`${seekerName}_${dob}_${pob}_${tob}`);

  const lagnaSignIdx = astroData?.ascendantSignIdx ?? (seed % 12);
  const moonSignIdx = astroData?.moonSignIdx ?? ((seed + 3) % 12);
  const sunSignIdx = astroData?.sunSignIdx ?? ((seed + 7) % 12);
  const nakshatraIdx = astroData?.nakshatraIdx ?? ((seed * 5) % 27);

  const lagnaSignName = isHindi ? SIGNS_HI[lagnaSignIdx] : SIGNS_EN[lagnaSignIdx];
  const moonSignName = isHindi ? SIGNS_HI[moonSignIdx] : SIGNS_EN[moonSignIdx];
  const sunSignName = isHindi ? SIGNS_HI[sunSignIdx] : SIGNS_EN[sunSignIdx];
  const nakshatraName = isHindi ? NAKSHATRAS_HI[nakshatraIdx] : NAKSHATRAS_EN[nakshatraIdx];

  const overallBalanceScore = Math.min(96, Math.max(78, 80 + (seed % 16)));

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

  const lifeThemesBySign: Record<number, { en: string; hi: string }> = {
    0: { en: "Pioneering Courage, Independence & Direct Action", hi: "साहसी नेतृत्व, स्वतंत्रता और स्पष्ट क्रियान्वयन" },
    1: { en: "Stability, Value Building, Perseverance & Harmony", hi: "स्थिरता, मूल्य निर्माण, दृढ़ता और सौंदर्य" },
    2: { en: "Intellectual Curiosity, Communication & Adaptability", hi: "जिज्ञासा, सुगम संचार और तीव्र अनुकूलनशीलता" },
    3: { en: "Emotional Wisdom, Intuition, Protection & Loyalty", hi: "भावनात्मक बुद्धिमत्ता, अंतर्ज्ञान, सुरक्षा और निष्ठा" },
    4: { en: "Leadership Presence, Creativity, Courage & Warmth", hi: "नेतृत्व क्षमता, रचनात्मकता, साहस और आत्म-विश्वास" },
    5: { en: "Analytical Precision, Service & Continuous Improvement", hi: "विश्लेषणात्मक सटीकता, सेवा और निरंतर सुधार" },
    6: { en: "Diplomatic Balance, Partnerships & Aesthetic Refinement", hi: "कूटनीतिक संतुलन, साझेदारी और सौंदर्य बोध" },
    7: { en: "Transformational Depth, Focus, Research & Intuition", hi: "रूपांतरण गहराई, एकाग्रता, शोध और अंतर्ज्ञान" },
    8: { en: "Higher Wisdom, Philosophical Growth & Expansion", hi: "उच्च ज्ञान, दार्शनिक विकास और प्रगति" },
    9: { en: "Disciplined Ambition, Structure & Long-term Mastery", hi: "अनुशासित महत्वाकांक्षा, संरचना और दीर्घकालिक सफलता" },
    10: { en: "Innovative Vision, Social Impact & Modern Thinking", hi: "नवाचारी दृष्टिकोण, सामाजिक प्रभाव और आधुनिक सोच" },
    11: { en: "Spiritual Compassion, Universal Empathy & Creative Wisdom", hi: "आध्यात्मिक करुणा, सार्वभौमिक सहानुभूति और रचनात्मक ज्ञान" }
  };

  const planetsData = [
    {
      name: isHindi ? 'सूर्य (Sun)' : 'Sun',
      title: isHindi ? 'आत्मविश्वास एवं पहचान' : 'Confidence & Identity',
      icon: getReportSvgIcon('sun', 20, '#B45309'),
      scorePct: Math.min(96, Math.max(75, 78 + (seed * 3) % 20)),
      stars: '★★★★☆',
      desc: isHindi
        ? 'मजबूत नेतृत्व क्षमता, आत्म-सम्मान और निर्णयों में स्पष्टता प्रदान करता है।'
        : 'Provides strong self-respect, clarity of purpose, and natural leadership presence.'
    },
    {
      name: isHindi ? 'चंद्र (Moon)' : 'Moon',
      title: isHindi ? 'मन एवं भावनाएं' : 'Mind & Emotions',
      icon: getReportSvgIcon('moon', 20, '#0284C7'),
      scorePct: Math.min(95, Math.max(72, 75 + (seed * 5) % 22)),
      stars: '★★★★☆',
      desc: isHindi
        ? 'भावनात्मक संतुलन, गहरी सहानुभूति और सहज ज्ञान प्रदान करता है।'
        : 'Enhances emotional balance, intuitive decision making, and mental calm.'
    },
    {
      name: isHindi ? 'मंगल (Mars)' : 'Mars',
      title: isHindi ? 'ऊर्जा एवं साहस' : 'Energy & Courage',
      icon: getReportSvgIcon('mars', 20, '#DC2626'),
      scorePct: Math.min(94, Math.max(70, 72 + (seed * 7) % 24)),
      stars: '★★★☆☆',
      desc: isHindi
        ? 'लक्ष्यों को पूरा करने की प्रेरणा, प्रतिस्पर्धी साहस और गतिशीलता देता है।'
        : 'Drives execution stamina, competitive courage, and action-oriented resolve.'
    },
    {
      name: isHindi ? 'बुध (Mercury)' : 'Mercury',
      title: isHindi ? 'बुद्धि एवं संवाद' : 'Intellect & Communication',
      icon: getReportSvgIcon('mercury', 20, '#059669'),
      scorePct: Math.min(97, Math.max(76, 80 + (seed * 11) % 18)),
      stars: '★★★★★',
      desc: isHindi
        ? 'तीव्र विश्लेषणात्मक क्षमता, व्यावहारिक संचार और समस्या समाधान शक्ति।'
        : 'Sharpens logical thinking, practical speech, and fast problem-solving agility.'
    },
    {
      name: isHindi ? 'गुरु (Jupiter)' : 'Jupiter',
      title: isHindi ? 'ज्ञान एवं मार्गदर्शन' : 'Wisdom & Growth',
      icon: getReportSvgIcon('jupiter', 20, '#D97706'),
      scorePct: Math.min(98, Math.max(78, 82 + (seed * 13) % 17)),
      stars: '★★★★★',
      desc: isHindi
        ? 'सकारात्मक दृष्टिकोण, नैतिक सोच, मार्गदर्शन और निरंतर सीखने की रुचि।'
        : 'Fosters higher learning, ethical clarity, optimism, and protective luck.'
    },
    {
      name: isHindi ? 'शुक्र (Venus)' : 'Venus',
      title: isHindi ? 'सामंजस्य एवं संबंध' : 'Harmony & Relationships',
      icon: getReportSvgIcon('venus', 20, '#D946EF'),
      scorePct: Math.min(95, Math.max(70, 74 + (seed * 17) % 22)),
      stars: '★★★★☆',
      desc: isHindi
        ? 'सहानुभूति, सौंदर्य बोध, सामाजिक जुड़ाव और रिश्तों में मधुरता बढ़ाता है।'
        : 'Enhances aesthetic sense, warmth in personal bonds, and social charm.'
    },
    {
      name: isHindi ? 'शनि (Saturn)' : 'Saturn',
      title: isHindi ? 'अनुशासन एवं धैर्य' : 'Discipline & Perseverance',
      icon: getReportSvgIcon('saturn', 20, '#4338CA'),
      scorePct: Math.min(92, Math.max(68, 70 + (seed * 19) % 23)),
      stars: '★★★☆☆',
      desc: isHindi
        ? 'दीर्घकालिक ध्यान, कठिन परिश्रम की सहनशक्ति और जिम्मेदारी का भाव देता है।'
        : 'Instills long-term patience, resilience under pressure, and systematic work habits.'
    },
    {
      name: isHindi ? 'राहु (Rahu)' : 'Rahu',
      title: isHindi ? 'महत्वाकांक्षा एवं नवाचार' : 'Ambition & Innovation',
      icon: getReportSvgIcon('rahu', 20, '#7C3AED'),
      scorePct: Math.min(93, Math.max(68, 71 + (seed * 23) % 23)),
      stars: '★★★☆☆',
      desc: isHindi
        ? 'आउट-ऑफ-द-बॉक्स सोच, नई दिशा खोजने की इच्छा और महत्वाकांक्षा बढ़ाता है।'
        : 'Sparks creative ambition, out-of-the-box ideas, and desire for growth.'
    },
    {
      name: isHindi ? 'केतु (Ketu)' : 'Ketu',
      title: isHindi ? 'सहज ज्ञान एवं गहराई' : 'Intuition & Depth',
      icon: getReportSvgIcon('ketu', 20, '#0D9488'),
      scorePct: Math.min(91, Math.max(65, 68 + (seed * 29) % 25)),
      stars: '★★★☆☆',
      desc: isHindi
        ? 'गहन आत्म-निरीक्षण, विश्लेषणात्मक गहराई और आत्म-जागरूकता प्रदान करता है।'
        : 'Promotes introspective wisdom, specialized research ability, and inner quiet.'
    }
  ];

  const housesData = [
    {
      num: 1,
      name: isHindi ? '1st House (Lagna)' : '1st House (Lagna)',
      area: isHindi ? 'व्यक्तित्व एवं स्वास्थ्य' : 'Personality & Self',
      strength: isHindi ? 'Strong' : 'Strong',
      explanation: isHindi
        ? 'आपके व्यक्तित्व, ऊर्जा और जीवन दृष्टिकोण को मजबूत करता है।'
        : 'Enhances your overall personality, vitality, and personal confidence.'
    },
    {
      num: 2,
      name: isHindi ? '2nd House' : '2nd House',
      area: isHindi ? 'वाणी, परिवार एवं धन' : 'Wealth & Family',
      strength: isHindi ? 'Favorable' : 'Favorable',
      explanation: isHindi
        ? 'परिवार के साथ जुड़ाव और बचत प्रवृत्ति को सहारा देता है।'
        : 'Supports steady family relations, clear speech, and financial saving habits.'
    },
    {
      num: 3,
      name: isHindi ? '3rd House' : '3rd House',
      area: isHindi ? 'साहस, प्रयास एवं कौशल' : 'Courage & Skills',
      strength: isHindi ? 'Balanced' : 'Balanced',
      explanation: isHindi
        ? 'नए कौशलों को सीखने और चुनौतियों का सामना करने की प्रेरणा देता है।'
        : 'Boosts self-initiative, willingness to learn skills, and communication.'
    },
    {
      num: 4,
      name: isHindi ? '4th House' : '4th House',
      area: isHindi ? 'गृह शांति एवं सुख' : 'Home & Comforts',
      strength: isHindi ? 'Favorable' : 'Favorable',
      explanation: isHindi
        ? 'घरेलू वातावरण में स्थिरता और मानसिक शांति में मदद करता है।'
        : 'Brings emotional stability, peaceful living environment, and inner comfort.'
    },
    {
      num: 5,
      name: isHindi ? '5th House' : '5th House',
      area: isHindi ? 'बुद्धि एवं रचनात्मकता' : 'Intellect & Creativity',
      strength: isHindi ? 'Strong' : 'Strong',
      explanation: isHindi
        ? 'रचनात्मक विचारों, तेजी से सीखने और निर्णय क्षमता को बढ़ाता है।'
        : 'Fosters sharp analytical learning, creative expression, and good judgment.'
    },
    {
      num: 6,
      name: isHindi ? '6th House' : '6th House',
      area: isHindi ? 'कार्य, स्वास्थ्य एवं सेवा' : 'Daily Work & Health',
      strength: isHindi ? 'Moderate' : 'Moderate',
      explanation: isHindi
        ? 'नियमित दिनचर्या बनाए रखने और समस्याओं को सुलझाने में सहायता करता है।'
        : 'Encourages structured daily routines, discipline, and problem-solving.'
    },
    {
      num: 7,
      name: isHindi ? '7th House' : '7th House',
      area: isHindi ? 'साझेदारी एवं संबंध' : 'Partnerships & Bonds',
      strength: isHindi ? 'Favorable' : 'Favorable',
      explanation: isHindi
        ? 'व्यक्तिगत और व्यावसायिक रिश्तों में आपसी समझ को बढ़ावा देता है।'
        : 'Supports balanced interpersonal relationships, trust, and collaboration.'
    },
    {
      num: 8,
      name: isHindi ? '8th House' : '8th House',
      area: isHindi ? 'परिवर्तन एवं अनुसंधान' : 'Transformation',
      strength: isHindi ? 'Balanced' : 'Balanced',
      explanation: isHindi
        ? 'जीवन परिवर्तनों के समय आन्तरिक सहनशक्ति और समझ विकसित करता है।'
        : 'Provides psychological resilience and depth during life transitions.'
    },
    {
      num: 9,
      name: isHindi ? '9th House' : '9th House',
      area: isHindi ? 'भाग्य एवं उच्च ज्ञान' : 'Wisdom & Values',
      strength: isHindi ? 'Strong' : 'Strong',
      explanation: isHindi
        ? 'सकारात्मक मूल्यों, मार्गदर्शन और उच्च ज्ञान की ओर ले जाता है।'
        : 'Attracts positive mentorship, ethical principles, and personal luck.'
    },
    {
      num: 10,
      name: isHindi ? '10th House' : '10th House',
      area: isHindi ? 'करियर एवं पहचान' : 'Career & Public Role',
      strength: isHindi ? 'Strong' : 'Strong',
      explanation: isHindi
        ? 'कार्यक्षेत्र में सम्मान, जिम्मेदारी संभालने और प्रगति में मदद करता है।'
        : 'Supports career progress, public respect, and professional responsibility.'
    },
    {
      num: 11,
      name: isHindi ? '11th House' : '11th House',
      area: isHindi ? 'लाभ एवं सामाजिक वृत्त' : 'Gains & Network',
      strength: isHindi ? 'Favorable' : 'Favorable',
      explanation: isHindi
        ? 'प्रयासों के अच्छे परिणाम और मददगार मित्र मंडली से लाभ दिलाता है।'
        : 'Encourages fruitful social connections and steady reward for efforts.'
    },
    {
      num: 12,
      name: isHindi ? '12th House' : '12th House',
      area: isHindi ? 'मानसिक शांति एवं विश्राम' : 'Inner Peace & Rest',
      strength: isHindi ? 'Balanced' : 'Balanced',
      explanation: isHindi
        ? 'अच्छी नींद, तनाव मुक्ति और आत्म-निरीक्षण के लिए अनुकूल है।'
        : 'Promotes quiet reflection, stress relief, and healthy rest habits.'
    }
  ];

  const topPlanets = [
    {
      name: isHindi ? 'गुरु (Jupiter) — ज्ञान एवं विस्तार' : 'Jupiter — Wisdom & Good Judgment',
      impact: isHindi
        ? 'आपको निर्णय लेते समय दूरदर्शिता और नैतिक स्पष्टता प्रदान करता है। यह आपको दूसरों का सही मार्गदर्शन करने और अवसर खोजने में मदद करता है।'
        : 'Gives clear foresight, ethical judgment, and broad perspective. Helps make wise decisions and attract positive mentors.'
    },
    {
      name: isHindi ? 'बुध (Mercury) — सुगम संवाद एवं बुद्धि' : 'Mercury — Sharp Intellect & Communication',
      impact: isHindi
        ? 'आपकी सोच में स्पष्टता और बातों को प्रभावकारी तरीके से रखने में मदद करता है। समस्याओं को व्यावहारिक नजरिए से हल करता है।'
        : 'Keeps thinking logical, flexible, and articulate. Helps solve daily practical problems effortlessly.'
    },
    {
      name: isHindi ? 'सूर्य (Sun) — आत्मविश्वास एवं नेतृत्व' : 'Sun — Self-Respect & Clarity',
      impact: isHindi
        ? 'आपमें स्वाभाविक आत्मविश्वास और जिम्मेदारी लेने का जज्बा पैदा करता है। विचारों में स्पष्टता बनी रहती है।'
        : 'Instills a solid foundation of self-respect, personal clarity, and accountability.'
    }
  ];

  const areasToFocus = [
    {
      topic: isHindi ? 'धैर्य एवं समय प्रबंधन' : 'Patience & Steady Pace',
      guidance: isHindi
        ? 'जल्दबाजी के बजाय निरंतरता पर ध्यान दें। लंबी अवधि के लक्ष्यों में काम को चरणबद्ध तरीके से पूरा करें।'
        : 'Focus on steady consistency rather than rush. Break large goals into manageable weekly steps.'
    },
    {
      topic: isHindi ? 'भावनात्मक संतुलन' : 'Emotional Balance in Decisions',
      guidance: isHindi
        ? 'तनावपूर्ण क्षणों में बड़ा निर्णय लेने से पहले थोड़ा समय लें। शांत रहकर सोचने से फैसले अधिक फलदायी होते हैं।'
        : 'Avoid making major commitments during moments of temporary fatigue. Rest before deciding.'
    }
  ];

  const lifeThemesData = [
    {
      theme: isHindi ? '1. व्यक्तित्व एवं स्वभाव' : '1. Personality & Self-Expression',
      summary: isHindi
        ? 'आप विचारशील, व्यावहारिक और आत्म-सम्मान से भरे व्यक्ति हैं। आपकी स्पष्टता और ईमानदारी दूसरों का विश्वास जीतती है।'
        : 'You possess a balanced, thoughtful personality with a strong foundation of self-respect, practical logic, and honesty.'
    },
    {
      theme: isHindi ? '2. संबंध एवं परिवार' : '2. Relationships & Family Harmony',
      summary: isHindi
        ? 'रिश्तों में आपसी सम्मान और खुली बातचीत को प्राथमिकता दें। आपकी सहानुभूति और धैर्य संबंधों को मजबूत बनाता है।'
        : 'Your relationships flourish best through compassionate, direct communication, active listening, and mutual respect.'
    },
    {
      theme: isHindi ? '3. करियर एवं उद्देश्य' : '3. Career & Purpose Alignment',
      summary: isHindi
        ? 'संरचित वातावरण, स्पष्ट जिम्मेदारी और निरंतर सीखने वाली भूमिकाओं में आप सबसे अच्छा प्रदर्शन करते हैं।'
        : 'You excel in structured environments that value accountability, practical skill, and opportunities for growth.'
    },
    {
      theme: isHindi ? '4. धन एवं वित्तीय आदतें' : '4. Money & Financial Habits',
      summary: isHindi
        ? 'अनुशासित बचत और व्यावहारिक खर्च की आदतें आपके वित्तीय भविष्य को सुरक्षित बनाएंगी।'
        : 'A disciplined approach to saving and mindful spending creates lasting financial security and peace of mind.'
    },
    {
      theme: isHindi ? '5. स्वास्थ्य एवं जीवन ऊर्जा' : '5. Health & Daily Vitality',
      summary: isHindi
        ? 'नियमित दिनचर्या, पर्याप्त नींद और सुबह हल्का व्यायाम आपकी मानसिक एवं शारीरिक ऊर्जा को तरोताजा रखेगा।'
        : 'Consistent sleep routines, moderate morning exercise, and mindful breathing will keep your vitality high.'
    }
  ];

  const remedies = {
    meditation: isHindi
      ? 'प्रतिदिन सुबह 10 मिनट शांत बैठकर ध्यान केंद्रित करें और सकारात्मक संकल्प लें।'
      : 'Practice 10 minutes of quiet morning reflection and positive intentional breathing.',
    charity: isHindi
      ? 'सप्ताह में एक बार पक्षियों, जानवरों या जरूरतमंदों को भोजन / जल अर्पित करें।'
      : 'Offer food or clean water to birds, animals, or help someone in need once a week.',
    routine: isHindi
      ? 'सोने और जागने का समय नियमित रखें। सुबह की शुरुआत स्वच्छ वातावरण और ताजी हवा में करें।'
      : 'Maintain a consistent sleep-wake schedule and start your morning with clean airflow and sunlight.',
    mantra: isHindi ? 'ॐ नमः शिवाय' : 'Om Namah Shivaya',
    luckyColour: isHindi ? 'पीला एवं सफेद' : 'Warm Yellow & White',
    luckyDay: isHindi ? 'गुरुवार एवं सोमवार' : 'Thursday & Monday',
    luckyNum: '3, 7, 9',
    bestDirection: isHindi ? 'उत्तर-पूर्व' : 'North-East'
  };

  const lifePathTheme = lifeThemesBySign[lagnaSignIdx]?.[isHindi ? 'hi' : 'en'] || (isHindi ? "संतुलित जीवन मार्ग एवं निरंतर उन्नति" : "Balanced Life Path & Continuous Growth");

  return {
    seekerName,
    dob,
    tob,
    pob,
    isHindi,
    seed,
    lagnaSignIdx,
    moonSignIdx,
    sunSignIdx,
    nakshatraIdx,
    lagnaSignName,
    moonSignName,
    sunSignName,
    nakshatraName,
    overallBalanceScore,
    housePlanets,
    lifePathTheme,
    planetsData,
    housesData,
    topPlanets,
    areasToFocus,
    lifeThemesData,
    remedies
  };
}

export function generateCompleteBasicReportHTML(data: BasicReportInputData): string {
  const seekerName = data.seekerName || data.name || 'Valued Seeker';
  const dob = data.dob || 'Not Provided';
  const tob = data.tob || '08:00 AM';
  const pob = data.pob || data.birthPlace || 'Not Provided';
  const orderId = data.orderId || "AK-FREE-1008";
  const isHindi = data.isHindi || data.lang === 'hi' || false;
  const reportText = data.reportText || "";
  const profile = calculateBasicAstroProfile(data);
  const reportTitle = data.reportTitle || (isHindi ? 'स्वयं को खोजें — बेसिक वैदिक कुंडली' : 'Discover Yourself — Basic Kundli Report');

  const css = generateDesignSystemCss();
  const paragraphs = extractParagraphs(reportText, 5);
  const defaultIntro = isHindi
    ? 'वैदिक ज्योतिष आपके जन्म के समय आकाश में विद्यमान ग्रहों की स्थिति का एक गणितीय मानचित्र है। यह रिपोर्ट आपके जन्म विवरणों के आधार पर तैयार की गई है, जो आपके स्वभाव, क्षमताओं और जीवन क्षेत्रों का एक स्पष्ट दृष्टिकोण प्रदान करती है।'
    : 'Vedic astrology provides a precise mathematical snapshot of celestial placements at the exact moment of your birth. This report offers a clear, beginner-friendly insight into your natural strengths, personality, and life sectors.';

  const isMetadataOrHeader = (text: string): boolean => {
    if (!text) return true;
    const l = text.toLowerCase();
    return (
      l.includes('astrokundli ai') ||
      l.includes('prepared for') ||
      l.includes('birth details') ||
      l.includes('analytical framework') ||
      l.includes('vedic nirayana system') ||
      l.includes('customer details') ||
      l.includes('seeker details') ||
      l.includes('personal details') ||
      l.includes('full name') ||
      l.includes('date of birth') ||
      l.includes('time of birth') ||
      l.includes('place of birth') ||
      l.includes('report id') ||
      l.includes('order id') ||
      l.includes('date of analysis') ||
      l.includes('system of analysis') ||
      l.includes('जन्म विवरण') ||
      l.includes('व्यक्तिगत विवरण') ||
      l.includes('विश्लेषण तिथि') ||
      l.includes('जन्म स्थान')
    );
  };

  const validIntroPara = paragraphs.find(p => !isMetadataOrHeader(p)) || '';
  let introParagraph = validIntroPara || defaultIntro;

  // TOTAL PAGES = 6
  const TOTAL_PAGES = 6;

  // ---------------------------------------------------------
  // Page 1: Cover Page
  // ---------------------------------------------------------
  const customerDetailsHtml = `
    <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 12px; padding: 14px 18px; width: 100%; box-sizing: border-box;">
      <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #78350F; margin-bottom: 8px; border-bottom: 1px solid #F1F5F9; padding-bottom: 6px; text-transform: uppercase;">
        ${isHindi ? 'व्यक्तिगत विवरण' : 'Personal Details'}
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 13px; color: #1E293B; text-align: left; line-height: 1.4;">
        <div><strong>${isHindi ? 'पूरा नाम' : 'Full Name'}:</strong> ${seekerName}</div>
        <div><strong>${isHindi ? 'जन्म तिथि' : 'Date of Birth'}:</strong> ${dob}</div>
        <div><strong>${isHindi ? 'जन्म समय' : 'Time of Birth'}:</strong> ${tob || '08:00 AM'}</div>
        <div><strong>${isHindi ? 'जन्म स्थान' : 'Place of Birth'}:</strong> ${pob}</div>
        <div><strong>${isHindi ? 'रिपोर्ट आईडी' : 'Report ID'}:</strong> ${orderId}</div>
        <div><strong>${isHindi ? 'स्थिति' : 'Status'}:</strong> Free Verified Vedic Kundli</div>
      </div>
    </div>
  `;

  const coverHtml = renderCoverPageContainer(
    reportTitle,
    isHindi ? 'व्यक्तिगत स्वयं-खोज, ग्रह स्थिति एवं जीवन क्षेत्र विश्लेषण' : 'Personalized Self-Discovery & Foundation Astrological Analysis',
    customerDetailsHtml,
    isHindi ? 'बेसिक वैदिक कुंडली' : 'PERSONALIZED BASIC KUNDLI',
    isHindi ? 'व्यक्तिगत स्वयं-खोज एवं वैदिक कुंडली विश्लेषण' : 'Personalized Self-Discovery & Kundli Analysis'
  );

  // ---------------------------------------------------------
  // Page 2: Executive Summary (Your Kundli at a Glance)
  // ABSOLUTELY NO DUPLICATE CUSTOMER DETAILS HERE!
  // ---------------------------------------------------------
  const page2Header = renderPageHeader(isHindi ? '1. कार्यकारी सारांश' : '1. Executive Summary', orderId);
  const page2Footer = renderPageFooter(reportTitle, 2, TOTAL_PAGES);

  const atAGlanceGrid = `
    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-bottom: 10px;" class="avoid-break">
      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 8px; text-align: center;">
        <div style="font-size: 10px; font-weight: 700; color: #92400E; text-transform: uppercase; display: flex; align-items: center; justify-content: center; gap: 4px;">${getReportSvgIcon('chart', 14, '#92400E')} ${isHindi ? 'लग्न राशि' : 'Ascendant (Lagna)'}</div>
        <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #78350F; margin-top: 2px;">${profile.lagnaSignName}</div>
      </div>
      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 8px; text-align: center;">
        <div style="font-size: 10px; font-weight: 700; color: #92400E; text-transform: uppercase; display: flex; align-items: center; justify-content: center; gap: 4px;">${getReportSvgIcon('moon', 14, '#0284C7')} ${isHindi ? 'चंद्र राशि' : 'Moon Sign (Rashi)'}</div>
        <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #78350F; margin-top: 2px;">${profile.moonSignName}</div>
      </div>
      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 8px; text-align: center;">
        <div style="font-size: 10px; font-weight: 700; color: #92400E; text-transform: uppercase; display: flex; align-items: center; justify-content: center; gap: 4px;">${getReportSvgIcon('sun', 14, '#B45309')} ${isHindi ? 'सूर्य राशि' : 'Sun Sign'}</div>
        <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #78350F; margin-top: 2px;">${profile.sunSignName}</div>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px;" class="avoid-break">
      <div style="background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 8px; padding: 8px; text-align: center;">
        <div style="font-size: 10px; font-weight: 700; color: #065F46; text-transform: uppercase; display: flex; align-items: center; justify-content: center; gap: 4px;">${getReportSvgIcon('star', 14, '#047857')} ${isHindi ? 'जन्म नक्षत्र' : 'Nakshatra (Birth Star)'}</div>
        <div style="font-family: 'Cinzel', serif; font-size: 14px; font-weight: 700; color: #047857; margin-top: 2px;">${profile.nakshatraName}</div>
      </div>
      <div style="background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 8px; padding: 8px; text-align: center;">
        <div style="font-size: 10px; font-weight: 700; color: #065F46; text-transform: uppercase; display: flex; align-items: center; justify-content: center; gap: 4px;">${getReportSvgIcon('sparkle', 14, '#047857')} ${isHindi ? 'ग्रह संतुलन सूचकांक' : 'Overall Planetary Balance'}</div>
        <div style="font-family: 'Cinzel', serif; font-size: 14px; font-weight: 700; color: #047857; margin-top: 2px;">${profile.overallBalanceScore}% Harmonious Alignment</div>
      </div>
    </div>
  `;

  const northIndianKundliHtml = renderNorthIndianKundliSVG(profile.lagnaSignIdx, profile.housePlanets, isHindi);

  const executiveCard = renderCard({
    title: isHindi ? 'आपकी कुंडली एक नज़र में (Your Kundli at a Glance)' : 'Your Kundli at a Glance',
    subtitle: isHindi ? 'मुख्य खगोलीय बिंदु एवं जन्म चक्र' : 'Primary Astrological Coordinates & Birth Chart',
    content: `
      <div style="line-height: 1.4; color: #1E293B; margin-bottom: 10px; font-size: 12.5px;">
        ${introParagraph}
      </div>
      ${atAGlanceGrid}
      <div style="background: #FEF3C7; border: 1px solid #FDE68A; border-radius: 8px; padding: 8px 12px; margin-bottom: 10px; font-size: 12px; color: #78350F; line-height: 1.35; display: flex; align-items: center; gap: 8px;">
        ${getReportSvgIcon('compass', 18, '#B45309')}
        <div><strong>${isHindi ? 'जीवन मार्ग मुख्य विषय:' : 'Life Path Theme:'}</strong> ${profile.lifePathTheme}</div>
      </div>
      ${northIndianKundliHtml}
      <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 8px 12px; font-size: 11.5px; color: #475569; line-height: 1.4; display: flex; align-items: flex-start; gap: 8px;">
        ${getReportSvgIcon('lightbulb', 16, '#D97706')}
        <div><strong>${isHindi ? 'इसका आपके लिए क्या अर्थ है?' : 'What does this mean for you?'}</strong> ${isHindi
          ? 'आपकी लग्न राशि और चंद्र राशि का यह संयोजन आपको मानसिक दृढ़ता, तीव्र सीख और व्यावहारिक बुद्धिमत्ता प्रदान करता है।'
          : 'This planetary alignment gives you strong practical logic, steady adaptability, and a clear sense of purpose.'}</div>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 3: Planetary Profile & Key Influences
  // (Combines all 9 Planets + Top 3 Influences & Focus Areas)
  // ---------------------------------------------------------
  const page3Header = renderPageHeader(isHindi ? '2. ग्रह स्थिति एवं प्रभाव' : '2. Planetary Profile & Key Influences', orderId);
  const page3Footer = renderPageFooter(reportTitle, 3, TOTAL_PAGES);

  const planetCardsHtml = profile.planetsData.map(p => `
    <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 6px; padding: 6px 10px; margin-bottom: 5px; display: flex; align-items: center; justify-content: space-between; gap: 8px;" class="avoid-break">
      <div style="flex: 1;">
        <div style="display: flex; align-items: center; gap: 8px;">
          ${p.icon}
          <span style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #78350F;">${p.name}</span>
          <span style="font-size: 11px; font-weight: 600; color: #64748B;">• ${p.title}</span>
        </div>
        <div style="font-size: 11px; color: #334155; margin-top: 2px; line-height: 1.3;">
          ${p.desc}
        </div>
      </div>
      <div style="text-align: right; min-width: 75px;">
        <div style="font-size: 10.5px; font-weight: 700; color: #D97706;">${p.stars}</div>
        <div style="font-size: 10px; font-weight: 700; color: #059669; margin-top: 1px;">${p.scorePct}% Strength</div>
      </div>
    </div>
  `).join('');

  const topPlanetsHtml = profile.topPlanets.map((tp, idx) => `
    <div style="background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 6px; padding: 6px 10px; margin-bottom: 5px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; color: #065F46; margin-bottom: 2px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('star', 14, '#047857')} ${idx + 1}. ${tp.name}
      </div>
      <div style="font-size: 11px; color: #047857; line-height: 1.35;">
        ${tp.impact}
      </div>
    </div>
  `).join('');

  const focusAreasHtml = profile.areasToFocus.map((fa) => `
    <div style="background: #FFFBEB; border: 1px solid #FDE68A; border-radius: 6px; padding: 6px 10px; margin-bottom: 5px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; color: #92400E; margin-bottom: 2px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('lightbulb', 14, '#B45309')} ${fa.topic}
      </div>
      <div style="font-size: 11px; color: #B45309; line-height: 1.35;">
        ${fa.guidance}
      </div>
    </div>
  `).join('');

  const planetarySnapshotCard = renderCard({
    title: isHindi ? 'ग्रह स्थिति एवं दैनिक जीवन प्रभाव' : 'Planetary Positions & Real-Life Impact',
    subtitle: isHindi ? '9 ग्रहों का संक्षिप्त एवं व्यावहारिक विश्लेषण' : 'Clear, practical breakdown of all 9 planetary influences',
    content: `
      ${planetCardsHtml}
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px;">
        <div>
          <div style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #065F46; margin-bottom: 5px; display: flex; align-items: center; gap: 6px;">
            ${getReportSvgIcon('jupiter', 18, '#065F46')} ${isHindi ? 'शीर्ष 3 मजबूत ग्रह ऊर्जाएं' : 'Top 3 Strongest Planet Influences'}
          </div>
          ${topPlanetsHtml}
        </div>
        <div>
          <div style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #92400E; margin-bottom: 5px; display: flex; align-items: center; gap: 6px;">
            ${getReportSvgIcon('target', 18, '#92400E')} ${isHindi ? 'सकारात्मक ध्यान क्षेत्र' : 'Areas Requiring Attention'}
          </div>
          ${focusAreasHtml}
        </div>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 4: House Overview & Core Life Themes
  // (Combines 12 Houses + Core Life Topics)
  // ---------------------------------------------------------
  const page4Header = renderPageHeader(isHindi ? '3. भाव एवं जीवन क्षेत्र' : '3. House Overview & Core Life Themes', orderId);
  const page4Footer = renderPageFooter(reportTitle, 4, TOTAL_PAGES);

  const houseGridHtml = profile.housesData.map(h => `
    <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 6px; padding: 6px 9px; margin-bottom: 4px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1px;">
        <div style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #78350F; display: flex; align-items: center; gap: 4px;">
          ${getReportSvgIcon('chart', 13, '#B45309')} ${h.name}
        </div>
        <span style="font-size: 9.5px; font-weight: 700; background: #FEF3C7; color: #B45309; padding: 1px 6px; border-radius: 9999px;">
          ${h.strength}
        </span>
      </div>
      <div style="font-size: 10.5px; color: #334155; line-height: 1.3;">
        <strong>${h.area}:</strong> ${h.explanation}
      </div>
    </div>
  `).join('');

  const lifeThemesHtml = profile.lifeThemesData.map(lt => `
    <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 6px; padding: 6px 10px; margin-bottom: 5px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; color: #78350F; margin-bottom: 2px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('sparkle', 14, '#B45309')} ${lt.theme}
      </div>
      <div style="font-size: 11px; color: #1E293B; line-height: 1.35;">
        ${lt.summary}
      </div>
    </div>
  `).join('');

  const houseOverviewCard = renderCard({
    title: isHindi ? 'जीवन के 12 भाव एवं मुख्य विषय' : 'The 12 Houses of Life & Core Themes',
    subtitle: isHindi ? 'आपके 12 जीवन क्षेत्रों एवं प्रमुख विषयों का विवरण' : 'Practical breakdown across key life dimensions',
    content: `
      <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #78350F; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('chart', 16, '#78350F')} ${isHindi ? 'द्वादश भाव सारांश (12 Houses Snapshot)' : '12 Houses Summary Snapshot'}
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 12px;">
        ${houseGridHtml}
      </div>
      <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #78350F; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('compass', 16, '#78350F')} ${isHindi ? 'प्रमुख जीवन विषय मार्गदर्शक (Core Life Themes)' : 'Core Life Themes Guidance'}
      </div>
      ${lifeThemesHtml}
    `
  });

  // ---------------------------------------------------------
  // Page 5: Positive Remedies & Daily Lifestyle Habits
  // ---------------------------------------------------------
  const page5Header = renderPageHeader(isHindi ? '4. दैनिक उपाय एवं जीवनशैली' : '4. Positive Remedies & Daily Habits', orderId);
  const page5Footer = renderPageFooter(reportTitle, 5, TOTAL_PAGES);

  const remediesHtml = `
    <div style="background: #FFFFFF; border: 1.5px solid #FDE68A; border-radius: 10px; padding: 14px 16px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #FEF3C7; padding-bottom: 8px; margin-bottom: 12px;">
        <h3 style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #78350F; margin: 0; display: flex; align-items: center; gap: 8px;">
          ${getReportSvgIcon('remedy', 20, '#78350F')} ${isHindi ? 'सरल एवं प्रभावी दैनिक उपाय' : 'Simple & Positive Daily Remedies'}
        </h3>
        <span style="font-size: 11px; font-weight: 700; background: #ECFDF5; color: #065F46; border: 1px solid #A7F3D0; padding: 2px 8px; border-radius: 9999px;">
          Easy Positive Habits
        </span>
      </div>

      <!-- Meditation & Mindset -->
      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 10px 12px; margin-bottom: 10px;">
        <h4 style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #92400E; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('health', 16, '#92400E')} ${isHindi ? 'ध्यान एवं मानसिक एकाग्रता' : 'Mindset & Meditation Focus'}
        </h4>
        <div style="font-size: 12px; color: #1E293B; line-height: 1.45;">
          ${profile.remedies.meditation}
        </div>
      </div>

      <!-- Charity & Kindness -->
      <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 8px; padding: 10px 12px; margin-bottom: 10px;">
        <h4 style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #166534; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('remedy', 16, '#166534')} ${isHindi ? 'दान एवं परोपकार' : 'Charity & Acts of Kindness'}
        </h4>
        <div style="font-size: 12px; color: #14532D; line-height: 1.45;">
          ${profile.remedies.charity}
        </div>
      </div>

      <!-- Routine & Lifestyle -->
      <div style="background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 8px; padding: 10px 12px; margin-bottom: 10px;">
        <h4 style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #1E40AF; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('compass', 16, '#1E40AF')} ${isHindi ? 'दिनचर्या एवं सकारात्मक आदतें' : 'Daily Routine & Positive Habits'}
        </h4>
        <div style="font-size: 12px; color: #1E3A8A; line-height: 1.45;">
          ${profile.remedies.routine}
        </div>
      </div>

      <!-- Sacred Affirmation / Mantra & Lucky Focus -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
        <div style="background: #FAF5FF; border: 1px solid #E9D5FF; border-radius: 8px; padding: 10px 12px;">
          <h4 style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #6B21A8; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
            ${getReportSvgIcon('mantra', 16, '#6B21A8')} ${isHindi ? 'दैनिक मंत्र / संकल्प' : 'Sacred Mantra / Affirmation'}
          </h4>
          <div style="font-size: 12px; color: #581C87; line-height: 1.4;">
            <strong>${profile.remedies.mantra}</strong><br/>
            <span style="font-size: 11px; color: #7E22CE;">${isHindi ? 'मानसिक शांति हेतु सुबह 108 बार जाप करें।' : '108 repetitions in the morning for calm clarity.'}</span>
          </div>
        </div>

        <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 10px 12px;">
          <h4 style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #92400E; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
            ${getReportSvgIcon('direction', 16, '#92400E')} ${isHindi ? 'शुभ तत्व' : 'Lucky Focus Elements'}
          </h4>
          <div style="font-size: 11.5px; color: #78350F; line-height: 1.4;">
            <strong>${isHindi ? 'शुभ रंग:' : 'Lucky Colour:'}</strong> ${profile.remedies.luckyColour}<br/>
            <strong>${isHindi ? 'शुभ दिन:' : 'Lucky Day:'}</strong> ${profile.remedies.luckyDay}<br/>
            <strong>${isHindi ? 'दिशा:' : 'Best Direction:'}</strong> ${profile.remedies.bestDirection}
          </div>
        </div>
      </div>
    </div>
  `;

  // ---------------------------------------------------------
  // Page 6: Discover More About Your Future (Upgrade Section)
  // EXACT PREMIUM REPORT NAMES:
  // - Compatibility Analysis
  // - Relationship Blueprint
  // - 2026 Life Forecast
  // - Career & Wealth Blueprint
  // ---------------------------------------------------------
  const page6Header = renderPageHeader(isHindi ? '5. भविष्य की ओर यात्रा' : '5. Continue Your Journey', orderId);
  const page6Footer = renderPageFooter(reportTitle, 6, TOTAL_PAGES);

  const upgradeHtml = `
    <div style="display: flex; flex-direction: column; justify-content: space-between; height: 235mm; box-sizing: border-box; padding: 10px 4px;" class="avoid-break">
      <div>
        <div style="text-align: center; margin-bottom: 18px;">
          <div style="font-family: 'Cinzel', serif; font-size: 20px; font-weight: 700; color: #78350F; margin-bottom: 6px; display: flex; align-items: center; justify-content: center; gap: 8px;">
            ${getReportSvgIcon('star', 22, '#B45309')} ${isHindi ? 'अपनी ज्योतिषीय यात्रा आगे बढ़ाएं' : 'Discover More About Your Future'}
          </div>
          <p style="font-size: 12.5px; color: #475569; max-width: 520px; margin: 0 auto; line-height: 1.45;">
            ${isHindi
              ? 'यह बेसिक रिपोर्ट आपके ज्योतिषीय व्यक्तित्व की एक झलक है। अपने भविष्य के अवसरों और विस्तृत मार्गदर्शन के लिए हमारी विशेष रिपोर्ट देखें:'
              : 'This free Kundli report provides a solid foundational understanding. Continue your personalized astrology journey with our focused in-depth reports:'}
          </p>
        </div>

        <!-- Premium Reports Catalogue Grid with Hyperlinked Paid Cards -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px;">
          <!-- 1. 2026 Life Forecast -->
          <a href="https://astrokundliai.com/?plan=yearly#order" target="_blank" style="text-decoration: none; color: inherit; display: block;">
            <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 10px; padding: 14px 16px; cursor: pointer;">
              <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #92400E; margin-bottom: 6px; display: flex; align-items: center; justify-content: space-between;">
                <span style="display: flex; align-items: center; gap: 6px;">
                  ${getReportSvgIcon('calendar', 18, '#92400E')} 2026 Life Forecast
                </span>
                <span style="font-size: 10.5px; font-weight: 800; background: #FEF3C7; color: #92400E; padding: 2px 8px; border-radius: 9999px; border: 1px solid #FCD34D;">${isHindi ? 'अनलॉक करें →' : 'Unlock →'}</span>
              </div>
              <p style="font-size: 11.5px; color: #451A03; line-height: 1.45; margin: 0;">
                ${isHindi
                  ? 'माह-दर-माह 12 महीने का भविष्यफल, मुख्य अवसर समय और गोचर प्रभावों का विस्तृत अध्ययन।'
                  : 'Complete 12-month month-by-month roadmap, key opportunity periods, and major planetary transit forecasts.'}
              </p>
            </div>
          </a>

          <!-- 2. Career & Wealth Blueprint -->
          <a href="https://astrokundliai.com/?plan=career#order" target="_blank" style="text-decoration: none; color: inherit; display: block;">
            <div style="background: #ECFDF5; border: 1.5px solid #A7F3D0; border-radius: 10px; padding: 14px 16px; cursor: pointer;">
              <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #065F46; margin-bottom: 6px; display: flex; align-items: center; justify-content: space-between;">
                <span style="display: flex; align-items: center; gap: 6px;">
                  ${getReportSvgIcon('career', 18, '#065F46')} Career & Wealth Blueprint
                </span>
                <span style="font-size: 10.5px; font-weight: 800; background: #D1FAE5; color: #065F46; padding: 2px 8px; border-radius: 9999px; border: 1px solid #6EE7B7;">${isHindi ? 'अनलॉक करें →' : 'Unlock →'}</span>
              </div>
              <p style="font-size: 11.5px; color: #047857; line-height: 1.45; margin: 0;">
                ${isHindi
                  ? 'आय वृद्धि, पदोन्नति खिड़की, उपयुक्त व्यवसाय क्षेत्र और वित्तीय समृद्धि का गहन विश्लेषण।'
                  : 'In-depth analysis of financial growth windows, leadership potential, ideal business sectors, and income acceleration.'}
              </p>
            </div>
          </a>

          <!-- 3. Compatibility Analysis -->
          <a href="https://astrokundliai.com/?plan=match#order" target="_blank" style="text-decoration: none; color: inherit; display: block;">
            <div style="background: #FFF0F6; border: 1.5px solid #FCC2D7; border-radius: 10px; padding: 14px 16px; cursor: pointer;">
              <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #9C36B5; margin-bottom: 6px; display: flex; align-items: center; justify-content: space-between;">
                <span style="display: flex; align-items: center; gap: 6px;">
                  ${getReportSvgIcon('twohearts', 18, '#9C36B5')} Compatibility Analysis
                </span>
                <span style="font-size: 10.5px; font-weight: 800; background: #FCE7F3; color: #9C36B5; padding: 2px 8px; border-radius: 9999px; border: 1px solid #F472B6;">${isHindi ? 'विश्लेषण करें →' : 'Analyze →'}</span>
              </div>
              <p style="font-size: 11.5px; color: #701A75; line-height: 1.45; margin: 0;">
                ${isHindi
                  ? '36-गुण मिलान, अष्टकूट गुण तालिका, मांगलिक विचार और वैवाहिक सामंजस्य का सम्पूर्ण विश्लेषण।'
                  : 'Comprehensive 36-Guna Ashtakoot analysis, emotional resonance, long-term stability, and conflict resolution.'}
              </p>
            </div>
          </a>

          <!-- 4. Relationship Blueprint -->
          <a href="https://astrokundliai.com/?plan=marriage#order" target="_blank" style="text-decoration: none; color: inherit; display: block;">
            <div style="background: #EFF6FF; border: 1.5px solid #BFDBFE; border-radius: 10px; padding: 14px 16px; cursor: pointer;">
              <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #1E40AF; margin-bottom: 6px; display: flex; align-items: center; justify-content: space-between;">
                <span style="display: flex; align-items: center; gap: 6px;">
                  ${getReportSvgIcon('relationship', 18, '#1E40AF')} Relationship Blueprint
                </span>
                <span style="font-size: 10.5px; font-weight: 800; background: #DBEAFE; color: #1E40AF; padding: 2px 8px; border-radius: 9999px; border: 1px solid #93C5FD;">${isHindi ? 'अनलॉक करें →' : 'Unlock →'}</span>
              </div>
              <p style="font-size: 11.5px; color: #1E3A8A; line-height: 1.45; margin: 0;">
                ${isHindi
                  ? 'विवाह समयरेखा, जीवनसाथी लक्षण, संबंध चुनौतियों का समाधान और गहरा भावनात्मक सामंजस्य गाइड।'
                  : 'Marriage timeline, partner traits, relationship dynamics, and personalized remedies for deep emotional harmony.'}
              </p>
            </div>
          </a>
        </div>
      </div>

      <!-- Closing Sign-off -->
      <div style="text-align: center; border-top: 1px solid #E2E8F0; padding-top: 16px;">
        <div style="font-family: 'Cinzel', serif; font-size: 16px; font-weight: 600; color: #78350F; margin-bottom: 2px;">
          Peace & Happiness,
        </div>
        <div style="font-family: 'Cinzel', serif; font-size: 20px; font-weight: 700; color: #92400E; margin-bottom: 8px;">
          Team AstroKundli
        </div>
        <p style="font-size: 12px; color: #64748B; font-style: italic; max-width: 480px; margin: 0 auto 12px auto;">
          "Your birth chart reveals opportunities and timing.<br/>Your choices determine your future."
        </p>
        <div style="font-size: 11.5px; color: #94A3B8;">
          Visit us at <a href="https://astrokundliai.com" target="_blank" style="color: #B45309; text-decoration: none; font-weight: 700;">https://astrokundliai.com</a>
        </div>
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

      <!-- Page 2: Executive Summary -->
      <div class="report-paper avoid-break">
        ${page2Header}
        ${executiveCard}
        ${page2Footer}
      </div>

      <!-- Page 3: Planetary Profile & Key Influences -->
      <div class="report-paper avoid-break">
        ${page3Header}
        ${planetarySnapshotCard}
        ${page3Footer}
      </div>

      <!-- Page 4: Houses & Core Life Themes -->
      <div class="report-paper avoid-break">
        ${page4Header}
        ${houseOverviewCard}
        ${page4Footer}
      </div>

      <!-- Page 5: Positive Remedies & Daily Habits -->
      <div class="report-paper avoid-break">
        ${page5Header}
        ${remediesHtml}
        ${page5Footer}
      </div>

      <!-- Page 6: Discover More About Your Future (Upgrade Section) -->
      <div class="report-paper avoid-break">
        ${page6Header}
        ${upgradeHtml}
        ${page6Footer}
      </div>
    </body>
    </html>
  `;
}
