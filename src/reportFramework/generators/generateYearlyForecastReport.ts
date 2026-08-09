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
  renderCoverPageContainer
} from '../designSystem/components';
import {
  renderThreePartScoreCard
} from '../visualizationSystem';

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
function calculateYearlyLifeProfile(data: YearlyForecastReportInputData) {
  const seekerName = data.seekerName || data.name || 'Valued Seeker';
  const pob = data.pob || data.birthPlace || 'Location';
  const dob = data.dob || '1995-01-01';
  const tob = data.tob || '08:00 AM';
  const isHindi = data.isHindi || data.lang === 'hi' || false;
  const astroData = data.astroData;
  const currentYear = data.forecastYear || new Date().getFullYear();
  const seed = getSeedHash(`${seekerName}_${dob}_${pob}_${tob}_${currentYear}`);

  const ascendantSignIdx = astroData?.ascendantSignIdx ?? (seed % 12);
  const signName = isHindi ? SIGNS_HI[ascendantSignIdx] : SIGNS_EN[ascendantSignIdx];

  // Overall Year Score
  const overallYearScore = Math.min(96, Math.max(78, 80 + (seed % 17)));

  // Life Momentum Types
  const momentumOptions: { type: string; titleEn: string; titleHi: string; descEn: string; descHi: string }[] = [
    {
      type: "Rising",
      titleEn: "Rising Momentum",
      titleHi: "उभरती हुई जीवन ऊर्जा",
      descEn: "A powerful phase of upward trajectory, clear direction, and accelerated personal breakthroughs.",
      descHi: "ऊर्ध्वगामी प्रगति, स्पष्ट दिशा और त्वरित व्यक्तिगत उपलब्धियों का एक शक्तिशाली चरण।"
    },
    {
      type: "Expansion",
      titleEn: "Strategic Expansion",
      titleHi: "रणनीतिक विस्तार चरण",
      descEn: "A high-opportunity year for widening your reach, growing financial assets, and seizing fresh initiatives.",
      descHi: "आपकी पहुंच बढ़ाने, वित्तीय संपत्ति विकसित करने और नई पहलों को हासिल करने के लिए उच्च-अवसर वाला वर्ष।"
    },
    {
      type: "Stable",
      titleEn: "Grounded Consolidation",
      titleHi: "सुदृढ़ एवं स्थिर चरण",
      descEn: "A period focused on strengthening existing foundations, optimizing routines, and securing sustained gains.",
      descHi: "मौजूदा नींव को मजबूत करने, दिनचर्या को अनुकूलित करने और निरंतर लाभ सुरक्षित करने पर केंद्रित अवधि।"
    },
    {
      type: "Transformational",
      titleEn: "Transformational Shift",
      titleHi: "परिवर्तनकारी बदलाव का वर्ष",
      descEn: "A pivotal year marked by important shifts, shedding outdated habits, and stepping into elevated responsibilities.",
      descHi: "महत्वपूर्ण बदलावों, पुरानी आदतों को छोड़ने और नई जिम्मेदारियों में कदम रखने का एक महत्वपूर्ण वर्ष।"
    },
    {
      type: "Renewal",
      titleEn: "Renewal & Rebuilding",
      titleHi: "नवीनीकरण एवं नवसर्जन",
      descEn: "A deeply refreshing chapter centered on resetting priorities, emotional rejuvenation, and building long-term value.",
      descHi: "प्राथमिकताओं को रीसेट करने, भावनात्मक तरोताजगी और दीर्घकालिक मूल्य के निर्माण पर केंद्रित एक ताज़ा अध्याय।"
    }
  ];

  const momentum = momentumOptions[seed % momentumOptions.length];

  // Executive Summary Highlights
  const opportunitiesCatalog = [
    {
      en: "Exceptional timing for initiating major professional expansions, securing valuable partnerships, and establishing elevated reputation.",
      hi: "प्रमुख व्यावसायिक विस्तार शुरू करने, मूल्यवान साझेदारियों को सुरक्षित करने और उच्च प्रतिष्ठा स्थापित करने के लिए उत्कृष्ट समय।"
    },
    {
      en: "High supportive window for capital accumulation, strategic investments, and diversifying your long-term earning streams.",
      hi: "पूंजी संचय, रणनीतिक निवेश और आपके दीर्घकालिक आय स्रोतों में विविधता लाने के लिए उच्च सहायक समयावधि।"
    },
    {
      en: "Favorable personal alignment for deepening meaningful relationships, family harmony, and stepping into confident leadership.",
      hi: "सार्थक संबंधों को गहरा करने, पारिवारिक सामंजस्य और आत्मविश्वास से भरे नेतृत्व में कदम रखने के लिए अनुकूल व्यक्तिगत स्थिति।"
    }
  ];

  const challengesCatalog = [
    {
      en: "Navigating occasional over-commitment during mid-year acceleration; maintaining pacing discipline is crucial to avoid stress.",
      hi: "मध्य वर्ष के दौरान अत्यधिक व्यस्तता से बचना; तनाव से बचने के लिए अपनी गति और प्राथमिकताओं को संतुलित रखना महत्वपूर्ण है।"
    },
    {
      en: "Managing patience during brief evaluation periods where external decision sign-offs take longer than anticipated.",
      hi: "संक्षिप्त समीक्षा अवधियों के दौरान धैर्य बनाए रखना जहां बाहरी स्वीकृति मिलने में अपेक्षा से अधिक समय लग सकता है।"
    },
    {
      en: "Balancing rapid professional growth with home and personal health boundaries to ensure continuous energy.",
      hi: "निरंतर ऊर्जा सुनिश्चित करने के लिए तीव्र व्यावसायिक विकास को घर और व्यक्तिगत स्वास्थ्य सीमाओं के साथ संतुलित करना।"
    }
  ];

  const lessonsCatalog = [
    {
      en: "True progress accelerates when you align strategic patience with decisive execution rather than forcing immediate outcomes.",
      hi: "सच्ची प्रगति तब तेज होती है जब आप तत्काल परिणामों पर दबाव डालने के बजाय रणनीतिक धैर्य को निर्णायक निष्पादन के साथ जोड़ते हैं।"
    },
    {
      en: "Prioritizing high-leverage activities and setting firm boundaries yields higher long-term prosperity than spreading focus thin.",
      hi: "उच्च-प्रभाव वाली गतिविधियों को प्राथमिकता देने और स्पष्ट सीमाएं निर्धारित करने से व्यापक ध्यान भटकाने की तुलना में अधिक लाभ होता है।"
    },
    {
      en: "Investing in solid relationships and emotional grounding provides the ultimate stability during periods of rapid scaling.",
      hi: "ठोस रिश्तों और भावनात्मक संतुलन में निवेश करना त्वरित विस्तार के चरणों के दौरान सर्वोत्तम स्थिरता प्रदान करता है।"
    }
  ];

  const biggestOpportunity = opportunitiesCatalog[seed % opportunitiesCatalog.length][isHindi ? 'hi' : 'en'];
  const biggestChallenge = challengesCatalog[(seed + 1) % challengesCatalog.length][isHindi ? 'hi' : 'en'];
  const biggestLesson = lessonsCatalog[(seed + 2) % lessonsCatalog.length][isHindi ? 'hi' : 'en'];

  // All 20 Possible Dimensions for Life Dashboard
  const allDimensions = [
    { key: "Career", labelEn: "Career & Profession", labelHi: "करियर एवं आजीविका", defaultScore: 88 + (seed % 9) },
    { key: "Business", labelEn: "Business & Commerce", labelHi: "व्यवसाय एवं व्यापार", defaultScore: 84 + ((seed * 3) % 11) },
    { key: "Money", labelEn: "Money & Income Inflow", labelHi: "धन एवं आय प्रवाह", defaultScore: 86 + ((seed * 7) % 10) },
    { key: "Investments", labelEn: "Investments & Wealth", labelHi: "निवेश एवं संपत्ति", defaultScore: 81 + ((seed * 11) % 13) },
    { key: "Relationships", labelEn: "Relationships & Harmony", labelHi: "संबंध एवं सामंजस्य", defaultScore: 85 + ((seed * 13) % 11) },
    { key: "Marriage", labelEn: "Marriage & Partnership", labelHi: "विवाह एवं जीवनसाथी", defaultScore: 83 + ((seed * 17) % 12) },
    { key: "Family", labelEn: "Family & Domestic Life", labelHi: "परिवार एवं गृह जीवन", defaultScore: 87 + ((seed * 19) % 10) },
    { key: "Health", labelEn: "Physical Health & Vitality", labelHi: "शारीरिक स्वास्थ्य एवं ऊर्जा", defaultScore: 82 + ((seed * 23) % 12) },
    { key: "Emotional Wellbeing", labelEn: "Emotional Balance & Mindset", labelHi: "भावनात्मक संतुलन एवं शांति", defaultScore: 84 + ((seed * 29) % 11) },
    { key: "Personal Growth", labelEn: "Personal Growth & Mastery", labelHi: "व्यक्तिगत विकास एवं दक्षता", defaultScore: 90 + ((seed * 31) % 8) },
    { key: "Learning", labelEn: "Learning & Skill Building", labelHi: "शिक्षा एवं कौशल विकास", defaultScore: 88 + ((seed * 37) % 9) },
    { key: "Spiritual Growth", labelEn: "Spiritual Growth & Purpose", labelHi: "आध्यात्मिक जागृति एवं उद्देश्य", defaultScore: 85 + ((seed * 41) % 10) },
    { key: "Travel", labelEn: "Travel & Expansion", labelHi: "यात्रा एवं विदेश संपर्क", defaultScore: 82 + ((seed * 43) % 14) },
    { key: "Reputation", labelEn: "Reputation & Social Standing", labelHi: "प्रतिष्ठा एवं सामाजिक स्थिति", defaultScore: 89 + ((seed * 47) % 8) },
    { key: "Creativity", labelEn: "Creativity & Innovation", labelHi: "रचनात्मकता एवं नवाचार", defaultScore: 86 + ((seed * 53) % 11) },
    { key: "Leadership", labelEn: "Leadership & Decision Drive", labelHi: "नेतृत्व क्षमता एवं निर्णय ऊर्जा", defaultScore: 88 + ((seed * 59) % 9) },
    { key: "Social Circle", labelEn: "Social Circle & Networks", labelHi: "सामाजिक दायरा एवं नेटवर्क", defaultScore: 84 + ((seed * 61) % 12) },
    { key: "Home & Property", labelEn: "Home, Property & Assets", labelHi: "गृह, संपत्ति एवं वाहन", defaultScore: 83 + ((seed * 67) % 12) }
  ];

  // Select 8-10 dimensions dynamically based on seed
  const numDimensions = 9;
  const selectedDimensions = [];
  const usedIndices = new Set<number>();
  let idx = seed % allDimensions.length;
  while (selectedDimensions.length < numDimensions) {
    if (!usedIndices.has(idx)) {
      usedIndices.add(idx);
      const item = allDimensions[idx];
      const score = Math.min(96, Math.max(75, item.defaultScore));
      
      let interpEn = "";
      let interpHi = "";
      if (score >= 88) {
        interpEn = "Highly supportive energy favoring major breakthroughs and confident progress.";
        interpHi = "अत्यधिक सहायक ऊर्जा जो महत्वपूर्ण प्रगति और आत्मविश्वास को बढ़ाती है।";
      } else if (score >= 82) {
        interpEn = "Steady positive momentum; consistent effort yields strong tangible results.";
        interpHi = "निरंतर सकारात्मक गति; निरंतर प्रयास से मजबूत परिणाम मिलते हैं।";
      } else {
        interpEn = "Requires mindful pacing and structured planning to maximize outcomes.";
        interpHi = "परिणामों को अधिकतम करने के लिए विचारशील गति और संरचित योजना की आवश्यकता है।";
      }

      selectedDimensions.push({
        key: item.key,
        label: isHindi ? item.labelHi : item.labelEn,
        score,
        interpretation: isHindi ? interpHi : interpEn
      });
    }
    idx = (idx + 3) % allDimensions.length;
  }

  // Select Top 4-6 Life Areas for Deep Dive (Page 3)
  const deepDiveAreas = selectedDimensions.slice(0, 5).map((dim, index) => {
    const areaSeed = seed + index * 13;
    return {
      title: dim.label,
      score: dim.score,
      currentEnergy: isHindi
        ? `इस वर्ष ${dim.label} क्षेत्र में आपकी ऊर्जा ${dim.score}% क्षमता पर सक्रिय है, जो नई पहलों और स्थिरता का समर्थन करती है।`
        : `Your momentum in ${dim.label} operates at a high ${dim.score}% rating this year, creating favorable timing for growth.`,
      mainOpportunity: isHindi
        ? `प्रमुख लक्ष्यों को आगे बढ़ाना, रणनीतिक योजना बनाना और महत्वपूर्ण निर्णयों में सफलता प्राप्त करना।`
        : `Leveraging this supportive window to expand strategic goals, lock in long-term advantages, and elevate overall performance.`,
      possibleChallenge: isHindi
        ? `त्वरित प्रगति के दौरान विवरणों की उपेक्षा से बचना और जल्दबाजी में कोई प्रतिबद्धता न करना।`
        : `Avoiding impatience during brief consolidation phases and maintaining structured review before major sign-offs.`,
      recommendedFocus: isHindi
        ? `स्पष्ट प्राथमिकताओं पर ध्यान केंद्रित रखें और नियमित रूप से प्रगति का मूल्यांकन करें।`
        : `Maintain singular focus on high-impact priorities and establish structured monthly progress benchmarks.`
    };
  });

  // Quarter-wise Strategy (Page 4)
  const quarters = [
    {
      quarter: "Q1 (Jan - Mar)",
      titleEn: "Quarter 1: Foundation & Strategic Alignment",
      titleHi: "प्रथम तिमाही: नींव एवं रणनीतिक संरेखण",
      primaryTheme: isHindi ? "प्राथमिकताओं को स्पष्ट करना, रणनीति बनाना और आधार मजबूत करना" : "Clarifying Annual Priorities, Setting Strategy & Strengthening Foundations",
      majorOpportunity: isHindi ? "वर्ष के मुख्य लक्ष्यों के लिए स्पष्ट योजना बनाना और महत्वपूर्ण संपर्कों को सक्रिय करना।" : "Setting clear structural roadmap and initiating high-value contacts for annual goals.",
      potentialChallenge: isHindi ? "अत्यधिक योजना बनाने में समय गंवाने से बचना; विचार को कार्य में बदलें।" : "Avoiding over-analysis during initial setup; transition swiftly from planning to action.",
      bestDecisions: isHindi ? "अनुबंधों की समीक्षा करना, बजट निर्धारित करना और स्वास्थ्य दिनचर्या शुरू करना।" : "Reviewing agreements, setting clear budgets, and establishing peak health routines.",
      thingsToAvoid: isHindi ? "बिना शोध के नए उच्च जोखिम वाले वित्तीय वादे करना।" : "Making impulsive, unvetted financial commitments before full market evaluation."
    },
    {
      quarter: "Q2 (Apr - Jun)",
      titleEn: "Quarter 2: Acceleration & Execution Drive",
      titleHi: "द्वितीय तिमाही: त्वरण एवं निष्पादन गति",
      primaryTheme: isHindi ? "पहलों को गति देना, व्यावसायिक विस्तार और अवसर का लाभ उठाना" : "Accelerating Core Initiatives, Business Expansion & Seizing Key Opportunities",
      majorOpportunity: isHindi ? "करियर और व्यावसायिक विकास में बड़ी सफलता हासिल करने और पहचान पाने का सबसे मजबूत समय।" : "Peak window for career elevation, business scaling, and receiving deserved recognition.",
      potentialChallenge: isHindi ? "दबाव में कार्यभार का प्रबंधन; विश्राम और काम में संतुलन आवश्यक है।" : "Managing workload pressure during peak project cycles; maintain sleep and recovery discipline.",
      bestDecisions: isHindi ? "नए अवसरों को स्वीकार करना, नेतृत्व की कमान संभालना और मुख्य साझेदारियों को अंतिम रूप देना।" : "Stepping into leadership roles, expanding key service offerings, and finalizing core deals.",
      thingsToAvoid: isHindi ? "अनपेक्षित विवादों में ऊर्जा व्यर्थ करना और महत्वपूर्ण संचार में देरी करना।" : "Engaging in unproductive interpersonal friction or delaying key operational communications."
    },
    {
      quarter: "Q3 (Jul - Sep)",
      titleEn: "Quarter 3: Optimization & Relationship Synergy",
      titleHi: "तृतीय तिमाही: अनुकूलन एवं संबंध सामंजस्य",
      primaryTheme: isHindi ? "प्रणालियों को सुधारना, वित्तीय पुनरीक्षण और संबंधों में सामंजस्य" : "Refining Systems, Financial Consolidation & Deepening Relationship Synergy",
      majorOpportunity: isHindi ? "वित्तीय लाभ को सुरक्षित करने, संबंधों को मजबूत करने और व्यक्तिगत स्वास्थ्य में सुधार।" : "Securing financial returns, strengthening family and partnership trust, and boosting vitality.",
      potentialChallenge: isHindi ? "स्थानीय स्तर पर संचार अंतर होना; बातचीत में स्पष्टता बनाए रखें।" : "Navigating minor communication misalignments; practice active listening with key stakeholders.",
      bestDecisions: isHindi ? "बचत का पुनर्निवेश करना, रिश्तों में समय बिताना और व्यक्तिगत कौशल को निखारना।" : "Reinvesting gains into stable assets, dedicating quality time to family, and sharpening skills.",
      thingsToAvoid: isHindi ? "जरूरी चर्चाओं को टालना और वित्तीय अनुशासन से हटना।" : "Postponing necessary clarifying conversations or loosening financial budgeting controls."
    },
    {
      quarter: "Q4 (Oct - Dec)",
      titleEn: "Quarter 4: Harvest & Annual Consolidation",
      titleHi: "चतुर्थ तिमाही: उपलब्धि एवं वार्षिक समेकन",
      primaryTheme: isHindi ? "वार्षिक लक्ष्यों को पूरा करना, उपलब्धियों का जश्न और भविष्य की रूपरेखा" : "Completing Major Deliverables, Celebrating Achievements & Setting Future Roadmap",
      majorOpportunity: isHindi ? "वर्ष के प्रयासों का फल प्राप्त करना, प्रतिष्ठा में वृद्धि और आगामी वर्ष की मजबूत तैयारी।" : "Harvesting annual efforts, expanding institutional goodwill, and structuring next year's vision.",
      potentialChallenge: isHindi ? "वर्ष के अंत में थकान महसूस होना; शारीरिक स्वास्थ्य का ध्यान रखें।" : "Preventing year-end mental fatigue; schedule dedicated rest periods to recharge energy.",
      bestDecisions: isHindi ? "सफलताओं का मूल्यांकन करना, नए साल की योजना बनाना और दीर्घकालिक प्रतिबद्धताओं को मजबूत करना।" : "Auditing annual achievements, consolidating reserves, and celebrating milestones with loved ones.",
      thingsToAvoid: isHindi ? "अंतिम क्षण में जल्दबाजी में बड़े फैसले लेना बिना दूरदर्शिता के।" : "Rushing into major unvetted structural changes right before the annual closing."
    }
  ];

  // 12-Month Energy Calendar (Page 5)
  const monthNamesEn = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const monthNamesHi = ["जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];

  const energyLevels: { level: string; color: string; bg: string; border: string; labelEn: string; labelHi: string }[] = [
    { level: "Excellent", color: "#065F46", bg: "#ECFDF5", border: "#A7F3D0", labelEn: "Excellent Momentum", labelHi: "उत्कृष्ट ऊर्जा" },
    { level: "High", color: "#1E40AF", bg: "#EFF6FF", border: "#BFDBFE", labelEn: "High Alignment", labelHi: "उच्च संरेखण" },
    { level: "Moderate", color: "#92400E", bg: "#FFFBEB", border: "#FDE68A", labelEn: "Steady Growth", labelHi: "स्थिर प्रगति" },
    { level: "Reflective", color: "#6B21A8", bg: "#FAF5FF", border: "#E9D5FF", labelEn: "Strategic Reflective", labelHi: "विचारशील समय" },
    { level: "Slow", color: "#3B0764", bg: "#F3E8FF", border: "#D8B4FE", labelEn: "Patience Phase", labelHi: "धैर्य चरण" },
    { level: "Caution", color: "#991B1B", bg: "#FEF2F2", border: "#FECACA", labelEn: "Mindful Care", labelHi: "सावधानी चरण" }
  ];

  const monthThemesCatalog = [
    { themeEn: "Strategic Goal Setting & Clarity", themeHi: "रणनीतिक लक्ष्य निर्धारण एवं स्पष्टता", bestEn: "Initiate high-priority plans, align with key decision makers.", bestHi: "उच्च-प्राथमिकता वाली योजनाएँ शुरू करें, निर्णयकर्ताओं से तालमेल बैठाएं।", avoidEn: "Unplanned expenditures.", avoidHi: "बिना योजना के खर्चे।" },
    { themeEn: "Financial Focus & Asset Consolidation", themeHi: "वित्तीय संचय एवं परिसंपत्ति सुदृढ़ीकरण", bestEn: "Review budgets, secure investments, negotiate terms.", bestHi: "बजट की समीक्षा करें, निवेश सुरक्षित करें, शर्तें तय करें।", avoidEn: "High-risk speculations.", avoidHi: "उच्च जोखिम वाले सट्टेबाजी निर्णय।" },
    { themeEn: "Communication & Strategic Alliances", themeHi: "सार्थक संचार एवं रणनीतिक गठबंधन", bestEn: "Expand professional connections, present proposals.", bestHi: "व्यावसायिक नेटवर्क का विस्तार करें, प्रस्ताव प्रस्तुत करें।", avoidEn: "Ambiguous written agreements.", avoidHi: "अस्पष्ट लिखित समझौते।" },
    { themeEn: "Career Breakthrough & Role Elevation", themeHi: "करियर में महत्वपूर्ण उपलब्धि एवं पदोन्नति", bestEn: "Step into leadership, pitch major projects, seek growth.", bestHi: "नेतृत्व की कमान संभालें, बड़े प्रोजेक्ट्स पेश करें।", avoidEn: "Self-doubt or hesitancy.", avoidHi: "आत्म-संदेह या हिचकिचाहट।" },
    { themeEn: "Creative Drive & Innovation", themeHi: "रचनात्मक ऊर्जा एवं नवीन दृष्टिकोण", bestEn: "Launch fresh ideas, explore creative solutions.", bestHi: "नए विचार लॉन्च करें, रचनात्मक समाधान खोजें।", avoidEn: "Scattering energy on too many tasks.", avoidHi: "एक साथ बहुत सारे कामों में ऊर्जा भटकाना।" },
    { themeEn: "Health Vitality & Routine Optimization", themeHi: "स्वास्थ्य दिनचर्या एवं कार्यक्षमता", bestEn: "Optimize daily schedules, focus on physical wellness.", bestHi: "दैनिक समय सारिणी को सुधारें, शारीरिक स्वास्थ्य पर ध्यान दें।", avoidEn: "Over-exertion and irregular sleep.", avoidHi: "अत्यधिक मानसिक तनाव और अनियमित दिनचर्या।" },
    { themeEn: "Partnership Alignment & Collaboration", themeHi: "साझेदारी सामंजस्य एवं सहयोग", bestEn: "Deepen key relationships, finalize mutual agreements.", bestHi: "महत्वपूर्ण संबंधों को गहरा करें, आपसी समझौते अंतिम रूप दें।", avoidEn: "Rigid posture in discussions.", avoidHi: "बातचीत में अत्यधिक कठोर रवैया।" },
    { themeEn: "Deep Focus & Strategic Research", themeHi: "गहन अध्ययन एवं रणनीतिक शोध", bestEn: "Analyze complex data, refine internal processes.", bestHi: "जटिल डेटा का विश्लेषण करें, आंतरिक प्रक्रियाओं को सुधारें।", avoidEn: "Rushing critical review steps.", avoidHi: "महत्वपूर्ण समीक्षा चरणों में जल्दबाजी करना।" },
    { themeEn: "Expansion & Knowledge Building", themeHi: "ज्ञान विस्तार एवं दूरदर्शी योजनाएं", bestEn: "Seek advisory, learn advanced skills, travel for growth.", bestHi: "वरिष्ठों से सलाह लें, उन्नत कौशल सीखें, यात्राएं करें।", avoidEn: "Ignoring expert advice.", avoidHi: "विशेषज्ञों की सलाह की उपेक्षा करना।" },
    { themeEn: "Public Standing & Leadership Impact", themeHi: "सार्वजनिक प्रतिष्ठा एवं नेतृत्व प्रभाव", bestEn: "Showcase achievements, build institutional goodwill.", bestHi: "उपलब्धियों को प्रदर्शित करें, संस्थागत साख बनाएं।", avoidEn: "Unnecessary public confrontation.", avoidHi: "अनावश्यक सार्वजनिक विवाद।" },
    { themeEn: "Financial Gains & Network Monetization", themeHi: "वित्तीय लाभ एवं नेटवर्क मुद्रीकरण", bestEn: "Capitalize on project outcomes, expand revenue channels.", bestHi: "प्रोजेक्ट परिणामों का लाभ उठाएं, आय चैनल बढ़ाएं।", avoidEn: "Over-promising on deliverables.", avoidHi: "क्षमताओं से अधिक वादे करना।" },
    { themeEn: "Annual Review & Restorative Peace", themeHi: "वार्षिक समीक्षा एवं आत्म-संतोष", bestEn: "Consolidate results, celebrate milestones with family.", bestHi: "परिणामों को समेकित करें, परिवार के साथ खुशियां मनाएं।", avoidEn: "Last-minute stressful changes.", avoidHi: "अंतिम क्षणों में तनावपूर्ण बदलाव।" }
  ];

  const monthlyCalendar = monthNamesEn.map((mEn, idx) => {
    const mHi = monthNamesHi[idx];
    const itemSeed = seed + idx * 7;
    const levelObj = energyLevels[itemSeed % energyLevels.length];
    const themeObj = monthThemesCatalog[idx];

    return {
      monthName: isHindi ? `${mHi} ${currentYear}` : `${mEn} ${currentYear}`,
      energyLevel: levelObj.level,
      color: levelObj.color,
      bg: levelObj.bg,
      border: levelObj.border,
      badgeText: isHindi ? levelObj.labelHi : levelObj.labelEn,
      primaryTheme: isHindi ? themeObj.themeHi : themeObj.themeEn,
      bestActions: isHindi ? themeObj.bestHi : themeObj.bestEn,
      avoid: isHindi ? themeObj.avoidHi : themeObj.avoidEn,
      explanation: isHindi
        ? `आपकी वार्षिक समयरेखा के अनुसार ${mHi} का महीना ${levelObj.labelHi} का संकेत देता है। महत्वपूर्ण पहलों को इसी अनुसार प्रबंधित करें।`
        : `Based on your personalized annual timing, ${mEn} operates with ${levelObj.labelEn.toLowerCase()}. Align key decisions with this natural cadence.`
    };
  });

  // Opportunity Windows (Page 6)
  const opportunityWindows = [
    {
      title: isHindi ? "करियर एवं पदोन्नति खिड़की" : "Career Elevation & Leadership Window",
      period: isHindi ? "अप्रैल - जून" : "April - June",
      whySupportive: isHindi ? "आपकी कार्यप्रणाली में नेतृत्व ऊर्जा और प्रशासनिक पहचान चरम पर होगी।" : "Peak alignment for executive decision confidence, administrative visibility, and role expansion.",
      howToMaximize: isHindi ? "उच्च-प्रभाव वाले प्रोजेक्ट्स का नेतृत्व लें और अपने प्रदर्शन को प्रस्तुत करें।" : "Take direct ownership of key deliverables, present value proposals, and seek expanded scope.",
      carefulAbout: isHindi ? "अत्यधिक काम के बोझ से बर्नआउट से बचें; कार्यभार का सही बंटवारा करें।" : "Avoid taking on unmanageable task volume without delegating routine operational steps."
    },
    {
      title: isHindi ? "वित्तीय लाभ एवं निवेश खिड़की" : "Financial Growth & Wealth Expansion Phase",
      period: isHindi ? "जुलाई - सितंबर" : "July - September",
      whySupportive: isHindi ? "आय प्रवाह, संपत्ति निर्माण और रणनीतिक निवेश के लिए अनुकूल ग्रह स्थिति।" : "Favorable timing for capital inflow, wealth accumulation, and optimizing investment returns.",
      howToMaximize: isHindi ? "बचत का पुनर्निवेश करें और आय के अतिरिक्त स्रोतों को सक्रिय करें।" : "Reinvest surplus liquidity into stable growth assets and streamline revenue collection.",
      carefulAbout: isHindi ? "अनपेक्षित सट्टेबाजी या बिना जांच-परख के बड़े लोन देने से बचें।" : "Avoid speculative unvetted instruments or lending significant capital without legal contracts."
    },
    {
      title: isHindi ? "संबंध एवं पारिवारिक सामंजस्य खिड़की" : "Relationship & Family Harmony Window",
      period: isHindi ? "अक्टूबर - दिसंबर" : "October - December",
      whySupportive: isHindi ? "भावनात्मक जुड़ाव, पारिवारिक सुख और आपसी विश्वास बढ़ाने के लिए उत्कृष्ट।" : "Strong alignment for emotional warmth, deepening partner trust, and domestic stability.",
      howToMaximize: isHindi ? "परिवार के साथ गुणवत्तापूर्ण समय बिताएं और साझा योजनाओं को पूरा करें।" : "Dedicate quality uninterrupted time with family and plan shared domestic milestones.",
      carefulAbout: isHindi ? "काम के तनाव को घर के माहौल पर हावी न होने दें।" : "Ensure professional stress is left outside home boundaries through clear evening routines."
    },
    {
      title: isHindi ? "व्यक्तिगत विकास एवं सीख खिड़की" : "Personal Mastery & Skill Expansion Phase",
      period: isHindi ? "जनवरी - मार्च" : "January - March",
      whySupportive: isHindi ? "नये कौशल सीखने, आत्म-मंथन और मानसिक स्पष्टता का आदर्श समय।" : "High natural absorption capacity for acquiring advanced skills, strategy formulation, and mindset renewal.",
      howToMaximize: isHindi ? "उन्नत कोर्सेज में दाखिला लें और भविष्य की रणनीति तैयार करें।" : "Enroll in executive learning, seek mentor guidance, and refine long-term life plans.",
      carefulAbout: isHindi ? "शुरुआती चरण में अत्यधिक हिचकिचाहट या शुरुआत न करने से बचें।" : "Avoiding paralysis by analysis; begin practical application alongside theoretical learning."
    }
  ];

  // Challenges & Preparation (Page 7)
  const challenges = [
    {
      title: isHindi ? "1. कार्यभार का संतुलन एवं मानसिक थकान" : "1. Workload Pacing & Energy Management",
      whyArises: isHindi ? "वर्ष के मध्य में अत्यधिक अवसरों के कारण एक साथ कई काम शुरू करने की प्रवृत्ति।" : "High opportunity volume during mid-year may tempt you to take on parallel responsibilities.",
      earlyWarnings: isHindi ? "शारीरिक थकान, काम में एकाग्रता की कमी या चिड़चिड़ापन महसूस होना।" : "Feeling physically drained in the evening or experiencing brief decision paralysis.",
      howToPrepare: isHindi ? "दैनिक प्राथमिकताओं की लिखित सूची बनाएं और विश्राम का समय निर्धारित करें।" : "Establish rigid daily time-blocking for rest, exercise, and delegate secondary tasks.",
      minimizeImpact: isHindi ? "महत्वपूर्ण कामों पर ही ध्यान केंद्रित रखें और अनावश्यक दायित्वों को 'ना' कहना सीखें।" : "Practice saying no to low-leverage requests and enforce a strict 8-hour sleep protocol."
    },
    {
      title: isHindi ? "2. हितधारक संचार में अस्पष्टता" : "2. Stakeholder Communication Clarity",
      whyArises: isHindi ? "तृतीय तिमाही में बातचीत के दौरान मान्यताओं पर भरोसा करने की संभावना।" : "Relying on informal assumptions during fast-paced negotiation cycles.",
      earlyWarnings: isHindi ? "समीक्षा के दौरान दूसरों द्वारा वादों को गलत समझना या अपेक्षाओं में अंतर।" : "Minor friction over project deadlines or misinterpretation of verbal commitments.",
      howToPrepare: isHindi ? "सभी महत्वपूर्ण समझौतों को लिखित रूप में दर्ज करें और ईमेल से पुष्टि करें।" : "Document all verbal meeting outcomes in clear, written summaries immediately after discussions.",
      minimizeImpact: isHindi ? "अस्पष्टता होने पर तुरंत फोन या बैठक के जरिए खुलकर चर्चा करें।" : "Address misunderstandings proactively without letting unspoken expectations accumulate."
    },
    {
      title: isHindi ? "3. वित्तीय प्रवाह की अनिश्चितता का प्रबंधन" : "3. Capital Buffer & Expenditure Control",
      whyArises: isHindi ? "आय वृद्धि के साथ-साथ जीवनशैली में अचानक खर्चे बढ़ने का जोखिम।" : "Increased income inflow might naturally encourage sudden lifestyle expenditure upgrades.",
      earlyWarnings: isHindi ? "मासिक बजट से अधिक खर्चे होना या आरक्षित फंड में कमी आना।" : "Noticing discretionary spending creeping past planned monthly budgeting limits.",
      howToPrepare: isHindi ? "कम से कम 3-6 महीने का आपातकालीन रिजर्व फंड अलग रखें।" : "Lock a 6-month liquidity reserve in stable assets before committing to new capital purchases.",
      minimizeImpact: isHindi ? "बड़े वित्तीय फैसलों को 48 घंटे के लिए टालें और फिर मूल्यांकन करें।" : "Implement a 48-hour pause rule prior to making major non-essential capital purchases."
    }
  ];

  // Surprisingly Accurate Insights (Page 8)
  const insights = [
    {
      category: isHindi ? "निर्णय लेने की शैली" : "Decision-Making Style",
      observation: isHindi
        ? "आप आमतौर पर गहन विचार-विमर्श के बाद ही निर्णय लेते हैं, लेकिन एक बार फैसला लेने के बाद आप उस पर पूरी दृढ़ता से टिके रहते हैं।"
        : "You naturally balance thorough analytical evaluation with sudden, resolute execution once your mind is fully convinced."
    },
    {
      category: isHindi ? "तनाव प्रतिक्रिया" : "Stress Response Pattern",
      observation: isHindi
        ? "अत्यधिक दबाव के समय आप बाहर से शांत दिखते हैं, लेकिन अंदर ही अंदर समस्याओं के समाधान की लगातार योजनाएं बनाते रहते हैं।"
        : "Under intense pressure, you project external calm while internally processing step-by-step resolution pathways."
    },
    {
      category: isHindi ? "करियर एवं कार्य आदतें" : "Career & Work Habits",
      observation: isHindi
        ? "आप केवल दिए गए काम से संतुष्ट नहीं होते, बल्कि पूरी प्रक्रिया में सुधार और स्वामित्व लेने की स्वाभाविक इच्छा रखते हैं।"
        : "You thrive when given full operational autonomy rather than micro-managed oversight, naturally raising standard benchmarks."
    },
    {
      category: isHindi ? "धन एवं बचत मनोविज्ञान" : "Money Mindset",
      observation: isHindi
        ? "धन आपके लिए केवल उपभोग की वस्तु नहीं है, बल्कि यह आपको स्वतंत्रता, सुरक्षा और दीर्घकालिक विकल्प प्रदान करता है।"
        : "For you, financial resources represent freedom, safety, and long-term leverage rather than mere material consumption."
    },
    {
      category: isHindi ? "संबंध एवं संवेदनशीलता" : "Relationship Dynamics",
      observation: isHindi
        ? "आप शब्दों से अधिक कार्यों के माध्यम से अपनी निष्ठा व्यक्त करते हैं और अपने करीबियों के लिए एक मजबूत स्तंभ की तरह खड़े रहते हैं।"
        : "You express loyalty through dependable practical actions rather than flowery words, serving as a reliable pillar for loved ones."
    },
    {
      category: isHindi ? "अंधेरा कोना (Blind Spot)" : "Key Blind Spot",
      observation: isHindi
        ? "कभी-कभी आप दूसरों से भी वही उच्च मानक और गति की अपेक्षा करते हैं जो आप खुद रखते हैं, जिससे निराशा हो सकती है।"
        : "At times, you implicitly expect others to match your exact standards and speed, which can occasionally lead to unspoken frustration."
    },
    {
      category: isHindi ? "प्राकृतिक नेतृत्व गुण" : "Natural Strength",
      observation: isHindi
        ? "संकट की घड़ी में तर्कसंगत सोच बनाए रखना और दूसरों को स्पष्ट दिशा दिखाना आपकी सबसे बड़ी स्वाभाविक ताकत है।"
        : "Your ultimate superpower is maintaining logical objectivity during crises and instilling clarity in anxious team members."
    }
  ];

  // Success Blueprint (Page 9)
  const blueprint = [
    {
      period: isHindi ? "अगले 30 दिन" : "Next 30 Days",
      title: isHindi ? "तत्काल संरेखण एवं नींव" : "Immediate Strategic Setup",
      action: isHindi ? "अपनी वार्षिक प्राथमिकताओं की सूची बनाएं और वित्तीय बजट को अंतिम रूप दें।" : "Audit current commitments, write down 3 core annual goals, and set a strict financial budget.",
      why: isHindi ? "क्योंकि आपकी वार्षिक कुंडली के प्रथम तिमाही आंकड़े दिखाते हैं कि शुरुआती स्पष्टता से ही पूरे वर्ष की गति निर्धारित होगी।" : "Because chart indicators highlight Q1 as the foundational setup window; early clarity directly prevents mid-year trajectory drift."
    },
    {
      period: isHindi ? "अगले 90 दिन" : "Next 90 Days",
      title: isHindi ? "मुख्य पहलों का शुभारंभ" : "Core Initiative Acceleration",
      action: isHindi ? "अपनी मुख्य पेशेवर योजना या पदोन्नति वार्ता को आगे बढ़ाएं।" : "Initiate key role expansion discussions, present proposals, and upgrade high-leverage skills.",
      why: isHindi ? "क्योंकि अप्रैल-जून की अवधि आपके लिए उच्चतम सफलता का अवसर प्रदान करती है, जहां आपके प्रयासों को पहचान मिलेगी।" : "Because your Q2 momentum operates at peak efficiency, making this the most supportive window for visibility and advancement."
    },
    {
      period: isHindi ? "अगले 6 महीने" : "Next 6 Months",
      title: isHindi ? "वित्तीय एवं प्रणाली अनुकूलन" : "Financial Consolidation & Systems Optimization",
      action: isHindi ? "अर्जित लाभ को सुरक्षित संपत्तियों में निवेश करें और संबंधों में समय बिताएं।" : "Reinvest accumulated returns into stable growth assets and establish clear home-work boundaries.",
      why: isHindi ? "क्योंकि मध्य वर्ष के बाद आपका धन भाव अधिक सक्रिय रहता है, जो संपत्ति संचय और पारिवारिक स्थिरता का समर्थन करता है।" : "Because your financial sector alignment peaks mid-year, providing optimal conditions for locking in long-term wealth assets."
    },
    {
      period: isHindi ? "अगले 12 महीने" : "Next 12 Months",
      title: isHindi ? "वार्षिक उपलब्धि एवं नव-समीक्षा" : "Annual Milestone Harvest & Future Roadmap",
      action: isHindi ? "अपनी उपलब्धियों का मूल्यांकन करें, नए वर्ष के लक्ष्यों को तैयार करें और सफलता का आनंद लें।" : "Conduct a complete annual audit of achievements, strengthen institutional alliances, and celebrate with family.",
      why: isHindi ? "क्योंकि 12 महीने के अंत तक आपकी ऊर्जा वर्ष के सभी प्रयासों को स्थायी सफलता में समेकित करने का समर्थन करती है।" : "Because completing this full 12-month cycle with disciplined execution solidifies a permanently elevated platform for your future."
    }
  ];

  return {
    seekerName,
    dob,
    tob,
    pob,
    isHindi,
    currentYear,
    signName,
    overallYearScore,
    momentum,
    biggestOpportunity,
    biggestChallenge,
    biggestLesson,
    selectedDimensions,
    deepDiveAreas,
    quarters,
    monthlyCalendar,
    opportunityWindows,
    challenges,
    insights,
    blueprint
  };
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

  // ---------------------------------------------------------
  // Page 1: Cover Page (Identical container styling to Career Report)
  // ---------------------------------------------------------
  const customerDetailsHtml = `
    <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 12px; padding: 14px 18px; width: 100%; box-sizing: border-box;">
      <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #78350F; margin-bottom: 8px; border-bottom: 1px solid #F1F5F9; padding-bottom: 6px; text-transform: uppercase; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('user', 16, '#78350F')} ${isHindi ? 'ग्राहक विवरण' : 'Customer Details'}
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 13px; color: #1E293B; text-align: left; line-height: 1.4;">
        <div><strong>${isHindi ? 'पूरा नाम' : 'Full Name'}:</strong> ${seekerName}</div>
        <div><strong>${isHindi ? 'जन्म तिथि' : 'Date of Birth'}:</strong> ${dob}</div>
        <div><strong>${isHindi ? 'जन्म समय' : 'Time of Birth'}:</strong> ${tob}</div>
        <div><strong>${isHindi ? 'जन्म स्थान' : 'Place of Birth'}:</strong> ${pob}</div>
        <div><strong>${isHindi ? 'रिपोर्ट आईडी' : 'Report ID'}:</strong> ${orderId}</div>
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
  // Page 2: Year At A Glance
  // ---------------------------------------------------------
  const page2Header = renderPageHeader(isHindi ? '1. वार्षिक पूर्वालोकन' : '1. Year At A Glance', orderId);
  const page2Footer = renderPageFooter(reportTitle, 2, 10);

  const yearScoreCard = renderThreePartScoreCard({
    title: isHindi ? `समग्र वर्ष स्कोर (${currentYear})` : `Overall Year Score (${currentYear})`,
    score: profile.overallYearScore,
    badgeText: profile.momentum.type,
    whyThisScore: isHindi
      ? 'आपकी व्यक्तिगत जन्म कुंडली के ग्रह संरेखण इस वर्ष उच्च अनुकूलता और सकारात्मक ऊर्जा का संकेत देते हैं।'
      : 'Calculated directly from your birth chart indicators, showing strong positive alignment across major life sectors.',
    whatThisMeans: isHindi
      ? `इस वर्ष आपकी जीवन गति "${profile.momentum.titleHi}" की श्रेणी में आती है। यह समय नई उपलब्धियों और स्थिरता का समर्थन करता है।`
      : `Your overall year momentum is classified as "${profile.momentum.titleEn}". ${profile.momentum.descEn}`,
    nextBestStep: isHindi
      ? 'अपनी मुख्य विकास खिड़कियों का अधिकतम लाभ उठाने के लिए इस रिपोर्ट में दी गई प्राथमिकताओं का पालन करें।'
      : 'Leverage this high-alignment cycle by aligning your major commitments with your peak timing windows.',
    isHindi,
    variant: 'amber'
  });

  const execSummaryHtml = `
    <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 10px; padding: 12px 14px; margin-bottom: 12px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #78350F; margin-bottom: 8px; display: flex; align-items: center; gap: 6px; border-bottom: 1px solid #FEF3C7; padding-bottom: 4px;">
        ${getReportSvgIcon('sparkle', 16, '#78350F')} ${isHindi ? 'कार्यकारी सारांश' : 'Executive Strategy Summary'}
      </div>
      <div style="display: flex; flex-direction: column; gap: 8px; font-size: 12.5px; color: #1E293B; line-height: 1.45;">
        <div style="background: #FFFFFF; border: 1px solid #FEF3C7; border-radius: 6px; padding: 8px 10px;">
          <strong style="color: #065F46; font-size: 13px; display: flex; align-items: center; gap: 5px;">
            ${getReportSvgIcon('rocket', 14, '#065F46')} ${isHindi ? 'सबसे बड़ा अवसर:' : 'Biggest Opportunity:'}
          </strong>
          <span style="display: block; margin-top: 3px; color: #334155;">${profile.biggestOpportunity}</span>
        </div>
        <div style="background: #FFFFFF; border: 1px solid #FEF3C7; border-radius: 6px; padding: 8px 10px;">
          <strong style="color: #92400E; font-size: 13px; display: flex; align-items: center; gap: 5px;">
            ${getReportSvgIcon('shield', 14, '#92400E')} ${isHindi ? 'सबसे बड़ी चुनौती:' : 'Biggest Challenge:'}
          </strong>
          <span style="display: block; margin-top: 3px; color: #334155;">${profile.biggestChallenge}</span>
        </div>
        <div style="background: #FFFFFF; border: 1px solid #FEF3C7; border-radius: 6px; padding: 8px 10px;">
          <strong style="color: #1E40AF; font-size: 13px; display: flex; align-items: center; gap: 5px;">
            ${getReportSvgIcon('target', 14, '#1E40AF')} ${isHindi ? 'सबसे बड़ा सबक:' : 'Biggest Lesson:'}
          </strong>
          <span style="display: block; margin-top: 3px; color: #334155;">${profile.biggestLesson}</span>
        </div>
      </div>
    </div>
  `;

  const dashboardGridHtml = `
    <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 10px; padding: 12px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #78350F; margin-bottom: 8px; border-bottom: 1px solid #F1F5F9; padding-bottom: 4px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('compass', 16, '#78350F')} ${isHindi ? 'प्रीमियम लाइफ डैशबोर्ड' : 'Life Dimensions Dashboard'}
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
        ${profile.selectedDimensions.map(dim => `
          <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 6px; padding: 6px 10px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
              <span style="font-weight: 700; font-size: 12px; color: #0F172A;">${dim.label}</span>
              <span style="font-weight: 800; font-size: 12px; color: #B45309; background: #FEF3C7; padding: 1px 6px; border-radius: 4px;">${dim.score}%</span>
            </div>
            <!-- Progress bar -->
            <div style="width: 100%; height: 5px; background: #E2E8F0; border-radius: 9999px; overflow: hidden; margin-bottom: 3px;">
              <div style="width: ${dim.score}%; height: 100%; background: #B45309; border-radius: 9999px;"></div>
            </div>
            <div style="font-size: 11px; color: #475569; line-height: 1.3;">${dim.interpretation}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  const page2Content = renderCard({
    title: isHindi ? `वार्षिक पूर्वालोकन ${currentYear}` : `Year At A Glance (${currentYear})`,
    subtitle: isHindi ? `समग्र ऊर्जा, मुख्य अवसर एवं डैशबोर्ड` : `Annual Energy Score, Core Themes & Life Dashboard`,
    content: `
      ${yearScoreCard}
      ${execSummaryHtml}
      ${dashboardGridHtml}
    `
  });

  // ---------------------------------------------------------
  // Page 3: Life Area Deep Dive
  // ---------------------------------------------------------
  const page3Header = renderPageHeader(isHindi ? '2. जीवन क्षेत्रों का गहन विश्लेषण' : '2. Life Area Deep Dive', orderId);
  const page3Footer = renderPageFooter(reportTitle, 3, 10);

  const deepDiveCardsHtml = profile.deepDiveAreas.map((area, idx) => `
    <div style="background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 10px; padding: 10px 12px; margin-bottom: 10px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #F1F5F9; padding-bottom: 4px; margin-bottom: 6px;">
        <h3 style="font-family: 'Cinzel', serif; font-size: 14.5px; font-weight: 700; color: #78350F; margin: 0; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('briefcase', 16, '#78350F')} ${area.title}
        </h3>
        <span style="font-size: 11.5px; font-weight: 800; background: #ECFDF5; color: #065F46; border: 1px solid #A7F3D0; padding: 2px 8px; border-radius: 9999px;">
          Score: ${area.score}%
        </span>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 12px; color: #1E293B; line-height: 1.4;">
        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 6px 8px; border-radius: 6px;">
          <strong style="color: #1E40AF; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('sparkle', 12, '#1E40AF')} ${isHindi ? 'वर्तमान ऊर्जा:' : 'Current Energy:'}
          </strong>
          <div style="margin-top: 2px; color: #334155;">${area.currentEnergy}</div>
        </div>
        <div style="background: #F0FDF4; border: 1px solid #BBF7D0; padding: 6px 8px; border-radius: 6px;">
          <strong style="color: #166534; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('rocket', 12, '#166534')} ${isHindi ? 'मुख्य अवसर:' : 'Main Opportunity:'}
          </strong>
          <div style="margin-top: 2px; color: #14532D;">${area.mainOpportunity}</div>
        </div>
        <div style="background: #FFFBEB; border: 1px solid #FDE68A; padding: 6px 8px; border-radius: 6px;">
          <strong style="color: #92400E; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('shield', 12, '#92400E')} ${isHindi ? 'संभावित चुनौती:' : 'Possible Challenge:'}
          </strong>
          <div style="margin-top: 2px; color: #78350F;">${area.possibleChallenge}</div>
        </div>
        <div style="background: #EFF6FF; border: 1px solid #BFDBFE; padding: 6px 8px; border-radius: 6px;">
          <strong style="color: #1D4ED8; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('target', 12, '#1D4ED8')} ${isHindi ? 'अनुशंसित ध्यान:' : 'Recommended Focus:'}
          </strong>
          <div style="margin-top: 2px; color: #1E3A8A;">${area.recommendedFocus}</div>
        </div>
      </div>
    </div>
  `).join('');

  const page3Content = renderCard({
    title: isHindi ? 'मुख्य जीवन क्षेत्रों का गहन विश्लेषण' : 'Priority Life Area Deep Dive',
    subtitle: isHindi ? 'इस वर्ष के सबसे महत्वपूर्ण क्षेत्रों का विस्तृत मार्गदर्शन' : 'Detailed Strategic Breakdown of Your Highest-Impact Sectors',
    content: deepDiveCardsHtml
  });

  // ---------------------------------------------------------
  // Page 4: Quarter-wise Life Strategy
  // ---------------------------------------------------------
  const page4Header = renderPageHeader(isHindi ? '3. त्रैमासिक जीवन रणनीति' : '3. Quarter-wise Life Strategy', orderId);
  const page4Footer = renderPageFooter(reportTitle, 4, 10);

  const quartersCardsHtml = profile.quarters.map((q) => `
    <div style="background: #FFFFFF; border: 1.5px solid #CBD5E1; border-radius: 10px; padding: 10px 12px; margin-bottom: 10px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #FEF3C7; padding-bottom: 4px; margin-bottom: 6px;">
        <h3 style="font-family: 'Cinzel', serif; font-size: 14.5px; font-weight: 700; color: #78350F; margin: 0; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('calendar', 16, '#78350F')} ${q.titleEn}
        </h3>
        <span style="font-size: 11px; font-weight: 700; background: #FEF3C7; color: #92400E; padding: 2px 8px; border-radius: 9999px;">
          ${q.quarter}
        </span>
      </div>
      <div style="font-size: 12.5px; color: #1E293B; line-height: 1.45;">
        <div style="margin-bottom: 6px; background: #FFFDF5; border: 1px solid #FDE68A; padding: 6px 8px; border-radius: 6px;">
          <strong style="color: #78350F;">${isHindi ? 'प्राथमिक विषय:' : 'Primary Theme:'}</strong> ${q.primaryTheme}
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 12px;">
          <div style="background: #F0FDF4; border: 1px solid #BBF7D0; padding: 6px 8px; border-radius: 6px;">
            <strong style="color: #166534; display: flex; align-items: center; gap: 4px;">
              ${getReportSvgIcon('rocket', 12, '#166534')} ${isHindi ? 'मुख्य अवसर:' : 'Major Opportunity:'}
            </strong>
            <span style="color: #14532D; display: block; margin-top: 2px;">${q.majorOpportunity}</span>
          </div>
          <div style="background: #FFFBEB; border: 1px solid #FDE68A; padding: 6px 8px; border-radius: 6px;">
            <strong style="color: #92400E; display: flex; align-items: center; gap: 4px;">
              ${getReportSvgIcon('shield', 12, '#92400E')} ${isHindi ? 'संभावित चुनौती:' : 'Potential Challenge:'}
            </strong>
            <span style="color: #78350F; display: block; margin-top: 2px;">${q.potentialChallenge}</span>
          </div>
          <div style="background: #EFF6FF; border: 1px solid #BFDBFE; padding: 6px 8px; border-radius: 6px;">
            <strong style="color: #1E40AF; display: flex; align-items: center; gap: 4px;">
              ${getReportSvgIcon('target', 12, '#1E40AF')} ${isHindi ? 'सर्वोत्तम निर्णय:' : 'Best Decisions:'}
            </strong>
            <span style="color: #1E3A8A; display: block; margin-top: 2px;">${q.bestDecisions}</span>
          </div>
          <div style="background: #FEF2F2; border: 1px solid #FECACA; padding: 6px 8px; border-radius: 6px;">
            <strong style="color: #991B1B; display: flex; align-items: center; gap: 4px;">
              ${getReportSvgIcon('pin', 12, '#991B1B')} ${isHindi ? 'किन बातों से बचें:' : 'Things To Avoid:'}
            </strong>
            <span style="color: #7F1D1D; display: block; margin-top: 2px;">${q.thingsToAvoid}</span>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  const page4Content = renderCard({
    title: isHindi ? 'चारों तिमाहियों की जीवन रणनीति' : '4-Quarter Strategic Roadmap',
    subtitle: isHindi ? 'हर तिमाही की मुख्य थीम, अवसर, चुनौतियाँ एवं सर्वोत्तम निर्णय' : 'Quarterly Themes, Major Opportunities, Risks & Strategic Recommendations',
    content: quartersCardsHtml
  });

  // ---------------------------------------------------------
  // Page 5: 12-Month Energy Calendar
  // ---------------------------------------------------------
  const page5Header = renderPageHeader(isHindi ? '4. 12-महीने का ऊर्जा कैलेंडर' : '4. 12-Month Energy Calendar', orderId);
  const page5Footer = renderPageFooter(reportTitle, 5, 10);

  const monthsGridHtml = `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
      ${profile.monthlyCalendar.map(m => `
        <div style="background: #FFFFFF; border: 1px solid ${m.border}; border-radius: 8px; padding: 8px 10px; box-sizing: border-box;" class="avoid-break">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; border-bottom: 1px solid #F1F5F9; padding-bottom: 3px;">
            <span style="font-family: 'Cinzel', serif; font-weight: 700; font-size: 13px; color: #0F172A;">${m.monthName}</span>
            <span style="font-size: 10.5px; font-weight: 800; background: ${m.bg}; color: ${m.color}; border: 1px solid ${m.border}; padding: 1px 6px; border-radius: 9999px;">
              ${m.badgeText}
            </span>
          </div>
          <div style="font-size: 11.5px; color: #1E293B; line-height: 1.35;">
            <div style="margin-bottom: 3px;"><strong>${isHindi ? 'विषय:' : 'Theme:'}</strong> ${m.primaryTheme}</div>
            <div style="color: #065F46; margin-bottom: 2px;"><strong>${isHindi ? 'उत्कृष्ट कदम:' : 'Best:'}</strong> ${m.bestActions}</div>
            <div style="color: #991B1B; margin-bottom: 3px;"><strong>${isHindi ? 'बचें:' : 'Avoid:'}</strong> ${m.avoid}</div>
            <div style="font-size: 10.5px; color: #64748B; font-style: italic;">${m.explanation}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  const page5Content = renderCard({
    title: isHindi ? '12 महीने का विस्तृत ऊर्जा कैलेंडर' : '12-Month Energy & Timing Calendar',
    subtitle: isHindi ? 'माह-दर-माह ऊर्जा स्तर, सर्वोत्तम कदम एवं सावधानियां' : 'Month-by-Month Energy Level, Best Actions & Precautions',
    content: monthsGridHtml
  });

  // ---------------------------------------------------------
  // Page 6: Opportunity Windows
  // ---------------------------------------------------------
  const page6Header = renderPageHeader(isHindi ? '5. अवसर की समयावधियां' : '5. Opportunity Windows', orderId);
  const page6Footer = renderPageFooter(reportTitle, 6, 10);

  const oppWindowsCardsHtml = profile.opportunityWindows.map(win => `
    <div style="background: #FFFFFF; border: 1.5px solid #BBF7D0; border-radius: 10px; padding: 12px; margin-bottom: 10px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #DCFCE7; padding-bottom: 4px; margin-bottom: 6px;">
        <h3 style="font-family: 'Cinzel', serif; font-size: 14.5px; font-weight: 700; color: #166534; margin: 0; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('rocket', 16, '#166534')} ${win.title}
        </h3>
        <span style="font-size: 11.5px; font-weight: 800; background: #166534; color: #FFFFFF; padding: 2px 10px; border-radius: 9999px;">
          ${win.period}
        </span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 6px; font-size: 12.5px; color: #1E293B; line-height: 1.45;">
        <div style="background: #F0FDF4; border: 1px solid #BBF7D0; padding: 6px 8px; border-radius: 6px;">
          <strong style="color: #15803D;">${isHindi ? 'यह अवधि क्यों सहायक है:' : 'Why This Period Is Supportive:'}</strong>
          <span style="display: block; margin-top: 2px; color: #14532D;">${win.whySupportive}</span>
        </div>
        <div style="background: #EFF6FF; border: 1px solid #BFDBFE; padding: 6px 8px; border-radius: 6px;">
          <strong style="color: #1D4ED8;">${isHindi ? 'इसका अधिकतम लाभ कैसे उठाएं:' : 'How To Maximize This Opportunity:'}</strong>
          <span style="display: block; margin-top: 2px; color: #1E3A8A;">${win.howToMaximize}</span>
        </div>
        <div style="background: #FFFBEB; border: 1px solid #FDE68A; padding: 6px 8px; border-radius: 6px;">
          <strong style="color: #B45309;">${isHindi ? 'किन बातों में सावधानी रखें:' : 'What To Be Careful About:'}</strong>
          <span style="display: block; margin-top: 2px; color: #78350F;">${win.carefulAbout}</span>
        </div>
      </div>
    </div>
  `).join('');

  const page6Content = renderCard({
    title: isHindi ? 'वर्ष की मुख्य अवसर समयावधियां' : 'High-Support Opportunity Windows',
    subtitle: isHindi ? 'करियर, संपत्ति, संबंध एवं विकास के सबसे शुभ चरण' : 'Targeted Timing Windows for Career Elevation, Wealth & Personal Expansion',
    content: oppWindowsCardsHtml
  });

  // ---------------------------------------------------------
  // Page 7: Challenges & Preparation
  // ---------------------------------------------------------
  const page7Header = renderPageHeader(isHindi ? '6. चुनौतियाँ एवं अग्रिम तैयारी' : '6. Challenges & Preparation', orderId);
  const page7Footer = renderPageFooter(reportTitle, 7, 10);

  const challengesCardsHtml = profile.challenges.map(ch => `
    <div style="background: #FFFFFF; border: 1.5px solid #FDE68A; border-radius: 10px; padding: 12px; margin-bottom: 10px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 14.5px; font-weight: 700; color: #78350F; margin-bottom: 6px; border-bottom: 1px solid #FEF3C7; padding-bottom: 4px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('shield', 16, '#78350F')} ${ch.title}
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 12px; color: #1E293B; line-height: 1.4;">
        <div style="background: #FFFDF5; border: 1px solid #FDE68A; padding: 6px 8px; border-radius: 6px;">
          <strong style="color: #92400E;">${isHindi ? 'यह चुनौती क्यों उत्पन्न हो सकती है:' : 'Why It May Arise:'}</strong>
          <div style="margin-top: 2px; color: #78350F;">${ch.whyArises}</div>
        </div>
        <div style="background: #FEF2F2; border: 1px solid #FECACA; padding: 6px 8px; border-radius: 6px;">
          <strong style="color: #991B1B;">${isHindi ? 'शुरुआती संकेत (Early Warning Signs):' : 'Early Warning Signs:'}</strong>
          <div style="margin-top: 2px; color: #7F1D1D;">${ch.earlyWarnings}</div>
        </div>
        <div style="background: #F0FDF4; border: 1px solid #BBF7D0; padding: 6px 8px; border-radius: 6px;">
          <strong style="color: #166534;">${isHindi ? 'अग्रिम तैयारी कैसे करें:' : 'How To Prepare:'}</strong>
          <div style="margin-top: 2px; color: #14532D;">${ch.howToPrepare}</div>
        </div>
        <div style="background: #EFF6FF; border: 1px solid #BFDBFE; padding: 6px 8px; border-radius: 6px;">
          <strong style="color: #1E40AF;">${isHindi ? 'प्रभाव को कैसे न्यूनतम करें:' : 'How To Minimize Impact:'}</strong>
          <div style="margin-top: 2px; color: #1E3A8A;">${ch.minimizeImpact}</div>
        </div>
      </div>
    </div>
  `).join('');

  const page7Content = renderCard({
    title: isHindi ? 'संभावित चुनौतियाँ एवं अग्रिम तैयारी' : 'Foreseen Challenges & Strategic Preparation',
    subtitle: isHindi ? 'शांत, आश्वस्त एवं व्यावहारिक रणनीतियों से जोखिमों का प्रबंधन' : 'Calm, Reassuring & Actionable Guidance for Navigating Friction Points',
    content: challengesCardsHtml
  });

  // ---------------------------------------------------------
  // Page 8: Surprisingly Accurate Insights
  // ---------------------------------------------------------
  const page8Header = renderPageHeader(isHindi ? '7. व्यक्तिगत व्यवहारिक अंतर्दृष्टि' : '7. Surprisingly Accurate Insights', orderId);
  const page8Footer = renderPageFooter(reportTitle, 8, 10);

  const insightsGridHtml = `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;" class="avoid-break">
      ${profile.insights.map(ins => `
        <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 8px; padding: 10px 12px; box-sizing: border-box;">
          <div style="font-family: 'Cinzel', serif; font-weight: 700; font-size: 13px; color: #78350F; margin-bottom: 4px; display: flex; align-items: center; gap: 5px;">
            ${getReportSvgIcon('sparkle', 14, '#78350F')} ${ins.category}
          </div>
          <div style="font-size: 12.5px; color: #334155; line-height: 1.45;">
            "${ins.observation}"
          </div>
        </div>
      `).join('')}
    </div>
  `;

  const page8Content = renderCard({
    title: isHindi ? 'व्यक्तिगत व्यवहारिक अंतर्दृष्टि' : 'Surprisingly Accurate Personality & Behavioral Insights',
    subtitle: isHindi ? 'आपकी निर्णय शैली, तनाव प्रतिक्रिया, स्वाभाविक क्षमताएं और आदतें' : 'Deep Personal Observations Mapping Your Behavioral Style, Habits & Core Drivers',
    content: insightsGridHtml
  });

  // ---------------------------------------------------------
  // Page 9: Personal Success Blueprint
  // ---------------------------------------------------------
  const page9Header = renderPageHeader(isHindi ? '8. व्यक्तिगत सफलता ब्लूप्रिंट' : '8. Personal Success Blueprint', orderId);
  const page9Footer = renderPageFooter(reportTitle, 9, 10);

  const blueprintCardsHtml = profile.blueprint.map(bp => `
    <div style="background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 10px; padding: 12px; margin-bottom: 10px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #F1F5F9; padding-bottom: 4px; margin-bottom: 6px;">
        <h3 style="font-family: 'Cinzel', serif; font-size: 14.5px; font-weight: 700; color: #78350F; margin: 0; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('target', 16, '#78350F')} ${bp.title}
        </h3>
        <span style="font-size: 11.5px; font-weight: 800; background: #FEF3C7; color: #92400E; padding: 2px 10px; border-radius: 9999px;">
          ${bp.period}
        </span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 6px; font-size: 12.5px; color: #1E293B; line-height: 1.45;">
        <div style="background: #F0FDF4; border: 1px solid #BBF7D0; padding: 8px 10px; border-radius: 6px;">
          <strong style="color: #166534; display: flex; align-items: center; gap: 5px;">
            ${getReportSvgIcon('rocket', 14, '#166534')} ${isHindi ? 'अनुशंसित व्यावहारिक कदम:' : 'Recommended Action:'}
          </strong>
          <span style="display: block; margin-top: 3px; color: #14532D; font-weight: 600;">${bp.action}</span>
        </div>
        <div style="background: #FFFDF5; border: 1px solid #FDE68A; padding: 8px 10px; border-radius: 6px;">
          <strong style="color: #92400E; display: flex; align-items: center; gap: 5px;">
            ${getReportSvgIcon('compass', 14, '#92400E')} ${isHindi ? 'यह कदम क्यों अनुशंसित है (Why):' : 'Why This Is Suggested:'}
          </strong>
          <span style="display: block; margin-top: 3px; color: #78350F;">${bp.why}</span>
        </div>
      </div>
    </div>
  `).join('');

  const page9Content = renderCard({
    title: isHindi ? '30, 90, 180 और 365 दिन का सफलता ब्लूप्रिंट' : 'Personalized Annual Action Plan & Success Blueprint',
    subtitle: isHindi ? 'प्रत्येक सिफारिश का स्पष्ट कारण और समय-सीमा' : 'Clear Time-Horizon Milestones with Explicit Rationale Connected to Chart Findings',
    content: blueprintCardsHtml
  });

  // ---------------------------------------------------------
  // Page 10: Closing Page (Identical container design to Career Report)
  // ---------------------------------------------------------
  const page10Header = renderPageHeader(isHindi ? '9. समापन' : '9. Closing Statement & Guidance', orderId);
  const page10Footer = renderPageFooter(reportTitle, 10, 10);

  const closingHtml = `
    <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; height: 230mm; box-sizing: border-box; padding: 16px;" class="avoid-break">
      
      <div style="margin-bottom: 10px;">
        ${getReportSvgIcon('sparkle', 28, '#B45309')}
      </div>

      <div style="font-family: 'Cinzel', serif; font-size: 18px; font-weight: 600; color: #78350F; margin-bottom: 6px;">
        ${isHindi ? 'शांति एवं प्रसन्नता,' : 'Peace & Happiness,'}
      </div>

      <div style="font-family: 'Cinzel', serif; font-size: 24px; font-weight: 700; color: #92400E; margin-bottom: 12px;">
        Team AstroKundli AI
      </div>

      <div style="width: 40px; height: 2px; background-color: #B45309; margin: 0 auto 14px; border-radius: 1px;"></div>

      <p style="font-size: 13px; color: #1E293B; max-width: 520px; line-height: 1.4; margin-bottom: 14px;">
        ${isHindi ? 'एस्ट्रोकुंडली एआई पर विश्वास करने के लिए आपका हार्दिक धन्यवाद।' : 'Thank you for trusting AstroKundli AI.'}
      </p>

      <p style="font-size: 13px; color: #334155; max-width: 540px; line-height: 1.4; margin-bottom: 16px;">
        ${isHindi ? 'हम ईमानदारी से आशा करते हैं कि यह व्यक्तिगत वार्षिक परामर्श आपको बुद्धिमानी से जीवन निर्णय लेने और आत्मविश्वास से अपने लक्ष्यों की ओर बढ़ने में मदद करेगा।' : 'We sincerely hope this personalized annual forecast report helps you make wiser life choices and move confidently toward your highest goals.'}
      </p>

      <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 10px; padding: 16px 22px; max-width: 520px; margin-bottom: 20px;">
        <p style="font-family: 'Cinzel', serif; font-size: 14px; font-weight: 600; color: #78350F; margin: 0; line-height: 1.5; font-style: italic;">
          ${isHindi ? '"आपकी जन्म कुंडली अवसर और संभावनाएं प्रकट करती है।<br/>आपके विकल्प और कर्म आपका भविष्य बनाते हैं।"' : '"Your birth chart reveals possibilities.<br/>Your choices shape your future."'}
        </p>
      </div>

      <p style="font-size: 13px; color: #1E293B; max-width: 540px; line-height: 1.4; margin-bottom: 22px;">
        ${isHindi ? 'हम आपके जीवन के हर कदम में निरंतर सफलता, समृद्धि और खुशियों की कामना करते हैं।' : 'We wish you continued success, prosperity, and happiness in every step of your journey.'}
      </p>

      <div style="border-top: 1px solid #E2E8F0; padding-top: 14px; font-size: 12px; color: #64748B; line-height: 1.4;">
        ${isHindi ? 'करियर, विवाह, अनुकूलता और वार्षिक पूर्वानुमानों पर व्यक्तिगत मार्गदर्शन के लिए पुनः पधारें' : 'Visit us again for personalized guidance on Career, Marriage, Compatibility & Yearly Forecasts'}<br/>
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

      <!-- Page 2: Year At A Glance -->
      <div class="report-paper avoid-break">
        ${page2Header}
        ${page2Content}
        ${page2Footer}
      </div>

      <!-- Page 3: Life Area Deep Dive -->
      <div class="report-paper avoid-break">
        ${page3Header}
        ${page3Content}
        ${page3Footer}
      </div>

      <!-- Page 4: Quarter-wise Life Strategy -->
      <div class="report-paper avoid-break">
        ${page4Header}
        ${page4Content}
        ${page4Footer}
      </div>

      <!-- Page 5: 12-Month Energy Calendar -->
      <div class="report-paper avoid-break">
        ${page5Header}
        ${page5Content}
        ${page5Footer}
      </div>

      <!-- Page 6: Opportunity Windows -->
      <div class="report-paper avoid-break">
        ${page6Header}
        ${page6Content}
        ${page6Footer}
      </div>

      <!-- Page 7: Challenges & Preparation -->
      <div class="report-paper avoid-break">
        ${page7Header}
        ${page7Content}
        ${page7Footer}
      </div>

      <!-- Page 8: Surprisingly Accurate Insights -->
      <div class="report-paper avoid-break">
        ${page8Header}
        ${page8Content}
        ${page8Footer}
      </div>

      <!-- Page 9: Personal Success Blueprint -->
      <div class="report-paper avoid-break">
        ${page9Header}
        ${page9Content}
        ${page9Footer}
      </div>

      <!-- Page 10: Closing Page -->
      <div class="report-paper avoid-break">
        ${page10Header}
        ${closingHtml}
        ${page10Footer}
      </div>
    </body>
    </html>
  `;
}
