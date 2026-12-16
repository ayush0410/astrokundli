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
  renderReportClosingPage,
  escapeHtml
} from '../designSystem/components';
import {
  renderThreePartScoreCard,
  renderNorthIndianKundliSVG
} from '../visualizationSystem';
import { calculateAstrologyFactSheetSafe, convertFactSheetToLegacyAstroData } from '../../lib/astrology';
import {
  calculateMonthlyTransits,
  pickBestAndCarefulMonths,
  explainMonth,
  mainAreaHouse,
  monthLabel,
  rankLabels,
  AREA_GUIDE,
  type MonthlyTransit
} from '../../lib/astrology/monthlyTransits';
import {
  renderSummaryFirstPage,
  buildBirthLine,
  shortSentence
} from '../designSystem/summaryPage';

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
    .replace(/\b(Lagna Lord|10th Lord|9th Lord|2nd Lord|11th Lord|7th Lord|5th Lord|House Lord|Bhava Lord)\b/gi, 'Personal strength and life indicator')
    .replace(/\b(Lagna|Ascendant)\b/gi, 'Core personality & natural style')
    .replace(/\b(Bhava|Bhavas)\b/gi, 'Life area')
    .replace(/\b(10th House|Tenth House|Karma Bhava)\b/gi, 'Career & work life')
    .replace(/\b(1st House|First House)\b/gi, 'Self & personal wellbeing')
    .replace(/\b(2nd House|Second House)\b/gi, 'Money, savings & family resources')
    .replace(/\b(5th House|Fifth House)\b/gi, 'Creativity, learning & ideas')
    .replace(/\b(7th House|Seventh House)\b/gi, 'Relationships & partnership')
    .replace(/\b(9th House|Ninth House)\b/gi, 'Higher growth, guidance & fortune')
    .replace(/\b(11th House|Eleventh House)\b/gi, 'Income, rewards & social circle')
    .replace(/\b(12th House|Twelfth House)\b/gi, 'Rest, reflection & planning')
    .replace(/\b(Vimshottari Dasha|Vimshottari|Mahadasha|Antardasha|Dasha|Dashas)\b/gi, 'Life chapter')
    .replace(/\b(Nakshatra|Nakshatras|Graha|Grahas)\b/gi, 'Personal strength factor')
    .replace(/\b(Rahu)\b/gi, 'New ambitions & exploration')
    .replace(/\b(Ketu)\b/gi, 'Deep focus & inner reflection')
    .replace(/\b(Sun|Surya)\b/gi, 'Confidence & vitality')
    .replace(/\b(Moon|Chandra)\b/gi, 'Mindset & feelings')
    .replace(/\b(Mars|Mangal)\b/gi, 'Drive & action energy')
    .replace(/\b(Mercury|Budha)\b/gi, 'Communication & analytical skills')
    .replace(/\b(Jupiter|Guru)\b/gi, 'Wisdom & growth')
    .replace(/\b(Venus|Shukra)\b/gi, 'Warmth, harmony & relationships')
    .replace(/\b(Saturn|Shani)\b/gi, 'Patience, discipline & steady effort')
    .replace(/\b(Vedic|Horoscope|Kundli|Jyotish|Transit|Transits|Yogas|Yoga|Aspects|Aspect)\b/gi, 'Personal life guidance')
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

/**
 * Dynamically derives annual Life Momentum, 6-Dimension Executive Dashboard,
 * and 5-Area Deep Dive from seeker's birth chart, active Dasha, and annual planetary transits.
 * Adheres to simple everyday conversational language with zero astrology jargon or corporate buzzwords.
 */
function deriveDynamicYearlyLifeAreas(factSheet: any, currentYear: number, isHindi: boolean, seed: number) {
  const natalAscSignIdx = factSheet?.ascendant?.signIndex ?? 0;
  const natalMoonSignIdx = factSheet?.moonProfile?.signIndex ?? 0;
  const activeMahadasha = factSheet?.currentDasha?.activeMahadasha || 'Jupiter';
  const activeAntardasha = factSheet?.currentDasha?.activeAntardasha || 'Saturn';

  // Compute mid-year transits for currentYear
  const transitCalc = calculateAstrologyFactSheetSafe({
    name: 'Annual Transit',
    dob: `${currentYear}-06-15`,
    tob: '12:00 PM',
    pob: 'New Delhi, India'
  });
  const transitPlanets = transitCalc.success ? transitCalc.factSheet.planets : null;
  const jupSignIdx = transitPlanets?.Jupiter?.signIndex ?? 3;
  const satSignIdx = transitPlanets?.Saturn?.signIndex ?? 11;
  const rahuSignIdx = transitPlanets?.Rahu?.signIndex ?? 10;
  const ketuSignIdx = transitPlanets?.Ketu?.signIndex ?? 4;

  const jupHouseLagna = ((jupSignIdx - natalAscSignIdx + 12) % 12) + 1;
  const satHouseLagna = ((satSignIdx - natalAscSignIdx + 12) % 12) + 1;
  const rahuHouseLagna = ((rahuSignIdx - natalAscSignIdx + 12) % 12) + 1;
  const ketuHouseLagna = ((ketuSignIdx - natalAscSignIdx + 12) % 12) + 1;

  const jupHouseMoon = ((jupSignIdx - natalMoonSignIdx + 12) % 12) + 1;
  const satHouseMoon = ((satSignIdx - natalMoonSignIdx + 12) % 12) + 1;

  // 1. Life Momentum
  let momentum: { type: string; titleEn: string; titleHi: string; descEn: string; descHi: string };
  if ([1, 5, 9, 10, 11].includes(jupHouseLagna)) {
    momentum = {
      type: "Growth",
      titleEn: "Rising Confidence & New Opportunities",
      titleHi: "आत्मविश्वास और नए अवसर",
      descEn: "A promising time to take thoughtful initiative, explore fresh opportunities, and build on your natural strengths.",
      descHi: "सोच-समझकर नई पहल करने, नए अवसरों को तलाशने और अपनी खूबियों को निखारने का एक अच्छा समय।"
    };
  } else if ([1, 4, 7, 8, 10].includes(satHouseLagna)) {
    momentum = {
      type: "Stability",
      titleEn: "Steady Foundation & Disciplined Growth",
      titleHi: "मजबूत नींव और निरंतर प्रगति",
      descEn: "A period focused on steady patience, building reliable routines, and strengthening your long-term security.",
      descHi: "धैर्य बनाए रखने, दिनचर्या को व्यवस्थित करने और अपनी दीर्घकालिक सुरक्षा को मजबूत करने पर केंद्रित समय।"
    };
  } else if ([6, 10, 11].includes(rahuHouseLagna)) {
    momentum = {
      type: "Adaptability",
      titleEn: "Active Exploration & Changing Horizons",
      titleHi: "नए अनुभव और बदलाव की दिशा",
      descEn: "An active phase for learning new skills, adapting to changing situations, and discovering fresh directions.",
      descHi: "नई चीजें सीखने, बदलती परिस्थितियों में ढलने और नए रास्ते तलाशने का एक सक्रिय समय।"
    };
  } else {
    momentum = {
      type: "Balance",
      titleEn: "Balanced Progress & Clarity",
      titleHi: "संतुलित प्रगति और स्पष्टता",
      descEn: "A steady year to balance your work, family, and personal goals while maintaining daily peace of mind.",
      descHi: "दैनिक शांति बनाए रखते हुए अपने काम, परिवार और व्यक्तिगत लक्ष्यों में तालमेल बैठाने का एक स्थिर वर्ष।"
    };
  }

  // 2. Biggest Opportunity, Challenge & Lesson
  let biggestOpportunity: string;
  if ([10, 11, 1].includes(jupHouseLagna)) {
    biggestOpportunity = isHindi
      ? "कार्यक्षेत्र में अपना प्रभाव बढ़ाना और ऐसी महत्वपूर्ण जिम्मेदारियों को संभालना जो आपकी खूबियों को सामने लाएं।"
      : "Expanding your influence at work and stepping into meaningful responsibilities that showcase your strengths.";
  } else if ([2, 5, 9, 11].includes(jupHouseLagna)) {
    biggestOpportunity = isHindi
      ? "बचत बढ़ाना, आमदनी के नए अवसर तलाशना और जीवन में काम आने वाले जरूरी हुनर सीखना।"
      : "Growing your savings, discovering new earning opportunities, and learning valuable practical skills.";
  } else if ([4, 7].includes(jupHouseLagna)) {
    biggestOpportunity = isHindi
      ? "पारिवारिक सामंजस्य को मजबूत करना, जीवनसाथी के साथ भरोसा गहरा करना और घर में शांति बनाए रखना।"
      : "Strengthening family harmony, deepening trust with your partner, and creating a peaceful home environment.";
  } else {
    biggestOpportunity = isHindi
      ? "दैनिक आदतों को अनुशासित करना और अपने निरंतर व भरोसेमंद काम के जरिए लोगों का विश्वास जीतना।"
      : "Building steady daily disciplines and earning lasting appreciation through dependable, high-quality work.";
  }

  let biggestChallenge: string;
  if ([10, 6, 1].includes(satHouseLagna)) {
    biggestChallenge = isHindi
      ? "कामकाज के व्यस्त दबाव को संभालते हुए अपनी सेहत और नींद पर कोई असर न पड़ने देना।"
      : "Managing busy work responsibilities without letting mental pressure affect your physical health and sleep.";
  } else if ([2, 8, 12].includes(satHouseLagna) || [2, 8].includes(rahuHouseLagna)) {
    biggestChallenge = isHindi
      ? "अचानक आने वाले घरेलू खर्चों पर नियंत्रण रखना और बिना सोचे-समझे किए जाने वाले पैसों के फैसलों से बचना।"
      : "Keeping a tight handle on unexpected household expenses and avoiding hasty, speculative financial choices.";
  } else if ([7, 4].includes(satHouseLagna) || [7, 4].includes(rahuHouseLagna)) {
    biggestChallenge = isHindi
      ? "पारिवारिक मतभेदों के दौरान धैर्य बनाए रखना और संवेदनशील मुद्दों पर शांत मन से बातचीत करना।"
      : "Practicing patience during family disagreements and making sure sensitive matters are discussed calmly.";
  } else {
    biggestChallenge = isHindi
      ? "कामकाज की भागदौड़ के बीच पर्याप्त विश्राम और अपनों के साथ सुकून के पलों का संतुलन बनाए रखना।"
      : "Balancing workplace demands with quiet personal rest and quality time for loved ones.";
  }

  let biggestLesson: string;
  if ([1, 10, 6].includes(satHouseLagna)) {
    biggestLesson = isHindi
      ? "सच्ची और स्थायी प्रगति जल्दबाजी के शॉर्टकट से नहीं, बल्कि शांत मन से रोज निरंतर मेहनत करने से मिलती है।"
      : "True progress is built on quiet, daily consistency rather than rushing into quick, short-lived shortcuts.";
  } else if ([1, 5, 9, 11].includes(jupHouseLagna)) {
    biggestLesson = isHindi
      ? "कई बिखरी हुई चीजों के पीछे भागने के बजाय कुछ खास प्राथमिकताओं पर ध्यान केंद्रित करना अधिक सफलता देता है।"
      : "Focusing your energy on a few deeply meaningful priorities brings far greater fulfillment than scattering attention.";
  } else {
    biggestLesson = isHindi
      ? "खुली बातचीत, आपसी सम्मान और धैर्य ही जीवन के हर बदलाव में सबसे बड़ा संबल बनते हैं।"
      : "Open communication, mutual respect, and patience are the greatest anchors through life's changing phases.";
  }

  // 3. Top 5 Life Area Deep Dives (Page 4)
  // Area 1: Career
  let careerStatus = isHindi ? "तरक्की और नई पहचान" : "Growth & Recognition";
  let careerSituation = isHindi
    ? "कार्यक्षेत्र में आपका प्रभाव और साख मजबूत है; वरिष्ठ लोग आपके निरंतर प्रयासों और विश्वसनीयता को देख रहे हैं।"
    : "Your credibility at work is solid; seniors and peers notice your steady efforts and dependability.";
  let careerOpportunity = isHindi
    ? "कोई नई जिम्मेदारी या प्रोजेक्ट जो आपको आगे बढ़ने और अपनी पहचान बनाने का अच्छा मौका देगा।"
    : "A fresh project or new responsibility that gives you a genuine chance to step up and stand out.";
  let careerAdvice = isHindi
    ? "सिर्फ रोजमर्रा के काम निपटाने के बजाय उन नतीजों पर ध्यान दें जो भविष्य में सच में मायने रखते हैं।"
    : "Focus on work that brings meaningful long-term results rather than just rushing through daily tasks.";
  let careerTeamwork = isHindi
    ? "दूसरों पर दबाव बनाने के बजाय शांति, स्पष्ट बातचीत और आपसी सहयोग से काम आगे बढ़ाएं।"
    : "Lead with patience, clear communication, and teamwork rather than pushing people too hard.";

  if ([10, 6].includes(satHouseLagna)) {
    careerStatus = isHindi ? "कड़ी मेहनत और मजबूत नींव" : "Dedicated Effort & Stability";
    careerSituation = isHindi
      ? "कामकाज में जिम्मेदारियां बढ़ सकती हैं; निरंतर लगन और समयबद्धता से आप अपनी साख मजबूत करेंगे।"
      : "Work responsibilities may feel demanding; steady dedication and punctuality will help you earn lasting trust.";
    careerOpportunity = isHindi
      ? "किसी जटिल काम में महारत हासिल करना जो आने वाले समय में आपको दूसरों से आगे रखेगा।"
      : "Mastering an important workflow or technical skill that sets you apart in the long run.";
    careerAdvice = isHindi
      ? "दबाव में जल्दबाजी करने के बजाय काम की गुणवत्ता और बारीकियों पर पूरा ध्यान दें।"
      : "Focus on high-quality work and attention to detail rather than rushing under pressure.";
    careerTeamwork = isHindi
      ? "सहकर्मियों के साथ धैर्य रखें और काम बांटते समय जिम्मेदारियों को स्पष्ट रूप से तय करें।"
      : "Be patient with coworkers and define roles clearly when sharing tasks.";
  } else if ([10, 6].includes(rahuHouseLagna)) {
    careerStatus = isHindi ? "नए अवसर और बदलाव" : "Fresh Roles & Adaptability";
    careerSituation = isHindi
      ? "कार्यक्षेत्र में नए तौर-तरीके सीखने या किसी नई भूमिका में ढलने के अनुकूल अवसर बनेंगे।"
      : "Opportunities arise to learn new tools, adapt to shifting team priorities, and expand your skill set.";
    careerOpportunity = isHindi
      ? "कोई नया काम शुरू करना या अपनी कार्यप्रणाली में आधुनिक तरीकों को अपनाना।"
      : "Pitching creative ideas or applying modern methods to solve recurring bottlenecks.";
    careerAdvice = isHindi
      ? "कोई भी बड़ा फैसला लेने से पहले पूरी जानकारी जुटाएं और अनुभवी लोगों से सलाह लें।"
      : "Verify facts thoroughly and seek experienced guidance before making major career moves.";
    careerTeamwork = isHindi
      ? "बातचीत में पूरी पारदर्शिता रखें ताकि किसी भी स्तर पर गलतफहमी की गुंजाइश न रहे।"
      : "Communicate clearly and openly so expectations stay transparent across your team.";
  }

  // Area 2: Wealth
  let wealthStatus = isHindi ? "स्थिर आय और बचत" : "Steady Income & Growth";
  let wealthFlow = isHindi
    ? "नियमित आय स्थिर रहेगी; किसी अतिरिक्त काम या हुनर से आमदनी के नए मौके मिल सकते हैं।"
    : "Your regular income stays steady, with good potential for extra income from side projects or new skills.";
  let wealthCaution = isHindi
    ? "अच्छे समय में भी गैर-जरूरी बड़े खर्चों और जल्दबाजी में किए गए सौदों से बचें।"
    : "Even in comfortable months, watch discretionary spending and avoid unverified investments.";
  let wealthSavings = isHindi
    ? "अतिरिक्त बचत को सुरक्षित और भरोसेमंद विकल्पों में लगाएं ताकि पूंजी सुरक्षित रहे।"
    : "Put extra savings into reliable, low-risk options and make long-term financial security a priority.";
  let wealthBuffer = isHindi
    ? "मन की शांति के लिए कम से कम 4 से 6 महीने के खर्च जितना पैसा आसानी से उपलब्ध खाते में रखें।"
    : "Keep 4 to 6 months of living expenses saved in an easily accessible emergency fund for peace of mind.";

  if ([2, 8, 11, 12].includes(satHouseLagna)) {
    wealthStatus = isHindi ? "बजट का अनुशासन" : "Disciplined Budgeting";
    wealthFlow = isHindi
      ? "आमदनी नियमित रहेगी लेकिन बचत बढ़ाने के लिए खर्चों पर निरंतर नियंत्रण जरूरी होगा।"
      : "Income remains steady, but building savings requires conscious, day-to-day spending discipline.";
    wealthCaution = isHindi
      ? "साल के मध्य में अचानक आने वाले खर्चों के लिए तैयार रहें और किसी को बिना लिखा-पढ़ी उधार न दें।"
      : "Prepare for unexpected maintenance or household costs and avoid informal lending without clear terms.";
    wealthSavings = isHindi
      ? "पुराने कर्जों को निपटाने और सुरक्षित सरकारी या बैंक योजनाओं में बचत करने को प्राथमिकता दें।"
      : "Prioritize clearing high-interest debt and channel savings into secure, proven bank or government plans.";
    wealthBuffer = isHindi
      ? "आपातकालीन फंड को मजबूत करना आपकी सबसे बड़ी वित्तीय सुरक्षा और मानसिक शांति बनेगा।"
      : "Strengthening your emergency buffer early in the year will be your biggest source of financial peace.";
  }

  // Area 3: Relationships
  let relStatus = isHindi ? "आपसी समझ और निकटता" : "Warmth & Mutual Care";
  let relFeel = isHindi
    ? "परिवार और जीवनसाथी के साथ सामंजस्य अच्छा रहेगा; आपसी बातचीत से मन को सुकून मिलेगा।"
    : "Family life and partnership enjoy warmth, mutual respect, and reassuring emotional comfort.";
  let relQualityTime = isHindi
    ? "सप्ताह में कुछ समय बिना फोन या काम की चिंता के सिर्फ एक-दूसरे के लिए निकालें।"
    : "Set aside regular time each week without phones or work screens to truly connect with each other.";
  let relDisagreements = isHindi
    ? "बहस के समय तुरंत जवाब देने के बजाय थोड़ी देर रुकें और शांति से बात सुलझाएं।"
    : "Pause before reacting during stressful moments; focus on finding a fair solution together.";
  let relFuture = isHindi
    ? "घर और जीवन से जुड़े फैसलों पर खुलकर चर्चा करें ताकि दोनों का मन एक हो।"
    : "Talk openly about your shared dreams, travel plans, and home goals so you stay on the same page.";

  if ([7, 4, 8].includes(satHouseLagna) || [7, 4].includes(rahuHouseLagna)) {
    relStatus = isHindi ? "धैर्य और स्पष्ट बातचीत" : "Patience & Clear Communication";
    relFeel = isHindi
      ? "व्यस्त दिनचर्या और जिम्मेदारियों के कारण कभी-कभी बातचीत में थोड़ी दूरी महसूस हो सकती है।"
      : "Demanding schedules or conflicting family duties may occasionally create temporary distance.";
    relQualityTime = isHindi
      ? "दिन में कम से कम एक बार साथ बैठकर चाय पीने या भोजन करने का नियम बनाएं।"
      : "Make it a daily habit to share at least one quiet meal or evening tea together without distractions.";
    relDisagreements = isHindi
      ? "थके होने पर संवेदनशील मुद्दों पर बात करने से बचें; शांत मन से बात करने से बात सुलझेगी।"
      : "Avoid discussing sensitive topics when exhausted; revisit them calmly after resting.";
    relFuture = isHindi
      ? "पारिवारिक जिम्मेदारियों को आपस में बांटें ताकि किसी एक पर सारा बोझ न पड़े।"
      : "Share household chores and family duties fairly so neither person feels overburdened.";
  }

  // Area 4: Health (Physical vitality & mental peace)
  const healthStatus = isHindi ? "संतुलित जीवनशैली" : "Balanced Routine & Vitality";
  const healthPacing = isHindi
    ? "लगातार बिना रुके काम करने के बजाय बीच-बीच में छोटे ब्रेक लें ताकि थकान न हो।"
    : "Break up long working hours with brief pauses to stretch and give your eyes and mind a rest.";
  const healthFresh = isHindi
    ? "पर्याप्त पानी पिएं, समय पर पौष्टिक खाना खाएं और नियमित रूप से ताजी हवा में समय बिताएं।"
    : "Drink plenty of water, eat wholesome home-cooked meals on time, and get regular fresh air.";
  const healthHabits = isHindi
    ? "चाय-कॉफी सीमित रखें और रोजाना 20 मिनट सुबह या शाम टहलने की आदत डालें।"
    : "Keep caffeine reasonable and make a brisk 20-minute morning or evening walk part of your daily routine.";
  const healthSleep = isHindi
    ? "सोने से 45 मिनट पहले स्क्रीन बंद करने से दिमाग शांत रहेगा और गहरी नींद आएगी।"
    : "Put away mobile phones and laptops 45 minutes before bedtime to enjoy deeper, restorative sleep.";

  // Area 5: Personal Growth
  let growthStatus = isHindi ? "हुनर निखारना और नया सीखना" : "Active Learning & Skills";
  let growthAbility = isHindi
    ? "नई चीजें और जरूरी हुनर सीखने के लिए आपका दिमाग बहुत उत्सुक और ग्रहणशील रहेगा।"
    : "Your mind is sharp, curious, and receptive for mastering practical concepts and useful new skills.";
  let growthSkills = isHindi
    ? "बातचीत की कला, पैसों की समझ या अपने काम से जुड़ी नई तकनीकों को सीखें।"
    : "Focus on learning things that help your everyday life—like public speaking, money management, or modern tools.";
  let growthMindset = isHindi
    ? "सब काम अकेले करने के बजाय दूसरों का सहयोग लेना और जिम्मेदारियां बांटना सीखें।"
    : "Shift from trying to do every single task yourself to trusting colleagues and family with shared duties.";
  let growthMilestone = isHindi
    ? "साल खत्म होने से पहले कोई उपयोगी कोर्स पूरा करने या नई अच्छी आदत पक्की करने का लक्ष्य रखें।"
    : "Aim to complete a meaningful certificate, finish a reading goal, or master a new healthy habit by year-end.";

  if (![1, 5, 9, 3].includes(jupHouseLagna)) {
    growthStatus = isHindi ? "धैर्य और आत्म-विकास" : "Self-Discipline & Focus";
    growthAbility = isHindi
      ? "गहन अध्ययन और किसी एक विषय में महारत हासिल करने के लिए यह समय बहुत अनुकूल है।"
      : "Your ability to focus deeply on one subject at a time provides a big advantage for skill building.";
    growthSkills = isHindi
      ? "समय प्रबंधन, संगठनात्मक क्षमता और जटिल समस्याओं को सुलझाने के कौशल पर ध्यान दें।"
      : "Focus on mastering time management, organization, and methodical problem-solving in your field.";
    growthMindset = isHindi
      ? "दूसरों से अपनी तुलना करने के बजाय अपनी खुद की दैनिक प्रगति पर ध्यान केंद्रित करें।"
      : "Stop comparing your pace to others; measure your progress against your own past milestones.";
    growthMilestone = isHindi
      ? "किसी पुरानी अधूरी योजना या जरूरी प्रोजेक्ट को इस साल पूरी तरह समाप्त करने का संकल्प लें।"
      : "Resolve to complete a major pending home project or professional credential before the year ends.";
  }

  const deepDiveAreas = [
    {
      areaKey: "Career",
      title: isHindi ? "1. करियर और कामकाज" : "1. Career & Work Life",
      status: careerStatus,
      fields: [
        { label: isHindi ? "वर्तमान स्थिति:" : "Current Situation:", value: careerSituation },
        { label: isHindi ? "छिपा हुआ अवसर:" : "Hidden Opportunity:", value: careerOpportunity },
        { label: isHindi ? "आगे बढ़ने की सलाह:" : "Growth Advice:", value: careerAdvice },
        { label: isHindi ? "साथ काम करने का तरीका:" : "Working With Others:", value: careerTeamwork }
      ]
    },
    {
      areaKey: "Wealth",
      title: isHindi ? "2. धन, बचत और आर्थिक स्थिति" : "2. Money, Savings & Financial Flow",
      status: wealthStatus,
      fields: [
        { label: isHindi ? "आय का रुझान:" : "Income Flow:", value: wealthFlow },
        { label: isHindi ? "पैसे की सावधानी:" : "Spending Watch-out:", value: wealthCaution },
        { label: isHindi ? "बचत और निवेश:" : "Savings & Investments:", value: wealthSavings },
        { label: isHindi ? "इमरजेंसी फंड:" : "Emergency Fund:", value: wealthBuffer }
      ]
    },
    {
      areaKey: "Relationships",
      title: isHindi ? "3. रिश्ते, परिवार और दांपत्य जीवन" : "3. Relationships, Partner & Family",
      status: relStatus,
      fields: [
        { label: isHindi ? "रिश्ते का हाल:" : "How Things Feel:", value: relFeel },
        { label: isHindi ? "साथ समय बिताना:" : "Quality Time:", value: relQualityTime },
        { label: isHindi ? "गलतफहमी दूर करना:" : "Handling Disagreements:", value: relDisagreements },
        { label: isHindi ? "भविष्य की योजनाएं:" : "Looking Ahead Together:", value: relFuture }
      ]
    },
    {
      areaKey: "Health",
      title: isHindi ? "4. सेहत, ऊर्जा और दिनचर्या" : "4. Health, Energy & Daily Wellbeing",
      status: healthStatus,
      fields: [
        { label: isHindi ? "काम और आराम की गति:" : "Work & Rest Pace:", value: healthPacing },
        { label: isHindi ? "तरोताजा रहने का उपाय:" : "Staying Fresh:", value: healthFresh },
        { label: isHindi ? "दैनिक आदतें:" : "Daily Habits:", value: healthHabits },
        { label: isHindi ? "अच्छी नींद:" : "Good Sleep:", value: healthSleep }
      ]
    },
    {
      areaKey: "PersonalGrowth",
      title: isHindi ? "5. व्यक्तिगत विकास और नया सीखना" : "5. Learning, Skills & Personal Growth",
      status: growthStatus,
      fields: [
        { label: isHindi ? "सीखने की क्षमता:" : "Learning Ability:", value: growthAbility },
        { label: isHindi ? "नया हुनर:" : "Skills to Build:", value: growthSkills },
        { label: isHindi ? "मानसिक सोच:" : "Mindset Shift:", value: growthMindset },
        { label: isHindi ? "साल का लक्ष्य:" : "Yearly Milestone:", value: growthMilestone }
      ]
    }
  ];

  // 4. Executive Dashboard (6 Dimensions for Page 3)
  // Dynamic 6th dimension depending on active house activations
  let dim6Key = "DomesticHarmony";
  let dim6Label = isHindi ? "गृह शांति और पारिवारिक सुख" : "Home Peace & Household Comfort";
  let dim6Status = isHindi ? "घरेलू स्थिरता" : "Comfort & Anchor";
  let dim6Interp = isHindi
    ? "घर का माहौल पूरे साल आपको मानसिक संबल देगा; पारिवारिक मामलों को मिलकर सुलझाएं।"
    : "Your home environment serves as a comforting haven and emotional anchor throughout the year.";

  if ([9, 5].includes(jupHouseLagna)) {
    dim6Key = "HigherLearning";
    dim6Label = isHindi ? "उच्च ज्ञान और मार्गदर्शन" : "Higher Learning & Guidance";
    dim6Status = isHindi ? "ज्ञान अर्जन" : "Curious Exploration";
    dim6Interp = isHindi
      ? "अनुभवी लोगों से मार्गदर्शन लेने और गहरी समझ विकसित करने के लिए यह वर्ष बहुत फलदायी है।"
      : "Seeking advice from experienced mentors and exploring deeper knowledge brings meaningful clarity.";
  } else if ([11].includes(jupHouseLagna) || [11].includes(satHouseLagna) || [11].includes(rahuHouseLagna)) {
    dim6Key = "Friendships";
    dim6Label = isHindi ? "सामाजिक मेलजोल और मित्र" : "Friendships & Connections";
    dim6Status = isHindi ? "सकारात्मक जुड़ाव" : "Supportive Circle";
    dim6Interp = isHindi
      ? "अच्छे मित्रों और शुभचिंतकों का साथ आपको नई दिशा और भावनात्मक सहारा देगा।"
      : "Supportive friends and genuine well-wishers offer encouragement and fresh perspectives.";
  } else if ([3].includes(rahuHouseLagna) || [3].includes(jupHouseLagna)) {
    dim6Key = "CreativeCourage";
    dim6Label = isHindi ? "साहस और नई पहल" : "Creative Courage & Initiative";
    dim6Status = isHindi ? "सक्रिय पहल" : "Bold Initiative";
    dim6Interp = isHindi
      ? "अपनी योजनाओं पर खुद भरोसा करके कदम आगे बढ़ाने से नए रास्ते खुलेंगे।"
      : "Trusting your own ideas and taking constructive initiative opens up exciting new pathways.";
  }

  const formattedDimensions = [
    {
      key: "Career",
      label: isHindi ? "करियर और कामकाज की दिशा" : "Career & Work Direction",
      status: careerStatus,
      interpretation: isHindi
        ? "कार्यक्षेत्र में निरंतरता, लगन और स्पष्ट संवाद से आपके प्रभाव और पहचान में लगातार वृद्धि होगी।"
        : "Steady consistency, punctuality, and open teamwork will continue to strengthen your professional reputation."
    },
    {
      key: "Money",
      label: isHindi ? "धन और आर्थिक सुरक्षा" : "Money & Financial Security",
      status: wealthStatus,
      interpretation: isHindi
        ? "नियमित बचत और बजट के अनुशासन पर ध्यान देने से आपकी आर्थिक स्थिति सुरक्षित और मजबूत बनेगी।"
        : "Consistent budgeting and directing surplus into reliable savings keeps your financial footing resilient."
    },
    {
      key: "Relationships",
      label: isHindi ? "रिश्ते और पारिवारिक सामंजस्य" : "Relationships & Family Harmony",
      status: relStatus,
      interpretation: isHindi
        ? "आपसी बातचीत, साथ समय बिताने और एक-दूसरे की बात सुनने से परिवार में प्यार और विश्वास बढ़ेगा।"
        : "Uninterrupted quality time, active listening, and patience will deepen warmth and trust with loved ones."
    },
    {
      key: "Health",
      label: isHindi ? "दैनिक स्वास्थ्य और ऊर्जा" : "Daily Health & Vitality",
      status: healthStatus,
      interpretation: isHindi
        ? "कामकाज के साथ नियमित आराम, पौष्टिक भोजन और रोजाना सैर से शरीर में स्फूर्ति और मन शांत रहेगा।"
        : "Balancing work hours with regular rest, nutritious meals, and daily walks keeps your energy renewed."
    },
    {
      key: "PersonalGrowth",
      label: isHindi ? "व्यक्तिगत विकास और नया सीखना" : "Personal Growth & Skills",
      status: growthStatus,
      interpretation: isHindi
        ? "नई उपयोगी चीजें सीखने और अपनी प्राथमिकताओं पर टिके रहने से आपका आत्मविश्वास और मजबूत होगा।"
        : "Learning practical new skills and staying dedicated to your chosen goals builds lasting confidence."
    },
    {
      key: dim6Key,
      label: dim6Label,
      status: dim6Status,
      interpretation: dim6Interp
    }
  ];

  return {
    momentum,
    biggestOpportunity,
    biggestChallenge,
    biggestLesson,
    formattedDimensions,
    deepDiveAreas
  };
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

  // Derive dynamic yearly life areas, executive dashboard dimensions, and life momentum
  // based on seeker's birth chart, active dasha, and annual planetary transits
  const dynamicEngineResult = deriveDynamicYearlyLifeAreas(factSheet, currentYear, isHindi, seed);
  const { momentum, biggestOpportunity, biggestChallenge, biggestLesson, formattedDimensions, deepDiveAreas } = dynamicEngineResult;

  // Real month-by-month transits (Gochara from the natal Moon) for the forecast year.
  let monthlyTransits: MonthlyTransit[] = [];
  try {
    monthlyTransits = calculateMonthlyTransits({
      moonSignIndex: factSheet?.moonProfile?.signIndex ?? factSheet?.moon?.signIndex ?? astroData?.moonSignIdx ?? 0,
      lagnaSignIndex: factSheet?.ascendant?.signIndex ?? ascendantSignIdx,
      startYear: currentYear,
      startMonthIndex: 0,
      months: 12
    });
  } catch (e) {
    monthlyTransits = [];
  }
  const monthRank = monthlyTransits.length === 12 ? rankLabels(monthlyTransits, isHindi) : [];

  // 5. 4-Quarter Practical Roadmap
  const quarters = [
    {
      quarter: "Q1 (Jan – Mar)",
      titleEn: "Q1: Planning & Setting Foundations",
      titleHi: "प्रथम तिमाही: योजना और शुरुआती तैयारी",
      primaryTheme: isHindi ? "साल की योजना बनाना, बजट संभालना और जरूरी प्राथमिकताओं को तय करना।" : "Setting your main priorities, organizing your budget, and laying solid groundwork.",
      majorOpportunity: isHindi ? "पुरानी उलझनों को सुलझाना और परिवार व सहयोगियों के साथ एक राय बनाना।" : "Clearing up pending matters and getting family and colleagues aligned on the year's goals.",
      potentialChallenge: isHindi ? "शुरुआत में ही एक साथ बहुत सारे काम हाथ में लेने की जल्दबाजी।" : "Trying to take on too much at once before your daily routine is settled.",
      bestDecisions: isHindi ? "केवल 2 या 3 मुख्य लक्ष्यों पर ध्यान लगाएं और खर्चों पर नजर रखें।" : "Focus on 2 or 3 clear priorities, write down your budget, and keep extra money in reserve.",
      thingsToAvoid: isHindi ? "बिना सोचे-समझे जल्दबाजी में कोई बड़ा फैसला करने से बचें।" : "Avoid rushing into unverified commitments or spending money on things you do not yet need."
    },
    {
      quarter: "Q2 (Apr – Jun)",
      titleEn: "Q2: Taking Action & Making Progress",
      titleHi: "द्वितीय तिमाही: कदम उठाना और आगे बढ़ना",
      primaryTheme: isHindi ? "अपनी योजनाओं पर अमल करना, लोगों से मिलना और काम में तेजी लाना।" : "Putting plans into action, meeting helpful people, and making visible progress in your work.",
      majorOpportunity: isHindi ? "अपनी मेहनत का असर दिखाना और काम में नई जिम्मेदारियां या मौके पाना।" : "Gaining recognition for your reliable work and securing helpful agreements or project leads.",
      potentialChallenge: isHindi ? "ज्यादा काम का बोझ और आराम न मिलने से चिड़चिड़ापन।" : "Feeling worn out if you say yes to every request without taking enough time to rest.",
      bestDecisions: isHindi ? "जरूरी कामों को प्राथमिकता दें, छोटे काम दूसरों को सौंपें और सेहत का ध्यान रखें।" : "Share smaller tasks with colleagues or family, focus on what matters most, and protect your sleep.",
      thingsToAvoid: isHindi ? "काम के चक्कर में सेहत और परिवार को नजरअंदाज करना।" : "Letting work stress spill over into family time or skipping meals and rest."
    },
    {
      quarter: "Q3 (Jul – Sep)",
      titleEn: "Q3: Mid-Year Review & Adjustments",
      titleHi: "तृतीय तिमाही: साल के बीच में समीक्षा और सुधार",
      primaryTheme: isHindi ? "अब तक की प्रगति देखना, गलतियों को सुधारना और बजट को दुरुस्त रखना।" : "Taking stock of what is working, adjusting your approach where needed, and keeping spending sensible.",
      majorOpportunity: isHindi ? "पुरानी कमियों को दूर करना और अपने काम को अधिक आसान और व्यवस्थित बनाना।" : "Improving quality, renegotiating unfair terms, and organizing your daily routines better.",
      potentialChallenge: isHindi ? "दूसरों से जवाब या सरकारी/दफ्तरी मंजूरी मिलने में थोड़ा वक्त लगना।" : "Dealing with minor delays or waiting on decisions from other people.",
      bestDecisions: isHindi ? "धैर्य रखें, जरूरी कागजात व्यवस्थित करें और अपने काम को मजबूत बनाएं।" : "Be patient with delays, keep your savings safe, and use quiet time to polish your skills.",
      thingsToAvoid: isHindi ? "थोड़ी सी देरी से घबराकर बनी-बनाई योजना को अचानक छोड़ देना।" : "Getting discouraged by short delays and abandoning a plan that just needs a little time."
    },
    {
      quarter: "Q4 (Oct – Dec)",
      titleEn: "Q4: Results, Celebration & Looking Ahead",
      titleHi: "चतुर्थ तिमाही: नतीजे, खुशियां और आगे की योजना",
      primaryTheme: isHindi ? "साल भर की मेहनत के नतीजे पाना, परिवार के साथ खुशियां मनाना और अगले साल की रूपरेखा।" : "Enjoying the fruits of your hard work, wrapping up major tasks, and spending warm time with family.",
      majorOpportunity: isHindi ? "काम में सम्मान और लाभ पाना और अपने करीबी लोगों के साथ उत्सव मनाना।" : "Earning appreciation at work, enjoying financial rewards, and celebrating important milestones.",
      potentialChallenge: isHindi ? "साल के अंत की भागदौड़ में थकान और आने वाले कल की अनावश्यक चिंता।" : "Feeling year-end fatigue and worrying too much about the future instead of enjoying the moment.",
      bestDecisions: isHindi ? "सफलता का आनंद लें, परिजनों के साथ वक्त बिताएं और अगले साल के लिए नई उमंग जगाएं।" : "Celebrate your wins, spend time with loved ones, and outline simple, sensible goals for next year.",
      thingsToAvoid: isHindi ? "उत्साह में आकर जरूरत से ज्यादा फिजूलखर्ची करना।" : "Overspending your savings during festivities or taking risky bets right at the year's end."
    }
  ];

  // 6. 12-Month Energy Calendar
  const monthNamesEn = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const monthNamesHi = ["जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];

  const monthConfigs = [
    { badge: "Steady Setup", bg: "#EFF6FF", border: "#BFDBFE", color: "#1D4ED8", themeEn: "Planning & Simple Habits", themeHi: "योजना और अच्छी आदतें", oppEn: "Organize your workspace and set 2-3 clear priorities.", oppHi: "काम की जगह व्यवस्थित करें और 2-3 स्पष्ट लक्ष्य तय करें।", avoidEn: "Impulsive shopping and big spending.", avoidHi: "जल्दबाजी में फिजूलखर्ची करने से बचें।", moveEn: "Write down your 3 most important goals for the year.", moveHi: "इस साल के अपने 3 सबसे जरूरी लक्ष्य लिखकर रखें।", whyEn: "Planetary positions favor patient preparation and organizing your daily routine.", whyHi: "ग्रहों की स्थिति धैर्यपूर्वक तैयारी करने और दिनचर्या को व्यवस्थित करने में मददगार है।" },
    { badge: "High Alignment", bg: "#ECFDF5", border: "#A7F3D0", color: "#047857", themeEn: "Money Talks & Opportunities", themeHi: "बातचीत और आमदनी के मौके", oppEn: "Have honest conversations about work, pay, or new ideas.", oppHi: "काम, वेतन या नए विचारों को लेकर खुलकर बात करें।", avoidEn: "Hesitating when a clear, good opportunity appears.", avoidHi: "जब कोई अच्छा मौका सामने आए तो संकोच न करें।", moveEn: "Schedule important discussions around the middle of the month.", moveHi: "महीने के बीच में जरूरी बातचीत या मुलाकातें तय करें।", whyEn: "Communication and finance indicators are in a harmonious, helpful position.", whyHi: "बातचीत और धन से जुड़े ग्रह शुभ स्थिति में हैं।" },
    { badge: "Peak Velocity", bg: "#FEF3C7", border: "#FDE68A", color: "#B45309", themeEn: "Energy & Action", themeHi: "ऊर्जा और काम में तेजी", oppEn: "Put your plans into action and finish pending tasks.", oppHi: "योजनाओं पर काम शुरू करें और अटके हुए काम पूरे करें।", avoidEn: "Trying to do everything alone without asking for help.", avoidHi: "सब कुछ खुद करने की जिद में दूसरों की मदद लेने से न कतराएं।", moveEn: "Share everyday routine chores with family or teammates.", moveHi: "रोजमर्रा के छोटे काम परिवार या सहयोगियों के साथ बांटें।", whyEn: "Your energy and drive are strong, making this a great time to get things done.", whyHi: "आपकी ऊर्जा और लगन मजबूत है, जिससे काम तेजी से आगे बढ़ेंगे।" },
    { badge: "Mindful Pacing", bg: "#FFFBEB", border: "#FDE68A", color: "#92400E", themeEn: "Review & Budget Check", themeHi: "खर्चों पर नजर और समीक्षा", oppEn: "Check your monthly expenses and cut down on waste.", oppHi: "मासिक खर्चों की जांच करें और गैर-जरूरी खर्च कम करें।", avoidEn: "Signing contracts or agreeing to deals in a rush.", avoidHi: "बिना सोचे-समझे किसी कागज या सौदे पर हामी न भरें।", moveEn: "Review your recurring subscriptions and bills.", moveHi: "अपने गैर-जरूरी सब्सक्रिप्शन और बिलों की समीक्षा करें।", whyEn: "Planetary cycles suggest double-checking details before making new commitments.", whyHi: "ग्रहों की चाल नए वादे करने से पहले हर बात की दोबारा जांच करने की सलाह देती है।" },
    { badge: "High Alignment", bg: "#ECFDF5", border: "#A7F3D0", color: "#047857", themeEn: "Family & Heartfelt Connections", themeHi: "परिवार और आत्मीय संबंध", oppEn: "Spend quality time with family, mentors, and good friends.", oppHi: "परिवार, बड़े-बुजुर्गों और अच्छे दोस्तों के साथ समय बिताएं।", avoidEn: "Bringing office frustration into home discussions.", avoidHi: "दफ्तर का गुस्सा या तनाव घर की बातचीत में न लाएं।", moveEn: "Plan a simple dinner or outing with loved ones.", moveHi: "परिजनों के साथ एक सादा डिनर या छोटी यात्रा की योजना बनाएं।", whyEn: "The planets favor warmth, mutual understanding, and family harmony.", whyHi: "ग्रहों का प्रभाव घर में सुख, शांति और आपसी प्रेम बढ़ाने वाला है।" },
    { badge: "Patience Phase", bg: "#FEF2F2", border: "#FECACA", color: "#B91C1C", themeEn: "Rest & Stress Relief", themeHi: "आराम और सेहत की संभाल", oppEn: "Finish current work quietly instead of starting big new things.", oppHi: "नया काम शुरू करने के बजाय पुराने काम निपटाने पर ध्यान दें।", avoidEn: "Skipping meals or staying up too late working.", avoidHi: "देर रात तक जागने और खानपान में लापरवाही से बचें।", moveEn: "Keep weekends free for rest, quiet walks, and proper sleep.", moveHi: "सप्ताहांत में भरपूर नींद, हल्की सैर और आराम को प्राथमिकता दें।", whyEn: "Planetary movements indicate a need to rest your body and recharge your mind.", whyHi: "ग्रहों के संकेत बताते हैं कि शरीर को थकान से बचाना और आराम देना जरूरी है।" },
    { badge: "Reflection", bg: "#F3E8FF", border: "#DDD6FE", color: "#6B21A8", themeEn: "Mid-Year Reflection", themeHi: "साल के बीच का आत्ममंथन", oppEn: "Look back at what worked well in the first half of the year.", oppHi: "देखें कि साल की पहली छमाही में क्या अच्छा रहा और क्या सीखा।", avoidEn: "Feeling bad about goals that took a little longer.", avoidHi: "जो काम समय पर पूरे नहीं हुए, उन पर निराश न हों।", moveEn: "Adjust your goals for the rest of the year based on where you are.", moveHi: "अपनी आज की स्थिति के अनुसार आने वाले महीनों के लक्ष्य तय करें।", whyEn: "Reflective planetary energy helps you see things clearly and plan wisely.", whyHi: "ग्रहों की शांत ऊर्जा आपको सही समझ और समझदारी से सोचने में मदद करती है।" },
    { badge: "Peak Velocity", bg: "#ECFDF5", border: "#A7F3D0", color: "#047857", themeEn: "Progress & Recognition", themeHi: "पहचान और काम में सराहना", oppEn: "Share your good work and discuss your future growth with seniors.", oppHi: "अपने अच्छे काम को सबके सामने लाएं और वरिष्ठों से बात करें।", avoidEn: "Being shy about your real achievements and hard work.", avoidHi: "अपनी वास्तविक मेहनत और उपलब्धियों को बताने में संकोच न करें।", moveEn: "Showcase a finished project or share your key results.", moveHi: "अपने पूरे हुए काम या प्रोजेक्ट को आत्मविश्वास के साथ साझा करें।", whyEn: "Planetary support in your career area brings respect and appreciation.", whyHi: "करियर भाव में ग्रहों का सहयोग सम्मान और सराहना दिलाने में सहायक है।" },
    { badge: "Steady Setup", bg: "#EFF6FF", border: "#BFDBFE", color: "#1D4ED8", themeEn: "Learning & New Skills", themeHi: "नया सीखना और हुनर बढ़ाना", oppEn: "Read useful books, take a course, or learn a practical skill.", oppHi: "अच्छी किताबें पढ़ें, कोई कोर्स करें या कोई व्यावहारिक हुनर सीखें।", avoidEn: "Scattering your focus on too many hobbies at the same time.", avoidHi: "एक साथ बहुत सारी चीजों में हाथ डालकर ध्यान न भटकाएं।", moveEn: "Dedicate 3 to 4 hours each week to practice your new skill.", moveHi: "हर हफ्ते 3-4 घंटे नए हुनर के अभ्यास के लिए जरूर निकालें।", whyEn: "Your mind is sharp and receptive, making it very easy to learn.", whyHi: "आपका मन एकाग्र और सीखने के लिए तैयार है, जिससे नई बातें जल्दी समझ आएंगी।" },
    { badge: "High Alignment", bg: "#FEF3C7", border: "#FDE68A", color: "#B45309", themeEn: "Savings & Long-Term Security", themeHi: "बचत और भविष्य की सुरक्षा", oppEn: "Look into safe ways to invest or build your family savings.", oppHi: "परिवार की सुरक्षा के लिए सुरक्षित बचत और निवेश के विकल्प देखें।", avoidEn: "Get-rich-quick schemes or gambling on risky bets.", avoidHi: "जल्दी अमीर बनने के चक्कर में किसी जोखिम भरे सौदे में न पड़ें।", moveEn: "Put aside an extra portion of income into your emergency savings.", moveHi: "अपनी कमाई का एक अतिरिक्त हिस्सा इमरजेंसी फंड में डालें।", whyEn: "Favorable aspects support building stable, lasting assets for your family.", whyHi: "ग्रहों का शुभ प्रभाव परिवार के लिए स्थायी और सुरक्षित बचत का समर्थन करता है।" },
    { badge: "Consolidation", bg: "#F8FAFC", border: "#CBD5E1", color: "#334155", themeEn: "Friends & Helpful Alliances", themeHi: "मित्रता और आपसी सहयोग", oppEn: "Reconnect with old friends and dependable colleagues.", oppHi: "पुराने दोस्तों और भरोसेमंद साथियों से दोबारा संपर्क साधें।", avoidEn: "Taking good friends and reliable helpers for granted.", avoidHi: "पुराने सच्चे दोस्तों और मददगारों की अनदेखी न करें।", moveEn: "Call or meet 3 people who have always supported your journey.", moveHi: "उन 3 लोगों को फोन करें जिन्होंने हमेशा आपका साथ दिया है।", whyEn: "Planets in your social area strengthen friendship and mutual support.", whyHi: "सामाजिक भाव में ग्रहों की स्थिति मित्रता और आपसी सहयोग को मजबूत करती है।" },
    { badge: "Renewal", bg: "#FFFDF5", border: "#FDE68A", color: "#78350F", themeEn: "Celebration & Family Joy", themeHi: "खुशियां और पारिवारिक आनंद", oppEn: "Celebrate the year's milestones and spend warm days with loved ones.", oppHi: "साल भर की उपलब्धियों का आनंद लें और अपनों के साथ खुशियां बांटें।", avoidEn: "Letting work stress spoil holidays and celebrations.", avoidHi: "छुट्टियों और त्योहारों के समय काम की चिंता अपने सिर पर न रखें।", moveEn: "Take a few days off completely to rest and recharge.", moveHi: "कुछ दिन पूरी तरह काम से छुट्टी लेकर मानसिक शांति का आनंद लें।", whyEn: "The closing planetary cycle brings warmth, comfort, and peaceful family time.", whyHi: "साल का समापन चक्र घर में शांति, सुकून और खुशियों का वातावरण बनाता है।" }
  ];

  const monthlyCalendar = monthNamesEn.map((mEn, idx) => {
    const cfg = monthConfigs[idx];
    const mt = monthlyTransits[idx];
    if (mt && monthRank[idx]) {
      const rank = monthRank[idx];
      const area = AREA_GUIDE[mainAreaHouse(mt, rank.tone, true)];
      const careArea = AREA_GUIDE[mainAreaHouse(mt, 'careful', true)];
      return {
        monthName: isHindi ? `${monthNamesHi[idx]} ${currentYear}` : `${mEn} ${currentYear}`,
        badgeText: rank.text,
        bg: rank.bg,
        border: rank.border,
        color: rank.color,
        primaryTheme: isHindi ? area.themeHi : area.themeEn,
        bestActions: isHindi ? area.doHi : area.doEn,
        avoid: isHindi ? careArea.avoidHi : careArea.avoidEn,
        oneSmartMove: isHindi ? area.doHi : area.doEn,
        explanation: explainMonth(mt, isHindi, rank.tone) || (isHindi ? cfg.whyHi : cfg.whyEn)
      };
    }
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

  // 7. Opportunity Windows (Mapped to timing cycles and everyday life)
  const oppPool = [
    {
      title: isHindi ? "1. काम में प्रगति और साफ बातचीत का समय" : "1. Best Window for Progress & Clear Communication",
      period: isHindi ? `1 जनवरी – 27 नवंबर, ${currentYear} (बृहस्पति-बुध सक्रिय समय)` : `January 1 – November 27, ${currentYear} (Jupiter–Mercury Active Period)`,
      whySupportive: isHindi ? "आपकी कुंडली में इस समय सक्रिय ग्रह आपके दिमाग को शांत और बातचीत को प्रभावशाली बनाने में मदद कर रहे हैं।" : "Active Jupiter and Mercury cycles support clear thinking, thoughtful communication, and steady progress in your projects.",
      howToMaximize: isHindi ? "अपने जरूरी प्रोजेक्ट्स को आगे बढ़ाएं, बातचीत साफ रखें और रोज के काम समय पर निपटाएं।" : "Focus on your most important work, keep your communication honest and clear, and establish steady daily routines.",
      carefulAbout: isHindi ? "एक साथ बहुत सारे कामों में उलझने से बचें; जो काम हाथ में है, उसे पहले पूरा करें।" : "Avoid scattering your attention across too many tasks at once; finish what you start."
    },
    {
      title: isHindi ? "2. साल की शुरुआत में तैयारी और तेजी" : "2. Opening Months: Getting Organized & Making Strides",
      period: isHindi ? `प्रथम छमाही (जनवरी – जून ${currentYear})` : `First Half (January – June ${currentYear})`,
      whySupportive: isHindi ? "साल की शुरुआत में योजनाएं बनाने और उन पर कदम उठाने के लिए बहुत अनुकूल ऊर्जा मौजूद है।" : "The early months give you solid ground to set annual goals, connect with helpful people, and get things moving.",
      howToMaximize: isHindi ? "2-3 मुख्य प्राथमिकताओं को तय करें और छोटे काम परिवार या टीम के साथ साझा करें।" : "Pick your top 2 or 3 priorities early, keep your expenses in check, and share smaller tasks with others.",
      carefulAbout: isHindi ? "बिना सोचे-समझे जल्दबाजी में कोई बड़ा फैसला लेने से बचें।" : "Avoid rushing into big financial commitments before you understand all the details."
    },
    {
      title: isHindi ? "3. साल के बीच में समीक्षा और व्यवस्था" : "3. Mid-Year: Review, Tweak & Save",
      period: isHindi ? `तृतीय तिमाही (जुलाई – सितंबर ${currentYear})` : `Q3 (July – September ${currentYear})`,
      whySupportive: isHindi ? "साल का मध्य यह देखने के लिए बेहतरीन है कि क्या ठीक चल रहा है और कहां थोड़ा सुधार चाहिए।" : "This period is ideal for seeing what is working, fixing small mistakes, and keeping your savings safe.",
      howToMaximize: isHindi ? "अपने बजट की दोबारा जांच करें, जो काम अच्छा चल रहा है उसे मजबूत करें और मन को शांत रखें।" : "Review your monthly spending, simplify your routines, and build up an emergency savings cushion.",
      carefulAbout: isHindi ? "यदि दूसरों से जवाब मिलने में थोड़ी देरी हो, तो धैर्य बनाए रखें और जल्दबाजी न करें।" : "Stay patient if people take longer than expected to reply; use the quiet time to get organized."
    },
    {
      title: isHindi ? "4. साल के अंत में शांति, सुकून और नई योजना" : "4. Year-End: Rest, Review & Looking Ahead",
      period: isHindi ? `27 नवंबर – 31 दिसंबर, ${currentYear} (बृहस्पति-केतु समय)` : `November 27 – December 31, ${currentYear} (Jupiter–Ketu Transition)`,
      whySupportive: isHindi ? "साल का अंतिम समय भागदौड़ कम करने, परिवार के साथ बैठने और मानसिक शांति पाने के लिए बहुत अच्छा है।" : "This closing timing cycle encourages you to slow down, reflect on what you learned, and enjoy quiet time with family.",
      howToMaximize: isHindi ? "जरूरी काम 27 नवंबर तक पूरे कर लें; दिसंबर का समय आराम, नया सीखने और परिवार के साथ बिताने में लगाएं।" : "Wrap up big deadlines before late November; use December to recharge, read, and plan gently for the coming year.",
      carefulAbout: isHindi ? "साल के अंत में बिना तैयारी के कोई नया जोखिम न लें; जो हासिल किया है, उसे संभालें।" : "Avoid taking sudden risks or overspending right at the year's end; focus on peace of mind."
    }
  ];

  // Opportunity windows from the real transit picture (strongest months of the year).
  const transitWindows = (() => {
    if (monthlyTransits.length !== 12) return [] as typeof oppPool;
    const top = [...monthlyTransits].sort((a, b) => b.score - a.score || a.monthIndex - b.monthIndex).slice(0, 4)
      .sort((a, b) => a.monthIndex - b.monthIndex);
    return top.map((mt, i) => {
      const area = AREA_GUIDE[mainAreaHouse(mt, 'best', true)];
      const careArea = AREA_GUIDE[mainAreaHouse(mt, 'careful', true)];
      return {
        title: `${i + 1}. ${isHindi ? area.themeHi : area.themeEn}`,
        period: monthLabel(mt, isHindi),
        whySupportive: explainMonth(mt, isHindi, 'best'),
        howToMaximize: isHindi ? area.doHi : area.doEn,
        carefulAbout: isHindi ? careArea.avoidHi : careArea.avoidEn
      };
    });
  })();

  // 8. Challenges & Preparation (Personal human situations)
  const challenges = [
    {
      title: isHindi ? "1. काम की व्यस्तता बनाम परिवार को समय देना" : "1. Balancing Work Ambition with Family Time",
      whyArises: isHindi ? "काम में बहुत ज्यादा व्यस्त रहने के कारण घर पर अपनों को पूरा समय न दे पाना।" : "When work gets demanding, it is easy to spend less time at home and feel emotionally distant.",
      earlyWarnings: isHindi ? "थकान की वजह से चिड़चिड़ापन होना और परिवार के साथ भोजन के समय भी फोन में उलझे रहना।" : "Feeling constantly in a rush, irritable in the evenings, or checking work messages during family dinners.",
      howToPrepare: isHindi ? "सप्ताह में कम से कम 2 शामें बिना लैपटॉप और मोबाइल के सिर्फ परिवार के लिए तय रखें।" : "Mark 2 evenings every week where work laptops and work calls are completely put away.",
      minimizeImpact: isHindi ? "अपनी व्यस्तता के बारे में घर के लोगों को पहले से प्यार से बताएं ताकि गलतफहमी न हो।" : "Let your family know your schedule in advance with warmth, rather than cancelling plans at the last minute."
    },
    {
      title: isHindi ? "2. सब कुछ खुद करने की आदत और थकान" : "2. Trying to Do Everything Yourself",
      whyArises: isHindi ? "यह सोच कि 'अगर मैं खुद नहीं करूंगा तो काम ठीक नहीं होगा', जिससे सारा बोझ आपके सिर आ जाता है।" : "Believing that only you can do the work properly, which leaves you overwhelmed with too many tasks.",
      earlyWarnings: isHindi ? "रात को ठीक से नींद न आना, रोजमर्रा के छोटे फैसलों में भी थकान महसूस होना।" : "Trouble falling asleep, feeling drained by small decisions, and feeling like your to-do list never ends.",
      howToPrepare: isHindi ? "छोटे-मोटे कामों की सूची बनाएं और कम से कम 30% काम परिवार या साथियों को सौंपें।" : "Make a list of routine daily tasks and let teammates or family members handle some of them.",
      minimizeImpact: isHindi ? "हर छोटी बात में दखल देने के बजाय मुख्य नतीजों पर ध्यान दें और दूसरों पर भरोसा रखें।" : "Focus on the end result rather than worrying about every little step someone else takes."
    },
    {
      title: isHindi ? "3. दूसरों से जवाब या मंजूरी मिलने में देरी" : "3. Staying Patient Through Waiting & Delays",
      whyArises: isHindi ? "साल के बीच में दफ्तर, सरकारी काम या किसी अन्य व्यक्ति की तरफ से जवाब मिलने में समय लगना।" : "Waiting on paperwork, approvals, or replies from other people that take longer than anticipated.",
      earlyWarnings: isHindi ? "ईमेल या फोन का तुरंत जवाब न आने पर बार-बार बेचैन होना और खीझना।" : "Feeling anxious or annoyed when people take a few days to reply to your messages.",
      howToPrepare: isHindi ? "किसी भी बड़े काम के लिए 1 से 2 हफ्ते का अतिरिक्त समय मानकर अपनी योजना बनाएं।" : "Build an extra week or two of buffer time into your plans whenever you depend on someone else.",
      minimizeImpact: isHindi ? "इंतजार के दौरान परेशान होने के बजाय उस समय में अपने रुके हुए दूसरे काम निपटाएं।" : "Use waiting time productively to organize your files, learn something useful, or rest."
    }
  ];

  // 9. Everyday Personal Insights (Real tendencies and habits)
  const insights = [
    {
      category: isHindi ? "फैसले लेने का तरीका" : "Decision-Making Style",
      observation: isHindi ? "आप किसी भी बात पर फैसला लेने से पहले शांति से सोचते हैं, लेकिन एक बार तय करने के बाद पूरे मन से उस पर टिके रहते हैं।" : "You like to weigh your options quietly, but once you make up your mind, you follow through with real dedication."
    },
    {
      category: isHindi ? "तनाव में आपका स्वभाव" : "Handling Pressure",
      observation: isHindi ? "मुश्किल समय में आप बाहर से शांत दिखते हैं, जबकि आपका दिमाग अंदर ही अंदर स्थिति को संभालने का हल ढूंढ रहा होता है।" : "Under pressure, you keep a calm face while your mind works out practical ways to solve the problem."
    },
    {
      category: isHindi ? "कामकाज की आदत" : "Work & Responsibility Habits",
      observation: isHindi ? "आप अपनी मर्जी और आजादी से काम करना पसंद करते हैं; बार-बार टोकना आपकी गति को धीमा कर देता है।" : "You work best when given clear goals and the freedom to do things your way; micromanagement slows you down."
    },
    {
      category: isHindi ? "पैसों को देखने का नजरिया" : "Money & Security Mindset",
      observation: isHindi ? "आपके लिए पैसा केवल दिखावे की चीज नहीं है, बल्कि यह आपको और आपके परिवार को आजादी और सुरक्षा देता है।" : "You see savings as a source of independence, family security, and peace of mind, not just luxury."
    },
    {
      category: isHindi ? "रिश्तों में साथ निभाना" : "How You Show Care",
      observation: isHindi ? "आप सिर्फ बातों से नहीं, बल्कि जरूरत के वक्त सच्चे दिल से साथ खड़े रहकर और मदद करके अपना प्यार जताते हैं।" : "You show love through quiet loyalty, being there in difficult moments, and helping out with real actions."
    },
    {
      category: isHindi ? "ध्यान रखने वाली बात" : "A Gentle Habit to Watch",
      observation: isHindi ? "कभी-कभी आप अनजाने में दूसरों से भी अपनी जैसी तेजी की उम्मीद कर लेते हैं; थोड़ा सब्र रखने से संबंध और मधुर होंगे।" : "You sometimes expect others to work as quickly as you do; giving people a little extra time and patience avoids unnecessary frustration."
    }
  ];

  // 10. Turning Points Roadmaps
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
      title: isHindi ? "1. काम में प्रगति और आगे बढ़ने का चरण" : "1. Phase for Growth & Active Effort",
      opportunity: isHindi ? "कार्यक्षेत्र में नई जिम्मेदारी लेने, अपनी बात रखने और पहचान बनाने के लिए बहुत अच्छा समय।" : "A great window to take on meaningful responsibility, share your ideas, and gain respect for your work.",
      reason: isHindi ? "आपकी कुंडली में इस समय सक्रिय ग्रह आपके प्रयासों को सही दिशा और अनुकूल ऊर्जा दे रहे हैं।" : "Planetary timing supports purposeful action, practical problem-solving, and good momentum in your career.",
      action: isHindi ? "अपने मुख्य कामों को प्राथमिकता दें और अपनी लगन से अच्छे परिणाम हासिल करें।" : "Focus on your primary projects and follow through consistently to achieve reliable results."
    });

    if (seg1.endsInThisYear) {
      const transDate = new Date(seg1.endMs);
      const tMonthEn = monthNamesEn[transDate.getUTCMonth()];
      const tMonthHi = monthNamesHi[transDate.getUTCMonth()];
      const tDay = transDate.getUTCDate();

      turningPoints.push({
        timeWindow: isHindi ? `${tDay} ${tMonthHi}, ${currentYear} (समय बदलाव बिंदु)` : `${tMonthEn} ${tDay}, ${currentYear} (Timing Shift)`,
        title: isHindi ? "2. प्राथमिकताओं का समायोजन और नई तैयारी" : "2. Time to Adjust Priorities & Re-align",
        opportunity: isHindi ? "चल रहे कामों को पूरा करने, हिसाब-किताब दुरुस्त करने और अगले चरण की तैयारी का अच्छा मौका।" : "A good moment to wrap up pending matters, organize your budget, and set clear intentions for the next chapter.",
        reason: isHindi ? "कुंडली के समय चक्र में एक उप-दौर समाप्त होकर अगला दौर शुरू हो रहा है, जिससे प्राथमिकताओं में स्वाभाविक बदलाव आता है।" : "Marks a natural shift in planetary sub-cycles, encouraging you to consolidate past work and focus on stability.",
        action: isHindi ? "पुराने वादों को पूरा करें और आने वाले महीनों के लिए एक शांत, स्पष्ट योजना बनाएं।" : "Finalize existing commitments before this date and enter the next phase with a clear mind."
      });
    }

    if (dashaSegments.length > 1) {
      const seg2 = dashaSegments[1];
      turningPoints.push({
        timeWindow: isHindi ? seg2.displayHi : seg2.displayEn,
        title: isHindi ? "3. हुनर निखारने और स्थिरता का दौर" : "3. Building Skills & Solidifying Gains",
        opportunity: isHindi ? "अपने हुनर को और बेहतर बनाने, काम को सुव्यवस्थित करने और बचत को सुरक्षित रखने का समय।" : "Favorable conditions for mastering new skills, improving day-to-day routines, and protecting your family savings.",
        reason: isHindi ? "इस दौर के ग्रह प्रभाव धैर्य, आंतरिक गहराई और काम की गुणवत्ता बढ़ाने में सहायक हैं।" : "The incoming planetary cycle encourages steady quality, thoughtful planning, and financial care.",
        action: isHindi ? "जल्दबाजी में नए जोखिम लेने के बजाय जो काम हाथ में है उसकी गुणवत्ता और अपनी बचत पर ध्यान दें।" : "Avoid rushing into unverified risks; focus on doing high-quality work and strengthening your emergency fund."
      });
    }
  }

  // Add standard half-year milestone windows to complete the turning points roadmap
  turningPoints.push({
    timeWindow: isHindi ? `प्रथम छमाही (जनवरी – जून ${currentYear})` : `First Half (January – June ${currentYear})`,
    title: isHindi ? `${turningPoints.length + 1}. शुरुआत की ऊर्जा और काम में गति` : `${turningPoints.length + 1}. Early Momentum & Setting Things in Motion`,
    opportunity: isHindi ? "साल के मुख्य लक्ष्यों को तय करने, जरूरी लोगों से जुड़ने और काम को गति देने का समय।" : "An open window for locking in your top goals, connecting with helpful allies, and making tangible progress.",
    reason: isHindi ? "साल का पहला भाग नई ऊर्जा और काम में अनुशासन बनाने के लिए बहुत मददगार रहता है।" : "The first half of the year provides positive energy for disciplined action and steady visibility.",
    action: isHindi ? "शुरुआती महीनों में 2-3 मुख्य प्राथमिकताओं पर टिके रहें और छोटे काम दूसरों के साथ बांटें।" : "Stick to 2 or 3 core priorities in Q1 and share smaller tasks with family or teammates to preserve your energy."
  });

  turningPoints.push({
    timeWindow: isHindi ? `द्वितीय छमाही (जुलाई – दिसंबर ${currentYear})` : `Second Half (July – December ${currentYear})`,
    title: isHindi ? `${turningPoints.length + 1}. समीक्षा, खुशियां और आगे की तैयारी` : `${turningPoints.length + 1}. Review, Celebration & Future Planning`,
    opportunity: isHindi ? "साल भर की मेहनत के फल पाने, बचत को सुरक्षित करने और परिवार के साथ सुकून के पल बिताने का समय।" : "A rewarding time to secure your savings, enjoy what you have built, and make thoughtful plans for next year.",
    reason: isHindi ? "साल के उत्तरार्ध का समय की गई मेहनत को स्थिरता और पारिवारिक सुख में बदलने के लिए अनुकूल है।" : "Later months encourage bringing projects to completion and spending meaningful time at home.",
    action: isHindi ? "साल के कामों की समीक्षा करें, परिवार के साथ वक्त बिताएं और नए साल के लिए सरल लक्ष्य तय करें।" : "Take time for a thoughtful personal review, enjoy family time during festivities, and set calm goals for next year."
  });

  // 11. Personal Success Blueprint (Simple, practical steps)
  const blueprint = [
    {
      period: isHindi ? "अगले 30 दिन (तुरंत करने योग्य)" : "Next 30 Days (Immediate Focus)",
      title: isHindi ? "1. प्राथमिकताओं की सफाई और व्यवस्था" : "Getting Organized & Setting Priorities",
      action: isHindi ? "अपनी जिम्मेदारियों में से केवल 3 मुख्य लक्ष्यों पर ध्यान केंद्रित करें, मासिक बजट की जांच करें और छोटे काम दूसरों को सौंपें।" : "Narrow down your daily focus to 3 main tasks, review your monthly spending, and share smaller chores with others.",
      why: isHindi ? "क्योंकि शुरुआत में ही की गई व्यवस्था आपको आगे चलकर बेवजह की भागदौड़ और मानसिक तनाव से बचाती है।" : "Because setting up a clear, calm routine now prevents exhaustion when work picks up later."
    },
    {
      period: isHindi ? "अगले 90 दिन (दूसरी तिमाही)" : "Next 90 Days (Taking Action)",
      title: isHindi ? "2. काम में तेजी और अपनी पहचान" : "Making Progress & Showing Value",
      action: isHindi ? "अपने प्रोजेक्ट्स को आगे बढ़ाएं, वरिष्ठों और सहयोगियों के साथ संवाद मजबूत करें और नए मौकों का स्वागत करें।" : "Move your core projects forward, have open conversations with seniors or clients, and take on worthy opportunities.",
      why: isHindi ? "क्योंकि इस समय ग्रहों का सहयोग आपके काम में सकारात्मक परिणाम और अच्छी प्रतिष्ठा दिलाने में मदद कर रहा है।" : "Because your energy and astrological timing align to give your honest efforts maximum visibility."
    },
    {
      period: isHindi ? "अगले 6 महीने (साल का मध्य)" : "Next 6 Months (Mid-Year Check)",
      title: isHindi ? "3. खर्चे संभालना और शांति बनाए रखना" : "Budget Check & Steady Composure",
      action: isHindi ? "साल के मध्य में कोई बड़ा जोखिम लेने से बचें; 3 से 6 महीने का इमरजेंसी फंड सुरक्षित रखें और अपने काम को व्यवस्थित करें।" : "Avoid risky investments around mid-year, protect an emergency cash reserve of 3-6 months, and simplify your processes.",
      why: isHindi ? "क्योंकि किसी भी काम में थोड़ी देरी होने पर आर्थिक और मानसिक सुरक्षा आपको चिंतामुक्त रखती है।" : "Because having steady savings gives you complete peace of mind if external approvals or answers take a little time."
    },
    {
      period: isHindi ? "अगले 12 महीने (साल का अंत)" : "Next 12 Months (Looking Back & Celebrating)",
      title: isHindi ? "4. उपलब्धियों का आनंद और परिजनों के साथ समय" : "Celebrating Wins & Planning Gently",
      action: isHindi ? "साल के अंत में अपनी बचत को सुरक्षित रखें, पूरे वर्ष की सफलताओं का परिवार के साथ जश्न मनाएं और नए साल की तैयारी करें।" : "Secure your year-end savings, celebrate your achievements with loved ones, and set gentle goals for the coming year.",
      why: isHindi ? "क्योंकि साल भर की अनुशासित मेहनत के बाद परिवार के साथ सुकून से बैठना आपको नई ऊर्जा और खुशी देता है।" : "Because celebrating your milestones with family recharges your spirits and sets a joyful tone for the future."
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
        status: isHindi ? (d.statusHi || d.status || formattedDimensions[idx]?.status || 'सक्रिय') : (d.statusEn || d.status || formattedDimensions[idx]?.status || 'Active Focus'),
        interpretation: isHindi ? (d.interpretationHi || d.interpretation || d.interpretationEn || '') : (d.interpretationEn || d.interpretation || d.interpretationHi || '')
      }));
    }

    let resDeepDiveAreas = deepDiveAreas;
    if (Array.isArray(parsed.deepDiveAreas) && parsed.deepDiveAreas.length > 0) {
      resDeepDiveAreas = parsed.deepDiveAreas.map((area: any, idx: number) => ({
        areaKey: area.areaKey || deepDiveAreas[idx]?.areaKey || `Area${idx}`,
        title: area.title || deepDiveAreas[idx]?.title || `Area ${idx+1}`,
        status: isHindi ? (area.statusHi || area.status || deepDiveAreas[idx]?.status || 'मुख्य क्षेत्र') : (area.statusEn || area.status || deepDiveAreas[idx]?.status || 'Key Area'),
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
        titleEn: q.titleEn || q.title || quarters[idx]?.titleEn || `Q${idx+1}`,
        titleHi: q.titleHi || q.title || quarters[idx]?.titleHi || `Q${idx+1}: तैयारी`,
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
        const rank = monthRank[idx];
        return {
          monthName: m.monthName || (isHindi ? `${monthNamesHi[idx]} ${currentYear}` : `${monthNamesEn[idx]} ${currentYear}`),
          badgeText: rank ? rank.text : (m.badgeText || defaultCfg.badge),
          bg: rank ? rank.bg : (m.bg || defaultCfg.bg),
          border: rank ? rank.border : (m.border || defaultCfg.border),
          color: rank ? rank.color : (m.color || defaultCfg.color),
          primaryTheme: m.primaryTheme || (isHindi ? defaultCfg.themeHi : defaultCfg.themeEn),
          bestActions: m.bestActions || (isHindi ? defaultCfg.oppHi : defaultCfg.oppEn),
          avoid: m.avoid || (isHindi ? defaultCfg.avoidHi : defaultCfg.avoidEn),
          oneSmartMove: m.oneSmartMove || (isHindi ? defaultCfg.moveHi : defaultCfg.moveEn),
          explanation: m.explanation || (isHindi ? defaultCfg.whyHi : defaultCfg.whyEn)
        };
      });
    }

    let resOppWindows = transitWindows.length ? transitWindows : oppPool;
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
      biggestOpportunity: parsed.biggestOpportunity || biggestOpportunity,
      biggestChallenge: parsed.biggestChallenge || biggestChallenge,
      biggestLesson: parsed.biggestLesson || biggestLesson,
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
      housePlanets: extractHousePlanets(factSheet),
      monthlyTransits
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
    opportunityWindows: transitWindows.length ? transitWindows : oppPool,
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
    housePlanets: extractHousePlanets(factSheet),
    monthlyTransits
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
  const subtitle = isHindi ? 'आपका साल, महीने-दर-महीने' : 'Your year, month by month';

  const css = generateDesignSystemCss();

  // Total pages = 12
  const TOTAL_PAGES = 12;

  // ---------------------------------------------------------
  // Page 1: Cover Page
  // ---------------------------------------------------------
  const yearTransits: MonthlyTransit[] = (profile as any).monthlyTransits || [];
  const picks = yearTransits.length === 12 ? pickBestAndCarefulMonths(yearTransits, 2) : { best: [], careful: [] };
  const firstName = (seekerName || '').trim().split(/\s+/)[0] || seekerName;
  const coverHtml = renderSummaryFirstPage({
    isHindi,
    reportTitle,
    seekerName,
    birthLine: buildBirthLine(dob, tob, pob, isHindi),
    orderId,
    headline: isHindi
      ? `${firstName}, ${currentYear} आपके लिए: ${profile.momentum.titleHi}। ${profile.momentum.descHi || ''}`
      : `${firstName}, your ${currentYear} in a line: ${profile.momentum.titleEn}. ${profile.momentum.descEn || ''}`,
    aboutYouTitle: isHindi ? 'इस साल की तीन बातें' : 'Three things about your year',
    aboutYou: [
      `${isHindi ? 'सबसे बड़ा मौका' : 'Biggest opportunity'}: ${shortSentence(profile.biggestOpportunity, 130)}`,
      `${isHindi ? 'सबसे बड़ी चुनौती' : 'Biggest challenge'}: ${shortSentence(profile.biggestChallenge, 130)}`,
      `${isHindi ? 'सबसे बड़ा सबक' : 'Biggest lesson'}: ${shortSentence(profile.biggestLesson, 130)}`
    ],
    bestPeriod: picks.best.length ? {
      label: isHindi ? 'सबसे अच्छे महीने' : 'Your best months',
      when: picks.best.map(m => monthLabel(m, isHindi)).join(' · '),
      why: explainMonth(picks.best[0], isHindi, 'best')
    } : undefined,
    carefulPeriod: picks.careful.length ? {
      label: isHindi ? 'सावधानी वाले महीने' : 'Months to go slow',
      when: picks.careful.map(m => monthLabel(m, isHindi)).join(' · '),
      why: explainMonth(picks.careful[0], isHindi, 'careful')
    } : undefined,
    doThisTitle: isHindi ? 'अगले 30 दिनों में करें' : 'Do this in the next 30 days',
    doThis: [
      ...(profile.blueprint || []).slice(0, 2).map((bp: any) => bp.action),
      picks.best.length ? (isHindi
        ? `${monthLabel(picks.best[0], true)} को कैलेंडर में चिह्नित करें: ${AREA_GUIDE[mainAreaHouse(picks.best[0], 'best')].doHi}`
        : `Mark ${monthLabel(picks.best[0], false)} in your calendar: ${AREA_GUIDE[mainAreaHouse(picks.best[0], 'best')].doEn}`) : ''
    ],
    contents: [
      { title: isHindi ? 'आपका साल एक नज़र में' : 'Your year at a glance', page: 2 },
      { title: isHindi ? 'महीने-दर-महीने' : 'Month by month', page: 3 },
      { title: isHindi ? 'सबसे अच्छे समय' : 'Your best windows', page: 4 },
      { title: isHindi ? 'ख़ास तारीख़ें' : 'Key dates', page: 5 },
      { title: isHindi ? 'करियर, पैसा, रिश्ते, सेहत' : 'Career, money, love, health', page: 6 },
      { title: isHindi ? 'मौसम-दर-मौसम' : 'Season by season', page: 7 },
      { title: isHindi ? 'मुश्किलें और तैयारी' : 'Hard patches and how to prepare', page: 8 },
      { title: isHindi ? 'हमने आपके बारे में क्या देखा' : 'What your chart says about you', page: 9 },
      { title: isHindi ? 'आपकी कार्य योजना' : 'Your action plan', page: 10 },
      { title: isHindi ? 'आपकी जन्म कुंडली' : 'Your birth chart', page: 11 }
    ]
  });

  // ---------------------------------------------------------
  // Page 2: 1. Natal Birth Chart & Astrological Foundations
  // ---------------------------------------------------------
  const page2Header = renderPageHeader(isHindi ? 'आपकी जन्म कुंडली' : 'Your birth chart', orderId);
  const page2Footer = renderPageFooter(reportTitle, 11, TOTAL_PAGES);

  const kundliSvg = renderNorthIndianKundliSVG(profile.lagnaSignIdx, profile.housePlanets, isHindi);

  const page2Content = renderCard({
    title: `${getReportSvgIcon('compass', 16, '#78350F')} ${isHindi ? 'वार्षिक जन्म कुंडली एवं खगोलीय निर्देशांक' : 'Your birth chart'}`,
    content: `
      <!-- Calculated Facts Block -->
      <div style="background: #F8FAFC; border: 1.5px solid #E2E8F0; border-radius: 8px; padding: 10px 14px; margin-bottom: 10px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #0F172A; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('verified', 15, '#0284C7')}
          <span>${isHindi ? 'आपके जन्म विवरण से गणना' : 'Calculated from your birth details'}</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 12px; color: #334155; line-height: 1.4;">
          <div><strong>${isHindi ? 'लग्न राशि (Ascendant):' : 'Ascendant:'}</strong> ${profile.lagnaSignName} (${profile.lagnaDegree.toFixed(2)}°)</div>
          <div><strong>${isHindi ? 'लग्न नक्षत्र:' : 'Ascendant Nakshatra:'}</strong> ${profile.lagnaNakshatra}</div>
          <div><strong>${isHindi ? 'चंद्र राशि (Moon Sign):' : 'Moon sign:'}</strong> ${profile.moonSignName}</div>
          <div><strong>${isHindi ? 'चंद्र नक्षत्र (Birth Star):' : 'Moon Nakshatra:'}</strong> ${profile.moonNakshatra}</div>
          <div><strong>${isHindi ? 'सक्रिय दशा काल:' : 'Current Dasha period:'}</strong> ${profile.currentDashaText}</div>
          <div><strong>${isHindi ? 'पूर्वानुमान वर्ष:' : 'Forecast year:'}</strong> ${currentYear}</div>
        </div>
      </div>

      <!-- Astrological Foundation & Core Alignment Note -->
      <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 8px; padding: 10px 14px; margin-bottom: 10px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #78350F; margin-bottom: 4px;">
          ${isHindi ? 'इस कुंडली को कैसे पढ़ें' : 'How to read this chart'}
        </div>
        <p style="font-size: 12px; color: #451A03; line-height: 1.45; margin: 0 0 6px 0;">
          ${isHindi
            ? `आपकी जन्म कुंडली में लग्न <strong>${profile.lagnaSignName}</strong> और चंद्र राशि <strong>${profile.moonSignName}</strong> का विन्यास आपकी स्वाभाविक विचारशैली, नेतृत्व क्षमता और जीवन की प्राथमिकताओं को रेखांकित करता है।`
            : `Your Vedic birth chart configuration with <strong>${profile.lagnaSignName}</strong> Ascendant and <strong>${profile.moonSignName}</strong> Moon sign sets the tone for how you act, how you react, and what steadies you.`}
        </p>
        <p style="font-size: 12px; color: #451A03; line-height: 1.45; margin: 0;">
          ${isHindi
            ? `वर्ष ${currentYear} का यह परामर्श आपके जन्म कालीन ग्रहों और सक्रिय दशा चक्र (${profile.currentDashaText}) के साथ गोचरीय गतिकी का सामंजस्य स्थापित करके तैयार किया गया है।`
            : `This forecast reads your birth chart together with your current planetary period (${profile.currentDashaText}) and where the planets actually move during ${currentYear}.`}
        </p>
      </div>

      <!-- Kundli Diagram Placement -->
      <div style="display: flex; justify-content: center; margin: 8px 0;" class="avoid-break">
        ${kundliSvg}
      </div>

      <!-- Practical Report Application Callout -->
      <div style="background: #F0FDF4; border: 1.5px solid #BBF7D0; border-radius: 8px; padding: 10px 14px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #166534; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('lightbulb', 15, '#166534')}
          <span>${isHindi ? 'इस रिपोर्ट का उपयोग कैसे करें' : 'How to use this report'}</span>
        </div>
        <p style="font-size: 12px; color: #14532D; line-height: 1.45; margin: 0;">
          ${isHindi
            ? 'अपनी प्राथमिक ऊर्जा को उन क्षेत्रों में केंद्रित करें जहां आपकी स्वाभाविक क्षमताएं और सक्रिय समय-खिड़कियां एक साथ संरेखित होती हैं। विस्तृत त्रैमासिक एवं मासिक विवरण अगले पृष्ठों में प्रस्तुत हैं।'
            : 'Start with page 1, then put your best and go-slow months in your calendar. Come back to the month-by-month page at the start of each month.'}
        </p>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 3: 2. Annual Strategic Overview & Executive Dashboard
  // ---------------------------------------------------------
  const page3Header = renderPageHeader(isHindi ? 'आपका साल एक नज़र में' : 'Your year at a glance', orderId);
  const page3Footer = renderPageFooter(reportTitle, 2, TOTAL_PAGES);

  const yearScoreCard = `
    <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 8px 12px; margin-bottom: 7px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #FEF3C7; padding-bottom: 4px; margin-bottom: 6px;">
        <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #78350F; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('sparkle', 16, '#78350F')} ${isHindi ? `आपके ${currentYear} का मिज़ाज` : `The mood of your ${currentYear}`}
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
            ${getReportSvgIcon('compass', 12, '#065F46')} ${isHindi ? 'मुख्य ध्यान:' : 'Key Focus:'}
          </strong>
          <span style="color: #475569; display: block; margin-top: 1px; line-height: 1.3;">${isHindi ? 'जरूरी प्राथमिकताओं पर ध्यान और शांत निरंतरता' : 'Focusing on your main priorities with steady consistency'}</span>
        </div>
        <div style="background: #FFFFFF; border: 1px solid #FEF3C7; border-radius: 6px; padding: 4px 8px;">
          <strong style="color: #1E40AF; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('shield', 12, '#1E40AF')} ${isHindi ? 'सलाह:' : 'Helpful Advice:'}
          </strong>
          <span style="color: #475569; display: block; margin-top: 1px; line-height: 1.3;">${isHindi ? 'अनुकूल समय का लाभ उठाएं और बड़े फैसले सोच-समझकर लें' : 'Make the most of favorable phases and plan big steps with care'}</span>
        </div>
      </div>
    </div>
  `;

  const execSummaryHtml = `
    <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 8px 12px; margin-bottom: 7px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #78350F; margin-bottom: 6px; display: flex; align-items: center; gap: 6px; border-bottom: 1px solid #FEF3C7; padding-bottom: 3px;">
        ${getReportSvgIcon('sparkle', 15, '#78350F')} ${isHindi ? 'संक्षेप में' : 'In short'}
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
        ${getReportSvgIcon('compass', 15, '#78350F')} ${isHindi ? 'हर क्षेत्र की स्थिति' : 'Where each area stands'}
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
      isHindi ? `आपका ${currentYear} एक नज़र में` : `Your ${currentYear} at a glance`,
      isHindi ? 'साल का मिज़ाज, सबसे बड़ा मौका और हर क्षेत्र की स्थिति' : 'The mood of the year, the big opportunity, and where each area stands'
    )}
    ${yearScoreCard}
    ${execSummaryHtml}
    ${dashboardGridHtml}
  `;

  // ---------------------------------------------------------
  // Page 4: Life Area Deep Dive (CUSTOM fields per area)
  // ---------------------------------------------------------
  const page4Header = renderPageHeader(isHindi ? 'करियर, पैसा, रिश्ते, सेहत' : 'Career, money, love, health', orderId);
  const page4Footer = renderPageFooter(reportTitle, 6, TOTAL_PAGES);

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
      isHindi ? 'इस साल सबसे ज़रूरी क्षेत्र' : 'The areas that matter most this year',
      isHindi ? 'हर क्षेत्र में क्या उम्मीद करें और क्या करें' : 'What to expect in each area and what to do about it'
    )}
    ${deepDiveCardsHtml}
  `;

  // ---------------------------------------------------------
  // Page 5: Quarter-wise Life Strategy
  // ---------------------------------------------------------
  const page5Header = renderPageHeader(isHindi ? 'मौसम-दर-मौसम' : 'Season by season', orderId);
  const page5Footer = renderPageFooter(reportTitle, 7, TOTAL_PAGES);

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
      isHindi ? 'आपका साल, मौसम-दर-मौसम' : 'Your year, season by season',
      isHindi ? 'हर तीन महीने में किस पर ध्यान दें' : 'What to focus on in each three-month stretch'
    )}
    ${quartersCardsHtml}
  `;

  // ---------------------------------------------------------
  // Page 6: 12-Month Energy Calendar
  // ---------------------------------------------------------
  const page6Header = renderPageHeader(isHindi ? 'महीने-दर-महीने' : 'Month by month', orderId);
  const page6Footer = renderPageFooter(reportTitle, 3, TOTAL_PAGES);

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
      isHindi ? 'महीने-दर-महीने' : 'Month by month',
      isHindi ? 'हर महीने का मिज़ाज असली ग्रह गोचर (चंद्र राशि से) पर आधारित है' : 'Each month is rated from the real planetary transits over your Moon sign'
    )}
    ${monthsGridHtml}
  `;

  // ---------------------------------------------------------
  // Page 7: Opportunity Windows
  // ---------------------------------------------------------
  const page7Header = renderPageHeader(isHindi ? 'सबसे अच्छे समय' : 'Your best windows', orderId);
  const page7Footer = renderPageFooter(reportTitle, 4, TOTAL_PAGES);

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
          <strong style="color: #15803D;">${isHindi ? 'यह अवधि क्यों सहायक है:' : 'Why it works:'}</strong>
          <span style="display: block; margin-top: 1px; color: #14532D;">${win.whySupportive}</span>
        </div>
        <div style="background: #EFF6FF; border: 1px solid #BFDBFE; padding: 4px 6px; border-radius: 5px;">
          <strong style="color: #1D4ED8;">${isHindi ? 'इसका अधिकतम लाभ कैसे उठाएं:' : 'What to do:'}</strong>
          <span style="display: block; margin-top: 1px; color: #1E3A8A;">${win.howToMaximize}</span>
        </div>
        <div style="background: #FFFBEB; border: 1px solid #FDE68A; padding: 4px 6px; border-radius: 5px;">
          <strong style="color: #B45309;">${isHindi ? 'किन बातों में सावधानी रखें:' : 'Watch out for:'}</strong>
          <span style="display: block; margin-top: 1px; color: #78350F;">${win.carefulAbout}</span>
        </div>
      </div>
    </div>
  `).join('');

  const page7Content = `
    ${renderSectionHeader(
      isHindi ? 'आपके सबसे अच्छे समय' : 'Your best windows',
      isHindi ? 'जब हालात आपके पक्ष में हों, तब क्या करें' : 'When things lean your way, and how to use them'
    )}
    ${oppWindowsCardsHtml}
  `;

  // ---------------------------------------------------------
  // Page 8: Challenges & Preparation
  // ---------------------------------------------------------
  const page8Header = renderPageHeader(isHindi ? 'मुश्किलें और तैयारी' : 'Hard patches and how to prepare', orderId);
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
      isHindi ? 'मुश्किल दौर और तैयारी' : 'Hard patches and how to prepare',
      isHindi ? 'शुरुआती संकेत और आसान बचाव' : 'Early signs to watch for and simple ways to soften them'
    )}
    ${challengesCardsHtml}
  `;

  // ---------------------------------------------------------
  // Page 9: Surprisingly Accurate Insights
  // ---------------------------------------------------------
  const page9Header = renderPageHeader(isHindi ? 'हमने आपके बारे में क्या देखा' : 'What your chart says about you', orderId);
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
      isHindi ? 'आपकी कुंडली आपके बारे में क्या कहती है' : 'What your chart says about you',
      isHindi ? 'आप कैसे फ़ैसले लेते हैं, तनाव में कैसे रहते हैं और क्या आपको ताक़त देता है' : 'How you decide, how you handle stress, and what keeps you going'
    )}
    ${insightsGridHtml}
  `;

  // ---------------------------------------------------------
  // Page 10: Annual Turning Points
  // ---------------------------------------------------------
  const page10Header = renderPageHeader(isHindi ? 'ख़ास तारीख़ें' : 'Key dates', orderId);
  const page10Footer = renderPageFooter(reportTitle, 5, TOTAL_PAGES);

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
            ${getReportSvgIcon('rocket', 11, '#166534')} ${isHindi ? 'अवसर एवं फोकस:' : 'Good for:'}
          </strong>
          <div style="margin-top: 1px; color: #14532D;">${tp.opportunity}</div>
        </div>
        <div style="background: #FFFDF5; border: 1px solid #FDE68A; padding: 4px 6px; border-radius: 5px;">
          <strong style="color: #92400E; display: flex; align-items: center; gap: 3px;">
            ${getReportSvgIcon('sparkle', 11, '#92400E')} ${isHindi ? 'ज्योतिषीय कारण (Why):' : 'Why:'}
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
      isHindi ? 'इस साल की ख़ास तारीख़ें' : 'Key dates this year',
      isHindi ? 'जब आपका दशा-काल बदलता है और प्राथमिकताएं बदलती हैं' : 'When your planetary period changes and priorities shift'
    )}
    ${turningPointsCardsHtml}
  `;

  // ---------------------------------------------------------
  // Page 11: Personal Success Blueprint (Action Plan)
  // ---------------------------------------------------------
  const page11Header = renderPageHeader(isHindi ? 'आपकी कार्य योजना' : 'Your action plan', orderId);
  const page11Footer = renderPageFooter(reportTitle, 10, TOTAL_PAGES);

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
      isHindi ? 'आपकी कार्य योजना' : 'Your action plan',
      isHindi ? 'अगले 30 दिन, 90 दिन और बाक़ी साल' : 'The next 30 days, the next 90 days, and the rest of the year'
    )}
    ${blueprintCardsHtml}
  `;

  // ---------------------------------------------------------
  // Page 12: Closing Page
  // ---------------------------------------------------------
  const page12Header = renderPageHeader(isHindi ? 'समापन' : 'Before you go', orderId);
  const page12Footer = renderPageFooter(reportTitle, 12, TOTAL_PAGES);

  const closingHtml = renderReportClosingPage({
    seekerName,
    orderId,
    reportTitle,
    greeting: isHindi ? 'शांति एवं प्रसन्नता,' : 'Peace & Happiness,',
    signoffTeam: 'Team AstroKundli',
    thankYouMessage: isHindi
      ? `प्रिय ${escapeHtml(seekerName)}, AstroKundli पर विश्वास करने के लिए आपका हार्दिक धन्यवाद।`
      : `Dear ${escapeHtml(seekerName)}, thank you for choosing AstroKundli.`,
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
      <!-- Page 1: 60-second summary -->
      ${coverHtml}

      <div class="report-paper avoid-break">
        ${page3Header}
        ${page3Content}
        ${page3Footer}
      </div>

      <div class="report-paper avoid-break">
        ${page6Header}
        ${page6Content}
        ${page6Footer}
      </div>

      <div class="report-paper avoid-break">
        ${page7Header}
        ${page7Content}
        ${page7Footer}
      </div>

      <div class="report-paper avoid-break">
        ${page10Header}
        ${page10Content}
        ${page10Footer}
      </div>

      <div class="report-paper avoid-break">
        ${page4Header}
        ${page4Content}
        ${page4Footer}
      </div>

      <div class="report-paper avoid-break">
        ${page5Header}
        ${page5Content}
        ${page5Footer}
      </div>

      <div class="report-paper avoid-break">
        ${page8Header}
        ${page8Content}
        ${page8Footer}
      </div>

      <div class="report-paper avoid-break">
        ${page9Header}
        ${page9Content}
        ${page9Footer}
      </div>

      <div class="report-paper avoid-break">
        ${page11Header}
        ${page11Content}
        ${page11Footer}
      </div>

      <div class="report-paper avoid-break">
        ${page2Header}
        ${page2Content}
        ${page2Footer}
      </div>

      <div class="report-paper avoid-break">
        ${page12Header}
        ${closingHtml}
        ${page12Footer}
      </div>

    </body>
    </html>
  `;
}
