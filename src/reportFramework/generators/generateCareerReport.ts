/**
 * AstroKundli AI — Rebuilt Deterministic Career Success Report Generator
 * Professional, chart-connected, print-safe career advisory report.
 * 
 * Strict Astrological Integrity Principles:
 * 1. All astrological facts come exclusively from the verified AstrologyFactSheet.
 * 2. Dasha timing comes directly from the deterministic engine.
 * 3. Clear separation between Calculated Facts, Astrological Interpretation, and Practical Guidance.
 * 4. Simple, everyday language with no unnecessary Sanskrit jargon.
 * 5. No fatalistic, fear-based or guaranteed predictions.
 * 6. No arbitrary scores, percentages or fabricated precision.
 * 7. Interprets chart factors as tendencies, working styles, and areas of focus.
 */

import { generateDesignSystemCss } from '../designSystem/styles';
import { getReportSvgIcon } from '../designSystem/svgComponents';
import {
  renderCard,
  renderCallout,
  renderPageHeader,
  renderPageFooter,
  renderReportClosingPage,
  escapeHtml
} from '../designSystem/components';
import {
  renderNorthIndianKundliSVG
} from '../visualizationSystem';
import { calculateAstrologyFactSheetSafe, convertFactSheetToLegacyAstroData } from '../../lib/astrology';
import {
  calculateMonthlyTransits,
  focusMonths,
  pickBestAndCarefulMonths,
  explainFocusedMonth,
  monthLabel
} from '../../lib/astrology/monthlyTransits';
import { renderSummaryFirstPage, buildBirthLine, formatReadableDate, extractSummaryHints } from '../designSystem/summaryPage';
import { parseReportJson, aiText, aiList, overlayBilingual } from '../designSystem/aiContent';
import { escapeHtml as esc } from '../designSystem/components';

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

const PLANET_RULERS: Record<number, string> = {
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

const PLANET_RULERS_HI: Record<number, string> = {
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

function cleanMarkdownText(text: string): string {
  if (!text) return '';
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^#+\s*/gm, '')
    .trim();
}

/**
 * Derives comprehensive, deterministic work profile from verified AstrologyFactSheet
 */
function deriveVocationalProfile(data: CareerReportInputData) {
  const seekerName = data.seekerName || data.name || 'Valued Seeker';
  const pob = data.pob || data.birthPlace || 'Location';
  const dob = data.dob || '1990-01-01';
  const tob = data.tob || '08:00 AM';
  const isHindi = data.isHindi || data.lang === 'hi' || false;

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

  // 1. Ascendant & Key House Signs
  const lagnaSignNameEn = factSheet?.ascendant?.sign || legacyData?.ascendantSign || 'Sagittarius';
  let lagnaSignIdx = SIGNS_EN.findIndex(s => s.toLowerCase() === lagnaSignNameEn.toLowerCase());
  if (lagnaSignIdx === -1) lagnaSignIdx = 8; // Default Sagittarius

  const lagnaSignName = isHindi ? SIGNS_HI[lagnaSignIdx] : SIGNS_EN[lagnaSignIdx];
  const lagnaRuler = isHindi ? PLANET_RULERS_HI[lagnaSignIdx] : PLANET_RULERS[lagnaSignIdx];

  // 10th House (Career & Work Domain)
  const tenthHouseSignIdx = (lagnaSignIdx + 9) % 12;
  const tenthHouseSignName = isHindi ? SIGNS_HI[tenthHouseSignIdx] : SIGNS_EN[tenthHouseSignIdx];
  const tenthHouseRuler = isHindi ? PLANET_RULERS_HI[tenthHouseSignIdx] : PLANET_RULERS[tenthHouseSignIdx];

  // 2nd House (Financial Foundation & Asset Base)
  const secondHouseSignIdx = (lagnaSignIdx + 1) % 12;
  const secondHouseSignName = isHindi ? SIGNS_HI[secondHouseSignIdx] : SIGNS_EN[secondHouseSignIdx];
  const secondHouseRuler = isHindi ? PLANET_RULERS_HI[secondHouseSignIdx] : PLANET_RULERS[secondHouseSignIdx];

  // 6th House (Problem Solving, Execution & Daily Work)
  const sixthHouseSignIdx = (lagnaSignIdx + 5) % 12;
  const sixthHouseSignName = isHindi ? SIGNS_HI[sixthHouseSignIdx] : SIGNS_EN[sixthHouseSignIdx];
  const sixthHouseRuler = isHindi ? PLANET_RULERS_HI[sixthHouseSignIdx] : PLANET_RULERS[sixthHouseSignIdx];

  // 11th House (Professional Network & Financial Gains)
  const eleventhHouseSignIdx = (lagnaSignIdx + 10) % 12;
  const eleventhHouseSignName = isHindi ? SIGNS_HI[eleventhHouseSignIdx] : SIGNS_EN[eleventhHouseSignIdx];
  const eleventhHouseRuler = isHindi ? PLANET_RULERS_HI[eleventhHouseSignIdx] : PLANET_RULERS[eleventhHouseSignIdx];

  // 2. Planets Positions & House Mapping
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

  // 3. Extract Deterministic Dasha Timeline
  // The fact sheet exposes the running period as activeMahadasha / activeAntardasha.
  // (Reading .mahadasha / .antardasha here used to fall back to Jupiter–Mercury for everyone.)
  const currentDasha: any = factSheet?.currentDasha || {};

  const mahadashaLord = currentDasha.activeMahadasha || currentDasha.mahadasha || 'Jupiter';
  const antardashaLord = currentDasha.activeAntardasha || currentDasha.antardasha || 'Mercury';

  // Find active Mahadasha record in factSheet
  const nowMs = Date.now();
  let activeMahadashaRecord = factSheet?.mahadashas?.find((m: any) => m.lord === mahadashaLord && (m.startTimestampMs === undefined || (m.startTimestampMs <= nowMs && m.endTimestampMs >= nowMs)))
    || factSheet?.mahadashas?.find((m: any) => m.lord === mahadashaLord);
  if (!activeMahadashaRecord && factSheet?.mahadashas && factSheet.mahadashas.length > 0) {
    activeMahadashaRecord = factSheet.mahadashas[0];
  }

  let activeAntardashaRecord = activeMahadashaRecord?.antardashas?.find((a: any) => a.antardashaLord === antardashaLord);

  const currentPeriodStart = currentDasha.antardashaStartDate || activeAntardashaRecord?.startDateFormatted || '';
  const currentPeriodEnd = currentDasha.antardashaEndDate || activeAntardashaRecord?.endDateFormatted || currentDasha.subPeriodEndDate || '';

  // Build upcoming Antardashas list from factSheet
  const upcomingAntardashas: {
    mahadasha: string;
    antardasha: string;
    startDate: string;
    endDate: string;
    themeEn: string;
    themeHi: string;
  }[] = [];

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
          themeEn: getDashaTheme(a.mahadashaLord || mahadashaLord, a.antardashaLord, false),
          themeHi: getDashaTheme(a.mahadashaLord || mahadashaLord, a.antardashaLord, true)
        });
      }
    }
  }

  // If subsequent Mahadasha exists, pull the first 2 antardashas as well
  if (upcomingAntardashas.length < 3 && factSheet?.mahadashas) {
    const currentMahaIdx = factSheet.mahadashas.findIndex((m: any) => m.lord === mahadashaLord);
    if (currentMahaIdx !== -1 && currentMahaIdx + 1 < factSheet.mahadashas.length) {
      const nextMaha = factSheet.mahadashas[currentMahaIdx + 1];
      if (nextMaha.antardashas) {
        for (const a of nextMaha.antardashas.slice(0, 2)) {
          upcomingAntardashas.push({
            mahadasha: nextMaha.lord,
            antardasha: a.antardashaLord,
            startDate: a.startDateFormatted,
            endDate: a.endDateFormatted,
            themeEn: getDashaTheme(nextMaha.lord, a.antardashaLord, false),
            themeHi: getDashaTheme(nextMaha.lord, a.antardashaLord, true)
          });
        }
      }
    }
  }

  // 4. Sign-specific Working Tendencies & Execution Patterns
  const archetypeBySign: Record<number, {
    titleEn: string;
    titleHi: string;
    natureEn: string;
    natureHi: string;
    strengthsEn: string[];
    strengthsHi: string[];
    workStyleEn: string;
    workStyleHi: string;
    environmentEn: string;
    environmentHi: string;
    leadershipEn: string;
    leadershipHi: string;
    communicationEn: string;
    communicationHi: string;
    decisionStyleEn: string;
    decisionStyleHi: string;
    riskOrientationEn: string;
    riskOrientationHi: string;
    challengesEn: string[];
    challengesHi: string[];
    mitigationsEn: string[];
    mitigationsHi: string[];
  }> = {
    0: { // Aries
      titleEn: "Pioneering Catalyst & Direct Execution Leader",
      titleHi: "अग्रणी प्रवर्तक एवं प्रत्यक्ष निष्पादन नेतृत्व",
      natureEn: "High-initiative, action-oriented, thrives when launching new initiatives and solving critical day-to-day roadblocks.",
      natureHi: "उच्च-पहल, कार्य-उन्मुख, नई पहलों को शुरू करने और महत्वपूर्ण रोज़मर्रा के काम बाधाओं को हल करने में दक्ष।",
      strengthsEn: [
        "Rapid day-to-day decision-making under time pressure",
        "High courage in taking calculated professional initiatives",
        "Natural ability to rally momentum and break through project inertia",
        "Direct, solution-oriented approach to complex challenges"
      ],
      strengthsHi: [
        "समय के दबाव में त्वरित रोज़मर्रा के काम निर्णय लेने की क्षमता",
        "सुविचारित व्यावसायिक पहलों को शुरू करने में उच्च साहस",
        "गतिशीलता पैदा करने और परियोजना की सुस्ती को तोड़ने की स्वाभाविक क्षमता",
        "जटिल चुनौतियों के प्रति सीधा और समाधान-उन्मुख दृष्टिकोण"
      ],
      workStyleEn: "Prefers autonomy, rapid feedback cycles, and ownership of distinct deliverables rather than prolonged procedural routines.",
      workStyleHi: "लंबी प्रक्रियात्मक दिनचर्या के बजाय स्वायत्तता, त्वरित प्रतिक्रिया और विशिष्ट कार्यों के स्वामित्व को प्राथमिकता देते हैं।",
      environmentEn: "Thrives in dynamic, performance-driven environments with clear goals and room for independent tactical execution.",
      environmentHi: "स्पष्ट लक्ष्यों और स्वतंत्र निष्पादन की गुंजाइश वाले गतिशील, परिणाम-उन्मुख वातावरण में उत्कृष्ट प्रदर्शन।",
      leadershipEn: "Leads from the front by personal example and high energy; inspires through direct action and decisiveness.",
      leadershipHi: "व्यक्तिगत उदाहरण और उच्च ऊर्जा द्वारा आगे बढ़कर नेतृत्व करते हैं; प्रत्यक्ष कार्रवाई से प्रेरित करते हैं।",
      communicationEn: "Direct, concise, and outcome-focused; prioritizes immediate next steps over elaborate explanations.",
      communicationHi: "प्रत्यक्ष, संक्षिप्त और परिणाम-केंद्रित; लंबी व्याख्याओं के बजाय तत्काल अगले कदमों को प्राथमिकता।",
      decisionStyleEn: "Swift and instinctive; evaluates options quickly and moves directly into implementation.",
      decisionStyleHi: "त्वरित और सहज; विकल्पों का तेजी से मूल्यांकन कर सीधे कार्यान्वयन में कदम बढ़ाते हैं।",
      riskOrientationEn: "Comfortable with calculated business risks; prefers forward movement over waiting.",
      riskOrientationHi: "सुविचारित व्यावसायिक और जोखिमों में सहज; प्रतीक्षा करने के बजाय आगे बढ़ने को प्राथमिकता।",
      challengesEn: [
        "Tendency to become impatient with slow bureaucratic approval processes",
        "Risk of premature delegation or bypassing detailed process documentation",
        "Occasional fatigue from sustaining peak execution velocity without adequate pacing"
      ],
      challengesHi: [
        "धीमी प्रशासनिक अनुमोदन प्रक्रियाओं के प्रति अधीर होने की संभावना",
        "विस्तृत प्रक्रिया दस्तावेज़ीकरण की उपेक्षा करने का जोखिम",
        "उचित विश्राम के बिना निरंतर चरम गति से काम करने के कारण शारीरिक या मानसिक थकान"
      ],
      mitigationsEn: [
        "Establish structured intermediate milestones to maintain focus during long cycles",
        "Partner with detail-oriented colleagues for comprehensive documentation and compliance",
        "Build non-negotiable recovery windows into weekly working schedules"
      ],
      mitigationsHi: [
        "लंबी परियोजनाओं में ध्यान बनाए रखने के लिए संरचित मध्यवर्ती पड़ाव तय करें",
        "दस्तावेजीकरण और अनुपालन के लिए विस्तार-उन्मुख सहयोगियों के साथ साझेदारी करें",
        "साप्ताहिक कार्य शेड्यूल में नियमित विश्राम और ऊर्जा पुनर्भरण के समय को सुरक्षित रखें"
      ]
    },
    1: { // Taurus
      titleEn: "Methodical Builder & Asset Preservation Strategist",
      titleHi: "व्यवस्थित निर्माता एवं संपत्ति संरक्षण रणनीतिकार",
      natureEn: "Grounded, highly dependable, excels in building sustainable systems, managing financial resources, and maintaining quality standards.",
      natureHi: "स्थिर, अत्यधिक विश्वसनीय, स्थायी प्रणालियों के निर्माण, वित्तीय प्रबंधन और गुणवत्ता मानकों में निपुण।",
      strengthsEn: [
        "Exceptional perseverance and follow-through on multi-year projects",
        "Prudent commercial judgment and value-retention capability",
        "Consistent execution rhythm and high reliability under steady workloads",
        "Structured colleague management and institutional trust"
      ],
      strengthsHi: [
        "दीर्घकालिक परियोजनाओं में असाधारण निरंतरता और समर्पण",
        "विवेकपूर्ण व्यावसायिक निर्णय और मूल्य संरक्षण क्षमता",
        "नियमित कार्यभार में सुसंगत निष्पादन और उच्च विश्वसनीयता",
        "संरचित हितधारक प्रबंधन और संस्थागत विश्वास"
      ],
      workStyleEn: "Methodical and deliberate; focuses on building robust workflows that withstand market and organizational shifts.",
      workStyleHi: "व्यवस्थित और सुविचारित; ऐसे मजबूत कार्यप्रवाह बनाने पर ध्यान केंद्रित जो बदलावों का सामना कर सकें।",
      environmentEn: "Best suited for established corporate enterprises, financial management, premium consulting, or structured asset operations.",
      environmentHi: "स्थापित कॉर्पोरेट उद्यमों, वित्तीय प्रबंधन, उच्च-स्तरीय परामर्श या संरचित संपत्ति संचालन के लिए सर्वोत्तम।",
      leadershipEn: "Calm, steady, and stabilizing; creates predictable environments where team members know expectations clearly.",
      leadershipHi: "शांत, स्थिर और संतुलित; ऐसा वातावरण बनाते हैं जहां टीम के सदस्यों को अपेक्षाएं स्पष्ट हों।",
      communicationEn: "Measured, practical, and grounded; presents information with solid factual backing and commercial logic.",
      communicationHi: "संतुलित, व्यावहारिक और यथार्थवादी; ठोस तथ्यों और व्यावसायिक तर्क के साथ जानकारी प्रस्तुत करते हैं।",
      decisionStyleEn: "Thorough and evidence-based; assesses risk carefully before committing organizational resources.",
      decisionStyleHi: "गहन और साक्ष्य-आधारित; संगठनात्मक संसाधनों को लगाने से पहले जोखिम का सावधानीपूर्वक मूल्यांकन।",
      riskOrientationEn: "Prudent and capital-protective; prefers calculated, incremental growth over speculative exposure.",
      riskOrientationHi: "विवेकपूर्ण और पूंजी-सुरक्षात्मक; सट्टेबाजी के बजाय सुविचारित, क्रमिक विकास को प्राथमिकता।",
      challengesEn: [
        "Resistance to sudden, unplanned organizational strategy pivots",
        "Hesitation in adopting unproven tools or operating models",
        "Risk of over-polishing deliverables before releasing them to market"
      ],
      challengesHi: [
        "अचानक होने वाले अनियोजित बदलावों के प्रति सहज न होना",
        "अप्रकाशित उपकरणों या नए संचालन मॉडलों को अपनाने में संकोच",
        "बाजार में प्रस्तुत करने से पहले कार्यों को अत्यधिक परिष्कृत करने में समय लगना"
      ],
      mitigationsEn: [
        "Practice incremental adaptability by testing small-scale pilots before full commitment",
        "Set clear deadlines for minimum viable releases to prevent perfectionism delays",
        "Maintain open dialogues during periods of rapid industry transition"
      ],
      mitigationsHi: [
        "पूर्ण प्रतिबद्धता से पहले छोटे पायलट प्रोजेक्ट चलाकर सुधारशीलता का अभ्यास करें",
        "अत्यधिक परिष्करण से बचने के लिए व्यावहारिक लॉन्च समय-सीमा निर्धारित करें",
        "उद्योग में तेजी से बदलाव के समय खुला संवाद बनाए रखें"
      ]
    },
    2: { // Gemini
      titleEn: "Communicator & Quick Learner",
      titleHi: "संचारक एवं चपल विश्लेषण विशेषज्ञ",
      natureEn: "Intellectually agile, commercially articulate, thrives in roles with many people to please, negotiation, and pulling information together.",
      natureHi: "बौद्धिक रूप से चपल, व्यावसायिक संवाद में कुशल, बहु-हितधारक वातावरण, बातचीत और सूचना संश्लेषण में दक्ष।",
      strengthsEn: [
        "Rapid cognitive absorption of complex domain concepts",
        "Versatile cross-functional communication and negotiation skills",
        "Ability to manage parallel project streams effectively",
        "Sharp commercial acumen in identifying market opportunities"
      ],
      strengthsHi: [
        "जटिल विषय अवधारणाओं को तेजी से समझने की क्षमता",
        "विविध टीमों के साथ सहज संचार और प्रभावी बातचीत कौशल",
        "एक साथ कई समानांतर परियोजनाओं को प्रभावी ढंग से प्रबंधित करने की क्षमता",
        "बाजार के अवसरों की पहचान में तीव्र व्यावसायिक समझ"
      ],
      workStyleEn: "Dynamic, conversational, and iterative; works best when connecting disparate ideas and translating complex data for the people involved.",
      workStyleHi: "गतिशील, संवादात्मक और पुनरावृत्त; विविध विचारों को जोड़ने और हितधारकों के लिए जटिल डेटा को सरल बनाने में श्रेष्ठ।",
      environmentEn: "Thrives in media, technology consulting, advisory, corporate communications, and high-frequency trade/deal structuring.",
      environmentHi: "मीडिया, प्रौद्योगिकी परामर्श, सलाह, कॉर्पोरेट संचार और उच्च-आवृत्ति सौदों के वातावरण में अनुकूल।",
      leadershipEn: "Collaborative, consultative, and inspiring; bridges functional silos by clarifying objectives across teams.",
      leadershipHi: "सहयोगात्मक, सलाहकारी और प्रेरक; टीमों के बीच उद्देश्यों को स्पष्ट करके समन्वय स्थापित करते हैं।",
      communicationEn: "Highly articulate, persuasive, and adaptable to diverse audiences and seniority levels.",
      communicationHi: "अत्यधिक स्पष्ट, प्रभावशाली और विभिन्न स्तरों के दर्शकों के अनुसार ढलने में सक्षम।",
      decisionStyleEn: "Data-driven and comparative; evaluates multiple scenarios before determining optimal positioning.",
      decisionStyleHi: "डेटा-आधारित और तुलनात्मक; इष्टतम स्थिति तय करने से पहले कई परिदृश्यों का मूल्यांकन।",
      riskOrientationEn: "Calculated and opportunity-aware; hedges risks through diversified options and flexibility.",
      riskOrientationHi: "सुविचारित और अवसर-सचेत; विविध विकल्पों और लचीलेपन के माध्यम से जोखिम कम करते हैं।",
      challengesEn: [
        "Risk of cognitive dispersion across too many simultaneous initiatives",
        "Difficulty in sustaining interest once the conceptual phase of a project concludes",
        "Potential over-analysis during high-velocity execution windows"
      ],
      challengesHi: [
        "एक साथ अत्यधिक पहलों में ध्यान बंटने का जोखिम",
        "परियोजना का वैचारिक चरण पूरा होने के बाद नियमित कार्यों में रुचि बनाए रखने की चुनौती",
        "तीव्र निष्पादन के समय अत्यधिक विश्लेषण करने की संभावना"
      ],
      mitigationsEn: [
        "Select maximum 2-3 primary quarterly priorities and finish them before starting new ones",
        "Delegate day-to-day maintenance to dependable executors once systems are built",
        "Use structured decision checklists with firm time limits"
      ],
      mitigationsHi: [
        "त्रैमासिक रूप से केवल 2-3 प्राथमिक लक्ष्य चुनें और नए शुरू करने से पहले उन्हें पूरा करें",
        "प्रणाली स्थापित होने के बाद नियमित देखरेख का कार्य जिम्मेदार सहयोगियों को सौंपें",
        "समय-सीमा के साथ संरचित निर्णय चेकलिस्ट का उपयोग करें"
      ]
    },
    3: { // Cancer
      titleEn: "Institutional Custodian & Protective People Leader",
      titleHi: "संस्थागत संरक्षक एवं संवेदनशील टीम नेतृत्व",
      natureEn: "High emotional intelligence, protective of institutional values, excels in team alignment, colleague trust, and organizational continuity.",
      natureHi: "उच्च भावनात्मक बुद्धिमत्ता, संस्थागत मूल्यों के प्रति समर्पित, टीम समन्वय, हितधारक विश्वास और निरंतरता में दक्ष।",
      strengthsEn: [
        "Intuitive grasp of team morale and organizational culture",
        "High loyalty building and client retention capacity",
        "Prudent risk assessment and crisis resilience",
        "Supportive mentorship and talent development"
      ],
      strengthsHi: [
        "टीम के मनोबल और संगठनात्मक संस्कृति की गहरी समझ",
        "दीर्घकालिक निष्ठा और ग्राहक प्रतिधारण क्षमता",
        "विवेकपूर्ण जोखिम मूल्यांकन और संकट में स्थिरता",
        "सहयोगात्मक मार्गदर्शन और प्रतिभा विकास"
      ],
      workStyleEn: "Relationship-first and values-driven; creates secure working conditions that foster deep commitment and quality output.",
      workStyleHi: "संबंध-केंद्रित और मूल्य-आधारित; ऐसा सुरक्षित वातावरण बनाते हैं जो गहरी प्रतिबद्धता और गुणवत्ता को बढ़ावा दे।",
      environmentEn: "Thrives in established organizations, human capital leadership, healthcare/education administration, advisory stewardship, and community enterprises.",
      environmentHi: "स्थापित संगठनों, मानव संसाधन नेतृत्व, स्वास्थ्य/शिक्षा प्रशासन, सलाहकारी प्रबंधन और सामुदायिक उद्यमों में अनुकूल।",
      leadershipEn: "Empathetic, principled, and protective; builds long-term loyalty and cohesive team spirit.",
      leadershipHi: "सहानुभूतिपूर्ण, सैद्धांतिक और सुरक्षात्मक; दीर्घकालिक निष्ठा और एकजुट टीम भावना का निर्माण करते हैं।",
      communicationEn: "Thoughtful, respectful, and empathetic; listens deeply before offering guidance or feedback.",
      communicationHi: "विचारशील, सम्मानजनक और संवेदनशील; मार्गदर्शन देने से पहले ध्यान से सुनते हैं।",
      decisionStyleEn: "Value-centric and intuitive; considers human and organizational impact alongside financial metrics.",
      decisionStyleHi: "मूल्य-केंद्रित और सहज; वित्तीय मैट्रिक्स के साथ-साथ मानवीय और संगठनात्मक प्रभाव पर विचार करते हैं।",
      riskOrientationEn: "Protective and measured; guards core organizational assets before seeking expansion.",
      riskOrientationHi: "सुरक्षात्मक और संतुलित; विस्तार से पहले मुख्य संगठनात्मक संपत्तियों की रक्षा करते हैं।",
      challengesEn: [
        "Taking workplace conflicts or restructuring feedback personally",
        "Hesitation in making rapid structural adjustments that affect colleagues",
        "Managing stress during periods of high organizational ambiguity"
      ],
      challengesHi: [
        "कार्यस्थल के मतभेदों या पुनर्गठन की प्रतिक्रिया को व्यक्तिगत रूप से लेने की संभावना",
        "सहकर्मियों को प्रभावित करने वाले संरचनात्मक बदलावों में संकोच",
        "अनिश्चितता के दौर में तनाव प्रबंधन की चुनौती"
      ],
      mitigationsEn: [
        "Separate objective business day-to-day requirements from personal emotional bonds",
        "Document performance criteria transparently to maintain clarity during organizational changes",
        "Establish clear boundaries between professional responsibilities and personal rest"
      ],
      mitigationsHi: [
        "व्यावसायिक रोज़मर्रा के काम आवश्यकताओं को व्यक्तिगत संबंधों से अलग रखकर देखें",
        "बदलाव के समय निष्पक्षता बनाए रखने के लिए प्रदर्शन मानदंडों का स्पष्ट दस्तावेजीकरण करें",
        "व्यावसायिक जिम्मेदारियों और व्यक्तिगत विश्राम के बीच स्पष्ट सीमाएं रखें"
      ]
    },
    4: { // Leo
      titleEn: "Natural Leader & Public Face",
      titleHi: "अधिकार एवं प्रतिष्ठा नेतृत्व",
      natureEn: "Natural authority, visionary, excels in high-visibility roles, ownership, public representation, and enterprise leadership.",
      natureHi: "स्वाभाविक प्रभाव, दूरदर्शी, उच्च-दृश्यता भूमिकाओं, स्वामित्व, सार्वजनिक प्रतिनिधित्व और संस्थागत नेतृत्व में दक्ष।",
      strengthsEn: [
        "Natural authority and command in high-stakes presentations",
        "Strong sense of ownership and accountability for major outcomes",
        "Inspirational motivation and vision articulation",
        "High standards for organizational dignity and brand reputation"
      ],
      strengthsHi: [
        "महत्वपूर्ण बैठकों और प्रस्तुतियों में स्वाभाविक अधिकार और प्रभाव",
        "प्रमुख परिणामों के प्रति गहरी जिम्मेदारी और स्वामित्व की भावना",
        "प्रेरणादायक मार्गदर्शन और दृष्टि की स्पष्ट अभिव्यक्ति",
        "संस्थागत प्रतिष्ठा और ब्रांड गरिमा के प्रति उच्च मानक"
      ],
      workStyleEn: "Visionary, decisive, and authoritative; focuses on high-impact initiatives that build organizational stature.",
      workStyleHi: "दूरदर्शी, निर्णायक और प्रभावशाली; संस्थागत प्रतिष्ठा बढ़ाने वाले उच्च-प्रभाव कार्यों पर ध्यान केंद्रित करते हैं।",
      environmentEn: "Senior management, enterprise leadership, entrepreneurship, institutional representation, and creative direction.",
      environmentHi: "प्रबंधन, उद्यम नेतृत्व, उद्यमिता, संस्थागत प्रतिनिधित्व और रचनात्मक निर्देशन में श्रेष्ठ।",
      leadershipEn: "Charismatic, decisive, and generous; commands respect while inspiring teams to achieve ambitious benchmarks.",
      leadershipHi: "प्रभावशाली, निर्णायक और उदार; टीमों को महत्वाकांक्षी लक्ष्यों की ओर प्रेरित करते हुए सम्मान प्राप्त करते हैं।",
      communicationEn: "Confident, engaging, and authoritative; communicates direction with clarity and conviction.",
      communicationHi: "आत्मविश्वासी, आकर्षक और आधिकारिक; दिशा को स्पष्टता और दृढ़ता के साथ संप्रेषित करते हैं।",
      decisionStyleEn: "Bold and principle-driven; takes responsibility for big-picture direction with minimal hesitation.",
      decisionStyleHi: "साहसी और सिद्धांत-आधारित; व्यापक दृष्टिकोण के निर्णयों की पूरी जिम्मेदारी लेते हैं।",
      riskOrientationEn: "Confident and expansionist; willing to take high-visibility risks when backed by strong vision.",
      riskOrientationHi: "आत्मविश्वासी और विस्तार-उन्मुख; मजबूत दृष्टिकोण होने पर बड़े कदम उठाने को तत्पर।",
      challengesEn: [
        "Difficulty in accepting micromanagement or highly restrictive procedural constraints",
        "Sensitivity to unconstructive criticism or perceived lack of recognition",
        "Occasional reluctance to delegate central controls"
      ],
      challengesHi: [
        "अत्यधिक नियंत्रण या अत्यंत सीमित प्रक्रियात्मक प्रतिबंधों में असहजता",
        "असंगत आलोचना या मान्यता की कमी के प्रति संवेदनशीलता",
        "केंद्रीय नियंत्रणों को दूसरों को सौंपने में कभी-कभी झिझक"
      ],
      mitigationsEn: [
        "Seek roles with real independence and measurable accountability",
        "View constructive day-to-day feedback as technical refinement rather than personal critique",
        "Build a trusted core leadership team to share execution weight"
      ],
      mitigationsHi: [
        "वास्तविक स्वायत्तता और मापने योग्य जवाबदेही वाली भूमिकाओं का चयन करें",
        "रचनात्मक प्रतिक्रिया को व्यक्तिगत आलोचना के बजाय तकनीकी सुधार के रूप में देखें",
        "निष्पादन के बोझ को साझा करने के लिए एक विश्वसनीय कोर टीम तैयार करें"
      ]
    },
    5: { // Virgo
      titleEn: "Careful Planner & Problem Solver",
      titleHi: "प्रणाली वास्तुकार एवं सटीक रोज़मर्रा के काम रणनीतिकार",
      natureEn: "Analytical, methodical, rigorous, excels in improving processes, quality control, risk auditing, and continuous improvement.",
      natureHi: "विश्लेषणात्मक, व्यवस्थित, सूक्ष्म, प्रक्रिया सुधार, गुणवत्ता नियंत्रण, जोखिम ऑडिट और निरंतर सुधार में दक्ष।",
      strengthsEn: [
        "Uncompromising precision and attention to day-to-day detail",
        "Systemic diagnostics: quickly identifies inefficiencies and bottlenecks",
        "High integrity in compliance, financial auditing, and data accuracy",
        "Practical, step-by-step problem-solving methodology"
      ],
      strengthsHi: [
        "रोज़मर्रा के काम बारीकियों में समझौताहीन सटीकता और ध्यान",
        "प्रणालीगत विश्लेषण: प्रक्रियाओं में अक्षमताओं और बाधाओं की त्वरित पहचान",
        "अनुपालन, वित्तीय ऑडिट और डेटा सटीकता में उच्च निष्ठा",
        "व्यावहारिक, चरणबद्ध समस्या समाधान कार्यपद्धति"
      ],
      workStyleEn: "Structured, systematic, and data-centric; prioritizes day-to-day integrity and predictable, high-quality outcomes.",
      workStyleHi: "संरचित, व्यवस्थित और डेटा-केंद्रित; रोज़मर्रा के काम अखंडता और उच्च गुणवत्ता वाले परिणामों को प्राथमिकता।",
      environmentEn: "Operations management, technology design, quality assurance, financial analysis, consulting, and specialized research.",
      environmentHi: "रोज़मर्रा के काम प्रबंधन, तकनीकी आर्किटेक्चर, गुणवत्ता आश्वासन, वित्तीय विश्लेषण, परामर्श और विशेष अनुसंधान में अनुकूल।",
      leadershipEn: "Methodical, supportive, and merit-based; guides through clear standards, checklists, and day-to-day clarity.",
      leadershipHi: "व्यवस्थित, सहयोगी और योग्यता-आधारित; स्पष्ट मानकों, चेकलिस्ट और कार्यप्रणाली द्वारा मार्गदर्शन।",
      communicationEn: "Precise, structured, and fact-focused; delivers clear, actionable recommendations with supporting evidence.",
      communicationHi: "सटीक, संरचित और तथ्य-केंद्रित; ठोस साक्ष्यों के साथ स्पष्ट और व्यावहारिक सिफारिशें प्रस्तुत करते हैं।",
      decisionStyleEn: "Analytical and risk-minimizing; evaluates data thoroughly before making day-to-day commitments.",
      decisionStyleHi: "विश्लेषणात्मक और जोखिम-निवारक; रोज़मर्रा के काम निर्णय लेने से पहले डेटा का गहन विश्लेषण।",
      riskOrientationEn: "Calculated and risk-averse; systematically mitigates exposure through process controls and buffers.",
      riskOrientationHi: "सुविचारित और जोखिम-सजग; प्रक्रिया नियंत्रण और बफ़र्स के माध्यम से जोखिम को व्यवस्थित रूप से कम करते हैं।",
      challengesEn: [
        "Perfectionism bottlenecks: spending excessive time on minor day-to-day details",
        "Reluctance to release initiatives before they meet 100% flawless standards",
        "Mental fatigue from continuous critical evaluation of systems and teams"
      ],
      challengesHi: [
        "पूर्णतावाद की बाधा: अत्यंत छोटी रोज़मर्रा के काम बारीकियों पर आवश्यकता से अधिक समय देना",
        "शुरुआती चरण में ही 100% त्रुटिरहित मानक की मांग के कारण परियोजना में विलंब",
        "प्रणालियों और प्रक्रियाओं के निरंतर गहन मूल्यांकन के कारण मानसिक तनाव"
      ],
      mitigationsEn: [
        "Adopt 'good enough for production' standards with iterative post-launch improvements",
        "Define strict time-boxes for review stages to prevent launch delays",
        "Practice conscious mental detachment from day-to-day tasks during non-work hours"
      ],
      mitigationsHi: [
        "व्यावहारिक लॉन्च मानक अपनाएं और रिलीज के बाद क्रमिक सुधार जारी रखें",
        "समीक्षा चरणों के लिए निश्चित समय-सीमा तय करें ताकि परियोजना में देरी न हो",
        "काम के घंटों के बाद व्यावसायिक कार्यों से मानसिक रूप से विश्राम का अभ्यास करें"
      ]
    },
    6: { // Libra
      titleEn: "Diplomat & Deal-Maker Builder",
      titleHi: "कूटनीतिज्ञ एवं व्यावसायिक साझेदारी निर्माता",
      natureEn: "Diplomatic, balanced, commercially astute, excels in high-stakes negotiations, agreement among everyone involved, and alliances.",
      natureHi: "कूटनीतिक, संतुलित, व्यावसायिक रूप से जागरूक, महत्वपूर्ण समझौतों, हितधारक सहमति और गठबंधनों में दक्ष।",
      strengthsEn: [
        "Exceptional negotiating strength and win-win contract structuring",
        "Diplomacy and getting senior people on board",
        "High aesthetic and brand perception discernment",
        "Fairness and balance in resolving complex organizational disputes"
      ],
      strengthsHi: [
        "लाभप्रद बातचीत और संतुलित अनुबंध संरचना में असाधारण क्षमता",
        "विविध हितधारकों के बीच सामंजस्य और सहमति स्थापित करने का कौशल",
        "उच्च सौंदर्यबोध और ब्रांड प्रतिष्ठा की गहरी समझ",
        "जटिल संगठनात्मक विवादों को निष्पक्षता और संतुलन से सुलझाना"
      ],
      workStyleEn: "Collaborative, consultative, and relationship-oriented; works best through dialogue, consensus, and partnerships.",
      workStyleHi: "सहयोगात्मक, सलाहकारी और संबंध-उन्मुख; संवाद, सहमति और साझेदारी के माध्यम से सर्वोत्तम कार्य।",
      environmentEn: "Corporate legal/deal structuring, business development, diplomacy, luxury brand management, and consulting.",
      environmentHi: "कॉर्पोरेट अनुबंध संरचना, व्यावसायिक विकास, कूटनीति, प्रीमियम ब्रांड प्रबंधन और परामर्श में अनुकूल।",
      leadershipEn: "Egalitarian, diplomatic, and inclusive; creates harmonious environments where diverse views are synthesized.",
      leadershipHi: "समानतावादी, कूटनीतिक और समावेशी; ऐसा वातावरण बनाते हैं जहां विभिन्न दृष्टिकोणों का समन्वय हो सके।",
      communicationEn: "Polished, persuasive, and tactful; frames proposals constructively to secure colleague buy-in.",
      communicationHi: "परिष्कृत, प्रभावशाली और शिष्ट; हितधारकों की सहमति प्राप्त करने के लिए प्रस्तावों को सकारात्मक रूप से प्रस्तुत करते हैं।",
      decisionStyleEn: "Balanced and deliberative; weighs all perspectives to find sustainable, equitable outcomes.",
      decisionStyleHi: "संतुलित और विचारशील; स्थायी और न्यायसंगत परिणाम प्राप्त करने के लिए सभी पक्षों पर विचार।",
      riskOrientationEn: "Measured and consensus-based; mitigates commercial risks through balanced partnership terms.",
      riskOrientationHi: "संतुलित और सहमति-आधारित; संतुलित साझेदारी शर्तों के माध्यम से व्यावसायिक जोखिम कम करते हैं।",
      challengesEn: [
        "Decision latency caused by prolonged deliberation over multiple valid options",
        "Discomfort with direct, aggressive confrontation or sudden unilateral actions",
        "Risk of over-compromising on core objectives to preserve surface harmony"
      ],
      challengesHi: [
        "कई विकल्पों पर अत्यधिक विचार करने के कारण निर्णय लेने में विलंब",
        "प्रत्यक्ष आक्रामक टकराव या अचानक एकतरफा फैसलों में असहजता",
        "सद्भाव बनाए रखने के लिए मुख्य उद्देश्यों में आवश्यकता से अधिक समझौता करने का जोखिम"
      ],
      mitigationsEn: [
        "Set strict deadlines for decision sign-offs to prevent protracted deliberation",
        "Adopt assertive communication frameworks for high-stakes contentious discussions",
        "Clarify non-negotiable core requirements prior to entering partnership negotiations"
      ],
      mitigationsHi: [
        "निर्णयों को अंतिम रूप देने के लिए स्पष्ट समय-सीमा निर्धारित करें",
        "कठिन व्यावसायिक चर्चाओं के लिए स्पष्ट और दृढ़ संवाद शैली अपनाएं",
        "वार्ता में प्रवेश करने से पहले अपनी गैर-परक्राम्य प्राथमिकताओं को पूरी तरह स्पष्ट रखें"
      ]
    },
    7: { // Scorpio
      titleEn: "Transformational Strategist & Crisis Resilience Leader",
      titleHi: "परिवर्तनकारी रणनीतिकार एवं संकट प्रबंधन नेतृत्व",
      natureEn: "Intense, far-sighted, resilient, excels in high-stakes turnarounds, risk intelligence, confidential negotiations, and complex problem-solving.",
      natureHi: "गहन, अत्यधिक रणनीतिक, संकट-सहनशील, कठिन परिस्थितियों के सुधार, जोखिम विश्लेषण, गोपनीय सौदों और जटिल समस्याओं में दक्ष।",
      strengthsEn: [
        "Unshakeable composure and decisiveness during organizational crises",
        "Deep investigative insight: uncovers hidden systemic flaws and opportunities",
        "High discretion and reliability in managing sensitive or confidential assets",
        "Fierce determination and tenacity in seeing high-stakes projects to completion"
      ],
      strengthsHi: [
        "संगठनात्मक संकट के समय अडिग धैर्य और निर्णायकता",
        "गहन अन्वेषणात्मक दृष्टि: छिपी हुई प्रणालीगत कमियों और अवसरों को पहचानना",
        "संवेदनशील और गोपनीय संपत्तियों के प्रबंधन में उच्च विवेक और विश्वसनीयता",
        "कठिन परियोजनाओं को अंतिम परिणाम तक पहुंचाने में दृढ़ संकल्प और लगन"
      ],
      workStyleEn: "Deep-focus, independent, and thorough; prefers working with concentrated focus on transformative initiatives rather than superficial multitasking.",
      workStyleHi: "गहन-एकाग्रता, स्वतंत्र और सूक्ष्म; सतही कार्यों के बजाय परिवर्तनकारी पहलों पर केंद्रित होकर काम करना पसंद।",
      environmentEn: "Risk management, venture capital/private equity, cybersecurity, institutional turnaround, forensic research, and specialized consultancy.",
      environmentHi: "जोखिम प्रबंधन, निजी इक्विटी/वेंचर कैपिटल, साइबर सुरक्षा, संस्थागत पुनरुद्धार, फोरेंसिक अनुसंधान और विशेष परामर्श में अनुकूल।",
      leadershipEn: "Commanding, protective, and results-focused; establishes high loyalty and expects unwavering commitment from teams.",
      leadershipHi: "प्रभावशाली, सुरक्षात्मक और परिणाम-केंद्रित; उच्च निष्ठा स्थापित करते हैं और टीम से पूर्ण समर्पण की अपेक्षा रखते हैं।",
      communicationEn: "Sharp, incisive, and direct; communicates essential truths with minimal fluff.",
      communicationHi: "रणनीतिक, सटीक और प्रत्यक्ष; आवश्यक तथ्यों को बिना किसी लाग-लपेट के संप्रेषित करते हैं।",
      decisionStyleEn: "Intuitive yet rigorously calculated; anticipates hidden variables before committing to action.",
      decisionStyleHi: "सहज किंतु गहन गणना-आधारित; कोई भी कदम उठाने से पहले छिपे हुए पहलुओं का पूर्व-आकलन।",
      riskOrientationEn: "Clear-headed and courageous; willing to navigate high-volatility situations when asymmetric upside exists.",
      riskOrientationHi: "और साहसी; बड़ा लाभ होने की संभावना पर चुनौतीपूर्ण परिस्थितियों को संभालने में सक्षम।",
      challengesEn: [
        "Tendency to maintain excessive confidentiality, creating information silos for teams",
        "Difficulty in letting go of past professional friction or organizational breaches of trust",
        "Risk of working in isolation during prolonged high-pressure phases"
      ],
      challengesHi: [
        "अत्यधिक गोपनीयता बनाए रखने की प्रवृत्ति, जिससे टीम के साथ संवाद में अंतर आ सकता है",
        "अतीत के व्यावसायिक मतभेदों या विश्वासघात को भुलाने में समय लगना",
        "दबाव के दौर में अकेले काम करने का जोखिम"
      ],
      mitigationsEn: [
        "Establish proactive information-sharing rhythms with key key team members",
        "Adopt structured forgiveness practices to keep focus strictly on future value",
        "Build collaborative touchpoints into multi-month confidential projects"
      ],
      mitigationsHi: [
        "प्रमुख सहयोगियों के साथ नियमित रूप से आवश्यक जानकारी साझा करने की व्यवस्था बनाएं",
        "व्यावसायिक मतभेदों को पीछे छोड़कर अपना पूरा ध्यान भविष्य के अवसरों पर केंद्रित रखें",
        "दीर्घकालिक परियोजनाओं में टीम के साथ नियमित संवाद बनाए रखें"
      ]
    },
    8: { // Sagittarius
      titleEn: "Big-Picture Thinker & Advisor Leader",
      titleHi: "दूरदर्शी एवं संस्थागत सलाहकार नेतृत्व",
      natureEn: "Expansive, principled, philosophically grounded, excels in macro-strategy, international expansion, high-level advisory, and institutional growth.",
      natureHi: "विशाल दृष्टिकोण, सैद्धांतिक, दूरगामी सोच, व्यापक रणनीति, अंतरराष्ट्रीय विस्तार, उच्च-स्तरीय सलाह और संस्थागत विकास में दक्ष।",
      strengthsEn: [
        "A broad, big-picture view: connects global trends to practical execution",
        "High ethical reputation and trusted advisory stature across industry circles",
        "Cross-border and cross-cultural expansion acumen",
        "Inspirational mentorship and empowering leadership philosophy"
      ],
      strengthsHi: [
        "व्यापक दृष्टिकोण: वैश्विक प्रवृत्तियों को व्यावहारिक निष्पादन से जोड़ना",
        "उद्योग जगत में उच्च नैतिक प्रतिष्ठा और विश्वसनीय सलाहकारी साख",
        "सीमा पार और विविध संस्कृतियों में विस्तार की गहरी समझ",
        "प्रेरणादायक मार्गदर्शन और सशक्त नेतृत्व दर्शन"
      ],
      workStyleEn: "Visionary, autonomous, and purpose-driven; thrives when shaping long-term direction and mentoring key executives.",
      workStyleHi: "दूरदर्शी, स्वायत्त और उद्देश्य-केंद्रित; दीर्घकालिक दिशा तय करने और वरिष्ठ सहयोगियों के मार्गदर्शन में श्रेष्ठ।",
      environmentEn: "Higher education/research, international management, consulting, policy/legal leadership, and enterprise expansion advisory.",
      environmentHi: "उच्च शिक्षा/अनुसंधान, अंतरराष्ट्रीय प्रबंधन, परामर्श, नीति/कानूनी नेतृत्व और उद्यम विस्तार सलाह में अनुकूल।",
      leadershipEn: "Empowering, visionary, and ethical; leads through wisdom, high standards, and long-term purpose.",
      leadershipHi: "सशक्त, दूरदर्शी और नैतिक; ज्ञान, उच्च मानकों और दीर्घकालिक उद्देश्य के माध्यम से नेतृत्व।",
      communicationEn: "Inspiring, articulate, and conceptual; explains the 'why' behind major initiatives clearly.",
      communicationHi: "प्रेरक, स्पष्ट और वैचारिक; प्रमुख पहलों के पीछे के उद्देश्य को स्पष्टता से समझाते हैं।",
      decisionStyleEn: "Principle-guided and future-oriented; evaluates decisions against long-term vision and ethical values.",
      decisionStyleHi: "सिद्धांत-आधारित और भविष्योन्मुख; दीर्घकालिक दृष्टिकोण और नैतिक मूल्यों के आधार पर निर्णय।",
      riskOrientationEn: "Optimistic and calculated; embraces expansion opportunities that align with broad vision.",
      riskOrientationHi: "आशावादी और सुविचारित; व्यापक दृष्टि से मेल खाने वाले विस्तार अवसरों का स्वागत।",
      challengesEn: [
        "Impatience with granular, repetitive administrative processes",
        "Risk of over-committing to expansive visions before tactical resources are confirmed",
        "Occasional bluntness when discussing realities or ethical standards"
      ],
      challengesHi: [
        "बारीक और बार-बार दोहराए जाने वाले प्रशासनिक कार्यों में अधीरता",
        "संसाधन सुनिश्चित होने से पहले अत्यधिक महत्वाकांक्षी योजनाओं के प्रति प्रतिबद्ध होना",
        "वास्तविकताओं या मानकों पर चर्चा करते समय कभी-कभी अत्यधिक स्पष्टवादी होना"
      ],
      mitigationsEn: [
        "Partner with strong organised people to manage tactical workflows",
        "Subject expansive proposals to rigorous financial and day-to-day feasibility checks",
        "Frame constructive critiques with tactical diplomacy and positive encouragement"
      ],
      mitigationsHi: [
        "दैनिक रोज़मर्रा के काम कार्यों के प्रबंधन के लिए सक्षम और भरोसेमंद सहयोगियों के साथ काम करें",
        "महत्वाकांक्षी प्रस्तावों को लागू करने से पहले वित्तीय और व्यावहारिक जांच करें",
        "समीक्षा या सुझाव देते समय कूटनीतिक और उत्साहवर्धक भाषा का प्रयोग करें"
      ]
    },
    9: { // Capricorn
      titleEn: "Organiser & Steady Leader",
      titleHi: "संस्थागत वास्तुकार एवं शासन नेतृत्व",
      natureEn: "Disciplined, systematic, highly accountable, excels in running large teams, milestone delivery, looking after money, and long-term scalability.",
      natureHi: "अनुशासित, व्यवस्थित, अत्यधिक जवाबदेह, संस्थागत शासन, लक्ष्यों की प्राप्ति, पूंजी प्रबंधन और दीर्घकालिक विस्तार में दक्ष।",
      strengthsEn: [
        "Exceptional organizational discipline and endurance over multi-year cycles",
        "High accountability: consistently delivers on commitments and milestones",
        "Prudent capital management and sustainable commercial scalability",
        "Strong structure and institutional leadership authority"
      ],
      strengthsHi: [
        "दीर्घकालिक चक्रों में असाधारण संगठनात्मक अनुशासन और सहनशक्ति",
        "उच्च जवाबदेही: वादों और प्रमुख पड़ावों को निरंतर पूरा करना",
        "विवेकपूर्ण पूंजी प्रबंधन और स्थायी व्यावसायिक विस्तार",
        "मजबूत संरचनात्मक शासन और संस्थागत नेतृत्व अधिकार"
      ],
      workStyleEn: "Structured, milestone-driven, and pragmatic; builds enduring systems that scale reliably over decades.",
      workStyleHi: "संरचित, लक्ष्य-आधारित और व्यावहारिक; ऐसी स्थायी प्रणालियां बनाते हैं जो दशकों तक विश्वसनीयता से कार्य करें।",
      environmentEn: "Large-scale corporate leadership, infrastructure management, finance, oversight, and institutional operations.",
      environmentHi: "बड़े कॉर्पोरेट नेतृत्व, बुनियादी ढांचा प्रबंधन, वित्त, कॉर्पोरेट शासन और संस्थागत संचालन में अनुकूल।",
      leadershipEn: "Authoritative, dependable, and merit-focused; sets high benchmarks and leads by unwavering personal standard.",
      leadershipHi: "आधिकारिक, विश्वसनीय और योग्यता-केंद्रित; उच्च मानक स्थापित करते हैं और व्यक्तिगत उदाहरण से नेतृत्व करते हैं।",
      communicationEn: "Concise, professional, and milestone-focused; focuses on concrete metrics and accountability.",
      communicationHi: "संक्षिप्त, व्यावसायिक और लक्ष्य-केंद्रित; ठोस मैट्रिक्स और जवाबदेही पर ध्यान केंद्रित।",
      decisionStyleEn: "Pragmatic, long-term, and risk-managed; assesses downstream organizational impacts thoroughly.",
      decisionStyleHi: "व्यावहारिक, दीर्घकालिक और जोखिम-प्रबंधित; दूरगामी संगठनात्मक प्रभावों का गहन मूल्यांकन।",
      riskOrientationEn: "Calculated, institutional, and patient; prioritizes sustainable enterprise longevity over quick fixes.",
      riskOrientationHi: "सुविचारित, संस्थागत और धैर्यवान; तात्कालिक लाभ के बजाय स्थायी संस्थागत मजबूती को प्राथमिकता।",
      challengesEn: [
        "Tendency to shoulder too much of the workload without delegating early enough",
        "Risk of adopting overly cautious postures during periods of market disruption",
        "Allowing professional duties to overshadow personal wellbeing and rest"
      ],
      challengesHi: [
        "समय पर काम सौंपे बिना अत्यधिक रोज़मर्रा के काम बोझ खुद उठाने की प्रवृत्ति",
        "बाजार में तेज बदलाव के समय कभी-कभी अत्यधिक सतर्क रवैया अपनाना",
        "व्यावसायिक जिम्मेदारियों के कारण व्यक्तिगत स्वास्थ्य और विश्राम की उपेक्षा"
      ],
      mitigationsEn: [
        "Build formal delegation hierarchies and empower reliable team members",
        "Create dedicated innovation budgets to test dynamic market opportunities safely",
        "Treat restorative health and family time as non-negotiable professional requirements"
      ],
      mitigationsHi: [
        "औपचारिक कार्य-विभाजन प्रणाली बनाएं और प्रमुख सहयोगियों को अधिकार सौंपें",
        "नए अवसरों को सुरक्षित रूप से परखने के लिए अलग से बजट और समय निर्धारित करें",
        "स्वास्थ्य और पारिवारिक समय को अपनी पेशेवर सफलता का अनिवार्य हिस्सा मानें"
      ]
    },
    10: { // Aquarius
      titleEn: "Innovation Strategist & Ecosystem Transformation Architect",
      titleHi: "नवाचार रणनीतिकार एवं तंत्र परिवर्तन वास्तुकार",
      natureEn: "Forward-thinking, systems-oriented, intellectually objective, excels in technological transformation, network ecosystems, and market disruption.",
      natureHi: "भविष्योन्मुखी, प्रणाली-उन्मुख, बौद्धिक रूप से निष्पक्ष, तकनीकी परिवर्तन, नेटवर्क पारिस्थितिकी तंत्र और नवाचार में दक्ष।",
      strengthsEn: [
        "Unusual foresight: anticipates industry and technology trends",
        "Building networks of people: builds large-scale collaborative networks",
        "Objective, data-driven problem solving free from emotional bias",
        "High adaptability in driving progressive organizational change"
      ],
      strengthsHi: [
        "अभूतपूर्व दूरदर्शिता: उद्योग और प्रौद्योगिकी रुझानों का पूर्व-आकलन",
        "पारिस्थितिकी तंत्र निर्माण: बड़े पैमाने पर सहयोगात्मक नेटवर्क का विकास",
        "बिना किसी व्यक्तिगत पूर्वाग्रह के निष्पक्ष, डेटा-आधारित समस्या समाधान",
        "प्रगतिशील संगठनात्मक बदलाव लाने में उच्च सुधारशीलता"
      ],
      workStyleEn: "Objective, collaborative, and progressive; thrives when solving complex systemic challenges and building scalable digital/organizational networks.",
      workStyleHi: "निष्पक्ष, सहयोगात्मक और प्रगतिशील; जटिल प्रणालीगत चुनौतियों को हल करने और स्केलेबल नेटवर्क बनाने में श्रेष्ठ।",
      environmentEn: "Technology ventures, venture strategy, network platforms, research & development, ecosystem consulting, and progressive institutional reform.",
      environmentHi: "प्रौद्योगिकी उद्यम, वेंचर रणनीति, डिजिटल प्लेटफॉर्म, अनुसंधान एवं विकास, परामर्श और संस्थागत सुधार में अनुकूल।",
      leadershipEn: "Visionary, egalitarian, and empowering; rallies diverse specialists around a shared progressive mission.",
      leadershipHi: "दूरदर्शी, समतावादी और सशक्त; एक साझा प्रगतिशील मिशन के लिए विविध विशेषज्ञों को एकजुट करते हैं।",
      communicationEn: "Intellectually articulate, logical, and forward-looking; presents complex ideas with clarity and structure.",
      communicationHi: "बौद्धिक रूप से स्पष्ट, तार्किक और भविष्यवादी; जटिल विचारों को स्पष्टता और संरचना के साथ प्रस्तुत करते हैं।",
      decisionStyleEn: "Systemic and analytical; bases decisions on objective data, long-term trends, and network impact.",
      decisionStyleHi: "प्रणालीगत और विश्लेषणात्मक; निर्णयों को वस्तुनिष्ठ डेटा, दीर्घकालिक रुझानों और व्यापक प्रभाव पर आधारित करते हैं।",
      riskOrientationEn: "Calculated and disruptive; comfortable pioneering untested concepts when supported by logic.",
      riskOrientationHi: "सुविचारित और साहसी; तार्किक आधार होने पर नए और अप्रमाणित विचारों को अपनाने में सहज।",
      challengesEn: [
        "Frustration with rigid, outdated organizational traditions and hierarchies",
        "Tendency to appear intellectually detached or overly theoretical during day-to-day debates",
        "Difficulty in sustaining patience with slow organizational adoption of new tools"
      ],
      challengesHi: [
        "रूढ़िवादी परंपराओं और अत्यधिक औपचारिक पदक्रम से निराशा",
        "रोज़मर्रा के काम चर्चाओं के दौरान कभी-कभी अत्यधिक सैद्धांतिक या तटस्थ प्रतीत होना",
        "नए उपकरणों और विचारों को अपनाने में संगठन की धीमी गति से अधीरता"
      ],
      mitigationsEn: [
        "Translate progressive concepts into familiar commercial terms and phased rollouts",
        "Acknowledge emotional and cultural dynamics alongside purely logical frameworks",
        "Focus on delivering quick tactical wins to build institutional confidence in new models"
      ],
      mitigationsHi: [
        "प्रगतिशील विचारों को सरल व्यावसायिक भाषा और चरणबद्ध योजनाओं में प्रस्तुत करें",
        "तार्किक ढांचे के साथ-साथ मानवीय और सांस्कृतिक पहलुओं का भी सम्मान करें",
        "नए मॉडलों में संस्थागत विश्वास बनाने के लिए शुरुआती छोटे सफल परिणाम हासिल करें"
      ]
    },
    11: { // Pisces
      titleEn: "Creative Leader with a Purpose",
      titleHi: "दूरदर्शी एवं मूल्य-केंद्रित रचनात्मक नेतृत्व",
      natureEn: "Visionary, empathetic, creative, excels in purpose-driven leadership, global strategy, brand storytelling, and advisory.",
      natureHi: "दूरदर्शी, संवेदनशील, रचनात्मक, उद्देश्य-संचालित नेतृत्व, वैश्विक रणनीति, ब्रांड प्रस्तुति और परामर्श में दक्ष।",
      strengthsEn: [
        "High intuitive discernment of market sentiment and cultural trends",
        "A gift for storytelling and building a brand",
        "Empathetic, cross-border colleague engagement",
        "Ability to synthesize disparate qualitative signals into coherent vision"
      ],
      strengthsHi: [
        "बाजार के रुख और सांस्कृतिक प्रवृत्तियों की गहरी सहज समझ",
        "रचनात्मक अभिव्यक्ति और प्रभावशाली ब्रांड आख्यान निर्माण",
        "सहानुभूतिपूर्ण, अंतरराष्ट्रीय हितधारक जुड़ाव",
        "विविध गुणात्मक संकेतों को एक स्पष्ट दृष्टि में बदलने की क्षमता"
      ],
      workStyleEn: "Purpose-driven, intuitive, and fluid; thrives in environments where vision and human values take precedence over rigid mechanical routines.",
      workStyleHi: "उद्देश्य-प्रेरित, सहज और लचीला; ऐसे वातावरण में श्रेष्ठ जहां दृष्टि और मानवीय मूल्यों को प्राथमिकता मिले।",
      environmentEn: "Strategic brand advisory, creative direction, international consultancy, healthcare/wellness leadership, and purpose-aligned enterprise.",
      environmentHi: "ब्रांड परामर्श, रचनात्मक निर्देशन, अंतरराष्ट्रीय कंसल्टेंसी, स्वास्थ्य/कल्याण नेतृत्व और उद्देश्य-आधारित उद्यम में अनुकूल।",
      leadershipEn: "Inspirational, compassionate, and visionary; leads through shared values, empathy, and inspiring narratives.",
      leadershipHi: "प्रेरणादायक, करुणामय और दूरदर्शी; साझा मूल्यों, सहानुभूति और प्रेरक विचारों से नेतृत्व।",
      communicationEn: "Evocative, empathetic, and conceptual; connects deeply with the people involved on human and levels.",
      communicationHi: "प्रभावशाली, संवेदनशील और वैचारिक; हितधारकों के साथ मानवीय और स्तर पर गहरा जुड़ाव।",
      decisionStyleEn: "Holistic and value-aligned; balances qualitative judgment with quantitative data.",
      decisionStyleHi: "समग्र और मूल्य-संरेखित; मात्रात्मक डेटा के साथ-साथ गुणात्मक मूल्यांकन का संतुलन।",
      riskOrientationEn: "Intuitive and mission-focused; embraces uncertainty when an initiative aligns with core purpose.",
      riskOrientationHi: "सहज और मिशन-केंद्रित; मुख्य उद्देश्य से मेल खाने पर अनिश्चितता का सामना करने में सक्षम।",
      challengesEn: [
        "Discomfort with overly aggressive, cut-throat commercial environments",
        "Risk of unclear day-to-day boundaries or scope creep on major initiatives",
        "Managing energy and focus during prolonged periods of dry administrative routine"
      ],
      challengesHi: [
        "अत्यधिक आक्रामक या अस्वस्थ व्यावसायिक माहौल में असहजता",
        "परियोजनाओं में अस्पष्ट रोज़मर्रा के काम सीमाओं या कार्यक्षेत्र के अनावश्यक फैलाव का जोखिम",
        "नीरस प्रशासनिक कार्यों के दौरान ऊर्जा और एकाग्रता बनाए रखने की चुनौती"
      ],
      mitigationsEn: [
        "Establish clear, written scope boundaries and contractual definitions before starting projects",
        "Partner with strong practical, organised people who handle administrative and financial rigor",
        "Protect regular creative and reflective downtime to maintain mental clarity"
      ],
      mitigationsHi: [
        "परियोजना शुरू करने से पहले कार्यक्षेत्र की स्पष्ट लिखित सीमाएं और अनुबंध तय करें",
        "प्रशासनिक और वित्तीय कार्यों के लिए मजबूत रोज़मर्रा के काम सहयोगियों के साथ काम करें",
        "मानसिक स्पष्टता और ऊर्जा बनाए रखने के लिए नियमित चिंतन और विश्राम का समय रखें"
      ]
    }
  };

  const archetype = archetypeBySign[lagnaSignIdx] || archetypeBySign[8];

  return {
    seekerName,
    pob,
    dob,
    tob,
    isHindi,
    lagnaSignIdx,
    lagnaSignName,
    lagnaRuler,
    tenthHouseSignIdx,
    tenthHouseSignName,
    tenthHouseRuler,
    secondHouseSignName,
    secondHouseRuler,
    sixthHouseSignName,
    sixthHouseRuler,
    eleventhHouseSignName,
    eleventhHouseRuler,
    housePlanets,
    currentDasha: {
      mahadashaLord,
      antardashaLord,
      startDate: currentPeriodStart,
      endDate: currentPeriodEnd
    },
    upcomingAntardashas,
    archetype,
    moonSignIdx: factSheet?.moonProfile?.signIndex ?? factSheet?.moon?.signIndex ?? lagnaSignIdx
  };
}

function getDashaTheme(mahadasha: string, antardasha: string, isHindi: boolean): string {
  const pair = `${mahadasha}-${antardasha}`;
  const themesEn: Record<string, string> = {
    "Jupiter-Mercury": "Strategic analytical execution, intellectual clarity, high-impact negotiation, and structured commercial expansion.",
    "Jupiter-Ketu": "Strategic depth, behind-the-scenes improvement, quality assurance, research focus, and milestone consolidation.",
    "Jupiter-Venus": "Strategic partnership expansion, high-value commercial alliances, brand elevation, and leadership harmony.",
    "Jupiter-Sun": "Public recognition, authority, organizational visibility, and a formal role.",
    "Jupiter-Moon": "Team alignment, organizational morale, intuitive vision, and sustainable day-to-day rhythm.",
    "Jupiter-Mars": "High-velocity execution, decisive problem-solving, project breakthrough, and competitive initiative.",
    "Jupiter-Rahu": "Unconventional innovation, cross-industry breakthrough, digital scaling, and agility.",
    "Jupiter-Jupiter": "Comprehensive work foundation, advisory stature, long-term expansion, and doing things the right way.",
    "Jupiter-Saturn": "Structural consolidation, rigorous day-to-day discipline, meeting deadlines, and patient capacity building.",
    "Saturn-Saturn": "Foundational restructuring, day-to-day discipline, long-term stability, and institutional grounding.",
    "Saturn-Mercury": "Analytical improving systems, commercial documentation, process efficiency, and technical precision."
  };

  const themesHi: Record<string, string> = {
    "Jupiter-Mercury": "विश्लेषणात्मक निष्पादन, बौद्धिक स्पष्टता, महत्वपूर्ण बातचीत और संरचित व्यावसायिक विस्तार।",
    "Jupiter-Ketu": "गहराई, आंतरिक सिस्टम में सुधार, गुणवत्ता नियंत्रण, अनुसंधान और स्थिरता समेकन।",
    "Jupiter-Venus": "साझेदारी विस्तार, उच्च-मूल्य व्यावसायिक गठबंधन, ब्रांड प्रतिष्ठा और नेतृत्व सद्भाव।",
    "Jupiter-Sun": "सार्वजनिक मान्यता, अधिकार, संगठनात्मक दृश्यता और नेतृत्व भूमिका का सुदृढ़ीकरण।",
    "Jupiter-Moon": "टीम समन्वय, संगठनात्मक मनोबल, सहज दृष्टि और स्थायी कार्यप्रवाह।",
    "Jupiter-Mars": "तीव्र निष्पादन, निर्णायक समस्या समाधान, परियोजना ब्रेकथ्रू और प्रतिस्पर्धात्मक पहल।",
    "Jupiter-Rahu": "नवाचार, नई तकनीकों को अपनाना, डिजिटल विस्तार और चपलता।",
    "Jupiter-Jupiter": "व्यापक व्यावसायिक आधारशिला, सलाहकारी साख, दीर्घकालिक विस्तार और सही तरीक़े से काम।",
    "Jupiter-Saturn": "संरचनात्मक समेकन, कठोर रोज़ के काम में अनुशासन, जवाबदेही और क्षमता निर्माण।",
    "Saturn-Saturn": "बुनियादी पुनर्गठन, रोज़ के काम में अनुशासन, लंबी स्थिरता और संस्थागत मजबूती।",
    "Saturn-Mercury": "विश्लेषणात्मक सिस्टम में सुधार, व्यावसायिक दस्तावेज़ीकरण, प्रक्रिया दक्षता और तकनीकी परिशुद्धता।"
  };

  if (isHindi) {
    return themesHi[pair] || "स्थिर व्यावसायिक प्रगति, काम में कुशलता और संरचित विकास।";
  }
  return themesEn[pair] || "Steady professional progress, day-to-day efficiency, and structured development.";
}

/**
 * Main Career Report HTML Generator
 * Strict 11-Part Architecture across clean, print-safe A4 pages
 */
export function generateCompleteCareerReportHTML(data: CareerReportInputData): string {
  const profile = deriveVocationalProfile(data);
  const isHindi = profile.isHindi;

  // Merge the AI-written, person-specific wording over the per-sign template text.
  const ai = parseReportJson(data.reportText) || {};
  const archetype: any = { ...profile.archetype };
  overlayBilingual(archetype, 'title', aiText(ai.title, 3));
  overlayBilingual(archetype, 'nature', aiText(ai.nature));
  overlayBilingual(archetype, 'strengths', aiList(ai.strengths, 2));
  overlayBilingual(archetype, 'workStyle', aiText(ai.workStyle));
  overlayBilingual(archetype, 'environment', aiText(ai.environment));
  overlayBilingual(archetype, 'leadership', aiText(ai.leadership));
  overlayBilingual(archetype, 'communication', aiText(ai.communication));
  overlayBilingual(archetype, 'decisionStyle', aiText(ai.decisionStyle));
  overlayBilingual(archetype, 'riskOrientation', aiText(ai.riskOrientation));
  const aiChallenges = aiList(ai.challenges, 2);
  const aiMitigations = aiList(ai.mitigations, 2);
  if (aiChallenges && aiMitigations && aiChallenges.length === aiMitigations.length) {
    overlayBilingual(archetype, 'challenges', aiChallenges);
    overlayBilingual(archetype, 'mitigations', aiMitigations);
  }
  (profile as any).archetype = archetype;
  const aiCurrentPeriod = aiText(ai.currentPeriod);
  const aiPlan = { d30: aiList(ai.next30Days), d90: aiList(ai.next90Days), d365: aiList(ai.next12Months) };
  const planHtml = (items: string[] | undefined, fallback: string) =>
    items ? items.map(i => esc(i)).join('<br/>') : fallback;
  const seekerName = profile.seekerName;
  const orderId = data.orderId || 'AK-CAREER-1001';
  const reportTitle = isHindi ? 'करियर एवं धन ब्लूप्रिंट' : 'Career & Wealth Blueprint';

  const css = generateDesignSystemCss();

  // ---------------------------------------------------------
  // Page 1: Cover Page
  // ---------------------------------------------------------
  // Career months for the next 12 months from real transits, focused on the 10th, 11th, 6th and 2nd houses.
  const CAREER_HOUSES = [10, 11, 6, 2];
  let careerPicks: { best: any[]; careful: any[] } = { best: [], careful: [] };
  try {
    const now = new Date();
    const months = focusMonths(calculateMonthlyTransits({
      moonSignIndex: (profile as any).moonSignIdx,
      lagnaSignIndex: profile.lagnaSignIdx,
      startYear: now.getUTCFullYear(),
      startMonthIndex: now.getUTCMonth(),
      months: 12
    }), CAREER_HOUSES);
    careerPicks = pickBestAndCarefulMonths(months, 2);
  } catch (e) { /* summary still renders without month picks */ }
  const arch = profile.archetype;
  const hints = extractSummaryHints(data.reportText);
  const coverHtml = renderSummaryFirstPage({
    isHindi,
    reportTitle,
    seekerName,
    birthLine: buildBirthLine(profile.dob, profile.tob, profile.pob, isHindi),
    orderId,
    headline: hints.oneLine || (isHindi ? `${arch.titleHi}। ${arch.natureHi}` : `${arch.titleEn}. ${arch.natureEn}`),
    keyFacts: [
      { label: isHindi ? 'करियर भाव (10वां)' : 'Career house (10th)', value: profile.tenthHouseSignName, note: isHindi ? `स्वामी ${profile.tenthHouseRuler}` : `Ruled by ${profile.tenthHouseRuler}` },
      { label: isHindi ? 'आमदनी भाव (11वां)' : 'Income house (11th)', value: profile.eleventhHouseSignName, note: isHindi ? `स्वामी ${profile.eleventhHouseRuler}` : `Ruled by ${profile.eleventhHouseRuler}` },
      { label: isHindi ? 'अभी की दशा' : 'Current period', value: `${profile.currentDasha.mahadashaLord}–${profile.currentDasha.antardashaLord}`, note: isHindi ? `${formatReadableDate(profile.currentDasha.endDate, true)} तक` : `Until ${formatReadableDate(profile.currentDasha.endDate, false)}` }
    ],
    aboutYouTitle: isHindi ? 'काम में आपकी ताक़त' : 'Your strengths at work',
    aboutYou: [...hints.traits, ...(isHindi ? arch.strengthsHi : arch.strengthsEn)].slice(0, 3),
    bestPeriod: careerPicks.best.length ? {
      label: isHindi ? 'करियर के लिए सबसे अच्छे महीने' : 'Best months for career moves',
      when: careerPicks.best.map(m => monthLabel(m, isHindi)).join(' · '),
      why: explainFocusedMonth(careerPicks.best[0], CAREER_HOUSES, isHindi, 'best')
    } : undefined,
    carefulPeriod: careerPicks.careful.length ? {
      label: isHindi ? 'बड़े फ़ैसले टालें' : 'Hold off on big moves',
      when: careerPicks.careful.map(m => monthLabel(m, isHindi)).join(' · '),
      why: explainFocusedMonth(careerPicks.careful[0], CAREER_HOUSES, isHindi, 'careful')
    } : undefined,
    doThis: (isHindi ? arch.mitigationsHi : arch.mitigationsEn).slice(0, 3),
    contents: [
      { title: isHindi ? 'आपका करियर प्रोफ़ाइल' : 'Your career profile', page: 2 },
      { title: isHindi ? 'ताक़त और कार्यशैली' : 'Strengths and working style', page: 3 },
      { title: isHindi ? 'आगे कैसे बढ़ें' : 'How to grow', page: 4 },
      { title: isHindi ? 'नेतृत्व और फ़ैसले' : 'Leading and deciding', page: 5 },
      { title: isHindi ? 'बातचीत और टीम' : 'Communication and teams', page: 6 },
      { title: isHindi ? 'नौकरी या अपना काम' : 'Job, freelance or business', page: 7 },
      { title: isHindi ? 'मुश्किलें और हल' : 'Challenges and fixes', page: 8 },
      { title: isHindi ? 'आपका समय' : 'Your timing', page: 9 },
      { title: isHindi ? 'कार्य योजना' : 'Action plan', page: 10 }
    ]
  });

  // ---------------------------------------------------------
  // Page 2: 1. Career Overview & Work Foundations
  // ---------------------------------------------------------
  const page2Header = renderPageHeader(isHindi ? 'आपका करियर प्रोफ़ाइल' : 'Your career profile', orderId);
  const page2Footer = renderPageFooter(reportTitle, 2, 11);

  const kundliSvg = renderNorthIndianKundliSVG(profile.lagnaSignIdx, profile.housePlanets, isHindi);

  const page2Content = renderCard({
    title: `${getReportSvgIcon('compass', 18, '#78350F')} ${isHindi ? 'व्यावसायिक प्रोफ़ाइल एवं मुख्य कारक' : 'Work Profile & Calculated Chart Factors'}`,
    content: `
      <!-- Calculated Facts Block -->
      <div style="background: #F8FAFC; border: 1.5px solid #E2E8F0; border-radius: 8px; padding: 10px 14px; margin-bottom: 10px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #0F172A; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('verified', 15, '#0284C7')}
          <span>${isHindi ? 'गणना किए गए ज्योतिषीय तथ्य (Calculated Astrological Factors)' : 'Calculated Astrological Facts'}</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 12px; color: #334155; line-height: 1.4;">
          <div><strong>${isHindi ? 'लग्न (व्यक्तिगत अभिविन्यास):' : 'Ascendant (Orientation):'}</strong> ${profile.lagnaSignName} (${profile.lagnaRuler})</div>
          <div><strong>${isHindi ? 'दशम भाव (करियर क्षेत्र):' : '10th House (Career Domain):'}</strong> ${profile.tenthHouseSignName} (${profile.tenthHouseRuler})</div>
          <div><strong>${isHindi ? 'द्वितीय भाव (वित्तीय आधार):' : '2nd House (Asset Base):'}</strong> ${profile.secondHouseSignName} (${profile.secondHouseRuler})</div>
          <div><strong>${isHindi ? 'षष्ठम भाव (दैनिक कार्य निष्पादन):' : '6th House (Daily Execution):'}</strong> ${profile.sixthHouseSignName} (${profile.sixthHouseRuler})</div>
          <div><strong>${isHindi ? 'एकादश भाव (व्यावसायिक लाभ):' : '11th House (Network & Gains):'}</strong> ${profile.eleventhHouseSignName} (${profile.eleventhHouseRuler})</div>
          <div><strong>${isHindi ? 'सक्रिय दशा चरण:' : 'Active Dasha Period:'}</strong> ${profile.currentDasha.mahadashaLord}–${profile.currentDasha.antardashaLord} (${isHindi ? `${profile.currentDasha.endDate} तक` : `until ${profile.currentDasha.endDate}`})</div>
        </div>
      </div>

      <!-- Core Archetype & Interpretation -->
      <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 8px; padding: 12px 14px; margin-bottom: 10px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 14px; font-weight: 700; color: #78350F; margin-bottom: 4px;">
          ${isHindi ? 'मुख्य करियर स्वरूप:' : 'Core Work Archetype:'} ${isHindi ? profile.archetype.titleHi : profile.archetype.titleEn}
        </div>
        <p style="font-size: 12.5px; color: #451A03; line-height: 1.45; margin: 0 0 6px 0;">
          <strong>${isHindi ? 'ज्योतिषीय व्याख्या:' : 'Astrological Interpretation:'}</strong> ${isHindi ? profile.archetype.natureHi : profile.archetype.natureEn}
        </p>
        <p style="font-size: 12.5px; color: #451A03; line-height: 1.45; margin: 0;">
          ${isHindi
            ? `आपकी जन्म कुंडली में दशम भाव में ${profile.tenthHouseSignName} और लग्न में ${profile.lagnaSignName} का संयोग दर्शाता है कि आपके पास व्यावहारिक समझ, समस्याओं को सुलझाने की क्षमता और अपने काम में ठोस प्रगति करने की स्वाभाविक प्रतिभा है।`
            : `Your birth chart indicates that ${profile.tenthHouseSignName} in your 10th house and ${profile.lagnaSignName} as your Ascendant give you a practical mind, a talent for solving problems, and the ability to build steady, lasting success in your work.`}
        </p>
      </div>

      <!-- Kundli Diagram Placement -->
      <div style="display: flex; justify-content: center; margin: 8px 0;">
        ${kundliSvg}
      </div>

      <!-- Practical Guidance Callout -->
      <div style="background: #F0FDF4; border: 1.5px solid #BBF7D0; border-radius: 8px; padding: 10px 14px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #166534; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('lightbulb', 15, '#166534')}
          <span>${isHindi ? 'व्यावहारिक करियर सुझाव (Practical Career Tip)' : 'Practical Career Guidance'}</span>
        </div>
        <p style="font-size: 12.5px; color: #14532D; line-height: 1.45; margin: 0;">
          ${isHindi
            ? 'अपनी ऊर्जा को ऐसे काम में लगाएं जहां आपको स्वतंत्र रूप से निर्णय लेने और सोचने का अवसर मिले। बड़े कामों को छोटे-छोटे दैनिक हिस्सों में बांटकर आगे बढ़ें।'
            : 'Focus your energy on roles where you have freedom to make decisions and use your problem-solving skills. Break big projects into small, simple daily steps.'}
        </p>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 3: 2. Professional Strengths & Working Style
  // ---------------------------------------------------------
  const page3Header = renderPageHeader(isHindi ? 'ताक़त और कार्यशैली' : 'Strengths and working style', orderId);
  const page3Footer = renderPageFooter(reportTitle, 3, 11);

  const strengthsListHtml = (isHindi ? profile.archetype.strengthsHi : profile.archetype.strengthsEn)
    .map(s => `
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 6px; padding: 8px 12px; display: flex; align-items: flex-start; gap: 8px;">
        <span style="color: #059669; font-weight: 700; font-size: 14px; line-height: 1;">✓</span>
        <span style="font-size: 12.5px; color: #1E293B; line-height: 1.4;">${s}</span>
      </div>
    `).join('');

  const page3Content = renderCard({
    title: `${getReportSvgIcon('star', 18, '#78350F')} ${isHindi ? 'आपकी स्वाभाविक क्षमताएं और कार्यशैली' : 'Your Natural Strengths & How You Work Best'}`,
    content: `
      <!-- Core Strengths Grid -->
      <div style="margin-bottom: 12px;">
        <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #0F172A; margin-bottom: 6px;">
          ${isHindi ? 'मुख्य प्राकृतिक क्षमताएं (Key Natural Strengths):' : 'Key Natural Strengths:'}
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
          ${strengthsListHtml}
        </div>
      </div>

      <!-- Execution Rhythm Block -->
      <div style="background: #F8FAFC; border: 1.5px solid #CBD5E1; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #1E293B; margin-bottom: 4px;">
          ${isHindi ? 'दैनिक कार्यशैली (How You Work Best):' : 'How You Work Best Day-to-Day:'}
        </div>
        <p style="font-size: 12.5px; color: #334155; line-height: 1.45; margin: 0 0 6px 0;">
          <strong>${isHindi ? 'काम करने का तरीका:' : 'Working Style:'}</strong> ${isHindi ? profile.archetype.workStyleHi : profile.archetype.workStyleEn}
        </p>
        <p style="font-size: 12.5px; color: #334155; line-height: 1.45; margin: 0;">
          <strong>${isHindi ? 'अनुकूल कार्य वातावरण:' : 'Best Work Environment:'}</strong> ${isHindi ? profile.archetype.environmentHi : profile.archetype.environmentEn}
        </p>
      </div>

      <!-- Practical Takeaway Callout -->
      <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 8px; padding: 10px 14px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #92400E; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('target', 15, '#92400E')}
          <span>${isHindi ? 'दिनचर्या को बेहतर बनाने का सरल उपाय' : 'A Practical Tip for Your Workday'}</span>
        </div>
        <p style="font-size: 12.5px; color: #78350F; line-height: 1.45; margin: 0;">
          ${isHindi
            ? 'सुबह के समय जब आपकी ऊर्जा सबसे अच्छी हो, अपने सबसे महत्वपूर्ण काम को बिना रुकावट पूरा करें। रूटीन बातचीत और कॉल्स को दोपहर के समय निपटाएं।'
            : 'Reserve your best morning hours for your most important work without distractions. Handle routine emails, messages, and calls later in the day.'}
        </p>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 4: 3. Career Growth Areas & Skill Evolution
  // ---------------------------------------------------------
  const page4Header = renderPageHeader(isHindi ? 'आगे कैसे बढ़ें' : 'How to grow', orderId);
  const page4Footer = renderPageFooter(reportTitle, 4, 11);

  const page4Content = renderCard({
    title: `${getReportSvgIcon('trending-up', 18, '#78350F')} ${isHindi ? 'कौशल विकास और करियर में आगे बढ़ने के तरीके' : 'Developing Your Skills & Growing in Your Career'}`,
    content: `
      <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #78350F; margin-bottom: 6px;">
          ${isHindi ? 'करियर में आगे बढ़ने के लिए 3 उपयोगी बातें' : '3 Helpful Areas to Focus on for Career Growth'}
        </div>
        <div style="display: grid; grid-template-columns: 1fr; gap: 8px; font-size: 12.5px; color: #451A03; line-height: 1.45;">
          <div style="background: #FFFFFF; border: 1px solid #FDE68A; border-radius: 6px; padding: 8px 12px;">
            <strong>1. ${isHindi ? 'अच्छी कार्यप्रणाली और कौशल संवर्धन:' : 'Building Good Work Habits & Deepening Your Skills:'}</strong>
            ${isHindi
              ? 'केवल हर काम खुद करने के बजाय ऐसे सरल तरीके बनाएं जिससे काम सुचारू रूप से चले और दूसरों को भी आसानी से समझ आए।'
              : 'Instead of trying to handle every detail alone, create simple, repeatable routines so work runs smoothly even when you delegate.'}
          </div>
          <div style="background: #FFFFFF; border: 1px solid #FDE68A; border-radius: 6px; padding: 8px 12px;">
            <strong>2. ${isHindi ? 'स्पष्ट बातचीत और समझदारी भरे समझौते:' : 'Clear Agreements & Thoughtful Conversations:'}</strong>
            ${isHindi
              ? 'किसी भी काम या समझौते में जिम्मेदारियों, समय-सीमा और पैसों से जुड़ी बातों को शुरुआत में ही स्पष्ट रखें।'
              : 'In any professional project or agreement, keep responsibilities, deadlines, and financial terms clear right from the start.'}
          </div>
          <div style="background: #FFFFFF; border: 1px solid #FDE68A; border-radius: 6px; padding: 8px 12px;">
            <strong>3. ${isHindi ? 'अपनी बात को संक्षेप और स्पष्ट रूप में रखना:' : 'Sharing Your Ideas Clearly & Simply:'}</strong>
            ${isHindi
              ? 'अपनी योजनाओं और नतीजों को सहकर्मियों और वरिष्ठों के सामने सरल व स्पष्ट शब्दों में प्रस्तुत करने का अभ्यास करें।'
              : 'Practice explaining complex projects in simple, everyday language so colleagues and decision-makers quickly see the value of your work.'}
          </div>
        </div>
      </div>

      <div style="background: #F0FDF4; border: 1.5px solid #BBF7D0; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #166534; margin-bottom: 4px;">
          ${isHindi ? 'दीर्घकालिक प्रतिष्ठा और विश्वसनीयता' : 'Building Long-Term Trust & Reputation'}
        </div>
        <p style="font-size: 12.5px; color: #14532D; line-height: 1.45; margin: 0 0 6px 0;">
          ${isHindi
            ? `आपकी कुंडली दर्शाती है कि आपकी सबसे बड़ी मजबूती आपकी ईमानदारी, भरोसेमंद स्वभाव और काम की गुणवत्ता से बनती है।`
            : `Your chart shows that your greatest long-term career strength comes from being dependable, fair, and thorough in what you do.`}
        </p>
        <p style="font-size: 12.5px; color: #14532D; line-height: 1.45; margin: 0;">
          ${isHindi
            ? 'शॉर्टकट या सतही दिखावे के बजाय लगातार अच्छे परिणाम देने और विश्वसनीयता बनाए रखने पर ध्यान दें।'
            : 'Prioritize consistent, high-quality work over short-term visibility or superficial shortcuts.'}
        </p>
      </div>

      <div style="background: #EFF6FF; border: 1.5px solid #BFDBFE; border-radius: 8px; padding: 10px 14px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #1E40AF; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('briefcase', 15, '#1E40AF')}
          <span>${isHindi ? 'अगले 6 महीनों के लिए एक स्पष्ट लक्ष्य' : 'A Practical 6-Month Learning Goal'}</span>
        </div>
        <p style="font-size: 12.5px; color: #1E3A8A; line-height: 1.45; margin: 0;">
          ${isHindi
            ? 'किसी एक ऐसे कौशल को चुनें जिसे आप बेहतर बनाना चाहते हैं (जैसे नई तकनीक, वित्तीय समझ या बातचीत की कला) और अगले 6 महीनों में उसमें लगातार प्रगति करें।'
            : 'Choose one skill you want to get better at (like managing projects, public speaking, or financial planning) and dedicate steady time each week to master it over the next 6 months.'}
        </p>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 5: 4. Leadership & Decision-Making
  // ---------------------------------------------------------
  const page5Header = renderPageHeader(isHindi ? 'नेतृत्व और फ़ैसले' : 'Leading and deciding', orderId);
  const page5Footer = renderPageFooter(reportTitle, 5, 11);

  const page5Content = renderCard({
    title: `${getReportSvgIcon('crown', 18, '#78350F')} ${isHindi ? 'नेतृत्व शैली, निर्णय क्षमता एवं उत्तरदायित्व' : 'Leadership Posture & Decision-Making Under Pressure'}`,
    content: `
      <!-- Leadership Style -->
      <div style="background: #F8FAFC; border: 1.5px solid #E2E8F0; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #0F172A; margin-bottom: 4px;">
          ${isHindi ? 'प्राकृतिक नेतृत्व शैली (Leadership Philosophy):' : 'Natural Leadership Posture:'}
        </div>
        <p style="font-size: 12.5px; color: #334155; line-height: 1.45; margin: 0 0 6px 0;">
          ${isHindi ? profile.archetype.leadershipHi : profile.archetype.leadershipEn}
        </p>
        <p style="font-size: 12.5px; color: #334155; line-height: 1.45; margin: 0;">
          ${isHindi
            ? 'आप अधिकार थोपने के बजाय उदाहरण प्रस्तुत करके और स्पष्ट अपेक्षाएं निर्धारित करके टीमों का नेतृत्व करते हैं।'
            : 'You lead by demonstrating high personal competence and establishing clear day-to-day benchmarks, earning organic respect rather than relying purely on formal hierarchy.'}
        </p>
      </div>

      <!-- Decision-Making Dynamic -->
      <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #78350F; margin-bottom: 4px;">
          ${isHindi ? 'दबाव में निर्णय लेने का तरीका (Decision-Making Under Pressure):' : 'Decision-Making Style & Risk Discretion:'}
        </div>
        <p style="font-size: 12.5px; color: #451A03; line-height: 1.45; margin: 0 0 6px 0;">
          ${isHindi ? profile.archetype.decisionStyleHi : profile.archetype.decisionStyleEn}
        </p>
        <p style="font-size: 12.5px; color: #451A03; line-height: 1.45; margin: 0;">
          ${isHindi
            ? `जोखिम दृष्टिकोण: ${profile.archetype.riskOrientationHi}`
            : `Risk Orientation: ${profile.archetype.riskOrientationEn}`}
        </p>
      </div>

      <!-- Delegation & Team Trust -->
      <div style="background: #F0FDF4; border: 1.5px solid #BBF7D0; border-radius: 8px; padding: 10px 14px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #166534; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('shield', 15, '#166534')}
          <span>${isHindi ? 'प्रतिनिधिमंडल एवं टीम समन्वय (Delegation Guidance)' : 'Delegating and trusting your team'}</span>
        </div>
        <p style="font-size: 12.5px; color: #14532D; line-height: 1.45; margin: 0;">
          ${isHindi
            ? 'सभी कार्यों को व्यक्तिगत रूप से नियंत्रित करने की आदत से बचें। प्रमुख सहयोगियों को स्पष्ट दिशानिर्देश और अपेक्षित परिणाम सौंपें, और नियमित समीक्षा बैठकें निर्धारित करें।'
            : 'Avoid the bottleneck of micromanaging routine workflows. Delegate tactical execution clearly with defined milestone metrics, reserving your mental energy for the decisions that matter most.'}
        </p>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 6: 5. Communication & Workplace Dynamics
  // ---------------------------------------------------------
  const page6Header = renderPageHeader(isHindi ? 'बातचीत और टीम' : 'Communication and teams', orderId);
  const page6Footer = renderPageFooter(reportTitle, 6, 11);

  const page6Content = renderCard({
    title: `${getReportSvgIcon('chat', 18, '#78350F')} ${isHindi ? 'संवाद शैली, बातचीत एवं हितधारक प्रबंधन' : 'How You Communicate & Work With Others'}`,
    content: `
      <!-- Communication Pattern -->
      <div style="background: #F8FAFC; border: 1.5px solid #CBD5E1; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #1E293B; margin-bottom: 4px;">
          ${isHindi ? 'आपके बात करने का तरीका:' : 'Natural Communication Tendencies:'}
        </div>
        <p style="font-size: 12.5px; color: #334155; line-height: 1.45; margin: 0 0 6px 0;">
          ${isHindi ? profile.archetype.communicationHi : profile.archetype.communicationEn}
        </p>
        <p style="font-size: 12.5px; color: #334155; line-height: 1.45; margin: 0;">
          ${isHindi
            ? 'व्यावसायिक चर्चाओं में आप तथ्यों, स्पष्ट तर्क और व्यावहारिक परिणामों को प्राथमिकता देते हैं।'
            : 'You communicate with clarity, structure, and pragmatic intent, naturally favoring factual reasoning over ambiguity or rhetoric.'}
        </p>
      </div>

      <!-- Stakeholder Management Grid -->
      <div style="margin-bottom: 12px;">
        <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #0F172A; margin-bottom: 6px;">
          ${isHindi ? 'प्रमुख हितधारक समन्वय के 3 सिद्धांत:' : '3 Principles for Stakeholder Alignment:'}
        </div>
        <div style="display: grid; grid-template-columns: 1fr; gap: 8px; font-size: 12.5px; color: #1E293B; line-height: 1.4;">
          <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 6px; padding: 8px 12px;">
            <strong>${isHindi ? '1. लिखित अपेक्षाओं का दस्तावेजीकरण:' : '1. Formal Written Alignments:'}</strong>
            ${isHindi ? 'महत्वपूर्ण बैठकों के निर्णयों और सहमतियों को हमेशा लिखित रूप में साझा करें।' : 'Document key agreements, scope boundaries, and action items in writing immediately following major discussions.'}
          </div>
          <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 6px; padding: 8px 12px;">
            <strong>${isHindi ? '2. रचनात्मक असहमति का कूटनीतिक प्रबंधन:' : '2. Diplomatic Conflict Navigation:'}</strong>
            ${isHindi ? 'व्यक्तिगत दृष्टिकोण के बजाय साझा व्यावसायिक लक्ष्यों पर ध्यान केंद्रित करते हुए असहमति व्यक्त करें।' : 'Frame alternative viewpoints around shared commercial objectives and data rather than interpersonal preferences.'}
          </div>
          <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 6px; padding: 8px 12px;">
            <strong>${isHindi ? '3. सक्रिय एवं नियमित अद्यतन:' : '3. Proactive Milestone Visibility:'}</strong>
            ${isHindi ? 'वरिष्ठ नेतृत्व और ग्राहकों को प्रगति और संभावित चुनौतियों की पूर्व जानकारी दें।' : 'Provide structured, proactive updates on milestone progress before the people involved feel the need to inquire.'}
          </div>
        </div>
      </div>

      <!-- Practical Communication Guidance -->
      <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 8px; padding: 10px 14px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #92400E; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('lightbulb', 15, '#92400E')}
          <span>${isHindi ? 'संवाद को प्रभावी बनाने का नियम (How to communicate)' : 'How to communicate at work'}</span>
        </div>
        <p style="font-size: 12.5px; color: #78350F; line-height: 1.45; margin: 0;">
          ${isHindi
            ? 'उच्च-स्तरीय वार्ताओं में "पहले उद्देश्य, फिर तर्क, अंत में स्पष्ट मांग" का सूत्र अपनाएं। इससे आपकी बातों में दृढ़ता और प्रभावशीलता बनी रहेगी।'
            : 'In high-stakes communications, state the objective first, summarize the supporting data briefly, and close with a clear, actionable next step.'}
        </p>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 7: 6. Business, Entrepreneurship & Organizational Alignment
  // ---------------------------------------------------------
  const page7Header = renderPageHeader(isHindi ? 'नौकरी या अपना काम' : 'Job, freelance or business', orderId);
  const page7Footer = renderPageFooter(reportTitle, 7, 11);

  const page7Content = renderCard({
    title: `${getReportSvgIcon('rocket', 18, '#78350F')} ${isHindi ? 'कार्यस्थल में उपयुक्तता: नौकरी, परामर्श या स्वतंत्र व्यवसाय' : 'Where You Work Best: Jobs, Consulting & Independent Business'}`,
    content: `
      <!-- Organizational Fit Analysis -->
      <div style="background: #F8FAFC; border: 1.5px solid #E2E8F0; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #0F172A; margin-bottom: 6px;">
          ${isHindi ? 'विभिन्न कार्यक्षेत्रों में आपकी उपयुक्तता' : 'How You Fit in Different Work Environments'}
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 12px; line-height: 1.4;">
          <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 6px; padding: 8px 10px;">
            <strong style="color: #0284C7; font-size: 12.5px;">${isHindi ? 'नौकरी एवं बड़ी संस्थाएं:' : 'Working in Established Companies:'}</strong>
            <p style="margin: 4px 0 0 0; color: #334155;">
              ${isHindi
                ? 'संगठित टीमों में काम करने, प्रोजेक्ट्स संभालने और जिम्मेदारियां निभाने के लिए अत्यंत अनुकूल।'
                : 'Well-suited for organized teams, managing projects, and guiding long-term work.'}
            </p>
          </div>
          <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 6px; padding: 8px 10px;">
            <strong style="color: #D97706; font-size: 12.5px;">${isHindi ? 'स्वतंत्र व्यवसाय या परामर्श:' : 'Independent Business & Consulting:'}</strong>
            <p style="margin: 4px 0 0 0; color: #334155;">
              ${isHindi
                ? 'विशेषज्ञ सलाह देने, अपनी सेवाएं प्रदान करने और स्वतंत्र रूप से काम करने में अच्छी सफलता।'
                : 'Great potential for offering expert advice, specialized services, and building an independent practice.'}
            </p>
          </div>
        </div>
      </div>

      <!-- Commercial & Capital Discipline -->
      <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #78350F; margin-bottom: 4px;">
          ${isHindi ? 'पैसे की बचत और समझदारी से खर्च' : 'Managing Money & Spending Wisely'}
        </div>
        <p style="font-size: 12.5px; color: #451A03; line-height: 1.45; margin: 0 0 6px 0;">
          ${isHindi
            ? `आपकी कुंडली दर्शाती है कि आपकी संपत्ति नियमित बचत, समझदारी भरे खर्च और निरंतर मेहनत से धीरे-धीरे बढ़ती है।`
            : `Your chart indicates that wealth builds steadily over time through regular savings, good budgeting, and dependable work.`}
        </p>
        <p style="font-size: 12.5px; color: #451A03; line-height: 1.45; margin: 0;">
          ${isHindi
            ? '3 से 6 महीने का एक सुरक्षित आपातकालीन फंड जरूर रखें और सट्टा या जल्दबाजी वाले जोखिम भरे निवेशों से बचें।'
            : 'Keep a 3 to 6-month emergency buffer fund in a safe place, and avoid putting your money into speculative or rushed deals.'}
        </p>
      </div>

      <!-- Strategic Venture Guidance -->
      <div style="background: #F0FDF4; border: 1.5px solid #BBF7D0; border-radius: 8px; padding: 10px 14px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #166534; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('diamond', 15, '#166534')}
          <span>${isHindi ? 'आगे बढ़ने और नए अवसरों के लिए सुझाव' : 'A Simple Rule for Exploring New Opportunities'}</span>
        </div>
        <p style="font-size: 12.5px; color: #14532D; line-height: 1.45; margin: 0;">
          ${isHindi
            ? 'किसी भी नए व्यवसाय, नौकरी या साझेदारी में जुड़ने से पहले जिम्मेदारियों, पैसों और अपेक्षाओं को साफ-साफ तय कर लें।'
            : 'Before joining a new venture, taking a new job, or entering a partnership, make sure both sides agree clearly on expectations, responsibilities, and financial terms.'}
        </p>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 8: 7. Career Challenges & Mitigation Strategies
  // ---------------------------------------------------------
  const page8Header = renderPageHeader(isHindi ? 'मुश्किलें और हल' : 'Challenges and fixes', orderId);
  const page8Footer = renderPageFooter(reportTitle, 8, 11);

  const challengesListHtml = (isHindi ? profile.archetype.challengesHi : profile.archetype.challengesEn)
    .map((c, i) => `
      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-left: 3.5px solid #D97706; border-radius: 6px; padding: 8px 12px; margin-bottom: 6px;">
        <div style="font-size: 12.5px; font-weight: 700; color: #92400E; margin-bottom: 2px;">
          ${isHindi ? `चुनौती ${i + 1}:` : `Point to Watch ${i + 1}:`}
        </div>
        <div style="font-size: 12px; color: #78350F; line-height: 1.4;">${c}</div>
      </div>
    `).join('');

  const mitigationsListHtml = (isHindi ? profile.archetype.mitigationsHi : profile.archetype.mitigationsEn)
    .map((m, i) => `
      <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-left: 3.5px solid #059669; border-radius: 6px; padding: 8px 12px; margin-bottom: 6px;">
        <div style="font-size: 12.5px; font-weight: 700; color: #065F46; margin-bottom: 2px;">
          ${isHindi ? `उपयोगी समाधान ${i + 1}:` : `Helpful Step ${i + 1}:`}
        </div>
        <div style="font-size: 12px; color: #14532D; line-height: 1.4;">${m}</div>
      </div>
    `).join('');

  const page8Content = renderCard({
    title: `${getReportSvgIcon('shield', 18, '#78350F')} ${isHindi ? 'संभावित चुनौतियां और उनके आसान समाधान' : 'Challenges You May Face & Helpful Solutions'}`,
    content: `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px;">
        <!-- Challenges Column -->
        <div>
          <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #92400E; margin-bottom: 6px;">
            ${isHindi ? 'ध्यान रखने योग्य बातें:' : 'Things to Watch Out For:'}
          </div>
          ${challengesListHtml}
        </div>

        <!-- Mitigations Column -->
        <div>
          <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #065F46; margin-bottom: 6px;">
            ${isHindi ? 'उपयोगी समाधान:' : 'Helpful Steps You Can Take:'}
          </div>
          ${mitigationsListHtml}
        </div>
      </div>

      <!-- Burnout & Work-Life Sustainability -->
      <div style="background: #F8FAFC; border: 1.5px solid #CBD5E1; border-radius: 8px; padding: 10px 14px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #1E293B; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('leaf', 15, '#1E293B')}
          <span>${isHindi ? 'काम और जीवन में स्वस्थ संतुलन' : 'Balancing Work, Rest & Health'}</span>
        </div>
        <p style="font-size: 12.5px; color: #334155; line-height: 1.45; margin: 0;">
          ${isHindi
            ? 'लंबे समय तक सफल रहने के लिए सेहत का ध्यान रखना जरूरी है। पर्याप्त नींद लें, रोजाना थोड़ा टहलें और शाम को काम की चिंताओं से दूर रहकर दिमाग को शांत रखें।'
            : 'Lasting success requires taking care of your health. Make time for regular sleep, daily movement, and quiet evenings without work screens so your mind stays fresh.'}
        </p>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 9: 8. Current Career Phase & 9. Upcoming Timing
  // ---------------------------------------------------------
  const page9Header = renderPageHeader(isHindi ? 'आपका समय' : 'Your timing', orderId);
  const page9Footer = renderPageFooter(reportTitle, 9, 11);

  const upcomingRowsHtml = profile.upcomingAntardashas.map(a => `
    <tr style="border-bottom: 1px solid #E2E8F0;">
      <td style="padding: 8px 10px; font-size: 12px; font-weight: 700; color: #0F172A;">${a.mahadasha}–${a.antardasha}</td>
      <td style="padding: 8px 10px; font-size: 11.5px; color: #475569;">${a.startDate} → ${a.endDate}</td>
      <td style="padding: 8px 10px; font-size: 12px; color: #1E293B; line-height: 1.35;">${isHindi ? a.themeHi : a.themeEn}</td>
    </tr>
  `).join('');

  const page9Content = renderCard({
    title: `${getReportSvgIcon('calendar', 18, '#78350F')} ${isHindi ? 'जीवन के महत्वपूर्ण चरण और आने वाला समय' : 'Important Life Chapters & Timing Ahead'}`,
    content: `
      <!-- Active Current Phase Box -->
      <div style="background: #EFF6FF; border: 1.5px solid #93C5FD; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;" class="avoid-break">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
          <div style="font-family: 'Cinzel', serif; font-size: 14px; font-weight: 700; color: #1E40AF;">
            ${isHindi ? 'वर्तमान सक्रिय समय चक्र:' : 'Your Current Life Phase:'} ${profile.currentDasha.mahadashaLord}–${profile.currentDasha.antardashaLord}
          </div>
          <span style="font-size: 11px; font-weight: 700; background: #1E40AF; color: #FFFFFF; padding: 2px 8px; border-radius: 9999px;">
            ${profile.currentDasha.startDate} → ${profile.currentDasha.endDate}
          </span>
        </div>
        <p style="font-size: 12.5px; color: #1E3A8A; line-height: 1.45; margin: 0 0 6px 0;">
          <strong>${isHindi ? 'मुख्य विषय:' : 'What This Phase Favors:'}</strong> ${aiCurrentPeriod ? esc(aiCurrentPeriod) : getDashaTheme(profile.currentDasha.mahadashaLord, profile.currentDasha.antardashaLord, isHindi)}
        </p>
        <p style="font-size: 12.5px; color: #1E3A8A; line-height: 1.45; margin: 0;">
          <strong>${isHindi ? 'व्यावहारिक सलाह:' : 'Helpful Suggestion:'}</strong> ${isHindi
            ? `इस अवधि (${profile.currentDasha.endDate} तक) का उपयोग अपने मुख्य कामों को पूरा करने, जरूरी बातचीत करने और अपने काम को सुव्यवस्थित करने के लिए करें।`
            : `Use this active period (running until ${profile.currentDasha.endDate}) to complete your key projects, hold important conversations, and establish clear routines.`}
        </p>
      </div>

      <!-- Upcoming Dasha Timeline Table -->
      <div style="margin-bottom: 12px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #0F172A; margin-bottom: 6px;">
          ${isHindi ? 'आने वाले समय के प्रमुख पड़ाव:' : 'Upcoming Timing Sequence Ahead:'}
        </div>
        <table style="width: 100%; border-collapse: collapse; text-align: left; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 6px; overflow: hidden;">
          <thead>
            <tr style="background: #F8FAFC; border-bottom: 1.5px solid #CBD5E1;">
              <th style="padding: 8px 10px; font-size: 11.5px; font-weight: 700; color: #334155;">${isHindi ? 'अवधि' : 'Phase'}</th>
              <th style="padding: 8px 10px; font-size: 11.5px; font-weight: 700; color: #334155;">${isHindi ? 'समय' : 'Timeline'}</th>
              <th style="padding: 8px 10px; font-size: 11.5px; font-weight: 700; color: #334155;">${isHindi ? 'उपयोगी विषय और सलाह' : 'What to Focus On'}</th>
            </tr>
          </thead>
          <tbody>
            ${upcomingRowsHtml}
          </tbody>
        </table>
      </div>

      <!-- Realistic Timing Note -->
      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 6px; padding: 8px 12px; font-size: 12px; color: #78350F; line-height: 1.4;">
        <strong>${isHindi ? 'समय चक्रों की सही समझ:' : 'Understanding Astrological Timing:'}</strong> ${isHindi
          ? 'समय चक्र किसी निश्चित घटना की गारंटी नहीं देते, बल्कि यह बताते हैं कि कब किस काम के लिए माहौल अधिक अनुकूल है। आपकी अपनी मेहनत, धैर्य और सही निर्णय ही स्थायी सफलता लाते हैं।'
          : 'Astrological timing cycles do not dictate an unchangeable fate; they highlight when conditions naturally favor certain activities. Your daily effort, mindful patience, and thoughtful choices are what truly create success.'}
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 10: 10. Practical Career Action Plan
  // ---------------------------------------------------------
  const page10Header = renderPageHeader(isHindi ? 'कार्य योजना' : 'Action plan', orderId);
  const page10Footer = renderPageFooter(reportTitle, 10, 11);

  const page10Content = renderCard({
    title: `${getReportSvgIcon('target', 18, '#78350F')} ${isHindi ? 'चरणबद्ध व्यावहारिक कार्ययोजना (30 / 90 / 365 दिन)' : 'Step-by-Step Practical Action Plan (30 / 90 / 365 Days)'}`,
    content: `
      <div style="display: grid; grid-template-columns: 1fr; gap: 10px; margin-bottom: 12px;">
        <!-- 30 Days -->
        <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 8px; padding: 10px 14px;" class="avoid-break">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <strong style="font-family: 'Cinzel', serif; font-size: 13.5px; color: #92400E;">
              ${isHindi ? '1. आगामी 30 दिन: शुरुआती महत्वपूर्ण कदम' : '1. Next 30 Days: Getting Started & Clearing the Deck'}
            </strong>
            <span style="font-size: 11px; font-weight: 700; background: #FEF3C7; color: #92400E; padding: 2px 7px; border-radius: 9999px;">
              ${isHindi ? 'शुरुआत' : 'Getting Started'}
            </span>
          </div>
          <p style="font-size: 12.5px; color: #78350F; line-height: 1.45; margin: 0;">
            ${planHtml(aiPlan.d30, isHindi
              ? 'अपने मौजूदा काम का जायजा लें, रुके हुए जरूरी कामों को निपटाएं और अगले 3 महीनों के लिए अपने 3 सबसे जरूरी लक्ष्य तय करें।'
              : 'Take stock of your current workload, clear out unfinished tasks, and pick your top 3 most important goals for the upcoming quarter.')}
          </p>
        </div>

        <!-- 90 Days -->
        <div style="background: #F0FDF4; border: 1.5px solid #BBF7D0; border-radius: 8px; padding: 10px 14px;" class="avoid-break">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <strong style="font-family: 'Cinzel', serif; font-size: 13.5px; color: #166534;">
              ${isHindi ? '2. आगामी 90 दिन: सक्रिय कार्य और प्रगति' : '2. Next 90 Days: Taking Action & Making Progress'}
            </strong>
            <span style="font-size: 11px; font-weight: 700; background: #DCFCE7; color: #166534; padding: 2px 7px; border-radius: 9999px;">
              ${isHindi ? 'सक्रिय कार्य' : 'Taking Action'}
            </span>
          </div>
          <p style="font-size: 12.5px; color: #14532D; line-height: 1.45; margin: 0;">
            ${planHtml(aiPlan.d90, isHindi
              ? 'अपने मुख्य प्रोजेक्ट्स को समय पर पूरा करने पर ध्यान दें, सहयोगियों और वरिष्ठों से अच्छा संपर्क बनाए रखें और एक नया उपयोगी कौशल सीखना शुरू करें।'
              : 'Focus on delivering your main projects on time, stay in good touch with colleagues and mentors, and begin learning one useful new skill.')}
          </p>
        </div>

        <!-- 1 Year -->
        <div style="background: #EFF6FF; border: 1.5px solid #BFDBFE; border-radius: 8px; padding: 10px 14px;" class="avoid-break">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <strong style="font-family: 'Cinzel', serif; font-size: 13.5px; color: #1E40AF;">
              ${isHindi ? '3. आगामी 12 महीने: विकास और नए अवसर' : '3. Next 12 Months: Growth & New Opportunities'}
            </strong>
            <span style="font-size: 11px; font-weight: 700; background: #DBEAFE; color: #1E40AF; padding: 2px 7px; border-radius: 9999px;">
              ${isHindi ? 'विकास' : 'Growth'}
            </span>
          </div>
          <p style="font-size: 12.5px; color: #1E3A8A; line-height: 1.45; margin: 0;">
            ${planHtml(aiPlan.d365, isHindi
              ? 'अपनी उपलब्धियों के बल पर नई जिम्मेदारियां या पदोन्नति की दिशा में कदम बढ़ाएं, व्यवसाय को आगे ले जाएं और अपनी बचत को लगातार मजबूत करें।'
              : 'Build on your achievements to explore a promotion, take on greater responsibilities, or grow your business, while steadily putting money into savings.')}
          </p>
        </div>
      </div>

      <!-- Weekly Review Habit -->
      <div style="background: #F8FAFC; border: 1.5px solid #CBD5E1; border-radius: 8px; padding: 10px 14px;" class="avoid-break">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #1E293B; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('sparkle', 15, '#1E293B')}
          <span>${isHindi ? 'साप्ताहिक 15-मिनट समीक्षा की आदत' : 'A Weekly 15-Minute Check-In Habit'}</span>
        </div>
        <p style="font-size: 12.5px; color: #334155; line-height: 1.45; margin: 0;">
          ${isHindi
            ? 'हर शुक्रवार शाम 15 मिनट निकालकर समीक्षा करें कि इस हफ्ते क्या अच्छा रहा, सोमवार के लिए अपनी 3 मुख्य प्राथमिकताएं तय करें और सप्ताहांत पर तनावमुक्त रहें।'
            : 'Spend 15 minutes every Friday afternoon to look over what went well this week, choose your top 3 priorities for Monday, and let go of unnecessary stress for the weekend.'}
        </p>
      </div>
    `
  });

  // ---------------------------------------------------------
  // Page 11: 11. Closing Guidance & Summary
  // ---------------------------------------------------------
  const page11Header = renderPageHeader(isHindi ? 'समापन' : 'Before you go', orderId);
  const page11Footer = renderPageFooter(reportTitle, 11, 11);

  const closingHtml = renderReportClosingPage({
    seekerName,
    orderId,
    reportTitle,
    greeting: isHindi ? 'सद्भाव एवं निरंतर प्रगति के साथ,' : 'With Sincere Wishes for Your Continued Growth,',
    signoffTeam: 'Team AstroKundli',
    thankYouMessage: isHindi
      ? `प्रिय ${escapeHtml(seekerName)}, AstroKundli पर विश्वास करने के लिए आपका हृदय से धन्यवाद।`
      : `Dear ${escapeHtml(seekerName)}, thank you for choosing AstroKundli.`,
    valueMessage: isHindi
      ? 'हमें पूर्ण विश्वास है कि यह विश्लेषण आपको अपनी स्वाभाविक क्षमताओं को पहचानने, कार्यशैली को अनुकूलित करने और सही समय पर विवेकपूर्ण निर्णय लेने में सहायता करेगा।'
      : 'We hope this report gives you with practical clarity to use your natural working strengths and navigate upcoming timing cycles with confidence.',
    quoteText: isHindi
      ? '"आपकी जन्म कुंडली प्रवृत्तियों और अवसरों की रूपरेखा प्रस्तुत करती है।<br/>आपके निरंतर प्रयास और विवेकपूर्ण निर्णय ही आपकी वास्तविक सफलता का निर्माण करते हैं।"'
      : '"Your birth chart reveals natural tendencies, strengths, and timing cycles.<br/>Your deliberate actions and consistent discipline shape your professional success."',
    wishesMessage: isHindi
      ? 'हम आपकी व्यावसायिक यात्रा में निरंतर सफलता, समृद्धि और संतुष्टि की कामना करते हैं।'
      : 'We wish you steady success and work you find fulfilling in every step of your career journey.',
    crossReportText: isHindi
      ? 'करियर, विवाह, संगतता एवं वार्षिक भविष्यफल मार्गदर्शन के लिए पुनः संपर्क करें'
      : 'Visit us again for personalized guidance on Career, Relationships, Compatibility, and Yearly Forecasts',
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

      <!-- Page 2: 1. Career Overview & Vocational Foundations -->
      <div class="report-paper avoid-break">
        ${page2Header}
        ${page2Content}
        ${page2Footer}
      </div>

      <!-- Page 3: 2. Professional Strengths & Working Style -->
      <div class="report-paper avoid-break">
        ${page3Header}
        ${page3Content}
        ${page3Footer}
      </div>

      <!-- Page 4: 3. Career Growth Areas & Skill Evolution -->
      <div class="report-paper avoid-break">
        ${page4Header}
        ${page4Content}
        ${page4Footer}
      </div>

      <!-- Page 5: 4. Leadership & Decision-Making -->
      <div class="report-paper avoid-break">
        ${page5Header}
        ${page5Content}
        ${page5Footer}
      </div>

      <!-- Page 6: 5. Communication & Workplace Dynamics -->
      <div class="report-paper avoid-break">
        ${page6Header}
        ${page6Content}
        ${page6Footer}
      </div>

      <!-- Page 7: 6. Business, Entrepreneurship & Organizational Alignment -->
      <div class="report-paper avoid-break">
        ${page7Header}
        ${page7Content}
        ${page7Footer}
      </div>

      <!-- Page 8: 7. Career Challenges & Mitigation Strategies -->
      <div class="report-paper avoid-break">
        ${page8Header}
        ${page8Content}
        ${page8Footer}
      </div>

      <!-- Page 9: 8. Current Career Phase & 9. Upcoming Timing -->
      <div class="report-paper avoid-break">
        ${page9Header}
        ${page9Content}
        ${page9Footer}
      </div>

      <!-- Page 10: 10. Practical Career Action Plan -->
      <div class="report-paper avoid-break">
        ${page10Header}
        ${page10Content}
        ${page10Footer}
      </div>

      <!-- Page 11: 11. Closing Guidance & Summary -->
      <div class="report-paper avoid-break">
        ${page11Header}
        ${closingHtml}
        ${page11Footer}
      </div>
    </body>
    </html>
  `;
}
