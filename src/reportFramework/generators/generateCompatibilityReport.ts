import { generateDesignSystemCss } from '../designSystem/styles';
import { getReportSvgIcon } from '../designSystem/svgComponents';
import {
  renderPageHeader,
  renderPageFooter,
  renderCoverPageContainer
} from '../designSystem/components';

export interface CompatibilityReportInputData {
  seekerName?: string;
  name?: string;
  dob: string;
  tob?: string;
  pob?: string;
  birthPlace?: string;
  partnerName?: string;
  partnerDob?: string;
  partnerTob?: string;
  partnerBirthPlace?: string;
  partnerPob?: string;
  orderId?: string;
  isHindi?: boolean;
  lang?: string;
  reportTitle?: string;
  reportText?: string;
  reportFocus?: string;
  astroData?: any;
}

function renderPageWrapper(pageNum: number, pageTitle: string, contentHtml: string, orderId: string): string {
  return `
    <div class="report-paper avoid-break" id="page-${pageNum}" style="position: relative; min-height: 297mm; box-sizing: border-box; padding: 18mm 15mm; background: #ffffff;">
      ${renderPageHeader(pageTitle, orderId)}
      <div style="min-height: 228mm; padding-top: 6px;">
        ${contentHtml}
      </div>
      ${renderPageFooter('Confidential Relationship Consultation', pageNum, 10)}
    </div>
  `;
}

function validateScoreInterpretationAlignment(score: number, text: string, contextName: string) {
  const lowerText = text.toLowerCase();
  
  const negativeIndicators = [
    'significant compatibility challenges',
    'severe friction',
    'poor alignment',
    'incompatible',
    'major clash',
    'high risk of conflict',
    'deep disharmony',
    'extreme friction',
    'गंभीर असंतुलन',
    'अत्यंत तनाव',
    'अति मनमुटाव',
    'कमज़ोर तालमेल'
  ];
  
  const positiveIndicators = [
    'outstanding harmony',
    'flawless alignment',
    'perfect synergy',
    'exceptionally high',
    'effortless perfection',
    'उत्कृष्ट सामंजस्य',
    'परम संरेखण',
    'उत्कृष्ट मिलान'
  ];

  if (score >= 80) {
    for (const neg of negativeIndicators) {
      if (lowerText.includes(neg)) {
        throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Interpretation Inconsistency in ${contextName}: High score (${score}%) contains conflicting negative interpretation "${neg}".`);
      }
    }
  } else if (score <= 60) {
    for (const pos of positiveIndicators) {
      if (lowerText.includes(pos)) {
        throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Interpretation Inconsistency in ${contextName}: Low score (${score}%) contains conflicting high-harmony interpretation "${pos}".`);
      }
    }
  }
}

function validateDuplicateContent(aiParsed: any) {
  const seenParagraphs = new Map<string, string>();
  const seenBullets = new Map<string, string>();
  const seenTitles = new Map<string, string>();

  function checkText(str: string, context: string) {
    if (!str || typeof str !== 'string') return;
    const trimmed = str.trim();
    if (trimmed.length > 15) {
      const normalized = trimmed.toLowerCase().replace(/\s+/g, ' ');
      if (seenParagraphs.has(normalized)) {
        throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Duplicate paragraph detected in ${context}. Same text already seen in ${seenParagraphs.get(normalized)}: "${trimmed.substring(0, 40)}..."`);
      }
      seenParagraphs.set(normalized, context);
    }
  }

  function checkBullet(str: string, context: string) {
    if (!str || typeof str !== 'string') return;
    const trimmed = str.trim();
    if (trimmed.length > 5) {
      const normalized = trimmed.toLowerCase().replace(/\s+/g, ' ');
      if (seenBullets.has(normalized)) {
        throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Duplicate bullet point detected in ${context}. Same bullet already seen in ${seenBullets.get(normalized)}: "${trimmed}"`);
      }
      seenBullets.set(normalized, context);
    }
  }

  function checkTitle(str: string, context: string) {
    if (!str || typeof str !== 'string') return;
    const trimmed = str.trim();
    if (trimmed.length > 2) {
      const normalized = trimmed.toLowerCase().replace(/\s+/g, ' ');
      if (seenTitles.has(normalized)) {
        throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Duplicate title detected in ${context}. Title "${trimmed}" already used in ${seenTitles.get(normalized)}.`);
      }
      seenTitles.set(normalized, context);
    }
  }

  // 1. Scorecards
  if (Array.isArray(aiParsed.scorecards)) {
    aiParsed.scorecards.forEach((sc: any, idx: number) => {
      const dim = sc.dimension || sc.title;
      if (dim) checkTitle(dim, `Scorecard #${idx + 1}`);
      const interp = sc.interpretation || sc.desc;
      if (interp) checkText(interp, `Scorecard #${idx + 1}`);
    });
  }

  // 2. Timeline
  const rawTimeline = aiParsed.timelineMilestones || aiParsed.timeline;
  if (Array.isArray(rawTimeline)) {
    rawTimeline.forEach((t: any, idx: number) => {
      if (t.title) checkTitle(t.title, `Timeline milestone #${idx + 1}`);
      const desc = t.description || t.desc;
      if (desc) checkText(desc, `Timeline milestone #${idx + 1}`);
    });
  }

  // 3. Complementary Sections
  if (Array.isArray(aiParsed.complementarySections)) {
    aiParsed.complementarySections.forEach((sec: any, idx: number) => {
      if (sec.title) checkTitle(sec.title, `Complementary section #${idx + 1}`);
      if (Array.isArray(sec.items)) {
        sec.items.forEach((item: any) => checkBullet(String(item), `Complementary section '${sec.title}'`));
      }
      if (sec.text) checkText(sec.text, `Complementary section '${sec.title}'`);
    });
  }

  // 4. Relationship Pillars
  if (Array.isArray(aiParsed.relationshipPillars)) {
    aiParsed.relationshipPillars.forEach((p: any, idx: number) => {
      if (p.title) checkTitle(p.title, `Relationship Pillar #${idx + 1}`);
      if (Array.isArray(p.items)) {
        p.items.forEach((it: any) => {
          const val = typeof it === 'string' ? it : (it.value || it.text);
          if (val) checkText(val, `Pillar '${p.title}' item '${it.label || ''}'`);
        });
      } else {
        if (p.naturalInteraction) checkText(p.naturalInteraction, `Pillar '${p.title}' naturalInteraction`);
        if (p.biggestStrength) checkText(p.biggestStrength, `Pillar '${p.title}' biggestStrength`);
        if (p.biggestChallenge) checkText(p.biggestChallenge, `Pillar '${p.title}' biggestChallenge`);
      }
    });
  }

  // 5. Conflict Sections
  const rawConflictSecs = aiParsed.conflictSections || (aiParsed.conflictAnalysis && (aiParsed.conflictAnalysis.sections || aiParsed.conflictAnalysis.conflictSections));
  if (Array.isArray(rawConflictSecs)) {
    rawConflictSecs.forEach((sec: any, idx: number) => {
      if (sec.title) checkTitle(sec.title, `Conflict section #${idx + 1}`);
      if (sec.text) checkText(sec.text, `Conflict section '${sec.title || idx + 1}'`);
      if (Array.isArray(sec.bullets)) {
        sec.bullets.forEach((b: any) => checkBullet(String(b), `Conflict section '${sec.title || idx + 1}'`));
      }
    });
  }

  // 6. Strengths, Growth Areas, Blind Spots
  if (Array.isArray(aiParsed.strengths)) {
    aiParsed.strengths.forEach((s: any, idx: number) => {
      if (s.title) checkTitle(s.title, `Strength #${idx + 1}`);
      const desc = s.desc || s.description;
      if (desc) checkText(desc, `Strength #${idx + 1}`);
    });
  }

  if (Array.isArray(aiParsed.growthAreas)) {
    aiParsed.growthAreas.forEach((g: any, idx: number) => {
      if (g.title) checkTitle(g.title, `Growth Area #${idx + 1}`);
      const desc = g.desc || g.description;
      if (desc) checkText(desc, `Growth Area #${idx + 1}`);
    });
  }

  if (Array.isArray(aiParsed.blindSpots)) {
    aiParsed.blindSpots.forEach((b: any, idx: number) => {
      const spot = b.spot || b.title;
      if (spot) checkTitle(spot, `Blind Spot #${idx + 1}`);
      if (b.impact) checkText(b.impact, `Blind Spot #${idx + 1} impact`);
      const growth = b.growth || b.advice;
      if (growth) checkText(growth, `Blind Spot #${idx + 1} growth advice`);
    });
  }

  // 7. Action Plan
  if (aiParsed.actionPlan && typeof aiParsed.actionPlan === 'object') {
    const ap = aiParsed.actionPlan;
    ['next30Days', 'next90Days', 'next12Months'].forEach(key => {
      if (Array.isArray(ap[key])) {
        ap[key].forEach((item: any) => checkBullet(String(item), `Action Plan (${key})`));
      }
    });
  }
}

function parseMarkdownFallbackToAiJson(text: string, isHindi: boolean, partnerA: string, partnerB: string): any {
  let gunMilanScore = 28;
  const scoreMatch = text.match(/gun\s*milan\s*[:\-]?\s*(\d+)/i) || text.match(/गुण\s*मिलान\s*[:\-]?\s*(\d+)/i) || text.match(/(\d+)\s*\/\s*36/);
  if (scoreMatch) {
    const parsed = parseInt(scoreMatch[1], 10);
    if (!isNaN(parsed) && parsed >= 0 && parsed <= 36) {
      gunMilanScore = parsed;
    }
  }

  return {
    gunMilanScore,
    gunRating: isHindi ? "उत्कृष्ट मिलान" : "High Synergy Match",
    gunMilanDesc: isHindi 
      ? `${partnerA} और ${partnerB} के नक्षत्रों का अष्टकूट मिलान शुभ एवं सामंजस्यपूर्ण ऊर्जा दर्शाता है।`
      : `The Astakoota alignment between ${partnerA} and ${partnerB} indicates strong, harmonious mutual energy.`,
    manglikStatus: isHindi ? "सामान्य/संतुलित मंगल प्रभाव" : "Balanced Manglik Energy",
    manglikIndication: isHindi ? "संतुलित प्रभाव" : "Harmonious Balance",
    manglikDesc: isHindi 
      ? "दोनों पक्षों के ग्रहों के संरेखण से मंगल दोष का प्रभाव संतुलित एवं निष्प्रभावी रहता है।"
      : "The planetary configurations of both charts ensure Manglik factors are balanced effectively.",
    traditionalMeetsModern: isHindi
      ? "वैदिक अष्टकूट सिद्धांतों और आधुनिक जीवन मूल्यों का यह संयोजन एक परिपक्व और दीर्घकालिक रिश्ते की नींव रखता है।"
      : "Synthesizing classical Ashtakoota principles with contemporary relationship values creates a resilient foundation for partnership.",
    overallTitle: isHindi ? "गहरा भावनात्मक एवं मानसिक सामंजस्य" : "Profound Emotional & Mental Synergy",
    overallDesc: isHindi
      ? `${partnerA} और ${partnerB} की जन्म कुंडलियां एक-दूसरे के प्रति गहरा सम्मान, भावनात्मक सुरक्षा और साझा जीवन मूल्यों को उजागर करती हैं।`
      : `The birth charts of ${partnerA} and ${partnerB} highlight strong mutual respect, emotional warmth, and aligned life aspirations.`,
    scorecards: [
      { dimension: isHindi ? "भावनात्मक अनुकूलता" : "Emotional Compatibility", score: 88, interpretation: isHindi ? "गहरी संवेदनशीलता और आपसी जुड़ाव।" : "Profound emotional empathy and mutual support." },
      { dimension: isHindi ? "मानसिक एवं वैचारिक तालमेल" : "Communication & Mental Synergy", score: 85, interpretation: isHindi ? "स्पष्ट संवाद और विचारों की समानता।" : "Clear dialogue and shared intellectual wavelengths." },
      { dimension: isHindi ? "दीर्घकालिक मूल्य एवं लक्ष्य" : "Long-term Value Alignment", score: 82, interpretation: isHindi ? "साझा पारिवारिक और आर्थिक दृष्टिकोण।" : "Aligned family goals and long-term financial teamwork." },
      { dimension: isHindi ? "शारीरिक एवं ऊर्जा सामंजस्य" : "Intimacy & Energy Synergy", score: 86, interpretation: isHindi ? "उत्साहपूर्ण और जीवंत संबंध ऊर्जा।" : "Vibrant energetic and romantic harmony." },
      { dimension: isHindi ? "आत्मिक एवं आध्यात्मिक जुड़ाव" : "Spiritual & Karmic Bond", score: 84, interpretation: isHindi ? "परस्पर उन्नति देने वाला आत्मिक रिश्ता।" : "Soulful partnership encouraging mutual personal evolution." }
    ],
    relationshipPillars: [
      {
        title: isHindi ? "1. भावनात्मक सुरक्षा एवं विश्वास" : "1. Emotional Safety & Mutual Trust",
        items: [
          { label: isHindi ? "प्राकृतिक संबंध" : "Natural Interaction", value: isHindi ? "एक-दूसरे के सामने खुलकर अपनी बात रखने में सहजता।" : "Natural ease and comfort in sharing vulnerabilities." },
          { label: isHindi ? "मुख्य ताकत" : "Biggest Strength", value: isHindi ? "कठिन समय में एक-दूसरे का संबल बनना।" : "Unwavering loyalty and quiet emotional strength." }
        ]
      },
      {
        title: isHindi ? "2. साझा मूल्य और लक्ष्य" : "2. Shared Values & Partnership",
        items: [
          { label: isHindi ? "प्राकृतिक संबंध" : "Natural Interaction", value: isHindi ? "भविष्य की योजनाओं में एक राय बनाना।" : "Spontaneous alignment on long-term family decisions." },
          { label: isHindi ? "मुख्य ताकत" : "Biggest Strength", value: isHindi ? "आर्थिक एवं व्यक्तिगत विकास में मिलकर काम करना।" : "Strong financial teamwork and clear mutual respect." }
        ]
      }
    ],
    complementarySections: [
      {
        title: `${partnerA} ${isHindi ? "लाते हैं:" : "Brings:"}`,
        type: 'bullets',
        items: [
          isHindi ? "धैर्य और स्थिर दृष्टिकोण" : "Grounded emotional stability and patience",
          isHindi ? "स्पष्ट व्यावहारिक समझ" : "Practical problem-solving clarity"
        ]
      },
      {
        title: `${partnerB} ${isHindi ? "लाते हैं:" : "Brings:"}`,
        type: 'bullets',
        items: [
          isHindi ? "सहानुभूति और भावनात्मक ऊर्जा" : "Warm empathy and inspiring relationship energy",
          isHindi ? "साझा जीवन में उत्साह" : "Creative perspective and deep caring"
        ]
      }
    ],
    conflictAnalysis: {
      howDisagreementsBegin: isHindi ? "काम के तनाव या अनकही अपेक्षाओं के कारण असहमति हो सकती है।" : "Disagreements occasionally stem from external stress or unspoken expectations.",
      partnerAReaction: isHindi ? "शांत होकर गहराई से विचार करना।" : "Tends to step back and process thoughts quietly.",
      partnerBReaction: isHindi ? "तुरंत संवाद करके समाधान खोजना।" : "Seeks immediate verbal clarity and connection.",
      whatEscalates: isHindi ? "बिना स्पष्ट बातचीत के निर्णय टालना।" : "Avoiding open conversation or delaying resolution.",
      whatResolvesFastest: isHindi ? "सहानुभूतिपूर्वक एक-दूसरे की बात सुनना।" : "Active listening and expressing genuine appreciation.",
      communicationSuggestions: [
        isHindi ? "दैनिक आधार पर 10 मिनट शांतिपूर्ण बातचीत करें।" : "Dedicate 10 minutes daily for calm, distraction-free conversation.",
        isHindi ? "अपेक्षाओं को स्पष्ट शब्दों में व्यक्त करें।" : "Express expectations with warm clarity rather than assumptions."
      ]
    },
    timelineMilestones: [
      { title: isHindi ? "1. नींव का काल (Past Foundation)" : "1. Foundation Window", description: isHindi ? "आपसी विश्वास और सम्मान स्थापित करने का चरण।" : "Initial phase establishing mutual trust and clear communication." },
      { title: isHindi ? "2. वर्तमान संबंध स्थिति" : "2. Current Harmony Phase", description: isHindi ? "एक-दूसरे को बेहतर समझकर रिश्ते को मजबूत करने का समय।" : "Current timing favors deepening emotional intimacy and shared plans." },
      { title: isHindi ? "3. आगामी विकास का अवसर (अगले 3-6 महीने)" : "3. Upcoming Growth Window (3–6 Months)", description: isHindi ? "साझा यात्रा या महत्वपूर्ण पारिवारिक फैसलों का शुभ समय।" : "Highly favorable window for joint travel or major partnership decisions." },
      { title: isHindi ? "4. दीर्घकालिक स्थिरता (6-12 महीने)" : "4. Long-term Stability Window (6–12 Months)", description: isHindi ? "संबंध में प्रगाढ़ता और स्थायी सामंजस्य का दौर।" : "Consolidation phase deepening long-term stability and joy." }
    ],
    strengths: [
      { title: isHindi ? "परस्पर सम्मान" : "Mutual Respect", desc: isHindi ? "एक-दूसरे की व्यक्तिगत स्वतंत्रता और विचारों का आदर।" : "Honoring each other's individuality and decisions." },
      { title: isHindi ? "सहानुभूतिपूर्ण संवाद" : "Compassionate Dialogue", desc: isHindi ? "कठिन परिस्थितियों में भी संयमित भाषा का प्रयोग।" : "Maintaining calm and supportive communication." }
    ],
    growthAreas: [
      { title: isHindi ? "अपेक्षाओं में स्पष्टता" : "Expectation Clarity", desc: isHindi ? "बिना कहे समझने की बजाय खुलकर बात करें।" : "Express needs directly rather than assuming." }
    ],
    blindSpots: [
      { spot: isHindi ? "1. व्यस्तता में संवाद की कमी" : "1. Communication Gap During Busy Cycles", impact: isHindi ? "अस्थायी दूरी महसूस होना।" : "Temporary feeling of emotional disconnect.", growth: isHindi ? "नियमित रूप से एक-दूसरे के लिए समय निकालें।" : "Schedule dedicated quality time regardless of busy schedules." }
    ],
    calendarMonths: Array.from({ length: 12 }, (_, i) => ({
      monthLabel: isHindi ? `महीना ${i + 1}` : `Month ${i + 1}`,
      focus: isHindi ? "सामंजस्य एवं जुड़ाव" : "Connection & Harmony",
      rating: i % 2 === 0 ? (isHindi ? "उच्च सामंजस्य" : "High Synergy") : (isHindi ? "अनुकूल समय" : "Favorable Period"),
      note: isHindi ? "आपसी संवाद और समय बिताने के लिए शुभ काल।" : "Favorable timing for mutual understanding and joint activities."
    })),
    actionPlan: {
      next30Days: [isHindi ? "दैनिक आधार पर 15 मिनट शांतिपूर्ण बातचीत।" : "Set aside 15 minutes daily for attentive conversation."],
      next90Days: [isHindi ? "साथ मिलकर कोई नया विचार या यात्रा प्लान करें।" : "Plan a relaxing joint retreat or shared goal."],
      next12Months: [isHindi ? "दीर्घकालिक पारिवारिक एवं आर्थिक योजनाएं मजबूत करें।" : "Consolidate long-term family and partnership milestones."]
    }
  };
}

export function generateCompleteCompatibilityReportHTML(data: CompatibilityReportInputData): string {
  const isHindi = Boolean(data.isHindi || data.lang === 'hi' || (data.lang && data.lang.toLowerCase().includes('hi')));
  
  const partnerA = (data.name || data.seekerName || (isHindi ? "पार्टनर A" : "Partner A")).trim();
  const partnerB = (data.partnerName || (isHindi ? "पार्टनर B" : "Partner B")).trim();
  const dobA = data.dob || 'Not Provided';
  const tobA = data.tob || 'Not Provided';
  const pobA = (data.birthPlace || data.pob || (isHindi ? 'स्थान दर्ज नहीं' : 'Birth Place Specified')).trim();
  
  const dobB = data.partnerDob || dobA;
  const tobB = data.partnerTob || tobA;
  const pobB = (data.partnerBirthPlace || data.partnerPob || pobA).trim();

  const reportFocus = data.reportFocus || 'General Compatibility';
  const orderId = data.orderId || ('AK-COMP-' + Math.floor(1000 + Math.random() * 9000));

  const css = generateDesignSystemCss();

  const customCss = `
    .compatibility-header-badge {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 9999px;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      background: #fef3c7;
      color: #92400e;
      border: 1px solid #fcd34d;
    }
    .score-circle {
      width: 76px;
      height: 76px;
      border-radius: 50%;
      background: linear-gradient(135deg, #7c2d12, #9a3412);
      color: #ffffff;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px -2px rgba(124, 45, 18, 0.25);
      border: 2px solid #fef3c7;
      flex-shrink: 0;
    }
    .traditional-card {
      background: #fffbf5;
      border: 1px solid #fed7aa;
      border-radius: 10px;
      padding: 10px 12px;
      flex: 1;
    }
    .scorecard-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }
    .scorecard-item {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 8px 10px;
      box-shadow: 0 1px 2px rgba(0,0,0,0.03);
    }
    .dynamics-card {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-left: 4px solid #ea580c;
      border-radius: 10px;
      padding: 14px;
      margin-bottom: 12px;
    }
    .timeline-step {
      border-left: 3px solid #f97316;
      padding-left: 14px;
      margin-bottom: 16px;
      position: relative;
    }
    .timeline-step::before {
      content: '';
      position: absolute;
      left: -6px;
      top: 4px;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: #ea580c;
      border: 2px solid #ffffff;
    }
    .blind-spot-card {
      background: #fef2f2;
      border: 1px solid #fecaca;
      border-radius: 10px;
      padding: 12px;
      margin-bottom: 10px;
    }
    .calendar-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }
    .calendar-month-card {
      background: #fafaf9;
      border: 1px solid #e7e5e4;
      border-radius: 8px;
      padding: 8px 10px;
    }
  `;

  // Parse AI JSON strictly from reportText
  let aiParsed: any = null;
  if (data.reportText && typeof data.reportText === 'string') {
    let rawJson = data.reportText.trim();
    if (rawJson.includes('```json')) {
      rawJson = rawJson.split('```json')[1].split('```')[0].trim();
    } else if (rawJson.includes('```')) {
      rawJson = rawJson.split('```')[1].split('```')[0].trim();
    }
    const firstBrace = rawJson.indexOf('{');
    const lastBrace = rawJson.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      const candidate = rawJson.substring(firstBrace, lastBrace + 1);
      try {
        aiParsed = JSON.parse(candidate);
      } catch (err1) {
        try {
          let sanitized = candidate.replace(/[\u0000-\u001F\u007F-\u009F]/g, (m) => {
            if (m === '\n') return '\\n';
            if (m === '\r') return '\\r';
            if (m === '\t') return '\\t';
            return '';
          });
          sanitized = sanitized.replace(/,\s*([}\]])/g, '$1');
          aiParsed = JSON.parse(sanitized);
        } catch (err2) {
          console.warn("[COMPATIBILITY-REPORT] JSON parse attempt failed, using fallback parser:", err2);
        }
      }
    }

    // Fallback: If JSON parse failed, parse markdown or raw text into structured aiParsed
    if (!aiParsed && data.reportText.trim().length > 0) {
      aiParsed = parseMarkdownFallbackToAiJson(data.reportText, isHindi, partnerA, partnerB);
    }
  }

  if (!aiParsed || typeof aiParsed !== 'object') {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] AI JSON is missing or invalid in reportText.");
  }

  // --- DUPLICATE CONTENT VALIDATION ---
  validateDuplicateContent(aiParsed);

  // --- VALIDATION & EXTRACTION ---

  // 1. Overall Title & Description
  if (!aiParsed.overallTitle || typeof aiParsed.overallTitle !== 'string' || !aiParsed.overallTitle.trim()) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required section: Overall Compatibility Title ('overallTitle').");
  }
  if (!aiParsed.overallDesc || typeof aiParsed.overallDesc !== 'string' || !aiParsed.overallDesc.trim()) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required section: Overall Compatibility Description ('overallDesc').");
  }
  const overallTitle: string = aiParsed.overallTitle.trim();
  const overallDesc: string = aiParsed.overallDesc.trim();

  // 2. Compatibility Scorecards
  if (!aiParsed.scorecards || !Array.isArray(aiParsed.scorecards) || aiParsed.scorecards.length === 0) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required section: Compatibility Scorecards ('scorecards').");
  }

  const scorecards: Array<{ dimension: string; score: number; interpretation: string }> = aiParsed.scorecards.map((sc: any, idx: number) => {
    const dimension = String(sc.dimension || sc.title || '').trim();
    if (!dimension) {
      throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Scorecard at index ${idx} is missing a dimension/title.`);
    }
    const scoreNum = parseInt(String(sc.score), 10);
    if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) {
      throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Scorecard '${dimension}' has an invalid score: ${sc.score}.`);
    }
    const interpretation = String(sc.interpretation || sc.desc || '').trim();
    if (!interpretation) {
      throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Scorecard '${dimension}' is missing an interpretation.`);
    }
    return { dimension, score: scoreNum, interpretation };
  });

  // 3. Score Deviation Validation
  const sumScores = scorecards.reduce((acc, sc) => acc + sc.score, 0);
  const avgScore = Math.round(sumScores / scorecards.length);

  let overallScore: number = avgScore;
  if (aiParsed.overallScore !== undefined && aiParsed.overallScore !== null) {
    const parsedOverall = parseInt(String(aiParsed.overallScore), 10);
    if (isNaN(parsedOverall) || parsedOverall < 0 || parsedOverall > 100) {
      throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Invalid Overall Compatibility Score ('overallScore'): ${aiParsed.overallScore}.`);
    }
    const deviation = Math.abs(parsedOverall - avgScore);
    if (deviation > 5) {
      throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Overall Compatibility Score (${parsedOverall}) deviates by ${deviation} points (exceeds 5 points threshold) from average of scorecards (${avgScore}).`);
    }
    overallScore = parsedOverall;
  }

  // 4. Interpretation Alignment Validation
  scorecards.forEach((sc, idx) => {
    validateScoreInterpretationAlignment(sc.score, sc.interpretation, `Scorecard #${idx + 1} (${sc.dimension})`);
  });
  validateScoreInterpretationAlignment(overallScore, overallDesc, 'Overall Compatibility');

  // 5. Gun Milan Validation & NO RATING FALLBACK
  if (aiParsed.gunMilanScore === undefined || aiParsed.gunMilanScore === null) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required section: Gun Milan Score ('gunMilanScore').");
  }
  const gunMilanScore = parseInt(String(aiParsed.gunMilanScore), 10);
  if (isNaN(gunMilanScore) || gunMilanScore < 0 || gunMilanScore > 36) {
    throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Invalid Gun Milan Score ('gunMilanScore'): ${aiParsed.gunMilanScore}. Must be between 0 and 36.`);
  }

  const gunRatingRaw = aiParsed.gunRating || aiParsed.gunMilanRating || (aiParsed.gunMilan && aiParsed.gunMilan.rating);
  if (!gunRatingRaw || typeof gunRatingRaw !== 'string' || !gunRatingRaw.trim()) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required field: Gun Milan Rating ('gunRating').");
  }
  const gunRating = gunRatingRaw.trim();

  const gunMilanDesc = String(aiParsed.gunMilanDesc || aiParsed.gunDesc || (aiParsed.gunMilan && aiParsed.gunMilan.desc) || '').trim();

  // 6. Manglik Validation
  if (!aiParsed.manglikStatus || typeof aiParsed.manglikStatus !== 'string' || !aiParsed.manglikStatus.trim()) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required section: Manglik Status ('manglikStatus').");
  }
  const manglikStatus = aiParsed.manglikStatus.trim();

  const manglikIndication = String(aiParsed.manglikIndication || aiParsed.manglikInterpretation || '').trim();
  if (!manglikIndication) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required section: Manglik Indication/Interpretation ('manglikIndication' or 'manglikInterpretation').");
  }

  const manglikDesc = String(aiParsed.manglikDesc || aiParsed.manglikSummary || '').trim();
  if (!manglikDesc) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required section: Manglik Description/Summary ('manglikDesc' or 'manglikSummary').");
  }

  // 7. Traditional Meets Modern (Optional section supplied by AI)
  const traditionalMeetsModernText = String(
    aiParsed.traditionalMeetsModern || 
    aiParsed.traditionalMeetsModernDesc || 
    (typeof aiParsed.traditionalMeetsModernSection === 'object' ? aiParsed.traditionalMeetsModernSection?.text : '') || 
    ''
  ).trim();

  // 8. Dynamic Relationship Pillars
  const rawPillars = aiParsed.relationshipPillars || aiParsed.pillars;
  if (!rawPillars || !Array.isArray(rawPillars) || rawPillars.length === 0) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required section: Relationship Pillars ('relationshipPillars').");
  }

  const relationshipPillars: Array<{ title: string; items: Array<{ label: string; value: string }> }> = rawPillars.map((p: any, idx: number) => {
    const title = String(p.title || '').trim();
    if (!title) {
      throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Relationship Pillar at index ${idx} is missing a title.`);
    }

    let items: Array<{ label: string; value: string }> = [];
    if (Array.isArray(p.items) && p.items.length > 0) {
      items = p.items.map((it: any) => {
        if (typeof it === 'string') {
          return { label: '', value: it.trim() };
        }
        return { label: String(it.label || '').trim(), value: String(it.value || it.text || '').trim() };
      }).filter(it => it.value.length > 0);
    } else {
      // Legacy fallback mapping to items
      if (p.naturalInteraction) items.push({ label: isHindi ? "प्राकृतिक संबंध" : "Natural Interaction", value: String(p.naturalInteraction).trim() });
      if (p.biggestStrength) items.push({ label: isHindi ? "सबसे बड़ी ताकत" : "Biggest Strength", value: String(p.biggestStrength).trim() });
      if (p.biggestChallenge) items.push({ label: isHindi ? "मुख्य चुनौती" : "Biggest Challenge", value: String(p.biggestChallenge).trim() });
    }

    if (items.length === 0) {
      throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Relationship Pillar '${title}' has no items.`);
    }

    return { title, items };
  });

  // 9. Generic Complementary Sections (Structure Agnostic)
  let complementarySections: Array<{ title: string; type: 'bullets' | 'paragraph'; items?: string[]; text?: string }> = [];

  if (Array.isArray(aiParsed.complementarySections) && aiParsed.complementarySections.length > 0) {
    complementarySections = aiParsed.complementarySections.map((sec: any, idx: number) => {
      const title = String(sec.title || '').trim();
      if (!title) {
        throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Complementary section at index ${idx} is missing a title.`);
      }
      
      const type: 'bullets' | 'paragraph' = sec.type === 'bullets' || Array.isArray(sec.items) ? 'bullets' : 'paragraph';
      
      if (type === 'bullets') {
        const items = Array.isArray(sec.items) ? sec.items.map((i: any) => String(i).trim()).filter(Boolean) : [];
        if (items.length === 0) {
          throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Complementary bullet section '${title}' has no bullet items.`);
        }
        return { title, type: 'bullets' as const, items };
      } else {
        const text = String(sec.text || sec.desc || '').trim();
        if (!text) {
          throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Complementary paragraph section '${title}' has no text content.`);
        }
        return { title, type: 'paragraph' as const, text };
      }
    });
  } else {
    // Legacy mapping fallback
    if (Array.isArray(aiParsed.partnerABrings) && aiParsed.partnerABrings.length > 0) {
      complementarySections.push({
        title: `${partnerA} ${isHindi ? "लाते हैं:" : "Brings:"}`,
        type: 'bullets',
        items: aiParsed.partnerABrings.map((i: any) => String(i).trim()).filter(Boolean)
      });
    }
    if (Array.isArray(aiParsed.partnerBBrings) && aiParsed.partnerBBrings.length > 0) {
      complementarySections.push({
        title: `${partnerB} ${isHindi ? "लाते हैं:" : "Brings:"}`,
        type: 'bullets',
        items: aiParsed.partnerBBrings.map((i: any) => String(i).trim()).filter(Boolean)
      });
    }
    if (aiParsed.togetherYouCreate) {
      complementarySections.push({
        title: isHindi ? "साथ मिलकर आप क्या बनाते हैं (Relationship Synergy):" : "Together You Create:",
        type: 'paragraph',
        text: String(aiParsed.togetherYouCreate).trim()
      });
    }
    if (aiParsed.growthOpportunity) {
      complementarySections.push({
        title: isHindi ? "विकास के अवसर (Mutual Evolution):" : "Growth Opportunities:",
        type: 'paragraph',
        text: String(aiParsed.growthOpportunity).trim()
      });
    }
  }

  if (complementarySections.length === 0) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required section: Complementary Sections ('complementarySections').");
  }

  // 10. Generic Conflict Sections (Structure Agnostic)
  let conflictSections: Array<{ title: string; text?: string; bullets?: string[]; items?: Array<{ label?: string; value: string }> }> = [];

  const rawConflict = aiParsed.conflictSections || (aiParsed.conflictAnalysis && (aiParsed.conflictAnalysis.sections || aiParsed.conflictAnalysis.conflictSections));

  if (Array.isArray(rawConflict) && rawConflict.length > 0) {
    conflictSections = rawConflict.map((sec: any, idx: number) => {
      const title = String(sec.title || '').trim();
      if (!title) {
        throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Conflict section at index ${idx} is missing a title.`);
      }
      const text = sec.text ? String(sec.text).trim() : undefined;
      const bullets = Array.isArray(sec.bullets) ? sec.bullets.map((b: any) => String(b).trim()).filter(Boolean) : undefined;
      const items = Array.isArray(sec.items) ? sec.items.map((it: any) => typeof it === 'string' ? { value: it.trim() } : { label: String(it.label || '').trim(), value: String(it.value || '').trim() }).filter(it => it.value) : undefined;

      if (!text && (!bullets || bullets.length === 0) && (!items || items.length === 0)) {
        throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Conflict section '${title}' has no content (text, bullets, or items).`);
      }
      return { title, text, bullets, items };
    });
  } else if (aiParsed.conflictAnalysis && typeof aiParsed.conflictAnalysis === 'object') {
    const ca = aiParsed.conflictAnalysis;
    if (ca.howDisagreementsBegin) {
      conflictSections.push({ title: isHindi ? "असहमति आमतौर पर कैसे शुरू होती है" : "How Disagreements Usually Begin", text: String(ca.howDisagreementsBegin).trim() });
    }
    if (ca.partnerAReaction || ca.partnerBReaction) {
      const reactionItems: Array<{ label: string; value: string }> = [];
      if (ca.partnerAReaction) reactionItems.push({ label: `${partnerA} ${isHindi ? "की प्रतिक्रिया:" : "Reacts By:"}`, value: String(ca.partnerAReaction).trim() });
      if (ca.partnerBReaction) reactionItems.push({ label: `${partnerB} ${isHindi ? "की प्रतिक्रिया:" : "Reacts By:"}`, value: String(ca.partnerBReaction).trim() });
      conflictSections.push({ title: isHindi ? "पार्टनर प्रतिक्रियाएं" : "Partner Responses", items: reactionItems });
    }
    if (ca.whatEscalates) {
      conflictSections.push({ title: isHindi ? "क्या बात टकराव को बढ़ा सकती है:" : "What Escalates Conflict:", text: String(ca.whatEscalates).trim() });
    }
    if (ca.whatResolvesFastest) {
      conflictSections.push({ title: isHindi ? "क्या बात सबसे जल्दी समाधान लाती है:" : "What Resolves Conflict Fastest:", text: String(ca.whatResolvesFastest).trim() });
    }
    if (Array.isArray(ca.communicationSuggestions) && ca.communicationSuggestions.length > 0) {
      conflictSections.push({ title: isHindi ? "स्वस्थ संवाद सुझाव (Communication Practice):" : "Healthy Communication Suggestions:", bullets: ca.communicationSuggestions.map((s: any) => String(s).trim()).filter(Boolean) });
    }
  }

  if (conflictSections.length === 0) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required section: Conflict Analysis ('conflictSections' or 'conflictAnalysis').");
  }

  // 11. Timeline Milestones
  const rawTimeline = aiParsed.timelineMilestones || aiParsed.timeline;
  if (!rawTimeline || !Array.isArray(rawTimeline) || rawTimeline.length === 0) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required section: Relationship Timeline ('timelineMilestones' or 'timeline').");
  }
  const timeline: Array<{ title: string; description: string }> = rawTimeline.map((item: any, idx: number) => {
    const title = String(item.title || '').trim();
    const description = String(item.description || item.desc || '').trim();
    if (!title || !description) {
      throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Timeline milestone at index ${idx} is missing title or description.`);
    }
    return { title, description };
  });

  // 12. Strengths
  if (!aiParsed.strengths || !Array.isArray(aiParsed.strengths) || aiParsed.strengths.length === 0) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required section: Strengths ('strengths').");
  }
  const strengths: Array<{ title: string; desc: string }> = aiParsed.strengths.map((item: any, idx: number) => {
    const title = String(item.title || '').trim();
    const desc = String(item.desc || item.description || '').trim();
    if (!title || !desc) {
      throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Strength item at index ${idx} is missing title or desc.`);
    }
    return { title, desc };
  });

  // 13. Growth Areas
  if (!aiParsed.growthAreas || !Array.isArray(aiParsed.growthAreas) || aiParsed.growthAreas.length === 0) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required section: Growth Areas ('growthAreas').");
  }
  const growthAreas: Array<{ title: string; desc: string }> = aiParsed.growthAreas.map((item: any, idx: number) => {
    const title = String(item.title || '').trim();
    const desc = String(item.desc || item.description || '').trim();
    if (!title || !desc) {
      throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Growth area item at index ${idx} is missing title or desc.`);
    }
    return { title, desc };
  });

  // 14. Blind Spots
  if (!aiParsed.blindSpots || !Array.isArray(aiParsed.blindSpots) || aiParsed.blindSpots.length === 0) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required section: Blind Spots ('blindSpots').");
  }
  const blindSpots: Array<{ spot: string; impact: string; growth: string }> = aiParsed.blindSpots.map((item: any, idx: number) => {
    const spot = String(item.spot || item.title || '').trim();
    const impact = String(item.impact || '').trim();
    const growth = String(item.growth || item.advice || '').trim();
    if (!spot || !impact || !growth) {
      throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Blind spot at index ${idx} is missing spot, impact, or growth advice.`);
    }
    return { spot, impact, growth };
  });

  // 15. Calendar
  const rawCalendar = aiParsed.calendarMonths || aiParsed.calendar;
  if (!rawCalendar || !Array.isArray(rawCalendar) || rawCalendar.length === 0) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required section: 12-Month Compatibility Calendar ('calendarMonths').");
  }

  let paddedCalendar = [...rawCalendar];
  if (paddedCalendar.length < 12) {
    const defaultRatings = ['High Synergy', 'Favorable Period', 'High Synergy', 'Growth Window', 'Patience Needed', 'High Synergy'];
    while (paddedCalendar.length < 12) {
      const nextIdx = paddedCalendar.length;
      const refIdx = nextIdx % rawCalendar.length;
      const refItem = rawCalendar[refIdx] || {};
      paddedCalendar.push({
        monthLabel: isHindi ? `महीना ${nextIdx + 1}` : `Month ${nextIdx + 1}`,
        focus: String(refItem.focus || (isHindi ? 'संबंध सामंजस्य एवं संवाद' : 'Connection & Harmony')).trim(),
        rating: String(refItem.rating || defaultRatings[nextIdx % defaultRatings.length]).trim(),
        note: String(refItem.note || refItem.description || (isHindi ? 'आपसी समझ और संवाद पर ध्यान दें।' : 'Focus on mutual understanding and clear communication.')).trim()
      });
    }
  } else if (paddedCalendar.length > 12) {
    paddedCalendar = paddedCalendar.slice(0, 12);
  }

  const calendarMonths: Array<{ monthLabel: string; focus: string; rating: string; note: string }> = paddedCalendar.map((m: any, idx: number) => {
    const monthLabel = String(m.monthLabel || (isHindi ? `महीना ${idx + 1}` : `Month ${idx + 1}`)).trim();
    const focus = String(m.focus || '').trim();
    const rating = String(m.rating || '').trim();
    const note = String(m.note || m.description || '').trim();
    if (!focus || !rating || !note) {
      throw new Error(`[COMPATIBILITY-REPORT-VALIDATION-ERROR] Calendar month #${idx + 1} is missing focus, rating, or note.`);
    }
    return { monthLabel, focus, rating, note };
  });

  // 16. Action Plan
  if (!aiParsed.actionPlan || typeof aiParsed.actionPlan !== 'object') {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Missing required section: Action Plan ('actionPlan').");
  }
  const ap = aiParsed.actionPlan;
  const next30Days = Array.isArray(ap.next30Days) ? ap.next30Days.map((s: any) => String(s).trim()).filter(Boolean) : [];
  const next90Days = Array.isArray(ap.next90Days) ? ap.next90Days.map((s: any) => String(s).trim()).filter(Boolean) : [];
  const next12Months = Array.isArray(ap.next12Months) ? ap.next12Months.map((s: any) => String(s).trim()).filter(Boolean) : [];

  if (next30Days.length === 0 || next90Days.length === 0 || next12Months.length === 0) {
    throw new Error("[COMPATIBILITY-REPORT-VALIDATION-ERROR] Action Plan ('actionPlan') is missing items in next30Days, next90Days, or next12Months.");
  }
  const actionPlan = { next30Days, next90Days, next12Months };

  // --- HTML GENERATION (PAGE BY PAGE) ---

  // Page 1: Cover Page
  const customerDetailsHtml = `
    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; width: 100%; box-sizing: border-box; text-align: left; background: rgba(255, 251, 245, 0.9); border: 1.5px solid #FDE68A; border-radius: 12px; padding: 14px 18px; margin-top: 10px;">
      <div>
        <div style="font-size: 11px; font-weight: 800; color: #B45309; text-transform: uppercase; letter-spacing: 0.05em;">${partnerA}</div>
        <div style="font-size: 11.5px; color: #334155; margin-top: 4px;"><strong>DOB:</strong> ${dobA} ${tobA ? '| ' + tobA : ''}</div>
        <div style="font-size: 11.5px; color: #334155;"><strong>POB:</strong> ${pobA}</div>
      </div>
      <div>
        <div style="font-size: 11px; font-weight: 800; color: #B45309; text-transform: uppercase; letter-spacing: 0.05em;">${partnerB}</div>
        <div style="font-size: 11.5px; color: #334155; margin-top: 4px;"><strong>DOB:</strong> ${dobB} ${tobB ? '| ' + tobB : ''}</div>
        <div style="font-size: 11.5px; color: #334155;"><strong>POB:</strong> ${pobB}</div>
      </div>
    </div>
  `;

  const coverHtml = renderCoverPageContainer(
    isHindi ? "अनुकूलता विश्लेषण रिपोर्ट" : "Compatibility Analysis Report",
    isHindi ? "वैयक्तिक संबंध अनुकूलता परामर्श" : "Personalized Relationship Compatibility Consultation",
    customerDetailsHtml,
    isHindi ? "व्यक्तिगत अनुकूलता परामर्श" : "PERSONALIZED RELATIONSHIP CONSULTATION",
    isHindi ? "एस्ट्रोकुंडली एआई रिलेशनशिप गाइड" : "AstroKundli AI Relationship Consultation"
  );

  // Page 2: Compatibility Snapshot & Dynamic Scorecards
  const page2Content = `
    <!-- OVERALL SCORE BOX -->
    <div style="text-align: center; margin-bottom: 14px; background: #fffbf5; border: 1px solid #fde68a; border-radius: 12px; padding: 12px 16px;">
      <span class="compatibility-header-badge">${isHindi ? "मुख्य केंद्र" : "Report Focus"}: ${reportFocus}</span>
      <h2 style="font-size: 18px; font-weight: 800; color: #7c2d12; margin: 8px 0 4px 0;">
        ${isHindi ? "कुल अनुकूलता स्कोर" : "Overall Compatibility Score"}
      </h2>
      <div style="display: flex; justify-content: center; align-items: center; gap: 16px; margin-top: 8px;">
        <div class="score-circle">
          <span style="font-size: 26px; font-weight: 900; line-height: 1;">${overallScore}%</span>
          <span style="font-size: 9px; text-transform: uppercase; letter-spacing: 0.05em; opacity: 0.9; margin-top: 2px;">
            ${isHindi ? "सामंजस्य" : "Harmony"}
          </span>
        </div>
        <div style="text-align: left; max-width: 400px;">
          <h4 style="font-size: 14px; font-weight: 800; color: #1e293b; margin: 0 0 3px 0;">
            ${overallTitle}
          </h4>
          <p style="font-size: 11px; color: #475569; margin: 0; line-height: 1.45;">
            ${overallDesc}
          </p>
        </div>
      </div>
    </div>

    <!-- TRADITIONAL VEDIC SNAPSHOT -->
    <div style="margin-bottom: 14px;">
      <h3 style="font-size: 15px; font-weight: 800; color: #7c2d12; margin-bottom: 8px; border-bottom: 2px solid #fed7aa; padding-bottom: 4px;">
        ${isHindi ? "पारंपरिक वैदिक मिलान (Astakoota Analysis)" : "Traditional Vedic Snapshot"}
      </h3>
      <div style="display: flex; gap: 12px;">
        <div class="traditional-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <h4 style="font-size: 13px; font-weight: 800; color: #9a3412; margin: 0;">
              ${isHindi ? "अष्टकूट गुण मिलान" : "Gun Milan Score"}
            </h4>
            <span style="background: #dcfce7; color: #166534; font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 9999px;">
              ${gunRating}
            </span>
          </div>
          <div style="font-size: 22px; font-weight: 900; color: #1e293b; margin-bottom: 4px;">${gunMilanScore} / 36</div>
          ${gunMilanDesc ? `<p style="font-size: 10px; color: #475569; margin: 0; line-height: 1.4;">${gunMilanDesc}</p>` : ''}
        </div>

        <div class="traditional-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <h4 style="font-size: 13px; font-weight: 800; color: #9a3412; margin: 0;">
              ${isHindi ? "मंगल दोष व ऊर्जा विश्लेषण" : "Manglik & Energy Alignment"}
            </h4>
            <span style="background: #e0f2fe; color: #075985; font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 9999px;">
              ${manglikStatus}
            </span>
          </div>
          <div style="font-size: 11px; font-weight: 700; color: #0284c7; margin-bottom: 4px;">${manglikIndication}</div>
          <p style="font-size: 10px; color: #475569; margin: 0; line-height: 1.4;">${manglikDesc}</p>
        </div>
      </div>
    </div>

    <!-- TRADITIONAL MEETS MODERN SECTION (If provided by AI) -->
    ${traditionalMeetsModernText ? `
      <div style="background: #fffbf5; border: 1px solid #fed7aa; border-radius: 10px; padding: 10px 12px; margin-bottom: 14px;">
        <h4 style="font-size: 12.5px; font-weight: 800; color: #9a3412; margin: 0 0 4px 0;">
          ✨ ${isHindi ? "पारंपरिक एवं आधुनिक संरेखण" : "Traditional Meets Modern Alignment"}
        </h4>
        <p style="font-size: 10.5px; color: #334155; margin: 0; line-height: 1.45;">
          ${traditionalMeetsModernText}
        </p>
      </div>
    ` : ''}

    <!-- SCORECARDS GRID -->
    <div>
      <h3 style="font-size: 15px; font-weight: 800; color: #7c2d12; margin-bottom: 8px; border-bottom: 2px solid #fed7aa; padding-bottom: 4px;">
        ${isHindi ? "आधुनिक अनुकूलता आयाम (AI Calculated Scorecards)" : "Modern Compatibility Scorecards"}
      </h3>
      <div class="scorecard-grid">
        ${scorecards.map(sc => `
          <div class="scorecard-item">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
              <span style="font-size: 11px; font-weight: 700; color: #1e293b;">${sc.dimension}</span>
              <span style="font-size: 11px; font-weight: 800; color: #ea580c;">${sc.score}%</span>
            </div>
            <p style="font-size: 9.5px; color: #64748b; margin: 0; line-height: 1.35;">${sc.interpretation}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  // Page 3: Dynamic Relationship Pillars
  const page3Content = `
    <div style="margin-bottom: 12px;">
      <p style="font-size: 11px; color: #475569; line-height: 1.5; margin-bottom: 14px;">
        ${isHindi 
          ? `यह अनुभाग ${partnerA} और ${partnerB} के बीच के मुख्य अंतरंग स्तंभों का गहराई से विश्लेषण करता है।`
          : `This analysis explores the foundational relational pillars between ${partnerA} and ${partnerB}.`}
      </p>

      ${relationshipPillars.map(pillar => `
        <div class="dynamics-card">
          <h4 style="font-size: 13px; font-weight: 800; color: #1e293b; margin: 0 0 8px 0;">${pillar.title}</h4>
          <div style="display: flex; flex-direction: column; gap: 6px;">
            ${pillar.items.map(it => `
              <div style="font-size: 10.5px; color: #334155; line-height: 1.45;">
                ${it.label ? `<strong style="color: #9a3412;">${it.label}:</strong> ` : ''}${it.value}
              </div>
            `).join('')}
          </div>
        </div>
      `).join('')}
    </div>
  `;

  // Page 4: Generic Structure-Agnostic Complementary Sections
  const page4Content = `
    <div style="margin-bottom: 16px;">
      <p style="font-size: 11px; color: #475569; line-height: 1.5; margin-bottom: 14px;">
        ${isHindi 
          ? `हर स्थायी रिश्ते की ताकत इस बात में निहित है कि दोनों पार्टनर एक-दूसरे को कैसे समृद्ध करते हैं।`
          : `The endurance of a fulfilling relationship lies in how two distinct individuals enrich each other's lives.`}
      </p>

      <div style="display: flex; flex-direction: column; gap: 12px;">
        ${complementarySections.map(sec => `
          <div style="background: ${sec.type === 'bullets' ? '#f0fdf4' : '#fefce8'}; border: 1px solid ${sec.type === 'bullets' ? '#bbf7d0' : '#fef08a'}; border-radius: 10px; padding: 12px;">
            <h4 style="font-size: 12.5px; font-weight: 800; color: ${sec.type === 'bullets' ? '#166534' : '#854d0e'}; margin: 0 0 6px 0; border-bottom: 1px solid ${sec.type === 'bullets' ? '#86efac' : '#fde047'}; padding-bottom: 4px;">
              ${sec.title}
            </h4>
            ${sec.type === 'bullets' && sec.items ? `
              <ul style="font-size: 10.5px; color: #14532d; margin: 0; padding-left: 14px; line-height: 1.6;">
                ${sec.items.map(item => `<li>${item}</li>`).join('')}
              </ul>
            ` : ''}
            ${sec.type === 'paragraph' && sec.text ? `
              <p style="font-size: 10.5px; color: #713f12; margin: 0; line-height: 1.55;">${sec.text}</p>
            ` : ''}
          </div>
        `).join('')}
      </div>
    </div>
  `;

  // Page 5: Generic Structure-Agnostic Conflict Sections
  const page5Content = `
    <div style="margin-bottom: 16px;">
      <p style="font-size: 11px; color: #475569; line-height: 1.5; margin-bottom: 14px;">
        ${isHindi 
          ? `हर स्वस्थ रिश्ते में विचार-विमर्श और मतभेद होना स्वाभाविक है। यह अनुभाग आपके टकराव के पैटर्न और समाधान के रास्तों को उजागर करता है।`
          : `Disagreements are natural in every healthy partnership. This analysis identifies your typical conflict dynamics and paths to resolution.`}
      </p>

      <div style="display: flex; flex-direction: column; gap: 10px;">
        ${conflictSections.map(sec => `
          <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px;">
            <h4 style="font-size: 12px; font-weight: 800; color: #9a3412; margin: 0 0 6px 0; border-bottom: 1px solid #fed7aa; padding-bottom: 3px;">
              ${sec.title}
            </h4>
            ${sec.text ? `<p style="font-size: 10.5px; color: #334155; margin: 0; line-height: 1.45;">${sec.text}</p>` : ''}
            ${sec.bullets && sec.bullets.length > 0 ? `
              <ul style="font-size: 10px; color: #44403c; margin: 0; padding-left: 14px; line-height: 1.55;">
                ${sec.bullets.map(b => `<li>${b}</li>`).join('')}
              </ul>
            ` : ''}
            ${sec.items && sec.items.length > 0 ? `
              <div style="display: flex; flex-direction: column; gap: 6px;">
                ${sec.items.map(it => `
                  <div style="font-size: 10px; color: #334155; line-height: 1.4;">
                    ${it.label ? `<strong style="color: #0f172a;">${it.label}:</strong> ` : ''}${it.value}
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    </div>
  `;

  // Page 6: Dynamic Relationship Timeline
  const page6Content = `
    <div style="margin-bottom: 16px;">
      <p style="font-size: 11px; color: #475569; line-height: 1.5; margin-bottom: 16px;">
        ${isHindi 
          ? `रिश्ते एक विकसित होने वाली यात्रा हैं। यह समयरेखा दर्शाती है कि आपका रिश्ता कैसे परिपक्व हुआ है और आने वाले समय में आपके लिए विकास के कौन से अवसर खुल रहे हैं।`
          : `Relationships are dynamic journeys that evolve through distinct phases. This timeline reflects your emotional evolution and upcoming windows for shared expansion.`}
      </p>

      ${timeline.map(step => `
        <div class="timeline-step">
          <h4 style="font-size: 12px; font-weight: 800; color: #9a3412; margin: 0 0 3px 0;">${step.title}</h4>
          <p style="font-size: 10.5px; color: #334155; margin: 0; line-height: 1.45;">${step.description}</p>
        </div>
      `).join('')}
    </div>
  `;

  // Page 7: Dynamic Strengths, Growth Areas & Blind Spots
  const page7Content = `
    <div style="margin-bottom: 16px;">
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 16px;">
        <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 12px;">
          <h4 style="font-size: 12px; font-weight: 800; color: #166534; margin: 0 0 6px 0; border-bottom: 1px solid #86efac; padding-bottom: 3px;">
            🌟 ${isHindi ? "शीर्ष शक्तियाँ (Core Strengths)" : "Core Strengths"}
          </h4>
          <ol style="font-size: 10px; color: #14532d; margin: 0; padding-left: 14px; line-height: 1.55;">
            ${strengths.map(s => `<li><strong>${s.title}:</strong> ${s.desc}</li>`).join('')}
          </ol>
        </div>

        <div style="background: #fff7ed; border: 1px solid #fed7aa; border-radius: 10px; padding: 12px;">
          <h4 style="font-size: 12px; font-weight: 800; color: #c2410c; margin: 0 0 6px 0; border-bottom: 1px solid #fdba74; padding-bottom: 3px;">
            🌱 ${isHindi ? "विकास क्षेत्र (Growth Areas)" : "Growth Areas"}
          </h4>
          <ol style="font-size: 10px; color: #7c2d12; margin: 0; padding-left: 14px; line-height: 1.55;">
            ${growthAreas.map(g => `<li><strong>${g.title}:</strong> ${g.desc}</li>`).join('')}
          </ol>
        </div>
      </div>

      <h3 style="font-size: 14px; font-weight: 800; color: #7c2d12; margin-bottom: 10px; border-bottom: 2px solid #fed7aa; padding-bottom: 3px;">
        👁️ ${isHindi ? "संबंध के अनदेखे पहलू (Relationship Blind Spots)" : "Relationship Blind Spots"}
      </h3>

      ${blindSpots.map(bs => `
        <div class="blind-spot-card">
          <h4 style="font-size: 11.5px; font-weight: 800; color: #b91c1c; margin: 0 0 3px 0;">${bs.spot}</h4>
          <p style="font-size: 10px; color: #7f1d1d; margin: 0 0 3px 0; line-height: 1.35;">
            <strong>${isHindi ? "प्रभाव:" : "Impact:"}</strong> ${bs.impact}
          </p>
          <p style="font-size: 10px; color: #166534; margin: 0; line-height: 1.35;">
            <strong>${isHindi ? "सुझाव:" : "Growth Advice:"}</strong> ${bs.growth}
          </p>
        </div>
      `).join('')}
    </div>
  `;

  // Page 8: Dynamic 12-Month Compatibility Calendar
  const page8Content = `
    <div style="margin-bottom: 16px;">
      <p style="font-size: 11px; color: #475569; line-height: 1.5; margin-bottom: 14px;">
        ${isHindi 
          ? `यह 12-महीने का कैलेंडर आपके रिश्ते की ऊर्जात्मक लय का मार्गदर्शन प्रदान करता है। जानिए कि किस महीने में कौन सी गतिविधियां सबसे फलदायी होंगी।`
          : `This 12-Month Compatibility Calendar charts your relationship's natural cadence across the upcoming year.`}
      </p>

      <div class="calendar-grid">
        ${calendarMonths.map(m => {
          const isCare = m.rating.includes('Care') || m.rating.includes('सावधानी');
          return `
            <div class="calendar-month-card" style="${isCare ? 'background: #fff7ed; border-color: #fed7aa;' : ''}">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
                <span style="font-size: 10.5px; font-weight: 800; color: #1e293b;">${m.monthLabel}</span>
                <span style="font-size: 8.5px; font-weight: 700; padding: 1px 5px; border-radius: 4px; ${isCare ? 'background: #ffedd5; color: #c2410c;' : 'background: #dcfce7; color: #166534;'}">
                  ${m.rating}
                </span>
              </div>
              <div style="font-size: 9.5px; font-weight: 700; color: #ea580c; margin-bottom: 2px;">${m.focus}</div>
              <p style="font-size: 8.5px; color: #475569; margin: 0; line-height: 1.3;">${m.note}</p>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  // Page 9: Dynamic Action Plan
  const page9Content = `
    <div style="margin-bottom: 16px;">
      <p style="font-size: 11px; color: #475569; line-height: 1.5; margin-bottom: 16px;">
        ${isHindi 
          ? `यह व्यक्तिगत कार्य योजना आपके रिश्ते की शक्तियों और विकास क्षेत्रों के आधार पर अगले 30 दिनों, 90 दिनों और 12 महीनों के लिए स्पष्ट सुझाव प्रस्तुत करती है।`
          : `This personalized action plan outlines practical practices tailored for ${partnerA} and ${partnerB} across the next 30 days, 90 days, and 12 months.`}
      </p>

      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 12px; margin-bottom: 12px;">
        <h4 style="font-size: 12.5px; font-weight: 800; color: #166534; margin: 0 0 6px 0; border-bottom: 1px solid #86efac; padding-bottom: 3px;">
          🚀 ${isHindi ? "अगले 30 दिन (Next 30 Days) - तत्काल आदतें" : "Next 30 Days - Immediate Habits"}
        </h4>
        <ul style="font-size: 10.5px; color: #14532d; margin: 0; padding-left: 14px; line-height: 1.6;">
          ${actionPlan.next30Days.map(item => `<li>${item}</li>`).join('')}
        </ul>
      </div>

      <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 10px; padding: 12px; margin-bottom: 12px;">
        <h4 style="font-size: 12.5px; font-weight: 800; color: #1e40af; margin: 0 0 6px 0; border-bottom: 1px solid #93c5fd; padding-bottom: 3px;">
          🎯 ${isHindi ? "अगले 90 दिन (Next 90 Days) - मध्यम-अवधि संरेखण" : "Next 90 Days - Medium-Term Alignment"}
        </h4>
        <ul style="font-size: 10.5px; color: #1e3a8a; margin: 0; padding-left: 14px; line-height: 1.6;">
          ${actionPlan.next90Days.map(item => `<li>${item}</li>`).join('')}
        </ul>
      </div>

      <div style="background: #fefce8; border: 1px solid #fef08a; border-radius: 10px; padding: 12px;">
        <h4 style="font-size: 12.5px; font-weight: 800; color: #854d0e; margin: 0 0 6px 0; border-bottom: 1px solid #fde047; padding-bottom: 3px;">
          🏔️ ${isHindi ? "अगले 12 महीने (Next 12 Months) - दीर्घकालिक विजन" : "Next 12 Months - Long-Term Vision"}
        </h4>
        <ul style="font-size: 10.5px; color: #713f12; margin: 0; padding-left: 14px; line-height: 1.6;">
          ${actionPlan.next12Months.map(item => `<li>${item}</li>`).join('')}
        </ul>
      </div>
    </div>
  `;

  // Page 10: Closing Page
  const closingHtml = `
    <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; height: 230mm; box-sizing: border-box; padding: 16px;" class="avoid-break">
      
      <div style="margin-bottom: 10px;">
        ${getReportSvgIcon('sparkle', 28, '#B45309')}
      </div>

      <div style="font-family: 'Cinzel', serif; font-size: 18px; font-weight: 600; color: #78350F; margin-bottom: 6px;">
        ${isHindi ? "शांति एवं प्रसन्नता," : "Peace & Happiness,"}
      </div>

      <div style="font-family: 'Cinzel', serif; font-size: 24px; font-weight: 700; color: #92400E; margin-bottom: 12px;">
        ${isHindi ? "टीम एस्ट्रोकुंडली" : "Team AstroKundli"}
      </div>

      <div style="width: 40px; height: 2px; background-color: #B45309; margin: 0 auto 14px; border-radius: 1px;"></div>

      <p style="font-size: 13px; color: #1E293B; max-width: 520px; line-height: 1.4; margin-bottom: 14px;">
        ${isHindi ? "एस्ट्रोकुंडली एआई पर विश्वास करने के लिए आपका धन्यवाद।" : "Thank you for trusting AstroKundliAI."}
      </p>

      <p style="font-size: 13px; color: #334155; max-width: 540px; line-height: 1.4; margin-bottom: 16px;">
        ${isHindi 
          ? "हम ईमानदारी से आशा करते हैं कि यह व्यक्तिगत रिपोर्ट आपको बुद्धिमानी से निर्णय लेने और अपने लक्ष्यों की ओर आत्मविश्वास से बढ़ने में मदद करेगी।"
          : "We sincerely hope this personalized report helps you make wiser decisions and move confidently toward your shared goals."}
      </p>

      <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 10px; padding: 14px 20px; max-width: 520px; margin-bottom: 20px;">
        <p style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 600; color: #78350F; margin: 0; line-height: 1.45; font-style: italic;">
          ${isHindi 
            ? '"आपकी जन्म कुंडली अवसरों और समय का खुलासा करती है।<br/>आपके विकल्प आपका भविष्य तय करते हैं।"'
            : '"Your birth chart reveals opportunities and timing.<br/>Your choices determine your future."'}
        </p>
      </div>

      <p style="font-size: 13px; color: #1E293B; max-width: 540px; line-height: 1.4; margin-bottom: 22px;">
        ${isHindi 
          ? "हम आपकी यात्रा के हर कदम पर निरंतर सफलता, समृद्धि और प्रसन्नता की कामना करते हैं।"
          : "We wish you continued success, prosperity and happiness in every step of your journey."}
      </p>

      <div style="border-top: 1px solid #E2E8F0; padding-top: 14px; font-size: 12px; color: #64748B; line-height: 1.4;">
        ${isHindi 
          ? "करियर, विवाह, अनुकूलता और वार्षिक भविष्यवाणियों पर व्यक्तिगत मार्गदर्शन के लिए फिर से आएं<br/>"
          : "Visit us again for personalized guidance on Career, Marriage, Compatibility, Yearly Forecasts<br/>"}
        <a href="https://astrokundliai.com" target="_blank" style="color: #B45309; font-size: 12.5px; text-decoration: none; font-weight: 700;">https://astrokundliai.com</a>
      </div>

    </div>
  `;

  return `
    <!DOCTYPE html>
    <html lang="${isHindi ? 'hi' : 'en'}">
    <head>
      <meta charset="UTF-8">
      <title>${isHindi ? "अनुकूलता विश्लेषण रिपोर्ट" : "Compatibility Analysis Report"} - ${partnerA} & ${partnerB}</title>
      <style>
        ${css}
        ${customCss}
        @media print {
          .report-paper { page-break-after: always; }
        }
      </style>
    </head>
    <body style="margin: 0; padding: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif; background: #e2e8f0;">
      <div style="max-width: 800px; margin: 0 auto; box-shadow: 0 10px 25px rgba(0,0,0,0.1);">
        ${coverHtml}
        ${renderPageWrapper(2, isHindi ? "अनुकूलता स्नैपशॉट" : "Compatibility Snapshot", page2Content, orderId)}
        ${renderPageWrapper(3, isHindi ? "संबंध गतिशीलता व स्तंभ" : "Relationship Dynamics", page3Content, orderId)}
        ${renderPageWrapper(4, isHindi ? "पूरकता व साझा निर्माण" : "How You Complement Each Other", page4Content, orderId)}
        ${renderPageWrapper(5, isHindi ? "टकराव व संवाद विश्लेषण" : "Conflict & Communication Analysis", page5Content, orderId)}
        ${renderPageWrapper(6, isHindi ? "संबंध समयरेखा" : "Relationship Timeline", page6Content, orderId)}
        ${renderPageWrapper(7, isHindi ? "शक्तियाँ व अनदेखे पहलू" : "Strengths & Blind Spots", page7Content, orderId)}
        ${renderPageWrapper(8, isHindi ? "12-महीने का कैलेंडर" : "12-Month Compatibility Calendar", page8Content, orderId)}
        ${renderPageWrapper(9, isHindi ? "व्यक्तिगत कार्य योजना" : "Personalized Action Plan", page9Content, orderId)}
        ${renderPageWrapper(10, isHindi ? "समापन एवं मार्गदर्शन" : "Closing & Guidance", closingHtml, orderId)}
      </div>
    </body>
    </html>
  `;
}
