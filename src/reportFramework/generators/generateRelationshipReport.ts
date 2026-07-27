import { generateDesignSystemCss } from '../designSystem/styles';
import { getReportSvgIcon } from '../designSystem/svgComponents';
import {
  renderCard,
  renderPageHeader,
  renderPageFooter,
  renderCoverPageContainer
} from '../designSystem/components';
import {
  renderNorthIndianKundliSVG,
  renderYearlyForecastHeatmap
} from '../visualizationSystem';
import { calculate12MonthRelationshipOpportunityCalendar } from '../engine/opportunityCalendarEngine';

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

export interface RelationshipReportAIContent {
  snapshotOverview?: string;
  relationshipStyle?: {
    title?: string;
    subtitle?: string;
    cards?: Array<{
      title?: string;
      description?: string;
      icon?: string;
    }>;
    deepAnalysis?: string;
  };
  deepAnalysis?: {
    title?: string;
    subtitle?: string;
    cards?: Array<{
      title?: string;
      description?: string;
      icon?: string;
    }>;
    content?: string;
  };
  timeline?: Array<{
    period?: string;
    title?: string;
    description?: string;
    icon?: string;
  }>;
  timelineGuidance?: string;
  blindSpots?: Array<{
    title?: string;
    impact?: string;
    growth?: string;
  }>;
  strengths?: string[];
  growthAreas?: string[];
  rules?: Array<{
    title?: string;
    description?: string;
  }>;
  strengthsGuidance?: string;
  calendarGuidance?: string;
  actionPlan?: string[];
  actionPlanSummary?: string;
}

export function deriveLifeStage(dob: string) {
  if (!dob || dob === 'Not Provided') return { stage: 'adult' as const, age: 30, stageNameEn: 'Adult', stageNameHi: 'वयस्क' };
  let year = 1995, month = 1, day = 1;
  const cleanDob = dob.trim();
  if (cleanDob.includes('-')) {
    const parts = cleanDob.split('-').map(Number);
    if (parts.length >= 3) {
      if (parts[0] > 1000) { year = parts[0]; month = parts[1]; day = parts[2]; }
      else { day = parts[0]; month = parts[1]; year = parts[2]; }
    }
  } else if (cleanDob.includes('/')) {
    const parts = cleanDob.split('/').map(Number);
    if (parts.length >= 3) {
      if (parts[2] > 1000) { day = parts[0]; month = parts[1]; year = parts[2]; }
      else if (parts[0] > 1000) { year = parts[0]; month = parts[1]; day = parts[2]; }
    }
  }

  const birthDate = new Date(year, (month || 1) - 1, day || 1);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  if (isNaN(age) || age <= 0 || age > 120) age = 28;

  if (age >= 13 && age <= 18) {
    return { stage: 'teen' as const, age, stageNameEn: 'Teen', stageNameHi: 'किशोरावस्था (Teen)' };
  } else if (age >= 19 && age <= 29) {
    return { stage: 'young_adult' as const, age, stageNameEn: 'Young Adult', stageNameHi: 'युवा वयस्क (Young Adult)' };
  } else if (age >= 30 && age <= 45) {
    return { stage: 'adult' as const, age, stageNameEn: 'Adult', stageNameHi: 'वयस्क (Adult)' };
  } else {
    return { stage: 'mature_adult' as const, age, stageNameEn: 'Mature Adult', stageNameHi: 'वरिष्ठ वयस्क (Mature Adult)' };
  }
}

function formatRelationshipStatus(status?: string, isHindi?: boolean): string {
  switch (status) {
    case 'single':
      return isHindi ? 'अविवाहित (Single)' : 'Single';
    case 'in_relationship':
      return isHindi ? 'रिश्ते में (In a Relationship)' : 'In a Relationship';
    case 'engaged':
      return isHindi ? 'सगाई हो चुकी है (Engaged)' : 'Engaged';
    case 'married':
      return isHindi ? 'विवाहित (Married)' : 'Married';
    case 'separated_divorced':
      return isHindi ? 'अलग / तलाकशुदा (Separated / Divorced)' : 'Separated / Divorced';
    default:
      return isHindi ? 'अविवाहित / सामान्य' : 'Single / Not Specified';
  }
}

function getSeedHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash);
}

function stripTrailingSignature(text: string): string {
  if (!text) return '';
  return text
    .replace(/(?:\r?\n|\s)+(?:Peace\s*&\s*Happiness|शांति\s*एवं\s*प्रसन्नता|Warm\s*Regards|Warm\s*regards)\s*,?\s*[\s\S]*$/gi, '')
    .trim();
}

function stripAstrologyTerms(text: string): string {
  if (!text) return '';

  return text
    .replace(/Kuja\s+Dosha/gi, 'Emotional Alignment Challenge')
    .replace(/Manglik\s+Dosha/gi, 'Relational Energy Dynamics')
    .replace(/Manglik/gi, 'Relational Energy')
    .replace(/Neecha/gi, 'Sensitive Phase')
    .replace(/Budhaditya\s+Yoga/gi, 'Intellectual Sync')
    .replace(/Parivartana\s+Yoga/gi, 'Mutual Reciprocity')
    .replace(/House\s+Lords?/gi, 'Personality Influences')
    .replace(/Planetary\s+Degrees?/gi, 'Alignment Intensity')
    .replace(/Planetary\s+positions?/gi, 'Personality Alignment')
    .replace(/House\s+placements?/gi, 'Life Dynamics')
    .replace(/Mahadasha/gi, 'Life Phase')
    .replace(/Antardasha/gi, 'Sub-Phase')
    .replace(/Vimshottari/gi, 'Life Timeline')
    .replace(/Dasha/gi, 'Life Phase')
    .replace(/Yoga/gi, 'Harmonic Combination')
    .replace(/Dosha/gi, 'Energy Alignment Focus')
    .replace(/Vedic\s+Nirayana\s+System/gi, 'Birth Profile Analysis')
    .replace(/Vedic\s+Astrology/gi, 'Personality & Relationship Analysis')
    .replace(/Vedic\s+Astrologer/gi, 'Relationship Consultant')
    .replace(/Senior\s+Vedic\s+Astrologer/gi, 'Relationship Consultant')
    .replace(/(?<!Astro\s*)Horoscope|(?<!Astro\s*)\bKundli\b|Birth\s+Chart|Natal\s+Chart/gi, 'Personal Profile')
    .replace(/Navamsha|Navamsa|D9\s+chart|D1\s+chart/gi, 'Partnership Alignment')
    .replace(/Nakshatra/gi, 'Personality Pattern')
    .replace(/Rashi/gi, 'Zodiac Archetype')
    .replace(/7th\s+house\s+lord/gi, 'Emotional Harmony Indicator')
    .replace(/7th\s+house/gi, 'Relationship & Marriage Sector')
    .replace(/seventh\s+house/gi, 'Relationship Alignment')
    .replace(/1st\s+house/gi, 'Personal Strengths')
    .replace(/8th\s+house/gi, 'Transformation & Shared Trust')
    .replace(/12th\s+house/gi, 'Subconscious Connection')
    .replace(/5th\s+house/gi, 'Affection & Expression')
    .replace(/\b\d+(st|nd|rd|th)\s+house\b/gi, 'Life Sector')
    .replace(/Saptam\s+Bhava/gi, 'Relationship Sector')
    .replace(/Bhava/gi, 'Life Sector')
    .replace(/Lagna\s+Lord/gi, 'Personality Core')
    .replace(/Lagna/gi, 'Personality Profile')
    .replace(/Ascendant/gi, 'Personality Core')
    .replace(/Graha/gi, 'Energy Pattern')
    .replace(/Shukra/gi, 'Venusian Harmony')
    .replace(/Guru/gi, 'Wisdom Element')
    .replace(/Mangal/gi, 'Action Energy')
    .replace(/Rahu/gi, 'Expansion Pattern')
    .replace(/Ketu/gi, 'Insight Pattern')
    .replace(/Gun\s+Milan/gi, 'Compatibility Score')
    .replace(/Astagoota|Ashtakoota/gi, 'Compatibility Matrix')
    .replace(/Retrograde/gi, 'Internalized')
    .replace(/Combust|Combustion/gi, 'Intense Focus')
    .replace(/Exalted|Exaltation/gi, 'High Harmony')
    .replace(/Debilitated|Debilitation/gi, 'Sensitive Area')
    .replace(/Transit|Transits/gi, 'Timing Cycle')
    .replace(/Conjunction/gi, 'Combined Influence')
    .replace(/Aspects?|Aspecting/gi, 'Influence')
    .replace(/Kendra|Trikona|Trine|Quadrant/gi, 'Harmonic Zone')
    .replace(/Malefic/gi, 'Challenging')
    .replace(/Benefic/gi, 'Supportive')
    .replace(/\bMars\b/g, 'Expressive Drive')
    .replace(/\bVenus\b/g, 'Emotional Warmth')
    .replace(/\bJupiter\b/g, 'Wisdom & Growth')
    .replace(/\bSaturn\b/g, 'Stability & Patience')
    .replace(/\bMercury\b/g, 'Communication Flow')
    .replace(/\bSun\b/g, 'Self-Identity')
    .replace(/\bMoon\b/g, 'Emotional Core')
    .replace(/Promotions?/gi, 'Relationship Advancement')
    .replace(/Salary/gi, 'Shared Security')
    .replace(/Business\s+Growth/gi, 'Personal Growth')
    .replace(/High-stakes\s+deals/gi, 'Key Shared Decisions')
    .replace(/Career\s+Opportunities/gi, 'Life Opportunities')
    .replace(/Career\s+Opportunity/gi, 'Relationship Opportunity')
    .replace(/Career/gi, 'Personal Journey')
    .replace(/Professional\s+visibility/gi, 'Social Connection')
    .replace(/Professional/gi, 'Personal')
    .replace(/Networking/gi, 'Social Interaction')
    .replace(/Business\s+expansion/gi, 'Shared Milestones')
    .replace(/Business/gi, 'Shared Endeavors')
    .replace(/Workplace/gi, 'Shared Environment')
    .replace(/Job\s+change/gi, 'Life Pivot')
    .replace(/Job/gi, 'Personal Role')
    .replace(/Work-union/gi, 'Partnership Union')
    .replace(/Work\s+opportunities/gi, 'Shared Growth Opportunities')
    .replace(/वैदिक\s+ज्योतिष/g, 'व्यक्तित्व एवं संबंध मार्गदर्शन')
    .replace(/(?<!एस्ट्रो\s*)\b(कुंडली|जन्मकुंडली|जन्मपत्री)\b/g, 'व्यक्तित्व प्रोफ़ाइल')
    .replace(/सप्तम\s+भाव/g, 'संबंध एवं विवाह क्षेत्र')
    .replace(/प्रथम\s+भाव/g, 'व्यक्तित्व केंद्र')
    .replace(/लग्नेश/g, 'मूल व्यक्तित्व ऊर्जा')
    .replace(/लग्न/g, 'व्यक्तित्व रूपरेखा')
    .replace(/महादशा/g, 'मुख्य जीवन चरण')
    .replace(/अंतर्दशा/g, 'उप-चरण')
    .replace(/दशा/g, 'जीवन चक्र')
    .replace(/ग्रह/g, 'सकारात्मक ऊर्जा')
    .replace(/नक्षत्र/g, 'विशेष गुण धर्म')
    .replace(/राशि/g, 'राशि वर्ग')
    .replace(/गोचर/g, 'समय चक्र')
    .replace(/दोष/g, 'सामंजस्य क्षेत्र')
    .replace(/युति/g, 'संयुक्त प्रभाव')
    .replace(/दृष्टि/g, 'सहानुभूतिपूर्ण प्रभाव')
    .replace(/करियर/g, 'जीवन पथ')
    .replace(/पदोन्नति/g, 'संबंधों में प्रगति')
    .replace(/व्यापार|बिज़नेस/g, 'साझा प्रयास')
    .replace(/नौकरी/g, 'व्यक्तिगत दायित्व');
}

export function sanitizeRelationshipContent(text: string, status: string = 'single', isHindi: boolean = false): string {
  if (!text) return '';

  let cleaned = stripAstrologyTerms(text);

  // 1. Career/Business leakage removal (Requirement 4)
  cleaned = cleaned
    .replace(/\bpromotions?\b/gi, isHindi ? 'संबंधों में प्रगति' : 'relationship advancement')
    .replace(/\bcareers?\b/gi, isHindi ? 'जीवन पथ' : 'personal journey')
    .replace(/\bbusinesses?\b/gi, isHindi ? 'साझा प्रयास' : 'shared endeavors')
    .replace(/\bprofessionals?\b/gi, isHindi ? 'व्यक्तिगत' : 'personal')
    .replace(/\bdeals?\b/gi, isHindi ? 'साझा निर्णय' : 'key shared decisions')
    .replace(/\bclients?\b/gi, isHindi ? 'सकारात्मक संवाद' : 'trusted network')
    .replace(/\bleaderships?\b/gi, isHindi ? 'मार्गदर्शन' : 'guidance & initiative')
    .replace(/\bnetworkings?\b/gi, isHindi ? 'सामाजिक संवाद' : 'social connection')
    .replace(/\bexpansions?\b/gi, isHindi ? 'साझा विकास' : 'shared growth')
    .replace(/\bvisibility\b/gi, isHindi ? 'सामाजिक उपस्थिति' : 'social harmony')
    .replace(/\bsalary\b/gi, isHindi ? 'साझा सुरक्षा' : 'shared security')
    .replace(/\bworkplace\b/gi, isHindi ? 'साझा वातावरण' : 'shared environment')
    .replace(/\bjobs?\b/gi, isHindi ? 'व्यक्तिगत भूमिका' : 'personal role')
    .replace(/\bemployment\b/gi, isHindi ? 'प्रतिबद्धता' : 'commitment')
    .replace(/पदोन्नति/g, 'संबंधों में प्रगति')
    .replace(/करियर/g, 'जीवन पथ')
    .replace(/व्यापार|बिज़नेस/g, 'साझा प्रयास')
    .replace(/नौकरी/g, 'व्यक्तिगत दायित्व')
    .replace(/व्यावसायिक/g, 'व्यक्तिगत')
    .replace(/डील्स/g, 'साझा निर्णय')
    .replace(/क्लाइंट्स/g, 'सकारात्मक संवाद')
    .replace(/नेटवर्किंग/g, 'सामाजिक संवाद')
    .replace(/दृश्यता/g, 'सामाजिक उपस्थिति');

  const normalizedStatus = (status || 'single').toLowerCase().trim();

  // 2. Married user rules (Requirement 1, 7)
  if (normalizedStatus === 'married') {
    cleaned = cleaned
      .replace(/\battracting\s+new\s+partners?\b/gi, isHindi ? 'दांपत्य प्रेम सुदृढ़ करना' : 'deepening marital affection')
      .replace(/\battract\s+new\s+partners?\b/gi, isHindi ? 'दांपत्य प्रेम सुदृढ़ करना' : 'deepening marital affection')
      .replace(/\battracting\s+partners?\b/gi, isHindi ? 'जीवनसाथी का ध्यान आकर्षित करना' : 'nurturing spousal attraction')
      .replace(/\battract\s+partners?\b/gi, isHindi ? 'जीवनसाथी का ध्यान आकर्षित करना' : 'nurturing spousal attraction')
      .replace(/\bfinding\s+love\b/gi, isHindi ? 'वैवाहिक प्रेम में वृद्धि' : 'enriching marital love')
      .replace(/\bfind\s+love\b/gi, isHindi ? 'वैवाहिक प्रेम में वृद्धि' : 'enriching marital love')
      .replace(/\bmeeting\s+someone\b/gi, isHindi ? 'जीवनसाथी के साथ समय बिताना' : 'bonding with your spouse')
      .replace(/\bmeet\s+someone\b/gi, isHindi ? 'जीवनसाथी के साथ समय बिताना' : 'bonding with your spouse')
      .replace(/\bmeeting\s+new\s+people\b/gi, isHindi ? 'साझा सामाजिक दायरा' : 'shared social connections')
      .replace(/\bmeet\s+new\s+people\b/gi, isHindi ? 'साझा सामाजिक दायरा' : 'shared social connections')
      .replace(/\bdating\s+advice\b/gi, isHindi ? 'दांपत्य मार्गदर्शन' : 'marital harmony guidance')
      .replace(/\bdating\b/gi, isHindi ? 'दांपत्य सौहार्द' : 'marital togetherness')
      .replace(/\brelationship\s+readiness\b/gi, isHindi ? 'वैवाहिक परिपक्वता' : 'marital depth')
      .replace(/\bmarriage\s+timing\b/gi, isHindi ? 'वैवाहिक नवीनीकरण का समय' : 'relationship renewal period')
      .replace(/\bmarriage\s+opportunity\b/gi, isHindi ? 'दांपत्य मजबूती का अवसर' : 'marital growth window')
      .replace(/\bmarriage\s+opportunities\b/gi, isHindi ? 'दांपत्य मजबूती के अवसर' : 'marital growth windows')
      .replace(/\bcommitment\s+window\b/gi, isHindi ? 'सहानुभूतिपूर्ण सामंजस्य अवधि' : 'harmonious renewal period')
      .replace(/\bgetting\s+married\b/gi, isHindi ? 'विवाह को सुदृढ़ करना' : 'strengthening your marriage')
      .replace(/\bget\s+married\b/gi, isHindi ? 'विवाह को सुदृढ़ करना' : 'strengthening your marriage')
      .replace(/\bideal\s+partners?\b/gi, isHindi ? 'जीवनसाथी' : 'spousal alignment')
      .replace(/\bfuture\s+spouses?\b/gi, isHindi ? 'जीवनसाथी' : 'your spouse')
      .replace(/\bfuture\s+partners?\b/gi, isHindi ? 'जीवनसाथी' : 'your spouse')
      .replace(/\bpermanent\s+partnership\b/gi, isHindi ? 'स्थायी वैवाहिक बंधन' : 'enduring marital bond')
      .replace(/\blegally\s+recognized\s+union\b/gi, isHindi ? 'पवित्र वैवाहिक बंधन' : 'sacred marital union')
      .replace(/अविवाहित/g, 'विवाहित')
      .replace(/नया\s+साथी|नया\s+पार्टनर|नया\s+जीवनसाथी/g, 'जीवनसाथी')
      .replace(/प्यार\s+की\s+तलाश/g, 'वैवाहिक प्रेम में वृद्धि')
      .replace(/विवाह\s+का\s+समय|विवाह\s+का\s+योग/g, 'वैवाहिक नवीनीकरण का समय')
      .replace(/आदर्श\s+जीवनसाथी/g, 'जीवनसाथी से सामंजस्य')
      .replace(/डेटिंग/g, 'दांपत्य तालमेल');
  } else if (normalizedStatus === 'separated_divorced' || normalizedStatus === 'separated' || normalizedStatus === 'divorced') {
    cleaned = cleaned
      .replace(/\bideal\s+partners?\b/gi, isHindi ? 'भावी संबंध अनुकूलता' : 'supportive partnership alignment')
      .replace(/आदर्श\s+जीवनसाथी/g, 'भावी संबंध अनुकूलता');
  }

  return cleaned;
}

export function cleanMarkdownText(text: string, status: string = 'single', isHindi: boolean = false): string {
  if (!text) return '';
  let cleaned = text
    .replace(/^#+\s*/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
    .replace(/ASTROKUNDLI\s+AI\s*:\s*/gi, '')
    .trim();

  cleaned = stripTrailingSignature(cleaned);
  return sanitizeRelationshipContent(cleaned, status, isHindi);
}

function isMetadataOrHeaderParagraph(text: string): boolean {
  if (!text) return true;
  const l = text.toLowerCase();
  return (
    l.includes('astrokundli ai') ||
    l.includes('relationship & marriage blueprint') ||
    l.includes('relationship blueprint') ||
    l.includes('marriage blueprint') ||
    l.includes('system metadata') ||
    l.includes('birth configuration') ||
    l.includes('date of analysis') ||
    l.includes('birth coordinates') ||
    l.includes('prepared for') ||
    l.includes('birth details') ||
    l.includes('analytical framework') ||
    l.includes('vedic nirayana system') ||
    l.includes('customer details') ||
    l.includes('client details') ||
    l.includes('seeker details') ||
    l.includes('personal details') ||
    l.includes('full name') ||
    l.includes('date of birth') ||
    l.includes('time of birth') ||
    l.includes('place of birth') ||
    l.includes('report id') ||
    l.includes('order id')
  );
}

function extractParagraphs(text?: string, maxParagraphs = 8): string[] {
  if (!text) return [];
  const paras = text
    .split(/\n\s*\n/)
    .map(p => cleanMarkdownText(p))
    .filter(p => p.length > 20 && !isMetadataOrHeaderParagraph(p));
  return paras.slice(0, maxParagraphs);
}

export function parseRelationshipReportAIContent(reportText?: string): RelationshipReportAIContent {
  if (!reportText || !reportText.trim()) {
    return {};
  }

  let cleaned = reportText.trim();

  const jsonMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (jsonMatch && jsonMatch[1]) {
    cleaned = jsonMatch[1].trim();
  }

  if (cleaned.startsWith('{') && cleaned.endsWith('}')) {
    try {
      const parsed = JSON.parse(cleaned);
      if (parsed && typeof parsed === 'object') {
        return parsed as RelationshipReportAIContent;
      }
    } catch (e) {
      console.warn('[parseRelationshipReportAIContent] Direct JSON parse failed:', e);
    }
  }

  const rawParagraphs = extractParagraphs(reportText, 8);
  return {
    snapshotOverview: rawParagraphs[0] || undefined,
    relationshipStyle: {
      deepAnalysis: rawParagraphs[1] || undefined
    },
    deepAnalysis: {
      content: rawParagraphs[2] || undefined
    },
    timelineGuidance: rawParagraphs[3] || undefined,
    strengthsGuidance: rawParagraphs[4] || undefined,
    calendarGuidance: rawParagraphs[5] || undefined,
    actionPlanSummary: rawParagraphs[6] || undefined
  };
}

const ZODIAC_SIGNS_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const ZODIAC_SIGNS_HI = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];

export function calculateRelationshipAstroProfile(data: RelationshipReportInputData) {
  const seekerName = data.seekerName || data.name || 'Valued Seeker';
  const dob = data.dob || '1995-01-01';
  const pob = data.pob || data.birthPlace || 'Location';
  const tob = data.tob || '08:00 AM';
  const isHindi = data.isHindi || data.lang === 'hi' || false;
  const relationshipStatus = data.relationshipStatus || 'single';
  const reportIntent = data.reportIntent || '';

  const seed = getSeedHash(`${seekerName}_${dob}_${pob}_${tob}_rel`);

  const lagnaSignIdx = seed % 12;
  const lagnaSignName = isHindi ? ZODIAC_SIGNS_HI[lagnaSignIdx] : ZODIAC_SIGNS_EN[lagnaSignIdx];

  const seventhHouseSignIdx = (lagnaSignIdx + 6) % 12;
  const seventhHouseSignName = isHindi ? ZODIAC_SIGNS_HI[seventhHouseSignIdx] : ZODIAC_SIGNS_EN[seventhHouseSignIdx];

  const overallScore = 78 + (seed % 17);
  const marriageStability = 76 + ((seed * 3) % 18);
  const emotionalCompatibility = 80 + ((seed * 7) % 16);
  const communicationCompatibility = 75 + ((seed * 5) % 19);
  const commitmentReadiness = 77 + ((seed * 2) % 18);

  const currentYear = new Date().getFullYear();
  const stageInfo = deriveLifeStage(dob);
  const currentAge = stageInfo.age;

  let year1: number;
  if (currentAge < 21) {
    const ageDiff = 23 - currentAge;
    year1 = currentYear + ageDiff;
  } else {
    const transitOffset = (lagnaSignIdx * 7 + seed) % 3;
    year1 = currentYear + transitOffset;
  }
  const year2 = year1 + 2;
  const bestMarriageWindow = `${year1} – ${year2}`;

  const housePlanets: Record<number, string[]> = {
    1: ['Personality'],
    2: ['Values'],
    5: ['Affection'],
    7: ['Harmony', 'Bond'],
    9: ['Growth'],
    10: ['Purpose'],
    11: ['Fulfillment']
  };

  const calendarResult = calculate12MonthRelationshipOpportunityCalendar({
    seekerName,
    dob,
    pob,
    tob,
    lagnaSignIdx,
    seed,
    isHindi,
    relationshipStatus,
    reportIntent
  });

  const partnerElementTypesEn = ['Water (Emotional & Empathetic)', 'Earth (Grounded & Practical)', 'Air (Intellectual & Communicative)', 'Fire (Passionate & Dynamic)'];
  const partnerElementTypesHi = ['जल तत्व (भावनात्मक एवं संवेदनशील)', 'पृथ्वी तत्व (व्यावहारिक एवं स्थिर)', 'वायु तत्व (बौद्धिक एवं संवादात्मक)', 'अग्नि तत्व (उत्साही एवं ऊर्जावान)'];
  const partnerElement = isHindi ? partnerElementTypesHi[seed % 4] : partnerElementTypesEn[seed % 4];

  const luckyColorsEn = ['Rose Gold', 'Warm Coral', 'Emerald Green', 'Soft Lavender', 'Pastel Pink'];
  const luckyColorsHi = ['रोज़ गोल्ड', 'वार्म कोरल', 'एमराल्ड ग्रीन', 'सॉफ्ट लेवेंडर', 'पेस्टेल पिंक'];
  const luckyDaysEn = ['Friday', 'Monday', 'Thursday'];
  const luckyDaysHi = ['शुक्रवार', 'सोमवार', 'गुरुवार'];
  const luckyNumbers = [3, 6, 9, 15, 24];

  const luckyInfo = {
    gemstone: isHindi ? 'प्राकृतिक डायमंड या ओपल (सौहार्द एवं आकर्षण)' : 'Natural Opal or Diamond (Gems for Harmony & Affinity)',
    mantra: isHindi ? 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः' : 'Om Draam Dreem Droum Sah Shukraya Namah',
    colour: isHindi ? luckyColorsHi[seed % luckyColorsHi.length] : luckyColorsEn[seed % luckyColorsEn.length],
    day: isHindi ? luckyDaysHi[seed % luckyDaysHi.length] : luckyDaysEn[seed % luckyDaysEn.length],
    num: `${luckyNumbers[seed % luckyNumbers.length]} & ${luckyNumbers[(seed + 2) % luckyNumbers.length]}`,
    dir: isHindi ? 'दक्षिण-पूर्व (आग्नेय कोण)' : 'South-East',
    charity: isHindi ? 'शुक्रवार को गायों को चारा दान करें या चावल/चीनी का दान करें।' : 'Donate rice, white sweets, or support community care on Fridays to foster gentle warmth.'
  };

  return {
    seed,
    lagnaSignIdx,
    lagnaSignName,
    seventhHouseSignIdx,
    seventhHouseSignName,
    overallScore,
    marriageStability,
    emotionalCompatibility,
    communicationCompatibility,
    commitmentReadiness,
    bestMarriageWindow,
    housePlanets,
    monthlyHeatmap: calendarResult.months,
    partnerElement,
    luckyInfo
  };
}

function renderSixMetricScorecard(status: string, seed: number, overallScore: number, isHindi: boolean): string {
  interface MetricItem {
    label: string;
    score: number;
    sub: string;
  }

  let metrics: MetricItem[] = [];

  if (status === 'married') {
    metrics = [
      { label: isHindi ? 'समग्र वैवाहिक सामंजस्य' : 'Overall Marital Harmony', score: overallScore, sub: isHindi ? 'आपसी तालमेल' : 'Mutual Alignment' },
      { label: isHindi ? 'संवाद एवं भाव-तालमेल' : 'Communication Sync', score: 75 + ((seed * 5) % 19), sub: isHindi ? 'पारस्परिक संवाद' : 'Mutual Understanding' },
      { label: isHindi ? 'भावनात्मक सामंजस्य' : 'Emotional Compatibility', score: 80 + ((seed * 7) % 16), sub: isHindi ? 'भावनात्मक गहराई' : 'Emotional Depth' },
      { label: isHindi ? 'विश्वास एवं वफादारी' : 'Trust & Loyalty', score: 82 + ((seed * 3) % 15), sub: isHindi ? 'स्थिर भरोसा' : 'Solid Dependability' },
      { label: isHindi ? 'विवाह स्थायित्व एवं स्वास्थ्य' : 'Marriage Stability & Health', score: 76 + ((seed * 3) % 18), sub: isHindi ? 'दीर्घकालिक संतुलन' : 'Long-term Balance' },
      { label: isHindi ? 'दीर्घकालिक साझेदारी परिदृश्य' : 'Long-Term Partnership Outlook', score: 85 + ((seed * 2) % 12), sub: isHindi ? 'साझा भविष्य' : 'Shared Future' }
    ];
  } else if (status === 'engaged') {
    metrics = [
      { label: isHindi ? 'समग्र जुड़ाव सामंजस्य' : 'Overall Union Alignment', score: overallScore, sub: isHindi ? 'सगाई परिपक्वता' : 'Engagement Maturity' },
      { label: isHindi ? 'पूर्व-वैवाहिक संवाद' : 'Pre-Marital Communication', score: 75 + ((seed * 5) % 19), sub: isHindi ? 'विचारों की स्पष्टता' : 'Clarity & Intellect' },
      { label: isHindi ? 'भावनात्मक अनुकूलता' : 'Emotional Compatibility', score: 80 + ((seed * 7) % 16), sub: isHindi ? 'आत्मीय मिठास' : 'Emotional Closeness' },
      { label: isHindi ? 'साझा मूल्य एवं विश्वास' : 'Shared Values & Trust', score: 78 + ((seed * 3) % 18), sub: isHindi ? 'पारिवारिक जुड़व' : 'Family Bonding' },
      { label: isHindi ? 'विवाह एवं पारिवारिक सौहार्द' : 'Wedding & Family Harmony', score: 83 + ((seed * 6) % 14), sub: isHindi ? 'समारोह तालमेल' : 'Ceremony Sync' },
      { label: isHindi ? 'दंपति जीवन दृष्टिकोण' : 'Early Married Life Outlook', score: 84 + ((seed * 4) % 13), sub: isHindi ? 'सुखद भविष्य' : 'Joyful Future' }
    ];
  } else if (status === 'in_relationship') {
    metrics = [
      { label: isHindi ? 'समग्र संबंध सामंजस्य' : 'Overall Relationship Alignment', score: overallScore, sub: isHindi ? 'बॉन्ड गहराई' : 'Bond Depth' },
      { label: isHindi ? 'संवाद एवं स्पष्टता' : 'Communication Sync', score: 75 + ((seed * 5) % 19), sub: isHindi ? 'खुला बातचीत' : 'Open Dialogue' },
      { label: isHindi ? 'भावनात्मक अनुकूलता' : 'Emotional Compatibility', score: 80 + ((seed * 7) % 16), sub: isHindi ? 'आपसी समझ' : 'Mutual Empathy' },
      { label: isHindi ? 'विश्वास एवं स्थायित्व' : 'Trust & Stability', score: 78 + ((seed * 3) % 18), sub: isHindi ? 'भरोसा एवं सुरक्षा' : 'Reliable Base' },
      { label: isHindi ? 'कमिटमेंट तत्परता' : 'Commitment Readiness', score: 77 + ((seed * 2) % 18), sub: isHindi ? 'भविष्य की ओर step' : 'Next Step Strength' },
      { label: isHindi ? 'दीर्घकालिक सामंजस्य' : 'Long-Term Harmony', score: 82 + ((seed * 4) % 15), sub: isHindi ? 'साझा विकास' : 'Shared Growth' }
    ];
  } else if (status === 'separated_divorced') {
    metrics = [
      { label: isHindi ? 'समग्र तत्परता स्कोर' : 'Overall Readiness Score', score: overallScore, sub: isHindi ? 'भावनात्मक परिपक्वता' : 'Emotional Maturity' },
      { label: isHindi ? 'भावनात्मक सुधार प्रगति' : 'Healing Progress', score: 82 + ((seed * 5) % 15), sub: isHindi ? 'अतीत से मुक्ति' : 'Restorative Peace' },
      { label: isHindi ? 'संबंध जागरूकता' : 'Relationship Awareness', score: 80 + ((seed * 7) % 16), sub: isHindi ? 'अनुभवों से सीख' : 'Insight & Clarity' },
      { label: isHindi ? 'भावनात्मक लचीलापन' : 'Emotional Resilience', score: 78 + ((seed * 3) % 18), sub: isHindi ? 'आंतरिक शक्ति' : 'Inner Strength' },
      { label: isHindi ? 'भावी साझेदारी संभावना' : 'Future Partnership Potential', score: 77 + ((seed * 2) % 18), sub: isHindi ? 'नए अवसर' : 'Fresh Windows' },
      { label: isHindi ? 'आत्म-विकास एवं स्वायत्तता' : 'Self Growth & Autonomy', score: 85 + ((seed * 4) % 12), sub: isHindi ? 'व्यक्तिगत संतुलन' : 'Personal Balance' }
    ];
  } else {
    metrics = [
      { label: isHindi ? 'समग्र संबंध सामंजस्य' : 'Overall Relationship Alignment', score: overallScore, sub: isHindi ? 'भावनात्मक संतुलन' : 'Emotional Balance' },
      { label: isHindi ? 'संवाद शैली' : 'Communication Sync', score: 75 + ((seed * 5) % 19), sub: isHindi ? 'विचारों का प्रकटीकरण' : 'Expressive Clarity' },
      { label: isHindi ? 'भावनात्मक तत्परता' : 'Emotional Readiness', score: 78 + ((seed * 3) % 18), sub: isHindi ? 'रिश्ते के लिए खुलापन' : 'Relational Openness' },
      { label: isHindi ? 'विश्वास निर्माण क्षमता' : 'Trust Building Potential', score: 80 + ((seed * 7) % 16), sub: isHindi ? 'भरोसे की नींव' : 'Solid Trust Base' },
      { label: isHindi ? 'कमिटमेंट क्षमता' : 'Commitment Capacity', score: 77 + ((seed * 2) % 18), sub: isHindi ? 'दीर्घकालिक निष्ठा' : 'Long-term Loyalty' },
      { label: isHindi ? 'दीर्घकालिक सामंजस्य' : 'Long-Term Harmony Outlook', score: 82 + ((seed * 4) % 15), sub: isHindi ? 'सुखद जीवनसाथी योग' : 'Fulfilling Match' }
    ];
  }

  const cardsHtml = metrics.map(m => `
    <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 9px 12px; display: flex; flex-direction: column; justify-content: space-between;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
        <span style="font-family: 'Cinzel', serif; font-size: 11px; font-weight: 700; color: #78350F; line-height: 1.2;">${m.label}</span>
        <span style="font-size: 13px; font-weight: 800; color: #B45309; font-family: monospace;">${m.score}%</span>
      </div>
      <div style="width: 100%; height: 5px; background: #FEF3C7; border-radius: 3px; overflow: hidden; margin-bottom: 4px;">
        <div style="width: ${m.score}%; height: 100%; background: linear-gradient(90deg, #D97706, #B45309); border-radius: 3px;"></div>
      </div>
      <span style="font-size: 9.5px; color: #78350F; font-style: italic;">${m.sub}</span>
    </div>
  `).join('');

  return `
    <div style="background: rgba(254, 243, 199, 0.3); border: 1.5px solid #FDE68A; border-radius: 10px; padding: 12px 14px; margin-bottom: 10px;">
      <div style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #78350F; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.05em; display: flex; align-items: center; justify-content: space-between;">
        <span>${isHindi ? 'संबंध सामंजस्य एवं तत्परता स्कोरकार्ड' : 'Relationship Harmony & Readiness Scorecard'}</span>
        <span style="font-size: 10px; color: #B45309; text-transform: none; font-weight: 600;">(6-Metric Assessment)</span>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
        ${cardsHtml}
      </div>
    </div>
  `;
}

function calculateDynamicRelationshipTimeline(data: {
  dob: string;
  relationshipStatus: string;
  marriageMonthYear?: string;
  age: number;
}) {
  const { dob, relationshipStatus, marriageMonthYear, age } = data;
  const currentYr = new Date().getFullYear();
  
  let birthYr = currentYr - (age || 30);
  if (dob && dob.includes('-')) {
    const parts = dob.split('-');
    if (parts[0] && parts[0].length === 4) {
      const yr = parseInt(parts[0], 10);
      if (!isNaN(yr) && yr > 1920 && yr <= currentYr) {
        birthYr = yr;
      }
    }
  }

  let marriageYr: number | null = null;
  if (marriageMonthYear) {
    const yrMatch = marriageMonthYear.match(/\b(19\d\d|20\d\d)\b/);
    if (yrMatch) {
      marriageYr = parseInt(yrMatch[1], 10);
    }
  }

  let p1Start: number, p1End: number;
  let p2Start: number, p2End: number;
  let p3Start: number, p3End: number;
  let p4Start: number, p4End: number;

  if (relationshipStatus === 'married' && marriageYr) {
    p1Start = Math.max(birthYr + 18, marriageYr - 7);
    p1End = marriageYr - 3;
    p2Start = marriageYr - 2;
    p2End = marriageYr + 1;
    p3Start = currentYr - 1;
    p3End = currentYr;
    p4Start = currentYr;
    p4End = currentYr + 3;
  } else {
    const adultYr = birthYr + 20;
    const midYr = Math.round((adultYr + currentYr) / 2);
    p1Start = adultYr;
    p1End = Math.min(adultYr + 3, midYr - 2);
    p2Start = Math.max(p1End + 1, midYr - 1);
    p2End = Math.max(p2Start + 2, currentYr - 2);
    p3Start = currentYr - 1;
    p3End = currentYr;
    p4Start = currentYr;
    p4End = currentYr + 3;
  }

  return {
    pastRange1: `${p1Start}–${p1End}`,
    pastRange2: `${p2Start}–${p2End}`,
    presentRange: `${p3Start}–${p3End}`,
    futureRange: `${p4Start}–${p4End}`
  };
}

export function buildRelationshipPromptInstructions(status: string = 'single', isHindi: boolean = false): string {
  const normStatus = (status || 'single').toLowerCase().trim();
  if (normStatus === 'married') {
    return `
RELATIONSHIP STATUS CONTEXT: Married User
- Tailor all report sections specifically for a MARRIED individual.
- Focus on spousal dynamics, marital harmony, conflict resolution, emotional intimacy, shared values, and long-term marital growth.
- DO NOT talk about finding a new partner, attracting ideal partners, dating, or upcoming marriage timing/opportunities.
- Frame all insights in terms of deepening existing marital bonds and relationship renewal.
- DO NOT mention career, promotions, workplace, job, clients, business deals, or salary.
`;
  } else if (normStatus === 'engaged') {
    return `
RELATIONSHIP STATUS CONTEXT: Engaged User
- Tailor all report sections specifically for an ENGAGED individual.
- Focus on pre-marital alignment, transition into married life, wedding planning harmony, household expectations, and building a foundation for life together.
- DO NOT talk about searching for love or dating advice.
- DO NOT mention career, promotions, workplace, job, clients, business deals, or salary.
`;
  } else if (normStatus === 'in_relationship') {
    return `
RELATIONSHIP STATUS CONTEXT: In a Relationship
- Tailor all report sections specifically for someone currently IN A RELATIONSHIP.
- Focus on relationship compatibility, mutual trust, communication balance, partnership growth, and future commitment pathways.
- DO NOT talk about dating as a single person or searching for a new partner.
- DO NOT mention career, promotions, workplace, job, clients, business deals, or salary.
`;
  } else if (normStatus === 'separated_divorced' || normStatus === 'separated' || normStatus === 'divorced') {
    return `
RELATIONSHIP STATUS CONTEXT: Separated / Divorced User
- Tailor all report sections specifically for a SEPARATED / DIVORCED individual.
- Focus on emotional healing, self-discovery, past insights, restoring confidence, boundary setting, and readiness for healthy future relationships / remarriage.
- DO NOT assume current marital life.
- DO NOT mention career, promotions, workplace, job, clients, business deals, or salary.
`;
  } else {
    return `
RELATIONSHIP STATUS CONTEXT: Single User
- Tailor all report sections for a SINGLE individual looking for self-understanding, partnership alignment, and future marriage / commitment readiness.
- Focus on personal relationship style, ideal partner alignment, bonding windows, and preparing for meaningful long-term commitment.
- DO NOT mention career, promotions, workplace, job, clients, business deals, or salary.
`;
  }
}

export function generateCompleteRelationshipReportHTML(data: RelationshipReportInputData): string {
  const seekerName = data.seekerName || data.name || 'Valued Seeker';
  const dob = data.dob || 'Not Provided';
  const tob = data.tob || '08:00 AM';
  const pob = data.pob || data.birthPlace || 'Not Provided';
  const orderId = data.orderId || ('AK-REL-' + Math.floor(1000 + Math.random() * 9000));
  const isHindi = data.isHindi || data.lang === 'hi' || false;
  const reportTitle = data.reportTitle || (isHindi ? 'संबंध एवं विवाह ब्लूप्रिंट' : 'Relationship & Marriage Blueprint');
  const relationshipStatus = data.relationshipStatus || 'single';
  const marriageMonthYear = data.marriageMonthYear || '';
  const reportIntent = data.reportIntent || '';
  const reportText = data.reportText || '';

  const aiData = parseRelationshipReportAIContent(reportText);
  const contentUnavailableText = isHindi ? 'सामग्री उपलब्ध नहीं है।' : 'Content unavailable.';

  const stageInfo = deriveLifeStage(dob);
  const age = stageInfo.age;
  const profile = calculateRelationshipAstroProfile(data);
  const css = generateDesignSystemCss();

  const totalPages = 9;

  // ---------------------------------------------------------
  // Page 1: Cover Page
  // ---------------------------------------------------------
  const coverTitle = reportTitle;
  const coverSubtitle = isHindi
    ? 'आपके संबंधों, भावी जीवनसाथी एवं वैवाहिक सामंजस्य का विशेष मार्गदर्शन'
    : 'A Personalized Guide to Relationship Patterns, Partner Compatibility & Personal Growth';

  const detailsHtml = `
    <div style="background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(8px); border: 1.5px solid #FCD34D; border-radius: 12px; padding: 18px 24px; max-width: 520px; margin: 0 auto; box-shadow: 0 10px 25px -5px rgba(120, 53, 15, 0.12);">
      <div style="font-family: 'Cinzel', serif; font-size: 11px; font-weight: 700; color: #92400E; text-transform: uppercase; letter-spacing: 0.1em; text-align: center; margin-bottom: 12px; border-bottom: 1px solid #FDE68A; padding-bottom: 6px;">
        ${isHindi ? 'ग्राहक विवरण' : 'Customer Details'}
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px 16px; font-size: 12.5px; color: #1E293B;">
        <div>
          <span style="color: #78350F; font-weight: 600; font-size: 11px; display: block; text-transform: uppercase; letter-spacing: 0.05em;">${isHindi ? 'पूरा नाम' : 'Full Name'}</span>
          <strong style="color: #0F172A; font-size: 13px;">${seekerName}</strong>
        </div>
        <div>
          <span style="color: #78350F; font-weight: 600; font-size: 11px; display: block; text-transform: uppercase; letter-spacing: 0.05em;">${isHindi ? 'जन्म तिथि' : 'Date of Birth'}</span>
          <strong style="color: #0F172A; font-size: 13px;">${dob}</strong>
        </div>
        <div>
          <span style="color: #78350F; font-weight: 600; font-size: 11px; display: block; text-transform: uppercase; letter-spacing: 0.05em;">${isHindi ? 'जन्म समय' : 'Time of Birth'}</span>
          <strong style="color: #0F172A; font-size: 13px;">${tob}</strong>
        </div>
        <div>
          <span style="color: #78350F; font-weight: 600; font-size: 11px; display: block; text-transform: uppercase; letter-spacing: 0.05em;">${isHindi ? 'जन्म स्थान' : 'Place of Birth'}</span>
          <strong style="color: #0F172A; font-size: 13px;">${pob}</strong>
        </div>
        <div>
          <span style="color: #78350F; font-weight: 600; font-size: 11px; display: block; text-transform: uppercase; letter-spacing: 0.05em;">${isHindi ? 'रिश्ते की स्थिति' : 'Relationship Status'}</span>
          <strong style="color: #047857; font-size: 13px;">${formatRelationshipStatus(relationshipStatus, isHindi)}</strong>
        </div>
        <div>
          <span style="color: #78350F; font-weight: 600; font-size: 11px; display: block; text-transform: uppercase; letter-spacing: 0.05em;">${isHindi ? 'ऑर्डर आईडी' : 'Order ID'}</span>
          <strong style="color: #0F172A; font-size: 12px; font-family: monospace;">${orderId}</strong>
        </div>
      </div>
      ${reportIntent ? `
        <div style="margin-top: 10px; border-top: 1px dashed #FDE68A; padding-top: 8px; font-size: 11.5px; color: #451A03;">
          <strong style="color: #78350F;">${isHindi ? 'रिपोर्ट का मुख्य लक्ष्य:' : 'Report Focus Area:'}</strong> ${reportIntent}
        </div>
      ` : ''}
    </div>
  `;

  const coverHtml = renderCoverPageContainer(
    coverTitle,
    coverSubtitle,
    detailsHtml,
    isHindi ? 'व्यक्तिगत संबंध गाइड' : 'PERSONALIZED RELATIONSHIP BLUEPRINT',
    isHindi ? 'व्यक्तित्व, संबंध एवं विवाह विश्लेषण' : 'Personal Relationship & Marriage Harmony Guide'
  );

  // ---------------------------------------------------------
  // Page 2: Relationship Snapshot & 6-Metric Scorecard
  // ---------------------------------------------------------
  const page2Header = renderPageHeader(isHindi ? '1. संबंध एवं सामंजस्य सारांश' : '1. Relationship & Harmony Snapshot', orderId);
  const page2Footer = renderPageFooter(reportTitle, 2, totalPages);

  const trustCardHtml = `
    <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 9px 12px; margin-bottom: 10px; display: flex; align-items: flex-start; gap: 8px;">
      <div style="margin-top: 2px;">
        ${getReportSvgIcon('shield', 16, '#B45309')}
      </div>
      <div>
        <div style="font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; color: #78350F; margin-bottom: 2px;">
          ${isHindi ? 'यह विश्लेषण कैसे तैयार किया गया' : 'How This Analysis Was Prepared'}
        </div>
        <div style="font-size: 11px; color: #451A03; line-height: 1.35;">
          ${isHindi 
            ? 'यह रिपोर्ट पारंपरिक जन्म संरचना विश्लेषण को आधुनिक संबंध मनोवैज्ञानिक मॉडल के साथ मिलाकर आपके जन्म विवरण, जीवन अवस्था और प्राथमिकताओं के अनुसार तैयार की गई है।' 
            : 'This report integrates birth configuration analysis with modern relational dynamics to provide actionable partnership guidance tailored to your life stage.'}
        </div>
      </div>
    </div>
  `;

  const kundliChartSvg = renderNorthIndianKundliSVG(
    profile.lagnaSignIdx,
    profile.housePlanets,
    isHindi
  );

  const sixMetricScorecardHtml = renderSixMetricScorecard(relationshipStatus, profile.seed, profile.overallScore, isHindi);

  const snapshotText = aiData.snapshotOverview ? cleanMarkdownText(aiData.snapshotOverview, relationshipStatus, isHindi) : contentUnavailableText;

  const snapshotCard = renderCard({
    title: isHindi ? 'संबंध एवं विवाह प्रोफ़ाइल सारांश' : 'Relationship & Marriage Profile Overview',
    subtitle: isHindi ? 'मूल व्यक्तित्व गुण एवं सामंजस्य संकेत' : 'Key Personality Traits & Relationship Compatibility Indicators',
    content: `
      ${trustCardHtml}
      <div style="display: flex; gap: 14px; align-items: flex-start; margin-top: 2px; margin-bottom: 10px;">
        <div style="flex: 0 0 200px; margin-top: -4px;">
          ${kundliChartSvg}
        </div>
        <div style="flex: 1; font-size: 11px; color: #1E293B; line-height: 1.45; padding-top: 2px;">
          <p style="margin-top: 0; margin-bottom: 6px;">
            ${isHindi 
              ? `आपकी जन्म संरचना के अनुसार <strong>${profile.lagnaSignName}</strong> आपके व्यक्तित्व का मूल आधार है, जबकि <strong>${profile.seventhHouseSignName}</strong> राशि आपके संबंध और साझेदारी क्षेत्र को दर्शाती है।` 
              : `Your birth configuration reflects <strong>${profile.lagnaSignName}</strong> as your core personality archetype, with <strong>${profile.seventhHouseSignName}</strong> shaping your relationship orientation.`}
          </p>
          <p style="margin-bottom: 0;">
            ${isHindi 
              ? 'यह विन्यास संकेत देता है कि आपसी सम्मान, ईमानदार बातचीत और साझा प्राथमिकताओं पर आधारित संबंध आपके जीवन में गहरी प्रसन्नता और स्थायित्व लाएंगे।' 
              : 'Relationships grounded in mutual respect, transparent communication, and shared values bring maximum fulfillment and lasting emotional harmony.'}
          </p>
        </div>
      </div>
      ${sixMetricScorecardHtml}
      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 8px 12px; margin-top: 8px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; color: #78350F; margin-bottom: 3px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('sparkle', 14, '#B45309')} ${isHindi ? 'संबंध अवलोकन एवं मूल आधार' : 'Relationship Foundation & Overview'}
        </div>
        <div style="font-size: 11px; color: #334155; line-height: 1.4;">
          ${snapshotText}
        </div>
      </div>
    `
  });
  // Page 3: Status-Specific Section 2 (Relationship Personality & Dynamics)
  // ---------------------------------------------------------
  let page3TitleEn = '2. Your Relationship Personality & Dynamics';
  let page3TitleHi = '2. आपकी संबंध शैली एवं व्यवहार';
  let page3CardTitleEn = 'Personal Relationship Orientation & Dynamics';
  let page3CardTitleHi = 'व्यक्तिगत संबंध शैली एवं व्यवहार';

  let defaultStyleCardTitlesEn = [
    'Emotional Core',
    'Communication Approach',
    'Trust Orientation',
    `Life Stage Focus (${age} Yrs)`
  ];
  let defaultStyleCardTitlesHi = [
    'भावनात्मक केंद्र',
    'संवाद शैली',
    'विश्वास दृष्टिकोण',
    `जीवन अवस्था दृष्टिकोण (${age} वर्ष)`
  ];

  if (relationshipStatus === 'married') {
    page3TitleEn = '2. Marriage Health Assessment & Emotional Bond';
    page3TitleHi = '2. वैवाहिक स्वास्थ्य मूल्यांकन एवं भावनात्मक जुड़ाव';
    page3CardTitleEn = 'Marital Core, Communication & Health Dynamics';
    page3CardTitleHi = 'वैवाहिक मूल तत्व, संवाद एवं स्वास्थ्य स्थिति';
    defaultStyleCardTitlesEn = ['Marriage Communication', 'Emotional Intimacy', 'Conflict Patterns', 'Shared Vision'];
    defaultStyleCardTitlesHi = ['वैवाहिक संवाद', 'भावनात्मक आत्मीयता', 'मतभेद समाधान', 'साझा दृष्टिकोण'];
  } else if (relationshipStatus === 'engaged') {
    page3TitleEn = '2. Marriage Preparation & Pre-Marital Alignment';
    page3TitleHi = '2. विवाह तैयारी एवं पूर्व-वैवाहिक सामंजस्य';
    page3CardTitleEn = 'Pre-Marital Alignment & Transition Readiness';
    page3CardTitleHi = 'पूर्व-वैवाहिक सामंजस्य एवं बदलाव की तत्परता';
    defaultStyleCardTitlesEn = ['Pre-Marital Communication', 'Transition Management', 'Expectation Alignment', 'Shared Household Vision'];
    defaultStyleCardTitlesHi = ['पूर्व-वैवाहिक संवाद', 'बदलाव प्रबंधन', 'अपेक्षाओं का मिलान', 'साझा गृहस्थी दृष्टिकोण'];
  } else if (relationshipStatus === 'in_relationship') {
    page3TitleEn = '2. Relationship Compatibility & Bond Dynamics';
    page3TitleHi = '2. संबंध अनुकूलता एवं जुड़ाव की स्थिति';
    page3CardTitleEn = 'Partnership Dynamics, Communication & Sync';
    page3CardTitleHi = 'साझेदारी स्थिति, संवाद एवं आपसी तालमेल';
    defaultStyleCardTitlesEn = ['Relationship Style', 'Conflict Resolution', 'Trust Building', 'Long-Term Compatibility'];
    defaultStyleCardTitlesHi = ['संबंध शैली', 'विवाद समाधान', 'विश्वास निर्माण', 'दीर्घकालिक सामंजस्य'];
  } else if (relationshipStatus === 'separated_divorced' || relationshipStatus === 'separated' || relationshipStatus === 'divorced') {
    page3TitleEn = '2. Lessons from Past Relationships & Self-Awareness';
    page3TitleHi = '2. अतीत के रिश्तों से सीख एवं आत्म-जागरूकता';
    page3CardTitleEn = 'Relational Insights, Emotional Recovery & Growth';
    page3CardTitleHi = 'संबंधों की समझ, भावनात्मक सुधार एवं विकास';
    defaultStyleCardTitlesEn = ['Healing Style', 'Emotional Recovery', 'Trust Rebuilding', 'Future Readiness'];
    defaultStyleCardTitlesHi = ['भावनात्मक सुधार शैली', 'आंतरिक रिकवरी', 'पुनः विश्वास निर्माण', 'भावी तत्परता'];
  }

  const page3Header = renderPageHeader(isHindi ? page3TitleHi : page3TitleEn, orderId);
  const page3Footer = renderPageFooter(reportTitle, 3, totalPages);

  const relCards = aiData.relationshipStyle?.cards || [];
  const cardIcons = ['sparkle', 'speech', 'compass', 'heart'];
  const cardBgs = ['#FFFDF5', '#F0FDF4', '#EFF6FF', '#FAF5FF'];
  const cardBorders = ['#FDE68A', '#BBF7D0', '#BFDBFE', '#E9D5FF'];
  const cardTextColors = ['#78350F', '#166534', '#1E40AF', '#6B21A8'];
  const cardBodyColors = ['#334155', '#166534', '#1E3A8A', '#581C87'];

  const styleCardsHtml = [0, 1, 2, 3].map(i => {
    const card = relCards[i];
    const title = card?.title 
      ? cleanMarkdownText(card.title, relationshipStatus, isHindi) 
      : (isHindi ? defaultStyleCardTitlesHi[i] : defaultStyleCardTitlesEn[i]);
    const desc = card?.description 
      ? cleanMarkdownText(card.description, relationshipStatus, isHindi) 
      : contentUnavailableText;

    return `
      <div style="background: ${cardBgs[i]}; border: 1px solid ${cardBorders[i]}; border-radius: 8px; padding: 11px;">
        <div style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: ${cardTextColors[i]}; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon(cardIcons[i], 14, cardTextColors[i])} ${title}
        </div>
        <div style="font-size: 11.5px; color: ${cardBodyColors[i]}; line-height: 1.45;">
          ${desc}
        </div>
      </div>
    `;
  }).join('');

  const p1Text = aiData.relationshipStyle?.deepAnalysis ? cleanMarkdownText(aiData.relationshipStyle.deepAnalysis, relationshipStatus, isHindi) : contentUnavailableText;

  const page3Content = renderCard({
    title: isHindi ? page3CardTitleHi : page3CardTitleEn,
    subtitle: isHindi ? 'आपकी वर्तमान स्थिति, स्वभाव एवं संवाद के तरीके' : 'Understanding Your Core Style, Expression, and Life Stage Orientation',
    content: `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px;" class="avoid-break">
        ${styleCardsHtml}
      </div>

      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 10px 14px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #78350F; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('user', 14, '#B45309')} ${isHindi ? 'संवाद एवं व्यक्तिगत जुड़ाव का गहरा विश्लेषण' : 'Personal Dynamics & Trust Analysis'}
        </div>
        <div style="font-size: 11.5px; color: #334155; line-height: 1.45;">
          ${p1Text}
        </div>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 4: Status-Specific Section 3 (Ideal Partner / Compatibility Framework)
  // ---------------------------------------------------------
  let page4HeaderTitleEn = '3. Ideal Partner Blueprint & Compatibility Framework';
  let page4HeaderTitleHi = '3. आदर्श जीवनसाथी का प्रोफ़ाइल एवं सामंजस्य';
  let page4TitleEn = 'Ideal Partner Profile & Compatibility Framework';
  let page4TitleHi = 'आदर्श जीवनसाथी का प्रोफ़ाइल';
  let page4SubEn = 'Key Personality Traits, Values, Lifestyle & Financial Mindset';
  let page4SubHi = 'व्यक्तित्व, बौद्धिक स्तर एवं जीवन शैली का तालमेल';

  let defaultPartnerTitlesEn = [
    'Core Personality & Temperament',
    'Intellect & Mindset Alignment',
    'Shared Values & Life Purpose',
    'Bond Quality & Intimacy'
  ];
  let defaultPartnerTitlesHi = [
    'मूल व्यक्तित्व एवं स्वभाव',
    'बौद्धिक एवं दृष्टिकोण तालमेल',
    'साझा मूल्य एवं जीवन उद्देश्य',
    'संबंध सामंजस्य गुणवत्ता'
  ];

  if (relationshipStatus === 'married') {
    page4HeaderTitleEn = '3. Communication & Emotional Harmony';
    page4HeaderTitleHi = '3. संवाद एवं भावनात्मक सामंजस्य';
    page4TitleEn = 'Spousal Dynamics & Marital Harmony';
    page4TitleHi = 'दांपत्य सामंजस्य एवं वैवाहिक सौहार्द';
    page4SubEn = 'Communication Balance, Emotional Partnership & Shared Values';
    page4SubHi = 'संवाद संतुलन, भावनात्मक साझेदारी एवं साझा मूल्य';
    defaultPartnerTitlesEn = ['Spousal Dynamics', 'Communication Balance', 'Emotional Partnership', 'Shared Values & Relationship Renewal'];
    defaultPartnerTitlesHi = ['दांपत्य स्वभाव', 'संवाद संतुलन', 'भावनात्मक साझेदारी', 'संबंध नवीनीकरण एवं साझा मूल्य'];
  } else if (relationshipStatus === 'in_relationship') {
    page4HeaderTitleEn = '3. Relationship Growth Areas & Commitment Readiness';
    page4HeaderTitleHi = '3. संबंध विकास क्षेत्र एवं कमिटमेंट की तैयारी';
    page4TitleEn = 'Relationship Compatibility & Growth';
    page4TitleHi = 'संबंध अनुकूलता एवं विकास';
    page4SubEn = 'Building Mutual Trust, Alignment on Values & Shared Future';
    page4SubHi = 'आपसी विश्वास, मूल्यों में समानता एवं साझा भविष्य';
    defaultPartnerTitlesEn = ['Relationship Compatibility', 'Shared Goals Alignment', 'Communication Balance', 'Partnership Depth'];
    defaultPartnerTitlesHi = ['संबंध अनुकूलता', 'साझा लक्ष्य तालमेल', 'संवाद संतुलन', 'साझेदारी गहराई'];
  } else if (relationshipStatus === 'engaged') {
    page4HeaderTitleEn = '3. Communication & Expectations Management';
    page4HeaderTitleHi = '3. संवाद एवं अपेक्षाओं का प्रबंधन';
    page4TitleEn = 'Preparing for Married Life';
    page4TitleHi = 'वैवाहिक जीवन की तैयारी';
    page4SubEn = 'Wedding Planning Harmony, Household Goals & Family Integration';
    page4SubHi = 'विवाह तैयारी, घरेलू लक्ष्य एवं पारिवारिक तालमेल';
    defaultPartnerTitlesEn = ['Wedding & Family Alignment', 'Household Harmony', 'Pre-Marital Communication', 'Commitment Transition'];
    defaultPartnerTitlesHi = ['विवाह एवं पारिवारिक सामंजस्य', 'गृहस्थी सौहार्द', 'पूर्व-वैवाहिक बातचीत', 'प्रतिबद्धता में बदलाव'];
  } else if (relationshipStatus === 'separated_divorced' || relationshipStatus === 'separated' || relationshipStatus === 'divorced') {
    page4HeaderTitleEn = '3. Healing & Emotional Recovery';
    page4HeaderTitleHi = '3. भावनात्मक सुधार एवं मानसिक शांति';
    page4TitleEn = 'Healing & Relationship Readiness';
    page4TitleHi = 'भावी संबंध तत्परता एवं सुधार';
    page4SubEn = 'Healthy Relationship Patterns, Boundary Setting & Remarriage Outlook';
    page4SubHi = 'स्वस्थ संबंध पैटर्न, सीमा निर्धारण एवं पुनर्विवाह दृष्टिकोण';
    defaultPartnerTitlesEn = ['Healing & Self-Discovery', 'Future Relationship Readiness', 'Healthy Relationship Patterns', 'Red Flags & Remarriage Outlook'];
    defaultPartnerTitlesHi = ['भावनात्मक सुधार एवं आत्म-खोज', 'भावी संबंध तत्परता', 'स्वस्थ संबंध पैटर्न', 'सतर्कता बिंदु एवं पुनर्विवाह दृष्टिकोण'];
  }

  const page4Header = renderPageHeader(isHindi ? page4HeaderTitleHi : page4HeaderTitleEn, orderId);
  const page4Footer = renderPageFooter(reportTitle, 4, totalPages);

  const partnerCards = aiData.deepAnalysis?.cards || [];

  const partnerCardsHtml = [0, 1, 2, 3].map(i => {
    const card = partnerCards[i];
    const title = card?.title 
      ? cleanMarkdownText(card.title, relationshipStatus, isHindi) 
      : (isHindi ? defaultPartnerTitlesHi[i] : defaultPartnerTitlesEn[i]);
    const desc = card?.description 
      ? cleanMarkdownText(card.description, relationshipStatus, isHindi) 
      : contentUnavailableText;

    return `
      <div style="background: ${cardBgs[i]}; border: 1px solid ${cardBorders[i]}; border-radius: 8px; padding: 11px;">
        <div style="font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; color: ${cardTextColors[i]}; margin-bottom: 4px;">
          ${i + 1}. ${title}
        </div>
        <div style="font-size: 11.5px; color: ${cardBodyColors[i]}; line-height: 1.45;">
          ${desc}
        </div>
      </div>
    `;
  }).join('');

  const p2Text = aiData.deepAnalysis?.content ? cleanMarkdownText(aiData.deepAnalysis.content, relationshipStatus, isHindi) : contentUnavailableText;

  const page4Content = renderCard({
    title: isHindi ? page4TitleHi : page4TitleEn,
    subtitle: isHindi ? page4SubHi : page4SubEn,
    content: `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px;">
        ${partnerCardsHtml}
      </div>
      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 10px 14px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #78350F; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('heart', 14, '#B45309')} ${isHindi ? 'मूल्यांकन एवं रणनीतिक मार्गदर्शन' : 'Detailed Relational Assessment'}
        </div>
        <div style="font-size: 11.5px; color: #334155; line-height: 1.45;">
          ${p2Text}
        </div>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 5: Section 4 - Life & Relationship Timeline
  // ---------------------------------------------------------
  const page5Header = renderPageHeader(isHindi ? '4. जीवन एवं संबंध टाइमलाइन' : '4. Life & Relationship Timeline', orderId);
  const page5Footer = renderPageFooter(reportTitle, 5, totalPages);

  const timelineRanges = calculateDynamicRelationshipTimeline({
    dob,
    relationshipStatus,
    marriageMonthYear,
    age
  });

  let defaultTimelineTitlesEn = [
    'Personal Orientation & Core Values',
    'Dating & Compatibility Exploration',
    'Emotional Readiness & Social Connection',
    'Prime Marriage & Commitment Opportunity Window'
  ];
  let defaultTimelineTitlesHi = [
    'व्यक्तिगत अभिविन्यास एवं मूल मूल्य',
    'डेटिंग एवं अनुकूलता खोज',
    'भावनात्मक तत्परता एवं जुड़ाव',
    'विवाह एवं प्रतिबद्धता का मुख्य अवसर समय'
  ];

  if (relationshipStatus === 'married') {
    defaultTimelineTitlesEn = [
      'Marriage Validation & Early Foundation',
      'Relationship Renewal & Communication Growth',
      'Present Marital Harmony & Family Synergy',
      'Long-Term Marital Stability & Shared Milestones'
    ];
    defaultTimelineTitlesHi = [
      'वैवाहिक काल मिलान एवं नींव',
      'संबंध नवीनीकरण एवं संवाद विकास',
      'वर्तमान दांपत्य सौहार्द एवं पारिवारिक तालमेल',
      'दीर्घकालिक वैवाहिक स्थिरता एवं साझा पड़ाव'
    ];
  } else if (relationshipStatus === 'engaged') {
    defaultTimelineTitlesEn = [
      'Relationship Foundations',
      'Engagement Transition & Pre-Marital Alignment',
      'Wedding Preparation & Ceremony Harmony',
      'Early Marital Growth & Lifetime Stability'
    ];
    defaultTimelineTitlesHi = [
      'संबंध की नींव',
      'सगाई बदलाव एवं पूर्व-वैवाहिक सामंजस्य',
      'विवाह तैयारी एवं पवित्र बंधन',
      'प्रारंभिक वैवाहिक विकास एवं जीवनभर की स्थिरता'
    ];
  } else if (relationshipStatus === 'in_relationship') {
    defaultTimelineTitlesEn = [
      'Initial Bond & Shared Spark',
      'Deepening Trust & Values Alignment',
      'Partnership Consolidation & Open Dialogue',
      'Future Commitment Steps & Marriage Window'
    ];
    defaultTimelineTitlesHi = [
      'प्रारंभिक जुड़ाव एवं आकर्षण',
      'गहराता विश्वास एवं मूल्यों का मिलान',
      'साझेदारी सुदृढ़ीकरण एवं खुला संवाद',
      'भावी कमिटमेंट कदम एवं विवाह का अवसर'
    ];
  } else if (relationshipStatus === 'separated_divorced' || relationshipStatus === 'separated' || relationshipStatus === 'divorced') {
    defaultTimelineTitlesEn = [
      'Past Insights & Reflection Phase',
      'Emotional Recovery & Self-Discovery',
      'Trust Rebuilding & Personal Independence',
      'Fresh Relationship Opportunities & Remarriage Window'
    ];
    defaultTimelineTitlesHi = [
      'अतीत की समझ एवं चिंतन चरण',
      'भावनात्मक सुधार एवं आत्म-खोज',
      'पुनः विश्वास निर्माण एवं व्यक्तिगत स्वतंत्रता',
      'नए संबंध अवसर एवं पुनर्विवाह समय'
    ];
  }

  let marriageValidationText = '';
  if (relationshipStatus === 'married' && marriageMonthYear) {
    marriageValidationText = isHindi
      ? `<div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 8px; padding: 9px 12px; margin-bottom: 10px; font-size: 11px; color: #166534; line-height: 1.4;">
          <strong>✓ वैवाहिक काल मिलान सत्यापन:</strong> आपकी जन्म संरचना दर्शाती है कि <strong>${marriageMonthYear}</strong> में आपका विवाह एक अत्यधिक अनुकूल संबंध अवधि के दौरान हुआ। यह समय सीमा आपके जीवन में प्रतिबद्धता और स्थिरता की एक मजबूत नींव स्थापित करने में सहायक रही है।
        </div>`
      : `<div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 8px; padding: 9px 12px; margin-bottom: 10px; font-size: 11px; color: #166534; line-height: 1.4;">
          <strong>✓ Marriage Timeline Validation:</strong> Analysis confirms that your marriage in <strong>${marriageMonthYear}</strong> coincided with a highly supportive relationship period, establishing a solid foundation for long-term stability.
        </div>`;
  }

  const rangesList = [
    timelineRanges.pastRange1,
    timelineRanges.pastRange2,
    timelineRanges.presentRange,
    timelineRanges.futureRange
  ];

  const aiTimeline = aiData.timeline || [];

  const timelineCardsHtml = [0, 1, 2, 3].map(i => {
    const item = aiTimeline[i];
    const period = item?.period ? cleanMarkdownText(item.period, relationshipStatus, isHindi) : rangesList[i];
    const title = item?.title ? cleanMarkdownText(item.title, relationshipStatus, isHindi) : (isHindi ? defaultTimelineTitlesHi[i] : defaultTimelineTitlesEn[i]);
    const desc = item?.description ? cleanMarkdownText(item.description, relationshipStatus, isHindi) : contentUnavailableText;

    return `
      <div style="background: ${cardBgs[i]}; border: 1px solid ${cardBorders[i]}; border-radius: 8px; padding: 10px 12px; display: flex; gap: 12px; align-items: flex-start;">
        <div style="background: ${cardBgs[i]}; border: 1px solid ${cardBorders[i]}; border-radius: 6px; padding: 4px 8px; font-family: monospace; font-weight: 800; font-size: 11.5px; color: ${cardTextColors[i]}; white-space: nowrap;">
          ${period}
        </div>
        <div>
          <div style="font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; color: ${cardTextColors[i]}; margin-bottom: 2px;">
            ${title}
          </div>
          <div style="font-size: 11px; color: ${cardBodyColors[i]}; line-height: 1.4;">
            ${desc}
          </div>
        </div>
      </div>
    `;
  }).join('');

  const p3Text = aiData.timelineGuidance ? cleanMarkdownText(aiData.timelineGuidance, relationshipStatus, isHindi) : contentUnavailableText;

  const page5Content = renderCard({
    title: isHindi ? 'जीवन एवं संबंध टाइमलाइन' : 'Life & Relationship Timeline',
    subtitle: isHindi ? 'प्रमुख कालखंड, विकास के चरण एवं संबंध अवसरों की समय सीमा' : 'Key Lifespan Phases, Bonding Windows & Partnership Progression',
    content: `
      ${marriageValidationText}
      <div style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px;">
        ${timelineCardsHtml}
      </div>

      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 10px 14px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #78350F; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('compass', 14, '#B45309')} ${isHindi ? 'टाइमलाइन एवं अवसर समय का विश्लेषण' : 'Timeline & Opportunity Windows Guidance'}
        </div>
        <div style="font-size: 11.5px; color: #334155; line-height: 1.45;">
          ${p3Text}
        </div>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 6: Section 5 - Strengths, Growth Areas, Blind Spots, Rules
  // ---------------------------------------------------------
  const page6Header = renderPageHeader(isHindi ? '5. सामंजस्य क्षमताएं एवं विकास क्षेत्र' : '5. Relationship Strengths & Personal Growth Focus', orderId);
  const page6Footer = renderPageFooter(reportTitle, 6, totalPages);

  const aiStrengths = aiData.strengths || [];
  const strengthsListHtml = aiStrengths.length > 0
    ? aiStrengths.map(s => `<li style="margin-bottom: 2px;">${cleanMarkdownText(s)}</li>`).join('')
    : `<li>${contentUnavailableText}</li>`;

  const aiGrowth = aiData.growthAreas || [];
  const growthListHtml = aiGrowth.length > 0
    ? aiGrowth.map(g => `<li style="margin-bottom: 2px;">${cleanMarkdownText(g)}</li>`).join('')
    : `<li>${contentUnavailableText}</li>`;

  const aiBlindSpots = aiData.blindSpots || [];
  const blindSpotsItemsHtml = aiBlindSpots.length > 0
    ? aiBlindSpots.map((item, idx) => `
        <div style="background: #FEF3C7; border-left: 3px solid #D97706; padding: 5px 9px; border-radius: 4px;">
          <strong style="color: #92400E;">${idx + 1}. ${item.title ? cleanMarkdownText(item.title) : (isHindi ? 'अंध बिंदु' : 'Blind Spot')}:</strong><br/>
          ${item.impact ? `<strong style="color: #78350F;">${isHindi ? 'प्रभाव' : 'Impact'}:</strong> ${cleanMarkdownText(item.impact)}<br/>` : ''}
          ${item.growth ? `<strong style="color: #047857;">${isHindi ? 'सुझाव' : 'Growth Suggestion'}:</strong> ${cleanMarkdownText(item.growth)}` : ''}
        </div>
      `).join('')
    : `<div style="padding: 6px; color: #78350F;">${contentUnavailableText}</div>`;

  const blindSpotsHtml = `
    <div style="background: #FFFDF5; border: 1.5px solid #FCD34D; border-radius: 8px; padding: 9px 12px; margin-bottom: 10px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; color: #78350F; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('compass', 14, '#B45309')} ${isHindi ? 'संबंधों में 3 मुख्य अंध बिंदु (Relationship Blind Spots)' : '3 Key Relationship Blind Spots & Growth Path'}
      </div>
      <div style="display: flex; flex-direction: column; gap: 6px; font-size: 10.5px; line-height: 1.38; color: #334155;">
        ${blindSpotsItemsHtml}
      </div>
    </div>
  `;

  const aiRules = aiData.rules || [];
  const rulesTextHtml = aiRules.length > 0
    ? aiRules.map((r, idx) => `• <strong>Rule ${idx + 1}${r.title ? `: ${cleanMarkdownText(r.title)}` : ''}:</strong> ${cleanMarkdownText(r.description || '')}`).join('<br/>')
    : contentUnavailableText;

  const p4Text = aiData.strengthsGuidance ? cleanMarkdownText(aiData.strengthsGuidance) : contentUnavailableText;

  const page6Content = renderCard({
    title: isHindi ? 'मुख्य ताकत एवं व्यक्तिगत सुधार के क्षेत्र' : 'Relationship Strengths & Personal Growth Focus',
    subtitle: isHindi ? 'सकारात्मक पहलू और ऐसे क्षेत्र जिन पर ध्यान देने से संबंध बेहतर होंगे' : 'Key Positive Qualities & Actionable Strategies for Long-term Harmony',
    content: `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px;">
        <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 8px; padding: 10px;">
          <div style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #166534; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
            ${getReportSvgIcon('verified', 14, '#166534')} ${isHindi ? 'आपकी विशेष ताकत' : 'Core Strengths'}
          </div>
          <ul style="margin: 0; padding-left: 14px; font-size: 10.5px; color: #166534; line-height: 1.4;">
            ${strengthsListHtml}
          </ul>
        </div>

        <div style="background: #FFF7ED; border: 1px solid #FFEDD5; border-radius: 8px; padding: 10px;">
          <div style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #9A3412; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
            ${getReportSvgIcon('target', 14, '#9A3412')} ${isHindi ? 'ध्यान देने योग्य सुधार क्षेत्र' : 'Growth Focus Areas'}
          </div>
          <ul style="margin: 0; padding-left: 14px; font-size: 10.5px; color: #9A3412; line-height: 1.4;">
            ${growthListHtml}
          </ul>
        </div>
      </div>

      ${blindSpotsHtml}

      <div style="background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 8px; padding: 8px 11px; margin-bottom: 8px;">
        <div style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #1E40AF; margin-bottom: 3px;">
          ${isHindi ? 'संबंध में सामंजस्य के नियम' : 'Practical Rules for Relationship Harmony'}
        </div>
        <div style="font-size: 10.5px; color: #1E3A8A; line-height: 1.35;">
          ${rulesTextHtml}
        </div>
      </div>

      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 8px 11px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #78350F; margin-bottom: 3px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('verified', 14, '#B45309')} ${isHindi ? 'ताकत एवं सुधार क्षेत्रों का विश्लेषण' : 'Strengths & Growth Focus Guidance'}
        </div>
        <div style="font-size: 10.5px; color: #334155; line-height: 1.38;">
          ${p4Text}
        </div>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 7: Section 6 - 12-Month Relationship Opportunity Calendar
  // ---------------------------------------------------------
  const page7Header = renderPageHeader(isHindi ? '6. 12-महीने का संबंध अवसर कैलेंडर' : '6. 12-Month Relationship Opportunity Calendar', orderId);
  const page7Footer = renderPageFooter(reportTitle, 7, totalPages);

  const heatmapItems = profile.monthlyHeatmap.map(m => ({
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

  const heatmapHtml = renderYearlyForecastHeatmap(heatmapItems, isHindi, '');

  const p5Text = aiData.calendarGuidance ? cleanMarkdownText(aiData.calendarGuidance, relationshipStatus, isHindi) : contentUnavailableText;

  const page7Content = renderCard({
    title: isHindi ? 'मासिक सामंजस्य एवं अवसर विंडोज' : 'Monthly Harmony & Opportunity Windows',
    subtitle: isHindi ? 'मासिक सामंजस्य स्कोर, जुड़ाव के अवसर एवं रणनीतिक सिफारिशें' : 'Monthly Harmony Scores, Bonding Windows & Strategic Recommendations',
    content: `
      ${heatmapHtml}
      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 9px 12px; margin-top: 10px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; color: #78350F; margin-bottom: 3px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('compass', 14, '#B45309')} ${isHindi ? 'मासिक योजना एवं रणनीतिक मार्गदर्शन' : 'Monthly Planning & Bonding Insights'}
        </div>
        <div style="font-size: 11px; color: #334155; line-height: 1.4;">
          ${p5Text}
        </div>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 8: Section 7 - Personal Action Plan & Harmonization Guidance
  // ---------------------------------------------------------
  const page8Header = renderPageHeader(isHindi ? '7. व्यक्तिगत संबंध कार्य योजना एवं उपाय' : '7. Personal Action Plan & Harmonization Guidance', orderId);
  const page8Footer = renderPageFooter(reportTitle, 8, totalPages);

  const aiActionPlan = aiData.actionPlan || [];
  const actionPlanStepsHtml = aiActionPlan.length > 0
    ? aiActionPlan.map((step, idx) => `
        <p style="margin-bottom: 4px;">
          <strong>Step ${idx + 1}:</strong> ${cleanMarkdownText(step)}
        </p>
      `).join('')
    : `<p style="margin-bottom: 0;">${contentUnavailableText}</p>`;

  const p6Text = aiData.actionPlanSummary ? cleanMarkdownText(aiData.actionPlanSummary) : contentUnavailableText;

  const remediesPageHtml = renderCard({
    title: isHindi ? 'संबंध संतुलन एवं कार्य योजना' : 'Relationship Harmonization & Action Plan',
    subtitle: isHindi ? 'रिश्तों में मधुरता, मानसिक शांति एवं संवादात्मक स्पष्टता हेतु व्यावहारिक कदम' : 'Practical, Positive & Empowering Actions for Emotional Warmth & Peace',
    content: `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-bottom: 10px;">
        <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 10px;">
          <div style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #78350F; margin-bottom: 3px;">
            1. ${isHindi ? 'रत्न सिफारिश' : 'Gemstone Alignment'}
          </div>
          <div style="font-size: 10.5px; color: #451A03; line-height: 1.35;">
            <strong>${profile.luckyInfo.gemstone}</strong>
          </div>
        </div>

        <div style="background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 8px; padding: 10px;">
          <div style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #1E40AF; margin-bottom: 3px;">
            2. ${isHindi ? 'सकारात्मक मंत्र साधना' : 'Affirmations & Mantras'}
          </div>
          <div style="font-size: 10.5px; color: #1E3A8A; line-height: 1.35; margin-bottom: 3px;">
            <strong>"${profile.luckyInfo.mantra}"</strong>
          </div>
          <div style="font-size: 10px; color: #2563EB; line-height: 1.3;">
            ${isHindi ? 'प्रतिदिन सुबह 108 बार जाप करें या सकारात्मकता का ध्यान करें।' : 'Reflect upon daily for emotional warmth and peace.'}
          </div>
        </div>

        <div style="background: #FAF5FF; border: 1px solid #E9D5FF; border-radius: 8px; padding: 10px;">
          <div style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #6B21A8; margin-bottom: 3px;">
            3. ${isHindi ? 'शुभ ध्यान तत्व' : 'Harmonic Focus Elements'}
          </div>
          <div style="font-size: 10.5px; color: #581C87; line-height: 1.4;">
            • <strong>${isHindi ? 'रंग:' : 'Colors:'}</strong> ${profile.luckyInfo.colour}<br/>
            • <strong>${isHindi ? 'दिन:' : 'Days:'}</strong> ${profile.luckyInfo.day}<br/>
            • <strong>${isHindi ? 'दिशा:' : 'Direction:'}</strong> ${profile.luckyInfo.dir}
          </div>
        </div>

        <div style="background: #FFF7ED; border: 1px solid #FFEDD5; border-radius: 8px; padding: 10px;">
          <div style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #9A3412; margin-bottom: 3px;">
            4. ${isHindi ? 'परोपकार एवं सेवा उपाय' : 'Altruistic Practice'}
          </div>
          <div style="font-size: 10.5px; color: #9A3412; line-height: 1.35;">
            ${profile.luckyInfo.charity}
          </div>
        </div>
      </div>

      <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 8px; padding: 11px 13px;">
        <div style="font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; color: #78350F; margin-bottom: 5px; display: flex; align-items: center; gap: 6px; text-transform: uppercase; letter-spacing: 0.05em;">
          ${getReportSvgIcon('target', 15, '#78350F')} ${isHindi ? 'व्यक्तिगत संबंध कार्य योजना' : 'Personalized Action Plan'}
        </div>
        <div style="font-size: 11px; color: #334155; line-height: 1.45;">
          ${actionPlanStepsHtml}
        </div>
      </div>

      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 9px 12px; margin-top: 10px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; color: #78350F; margin-bottom: 3px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('sparkle', 14, '#B45309')} ${isHindi ? 'कार्य योजना एवं मार्गदर्शन सारांश' : 'Action Plan Summary & Final Guidance'}
        </div>
        <div style="font-size: 11px; color: #334155; line-height: 1.4;">
          ${p6Text}
        </div>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 9: Standalone Closing Page
  // ---------------------------------------------------------
  const page9Header = renderPageHeader(isHindi ? 'निष्कर्ष एवं शुभकामनाएं' : 'Closing & Best Wishes', orderId);
  const page9Footer = renderPageFooter(reportTitle, 9, totalPages);

  const closingHtml = `
    <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; padding: 40px 20px; min-height: 520px;">
      <div style="margin-bottom: 12px;">
        ${getReportSvgIcon('sparkle', 28, '#B45309')}
      </div>
      <div style="font-family: 'Cinzel', serif; font-size: 18px; font-weight: 600; color: #78350F; margin-bottom: 4px;">
        ${isHindi ? 'शांति एवं प्रसन्नता,' : 'Peace & Happiness,'}
      </div>
      <div style="font-family: 'Cinzel', serif; font-size: 24px; font-weight: 700; color: #92400E; margin-bottom: 14px;">
        Team AstroKundli
      </div>
      <div style="width: 40px; height: 2px; background-color: #B45309; margin: 0 auto 16px; border-radius: 1px;"></div>

      <p style="font-size: 13.5px; color: #1E293B; max-width: 520px; line-height: 1.5; margin-bottom: 14px;">
        Thank you for trusting AstroKundliAI.
      </p>

      <p style="font-size: 13px; color: #334155; max-width: 540px; line-height: 1.5; margin-bottom: 18px;">
        ${isHindi ? 'हम ईमानदारी से आशा करते हैं कि यह व्यक्तिगत ब्लूप्रिंट आपको अपने संबंधों में बुद्धिमानी भरे निर्णय लेने और गहरा वैवाहिक सामंजस्य स्थापित करने में मदद करेगा।' : 'We sincerely hope this personalized report helps you build a deeply fulfilling, loving, and harmonious relationship.'}
      </p>

      <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 10px; padding: 16px 24px; max-width: 520px; margin-bottom: 22px;">
        <p style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 600; color: #78350F; margin: 0; line-height: 1.5; font-style: italic;">
          "True partnership is built on mutual respect, empathy, and shared growth."
        </p>
      </div>

      <p style="font-size: 13px; color: #1E293B; max-width: 540px; line-height: 1.5; margin-bottom: 24px;">
        We wish you continued love, happiness and fulfillment in every step of your journey.
      </p>

      <div style="border-top: 1px solid #E2E8F0; padding-top: 16px; font-size: 12px; color: #64748B; line-height: 1.45;">
        Visit us again for personalized guidance on Career, Marriage, Compatibility & Yearly Forecasts<br/>
        <a href="https://astrokundliai.com" target="_blank" style="color: #B45309; font-size: 13px; text-decoration: none; font-weight: 700;">https://astrokundliai.com</a>
      </div>
    </div>
  `;

  const finalHtml = `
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

      <!-- Page 2: Relationship Snapshot -->
      <div class="report-paper avoid-break">
        ${page2Header}
        ${snapshotCard}
        ${page2Footer}
      </div>

      <!-- Page 3: Status-Specific Section 2 -->
      <div class="report-paper avoid-break">
        ${page3Header}
        ${page3Content}
        ${page3Footer}
      </div>

      <!-- Page 4: Status-Specific Section 3 -->
      <div class="report-paper avoid-break">
        ${page4Header}
        ${page4Content}
        ${page4Footer}
      </div>

      <!-- Page 5: Section 4 - Life & Relationship Timeline -->
      <div class="report-paper avoid-break">
        ${page5Header}
        ${page5Content}
        ${page5Footer}
      </div>

      <!-- Page 6: Section 5 - Strengths & Growth Focus -->
      <div class="report-paper avoid-break">
        ${page6Header}
        ${page6Content}
        ${page6Footer}
      </div>

      <!-- Page 7: Section 6 - 12-Month Calendar -->
      <div class="report-paper avoid-break">
        ${page7Header}
        ${page7Content}
        ${page7Footer}
      </div>

      <!-- Page 8: Section 7 - Personal Action Plan & Harmonization -->
      <div class="report-paper avoid-break">
        ${page8Header}
        ${remediesPageHtml}
        ${page8Footer}
      </div>

      <!-- Page 9: Standalone Closing Page -->
      <div class="report-paper avoid-break">
        ${page9Header}
        ${closingHtml}
        ${page9Footer}
      </div>
    </body>
    </html>
  `;

  return sanitizeRelationshipContent(finalHtml, relationshipStatus, isHindi);
}
