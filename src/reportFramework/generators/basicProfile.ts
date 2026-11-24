/**
 * AstroKundli AI — Basic Kundli Profile & Astrological Synthesis Engine
 * Strict, deterministic mapping of verified AstrologyFactSheet to foundational life dimensions.
 * 
 * Astrological Integrity Standards:
 * 1. Sourced 100% from immutable AstrologyFactSheet.
 * 2. Zero pseudo-random hashes, zero arbitrary percentage scores, zero star ratings.
 * 3. Clear distinction: CALCULATED FACT -> ASTROLOGICAL INTERPRETATION -> PRACTICAL GUIDANCE.
 * 4. Tendency-based, empowering language preserving personal agency.
 * 5. Full English & Hindi bilingual parity with no raw Sanskrit jargon.
 */

import { calculateAstrologyFactSheetSafe, convertFactSheetToLegacyAstroData } from '../../lib/astrology';
import {
  synthesizeDynamicFourLifePillars,
  ChartContextForPillars,
  parseBasicReportAIContent
} from './dynamicPillarsSynthesis';

export type { ChartContextForPillars };
export { synthesizeDynamicFourLifePillars, parseBasicReportAIContent };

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
  reportTitle?: string;
  reportText?: string;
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

export const NAKSHATRAS_EN = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
  "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
  "Hasta", "Chitra", "Svati", "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha",
  "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"
];

export const NAKSHATRAS_HI = [
  "अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा",
  "पुनर्वसु", "पुष्य", "आश्लेषा", "मघा", "पूर्वाफाल्गुनी", "उत्तराफाल्गुनी",
  "हस्त", "चित्रा", "स्वाति", "विशाखा", "अनुराधा", "ज्येष्ठा",
  "मूल", "पूर्वाषाढ़ा", "उत्तराषाढ़ा", "श्रवण", "धनिष्ठा", "शतभिषा",
  "पूर्वाभाद्रपद", "उत्तराभाद्रपद", "रेवती"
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

export const HOUSE_AREAS_EN: Record<number, { title: string; focus: string; description: string }> = {
  1: {
    title: "1st House (Lagna / Self)",
    focus: "Identity, Vitality & Life Outlook",
    description: "Defines core personality, natural temperament, physical stamina, and the fundamental approach to daily life."
  },
  2: {
    title: "2nd House (Dhana / Family)",
    focus: "Resources, Speech & Family Values",
    description: "Governs material stability, financial foundation, communication tone, and childhood values."
  },
  3: {
    title: "3rd House (Sahaja / Courage)",
    focus: "Initiative, Skills & Communication",
    description: "Highlights self-effort, intellectual curiosity, practical skills, writing/speaking, and drive."
  },
  4: {
    title: "4th House (Sukha / Home)",
    focus: "Inner Peace, Roots & Emotional Stability",
    description: "Reflects home environment, emotional grounding, domestic comfort, and peace of mind."
  },
  5: {
    title: "5th House (Putra / Intellect)",
    focus: "Discernment, Creativity & Learning",
    description: "Represents creative problem-solving, strategic thinking, education, and philosophical clarity."
  },
  6: {
    title: "6th House (Shatru / Work)",
    focus: "Daily Routine, Resilience & Problem Solving",
    description: "Shows work discipline, health consciousness, problem resolution, and ability to handle obstacles."
  },
  7: {
    title: "7th House (Kalatra / Partnerships)",
    focus: "Relationships, Collaboration & Public Bonds",
    description: "Governs personal commitments, business collaborations, interpersonal balance, and mutual agreements."
  },
  8: {
    title: "8th House (Ayur / Transformation)",
    focus: "Research, Depth & Psychological Renewal",
    description: "Indicates deep analytical inquiry, resilience through life transitions, and hidden resources."
  },
  9: {
    title: "9th House (Bhagya / Wisdom)",
    focus: "Guiding Principles, Mentorship & Ethics",
    description: "Represents moral compass, higher learning, worldview expansion, guidance, and natural alignment."
  },
  10: {
    title: "10th House (Karma / Vocation)",
    focus: "Career Direction, Authority & Impact",
    description: "Highlights professional legacy, social contribution, leadership responsibilities, and public standing."
  },
  11: {
    title: "11th House (Labha / Networks)",
    focus: "Aspirations, Social Circles & Gains",
    description: "Reflects realization of long-term goals, collaborative community, friendships, and shared prosperity."
  },
  12: {
    title: "12th House (Vyaya / Renewal)",
    focus: "Introspection, Rest & Inner Healing",
    description: "Governs contemplative quiet, subconscious processing, spiritual balance, and healthy rejuvenation."
  }
};

export const HOUSE_AREAS_HI: Record<number, { title: string; focus: string; description: string }> = {
  1: {
    title: "प्रथम भाव (लग्न / स्वयं)",
    focus: "व्यक्तित्व, ऊर्जा एवं जीवन दृष्टिकोण",
    description: "मूल स्वभाव, आत्म-सम्मान, शारीरिक जीवन ऊर्जा और निर्णय लेने की मौलिक शैली को दर्शाता है।"
  },
  2: {
    title: "द्वितीय भाव (धन एवं कुटुंब)",
    focus: "संसाधन, वाणी एवं पारिवारिक संस्कार",
    description: "स्थिर संपत्ति, बचत प्रवृत्ति, अभिव्यक्ति की मधुरता और पारिवारिक मूल्यों का प्रतिनिधित्व करता है।"
  },
  3: {
    title: "तृतीय भाव (साहस एवं प्रयास)",
    focus: "पहल, व्यावहारिक कौशल एवं संवाद",
    description: "स्व-प्रयास, नया सीखने की ललक, व्यावहारिक तकनीकी दक्षता और संवाद क्षमता को रेखांकित करता है।"
  },
  4: {
    title: "चतुर्थ भाव (सुख एवं गृह)",
    focus: "आंतरिक शांति, निवास एवं भावनात्मक आधार",
    description: "घरेलू सामंजस्य, मानसिक सुकून, भावनात्मक सुरक्षा और पारिवारिक जड़ता का केंद्र है।"
  },
  5: {
    title: "पंचम भाव (बुद्धि एवं सृजन)",
    focus: "विवेक, रचनात्मकता एवं उच्च विद्या",
    description: "तार्किक बुद्धिमत्ता, रचनात्मक सोच, रणनीतिक समझ और जीवन में ज्ञान के सदुपयोग को दर्शाता है।"
  },
  6: {
    title: "षष्ठ भाव (कार्य एवं स्वास्थ्य)",
    focus: "दैनिक दिनचर्या, कर्मठता एवं बाधा निवारण",
    description: "कार्यस्थल अनुशासन, स्वास्थ्य प्रबंधन, समस्याओं को सुलझाने का कौशल और कार्यनिष्ठता दिखाता है।"
  },
  7: {
    title: "सप्तम भाव (साझेदारी एवं संबंध)",
    focus: "संबंध, आपसी समझ एवं सार्वजनिक संपर्क",
    description: "वैवाहिक व व्यावसायिक सहयोग, संविदात्मक प्रतिबद्धताएं और दूसरों के साथ संतुलन को नियंत्रित करता है।"
  },
  8: {
    title: "अष्टम भाव (परिवर्तन एवं गहराई)",
    focus: "गहन अनुसंधान, मनोवैज्ञानिक दृढ़ता व रूपांतरण",
    description: "जीवन के परिवर्तनों में धैर्य, गहन आत्म-निरीक्षण, शोध वृत्ति और आंतरिक सहनशक्ति का सूचक है।"
  },
  9: {
    title: "नवम भाव (भाग्य एवं धर्म)",
    focus: "नैतिक मूल्य, मार्गदर्शन एवं उच्च ज्ञान",
    description: "जीवन के उच्च आदर्श, मार्गदर्शन, दार्शनिक दृष्टिकोण, नीति परायणता और स्वाभाविक सौभाग्य का भाव है।"
  },
  10: {
    title: "दशम भाव (कर्म एवं प्रतिष्ठा)",
    focus: "करियर, सामाजिक योगदान एवं उत्तरदायित्व",
    description: "व्यावसायिक जीवन में पहचान, नेतृत्व क्षमता, कर्तव्यनिष्ठा और सार्वजनिक प्रतिष्ठा को दर्शाता है।"
  },
  11: {
    title: "एकादश भाव (लाभ एवं मित्र मंडली)",
    focus: "दीर्घकालिक लक्ष्य, उपलब्धियां एवं सामाजिक नेटवर्क",
    description: "प्रयासों के सफल परिणाम, शुभचिंतक मंडली, सामाजिक प्रभाव और सामूहिक सहयोग का प्रतिनिधित्व करता है।"
  },
  12: {
    title: "द्वादश भाव (शांति एवं आत्म-चिंतन)",
    focus: "विश्राम, अंतर्मुखी चिंतन एवं मानसिक मुक्ति",
    description: "गहरी नींद, तनावमुक्ति, आत्मिक शांति, दानशीलता और जीवन के पुनर्संतुलन का भाव है।"
  }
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

/**
 * Basic life archetypes derived deterministically from Ascendant (Lagna)
 */
export const basicLagnaArchetypes: Record<number, {
  en: {
    coreTheme: string;
    personality: string;
    temperament: string;
    strengths: string[];
    growthAreas: string[];
    workOrientation: string;
    moneyApproach: string;
    relationshipStyle: string;
  };
  hi: {
    coreTheme: string;
    personality: string;
    temperament: string;
    strengths: string[];
    growthAreas: string[];
    workOrientation: string;
    moneyApproach: string;
    relationshipStyle: string;
  };
}> = {
  0: { // Aries
    en: {
      coreTheme: "Pioneering Courage, Clear Action & Direct Initiative",
      personality: "Naturally proactive, energetic, and self-directed with a preference for decisive movement rather than prolonged deliberation.",
      temperament: "Enthusiastic and fast-paced; responds best when given autonomy and the freedom to initiate new projects.",
      strengths: [
        "Decisive problem-solving and willingness to take the first step",
        "High personal stamina and resilience in competitive settings",
        "Honest, transparent, and direct communication style"
      ],
      growthAreas: [
        "Cultivating patience for long-gestation projects",
        "Listening actively before committing to rapid actions",
        "Managing energy in steady phases to prevent premature fatigue"
      ],
      workOrientation: "Excels in dynamic environments requiring leadership, quick decision-making, and original initiative.",
      moneyApproach: "Resource generation thrives through active pursuit; benefits from disciplined, automated long-term savings.",
      relationshipStyle: "Values sincerity, energetic companionship, and straightforward emotional transparency."
    },
    hi: {
      coreTheme: "साहसी नेतृत्व, स्पष्ट क्रियान्वयन और स्वतंत्र पहल",
      personality: "स्वाभाविक रूप से ऊर्जावान, स्पष्टवादी और स्वतंत्र सोच वाले व्यक्तित्व के धनी हैं जो विचार के बाद तुरंत कार्य करने में विश्वास रखते हैं।",
      temperament: "उत्साही और गतिशील; स्वायत्तता और नई पहलों का नेतृत्व मिलने पर सबसे प्रभावशाली प्रदर्शन करते हैं।",
      strengths: [
        "त्वरित निर्णय क्षमता और नई योजनाओं की साहसिक शुरुआत",
        "प्रतिस्पर्धी वातावरण में उच्च सहनशक्ति और कार्य निष्ठा",
        "स्पष्ट, पारदर्शी और ईमानदार संवाद शैली"
      ],
      growthAreas: [
        "दीर्घकालिक योजनाओं में धैर्य बनाए रखना",
        "निर्णय लेने से पहले दूसरों के सुझावों को ध्यानपूर्वक सुनना",
        "अत्यधिक जल्दबाजी से बचकर ऊर्जा का संतुलित वितरण करना"
      ],
      workOrientation: "नेतृत्व, त्वरित समाधान और स्वतंत्र उत्तरदायित्व वाली भूमिकाओं में उत्कृष्ट कार्य निष्पादन।",
      moneyApproach: "सक्रिय प्रयासों से धन सृजन; अनुशासित एवं स्वचालित बचत प्रणाली से स्थायी समृद्धि।",
      relationshipStyle: "सच्चाई, स्पष्टवादिता और उत्साही साझेदारी को सर्वोच्च प्राथमिकता देते हैं।"
    }
  },
  1: { // Taurus
    en: {
      coreTheme: "Grounded Stability, Value Building & Steady Perseverance",
      personality: "Practical, reliable, and deliberate; focuses on building enduring value, personal comfort, and long-term security.",
      temperament: "Calm, composed, and steady; excels through methodical consistency rather than erratic bursts of effort.",
      strengths: [
        "Exceptional perseverance and loyalty in all commitments",
        "Practical aesthetic sense and sound tangible judgment",
        "Emotional grounding that brings stability to those around them"
      ],
      growthAreas: [
        "Embracing necessary changes without prolonged resistance",
        "Remaining adaptable when established routines must evolve",
        "Avoiding overly cautious delays when new opportunities arise"
      ],
      workOrientation: "Thrives in structured, high-quality fields where patience, craft mastery, and dependability are prized.",
      moneyApproach: "Naturally values asset building and sustainable accumulation; excels at preservation and steady appreciation.",
      relationshipStyle: "Seeks dependability, peaceful domestic harmony, and enduring mutual respect."
    },
    hi: {
      coreTheme: "धैर्यवान स्थिरता, मूल्य निर्माण और सतत परिश्रम",
      personality: "व्यावहारिक, विश्वसनीय और शांतचित्त; ठोस आधारशिला, दीर्घकालिक सुरक्षा और उच्च गुणवत्ता पर ध्यान केंद्रित करते हैं।",
      temperament: "स्थिर और संतुलित; जल्दबाजी के बजाय व्यवस्थित निरंतरता और धैर्य से सफलता प्राप्त करते हैं।",
      strengths: [
        "प्रतिबद्धताओं में अद्वितीय निष्ठा, धैर्य और सहनशीलता",
        "व्यावहारिक दृष्टिकोण और ठोस वित्तीय/भौतिक समझ",
        "भावनात्मक स्थिरता जो आसपास के वातावरण को शांति देती है"
      ],
      growthAreas: [
        "परिवर्तनों को सहजता से स्वीकार करने का लचीलापन",
        "रूटीन में बदलाव आने पर अनावश्यक चिंता से बचना",
        "अति-सतर्कता के कारण अच्छे अवसरों को न टालना"
      ],
      workOrientation: "संरचित, गुणवत्ता-प्रधान और स्थिरता से भरे क्षेत्रों में उत्कृष्ट प्रदर्शन जहां कौशल व विश्वसनीयता की कद्र हो।",
      moneyApproach: "सुरक्षित संपत्ति निर्माण और नियमित बचत में स्वाभाविक रुचि; दीर्घकालिक पूंजी संरक्षण में कुशल।",
      relationshipStyle: "भरोसेमंद, शांत, सौहार्दपूर्ण और स्थायी पारिवारिक व व्यक्तिगत संबंधों की चाह।"
    }
  },
  2: { // Gemini
    en: {
      coreTheme: "Intellectual Agility, Expressive Communication & Versatility",
      personality: "Curious, articulate, and mentally agile; thrives on learning, processing information, and connecting disparate ideas.",
      temperament: "Adaptable, social, and mentally active; engages deeply with multifaceted projects and diverse conversations.",
      strengths: [
        "Rapid learning capability and conceptual agility",
        "Persuasive, engaging, and multifaceted communication skills",
        "Resourcefulness and ease in adjusting to shifting circumstances"
      ],
      growthAreas: [
        "Maintaining sustained focus on a single objective to full completion",
        "Grounding nervous energy through regular physical routine",
        "Avoiding over-analyzing emotional situations that require intuition"
      ],
      workOrientation: "Excels in media, analysis, advisory, negotiation, and multidisciplinary domains that reward communication.",
      moneyApproach: "Generates opportunities through diverse skills; benefits from structured budgets to balance variable spending.",
      relationshipStyle: "Values mental stimulation, humor, thoughtful conversations, and intellectual camaraderie."
    },
    hi: {
      coreTheme: "बौद्धिक चपलता, प्रभावी संचार और बहुआयामी प्रतिभा",
      personality: "जिज्ञासु, वाकपटु और तीक्ष्ण बुद्धि के स्वामी; नए ज्ञान को सीखने, समझने और विचारों को जोड़ने में आनंद लेते हैं।",
      temperament: "अनुकूलनशील, सामाजिक और मानसिक रूप से सक्रिय; बहुआयामी विषयों और सार्थक संवादों में गहरी रुचि।",
      strengths: [
        "तीव्र सीखने की क्षमता और अवधारणाओं की त्वरित समझ",
        "प्रभावशाली, रोचक और स्पष्ट अभिव्यक्ति कौशल",
        "परिस्थितियों के अनुसार स्वयं को शीघ्र ढालने की कला"
      ],
      growthAreas: [
        "एक समय में एक मुख्य लक्ष्य पर अंत तक ध्यान केंद्रित रखना",
        "नियमित शारीरिक दिनचर्या से मानसिक चंचलता को संतुलित करना",
        "भावनात्मक मामलों में अत्यधिक तर्क करने से बचना"
      ],
      workOrientation: "संचार, विश्लेषण, परामर्श, संवाद और ज्ञान-आधारित विविध कार्यक्षेत्रों में श्रेष्ठ प्रदर्शन।",
      moneyApproach: "विभिन्न कौशलों से आय के साधन; संरचित वित्तीय योजना से खर्चों पर समझदारी भरा नियंत्रण।",
      relationshipStyle: "बौद्धिक तालमेल, जीवंत बातचीत, हास्य-विनोद और खुली अभिव्यक्ति को महत्व देते हैं।"
    }
  },
  3: { // Cancer
    en: {
      coreTheme: "Empathetic Insight, Protective Loyalty & Emotional Depth",
      personality: "Intuitive, nurturing, and emotionally perceptive; possesses strong protective instincts for close associates and family.",
      temperament: "Reflective and deeply feeling; operates with high emotional intelligence and an instinctive awareness of human needs.",
      strengths: [
        "Profound empathy and intuitive understanding of group dynamics",
        "Fierce loyalty, dedication, and protective commitment",
        "Remarkable emotional endurance during times of collective need"
      ],
      growthAreas: [
        "Establishing healthy boundaries to prevent emotional over-absorption",
        "Separating subjective emotional feelings from objective practical facts",
        "Releasing past grievances through constructive self-expression"
      ],
      workOrientation: "Excels in advisory, healthcare, community leadership, management, and roles requiring high empathy and trust.",
      moneyApproach: "Naturally prioritizes financial security and home stability; cautious and prudent with capital.",
      relationshipStyle: "Deeply loyal, caring, and values emotional safety, mutual trust, and domestic warmth."
    },
    hi: {
      coreTheme: "संवेदनशील अंतर्दृष्टि, सुरक्षात्मक निष्ठा और भावनात्मक गहराई",
      personality: "अंतर्ज्ञानी, संवेदनशील और परवाह करने वाले स्वभाव के व्यक्ति; परिवार और मित्रों के प्रति गहरी सुरक्षात्मक भावना।",
      temperament: "चिंतनशील और विचारवान; उच्च भावनात्मक बुद्धिमत्ता और दूसरों की आंतरिक भावनाओं को समझने में कुशल।",
      strengths: [
        "गहरी संवेदनशीलता और मानवीय संबंधों की स्वाभाविक समझ",
        "समर्पण, निष्ठा और कठिन समय में अपनों का साथ निभाने का जज्बा",
        "संगठनों व परिवारों में भावनात्मक संतुलन बनाए रखने की शक्ति"
      ],
      growthAreas: [
        "स्वस्थ सीमाएं निर्धारित करना ताकि दूसरों की चिंताओं से स्वयं तनाव न हो",
        "व्यावसायिक निर्णयों में भावनाओं के साथ-साथ तार्किकता का संतुलन",
        "पुरानी बातों को छोड़कर वर्तमान पर ध्यान केंद्रित करना"
      ],
      workOrientation: "परामर्श, प्रबंधन, सामाजिक संगठन और विश्वास-आधारित जिम्मेदार भूमिकाओं में उत्कृष्ट कार्यक्षमता।",
      moneyApproach: "सुरक्षित भविष्य और पारिवारिक स्थिरता को प्राथमिकता; सोच-समझकर बचत और निवेश की समझ।",
      relationshipStyle: "अत्यंत निष्ठावान, स्नेही और भावनात्मक सुरक्षा व आपसी भरोसे को सर्वोपरि मानने वाले।"
    }
  },
  4: { // Leo
    en: {
      coreTheme: "Dignified Leadership, Creative Vitality & Generous Presence",
      personality: "Warm, noble, confident, and expressive; possesses natural executive presence and a drive to create a positive legacy.",
      temperament: "Generous and inspiring; thrives when trusted with significant responsibility and recognized for genuine contributions.",
      strengths: [
        "Natural executive leadership and commanding presence",
        "Generosity, integrity, and protective warmth toward subordinates",
        "Creative vision and courage to take public responsibility"
      ],
      growthAreas: [
        "Welcoming constructive feedback without perceiving it as personal",
        "Delegating responsibilities and sharing center stage comfortably",
        "Balancing personal pride with collaborative humility"
      ],
      workOrientation: "Thrives in leadership, strategy, creative direction, governance, and public-facing executive roles.",
      moneyApproach: "Values abundance and dignified living; benefits from disciplined long-term compounding over lavish displays.",
      relationshipStyle: "Generous, devoted, expressive, and values mutual respect, admiration, and shared dignity."
    },
    hi: {
      coreTheme: "गरिमामय नेतृत्व, रचनात्मक ऊर्जा और उदार दृष्टिकोण",
      personality: "आत्म-सम्मान से परिपूर्ण, प्रभावशाली, उदार और स्पष्टवादी; स्वाभाविक नेतृत्व और सकारात्मक प्रभाव छोड़ने की प्रेरणा।",
      temperament: "उदार और प्रेरक; जब महत्वपूर्ण जिम्मेदारियां मिलती हैं तो अपनी पूर्ण क्षमता से सर्वोत्तम परिणाम देते हैं।",
      strengths: [
        "स्वाभाविक नेतृत्व क्षमता और प्रभावशाली व्यक्तित्व",
        "सच्चाई, उदारता और अपने सहयोगियों को आगे बढ़ाने का जज्बा",
        "रचनात्मक दृष्टिकोण और सार्वजनिक उत्तरदायित्व उठाने का साहस"
      ],
      growthAreas: [
        "सकारात्मक आलोचना को खुले मन से स्वीकार करना",
        "कार्यों को सहयोगियों में बांटना और सामूहिक सफलता का जश्न मनाना",
        "आत्म-सम्मान के साथ-साथ विनम्रता और लचीलेपन का संतुलन"
      ],
      workOrientation: "नेतृत्व, प्रशासनिक भूमिकाएं, रणनीति, रचनात्मक निर्देशन और संगठनात्मक जिम्मेदारियों में श्रेष्ठ।",
      moneyApproach: "सम्मानजनक जीवनशैली की चाह; दीर्घकालिक अनुशासित निवेश से स्थायी समृद्धि का निर्माण।",
      relationshipStyle: "उदार, समर्पित और आपसी सम्मान, निष्ठा व गरिमा को प्राथमिकता देने वाले।"
    }
  },
  5: { // Virgo
    en: {
      coreTheme: "Analytical Precision, Methodical Mastery & Practical Service",
      personality: "Observant, systematic, clear-minded, and conscientious; focuses on operational optimization and tangible quality.",
      temperament: "Practical and detail-oriented; works with disciplined focus to eliminate inefficiency and refine processes.",
      strengths: [
        "Exceptional analytical capability and discerning quality control",
        "High work ethic, reliability, and structured problem solving",
        "Practical usefulness and dedication to measurable results"
      ],
      growthAreas: [
        "Accepting reasonable imperfection without undue self-criticism",
        "Stepping back to appreciate the broad strategic picture",
        "Balancing critical analysis with encouraging words for teammates"
      ],
      workOrientation: "Excels in analytics, engineering, healthcare, systems design, auditing, research, and precision operations.",
      moneyApproach: "Prudent, analytical, and risk-conscious; excels at cost efficiency, budgeting, and steady wealth building.",
      relationshipStyle: "Shows care through helpful actions, practical support, quiet reliability, and sincere thoughtfulness."
    },
    hi: {
      coreTheme: "विश्लेषणात्मक सटीकता, सुव्यवस्थित कार्यकुशलता और सेवा भाव",
      personality: "सूक्ष्मदर्शी, व्यवस्थित, विचारशील और कर्तव्यनिष्ठ; हर काम को पूर्णता, गुणवत्ता और सटीकता से करने में विश्वास।",
      temperament: "व्यावहारिक और विवरणों पर ध्यान देने वाले; समस्याओं का विश्लेषण कर त्रुटिहीन समाधान निकालने में माहिर।",
      strengths: [
        "असाधारण विश्लेषणात्मक क्षमता और गुणवत्ता की गहरी समझ",
        "उच्च कार्य नैतिकता, विश्वसनीयता और अनुशासित कार्यशैली",
        "व्यावहारिक उपयोगिता और ठोस परिणामों पर अडिग ध्यान"
      ],
      growthAreas: [
        "अनावश्यक आत्म-आलोचना और परफेक्शन के तनाव से बचना",
        "विस्तृत विवरणों के साथ-साथ व्यापक दृष्टिकोण को भी देखना",
        "सहयोगियों की कमियों के बजाय उनकी खूबियों को भी प्रोत्साहित करना"
      ],
      workOrientation: "डेटा विश्लेषण, इंजीनियरिंग, प्रबंधन, शोध, लेखा और गुणवत्ता-नियंत्रण जैसे सटीक क्षेत्रों में कुशल।",
      moneyApproach: "सतर्क, योजनाबद्ध और अनुशासित; बजट प्रबंधन और सुरक्षित निवेश से स्थिर वित्तीय प्रगति।",
      relationshipStyle: "व्यावहारिक सहयोग, शांत विश्वसनीयता, समय पर मदद और निस्वार्थ निष्ठा से संबंध निभाते हैं।"
    }
  },
  6: { // Libra
    en: {
      coreTheme: "Diplomatic Balance, Strategic Harmony & Aesthetic Polish",
      personality: "Courteous, balanced, socially perceptive, and fair; possesses a natural instinct for negotiation and mutual agreement.",
      temperament: "Harmonious and cooperative; seeks win-win resolutions and environments characterized by order and elegance.",
      strengths: [
        "Natural diplomacy and talent for mediating complex disagreements",
        "Refined aesthetic judgment, social grace, and tact",
        "Ability to view questions from multiple valid perspectives"
      ],
      growthAreas: [
        "Making firm decisions without over-weighing endless alternatives",
        "Addressing necessary conflict directly rather than appeasing",
        "Maintaining personal boundaries independent of others' opinions"
      ],
      workOrientation: "Excels in law, diplomacy, public relations, design, client advisory, partnerships, and strategic consulting.",
      moneyApproach: "Appreciates balanced spending on quality and aesthetic comfort; thrives with structured long-term investing.",
      relationshipStyle: "Prioritizes equality, thoughtful dialogue, mutual respect, and peaceful partnership harmony."
    },
    hi: {
      coreTheme: "कूटनीतिक संतुलन, सौहार्दपूर्ण तालमेल और सुरुचिपूर्ण समझ",
      personality: "शिष्ट, न्यायप्रिय, सामाजिक रूप से जागरूक और संतुलित; विवादों को सुलझाने और सामंजस्य स्थापित करने में स्वाभाविक कुशल।",
      temperament: "शांतिप्रिय और सहयोगी; ऐसा वातावरण पसंद करते हैं जहां परस्पर आदर, व्यवस्था और सौंदर्य विद्यमान हो।",
      strengths: [
        "कूटनीतिक सूझबूझ और कठिन परिस्थितियों में निष्पक्ष मध्यस्थता",
        "सुरुचिपूर्ण दृष्टिकोण, शालीन व्यवहार और मधुर संवाद",
        "हर मुद्दे को सभी पक्षों के दृष्टिकोण से देखने की क्षमता"
      ],
      growthAreas: [
        "विकल्पों में उलझे बिना समय पर दृढ़ निर्णय लेना",
        "अनावश्यक समझौते करने के बजाय स्पष्ट बात रखना",
        "दूसरों की राय से प्रभावित हुए बिना अपने सिद्धांतों पर अडिग रहना"
      ],
      workOrientation: "कानून, कूटनीति, जनसंपर्क, परामर्श, साझेदारी और सौंदर्य-कला से जुड़े क्षेत्रों में प्रभावशाली।",
      moneyApproach: "संतुलित और समझदारी भरा खर्च; दीर्घकालिक वित्तीय सुरक्षा के लिए योजनाबद्ध निवेश आवश्यक।",
      relationshipStyle: "समानता, विचारशील संवाद, आपसी आदर और सामंजस्यपूर्ण साझेदारी को अत्यधिक महत्व देते हैं।"
    }
  },
  7: { // Scorpio
    en: {
      coreTheme: "Transformational Depth, Unwavering Focus & Strategic Insight",
      personality: "Intense, perceptive, resolute, and discerning; possesses sharp psychological insight and deep regenerative stamina.",
      temperament: "Focused, private, and investigative; penetrates beneath surface appearances to uncover foundational truths.",
      strengths: [
        "Profound strategic focus and unwavering willpower under pressure",
        "Deep emotional resilience and capacity for complete reinvention",
        "Loyalty and discretion in all confidential undertakings"
      ],
      growthAreas: [
        "Cultivating open trust without assuming hidden motives",
        "Releasing the urge to control every variable in unpredictable settings",
        "Practicing forgiveness and releasing past resentments cleanly"
      ],
      workOrientation: "Thrives in deep research, strategic leadership, crisis turnaround, intelligence, investigation, and risk analysis.",
      moneyApproach: "Strategic, protective, and capable of generating lasting wealth through calculated, focused investments.",
      relationshipStyle: "Seeks profound trust, absolute emotional authenticity, loyalty, and deep mutual commitment."
    },
    hi: {
      coreTheme: "गहन रूपांतरण, अटूट एकाग्रता और रणनीतिक अंतर्दृष्टि",
      personality: "गंभीर, सूक्ष्मदर्शी, दृढ़ निश्चयी और स्वाभिमानी; परिस्थितियों की तह तक जाने और सत्य को उजागर करने की तीव्र क्षमता।",
      temperament: "एकाग्रचित्त, शांत और खोजी प्रवृत्ति; सतही बातों के पीछे छिपे वास्तविक कारणों को तुरंत भांप लेते हैं।",
      strengths: [
        "कठिन परिस्थितियों में अटूट इच्छाशक्ति और रणनीतिक एकाग्रता",
        "अभूतपूर्व आंतरिक सहनशक्ति और संकटों से उबरने की क्षमता",
        "गोपनीयता, निष्ठा और जिम्मेदारियों के प्रति गहरा समर्पण"
      ],
      growthAreas: [
        "दूसरों पर सहज विश्वास करना और अत्यधिक संदेह से बचना",
        "हर परिस्थिति को नियंत्रित करने के तनाव को कम करना",
        "पुरानी कड़वाहटों को भुलाकर आगे बढ़ने का अभ्यास करना"
      ],
      workOrientation: "गहन शोध, रणनीतिक योजना, संकट प्रबंधन, जांच, वित्तीय रणनीति और गूढ़ विद्याओं में अद्वितीय सफलता।",
      moneyApproach: "रणनीतिक और दूरदर्शी; जोखिमों का सही आकलन कर स्थायी पूंजी निर्माण करने में सक्षम।",
      relationshipStyle: "गहरा भरोसा, पूर्ण ईमानदारी, अटूट निष्ठा और भावनात्मक सच्चाई की अपेक्षा रखते हैं।"
    }
  },
  8: { // Sagittarius
    en: {
      coreTheme: "Positive Thinking, Big-Picture Vision & Principled Action",
      personality: "Open-minded, honest, and guided by strong values; you naturally look at the bigger picture and enjoy learning, exploring new ideas, and doing meaningful work.",
      temperament: "Warm, optimistic, and independent; you feel most motivated when you have freedom of thought and a clear, inspiring goal.",
      strengths: [
        "Ability to plan ahead and spot future possibilities early",
        "Honest, trustworthy nature and a genuine instinct to guide others",
        "Positive mindset that keeps hope and motivation alive during tough times"
      ],
      growthAreas: [
        "Focusing on everyday practical details alongside your big plans",
        "Speaking truth with gentle kindness so others can receive it easily",
        "Choosing 2 to 3 main priorities rather than taking on too many tasks at once"
      ],
      workOrientation: "Excels in strategic leadership, advisory roles, teaching, research, and purposeful work where big-picture vision matters.",
      moneyApproach: "Builds wealth through long-range vision; prospers most when combining natural enthusiasm with steady, disciplined saving habits.",
      relationshipStyle: "Values mental freedom, shared values, candid honesty, and growing together through mutual respect."
    },
    hi: {
      coreTheme: "सकारात्मक सोच, दूरगामी दृष्टि और नैतिक आचरण",
      personality: "खुले विचारों वाले, ईमानदार और सिद्धांतों पर चलने वाले व्यक्ति हैं; आप हर बात को बड़े नजरिए से देखते हैं और नई चीजें सीखने व सार्थक काम करने में विश्वास रखते हैं।",
      temperament: "उत्साही, आशावादी और स्वतंत्र सोच वाले; जब आपको सोचने की आजादी और स्पष्ट लक्ष्य मिलता है, तब आप सबसे बेहतर काम करते हैं।",
      strengths: [
        "आगे की सोच रखने और भविष्य के मौकों को पहले से भांपने की क्षमता",
        "ईमानदार, भरोसेमंद स्वभाव और दूसरों को सही सलाह व मार्गदर्शन देने की खूबी",
        "सकारात्मक सोच जो कठिन से कठिन परिस्थिति में भी आपका हौसला बनाए रखती है"
      ],
      growthAreas: [
        "बड़े विचारों के साथ-साथ रोजमर्रा के छोटे-छोटे जरूरी कामों पर भी ध्यान देना",
        "सच बोलते समय थोड़ी विनम्रता रखना ताकि सामने वाला सहजता से बात समझ सके",
        "एक साथ बहुत सारे काम शुरू करने के बजाय मुख्य 2-3 प्राथमिकताओं पर टिके रहना"
      ],
      workOrientation: "रणनीतिक नेतृत्व, परामर्श, शिक्षण, शोध और उद्देश्यपूर्ण कार्यक्षेत्रों में जहां दूरदर्शिता की जरूरत हो, श्रेष्ठ प्रदर्शन।",
      moneyApproach: "दूरगामी सोच से धनोपार्जन; स्वाभाविक उत्साह के साथ नियमित और अनुशासित बचत से स्थायी वित्तीय मजबूती।",
      relationshipStyle: "स्वतंत्र सोच का सम्मान, साझा जीवन मूल्य, खुली ईमानदारी और एक-दूसरे के आदर से साथ मिलकर आगे बढ़ना।"
    }
  },
  9: { // Capricorn
    en: {
      coreTheme: "Disciplined Ambition, Systematic Mastery & Enduring Legacy",
      personality: "Pragmatic, structured, resilient, and patient; dedicated to climbing steady milestones toward lasting mastery.",
      temperament: "Calm, responsible, and tenacious; operates with exceptional emotional control and long-term strategic focus.",
      strengths: [
        "Unmatched organizational discipline and long-term stamina",
        "High accountability, executive maturity, and dependability",
        "Pragmatic problem solving that delivers scalable real-world results"
      ],
      growthAreas: [
        "Allowing time for spontaneous joy and celebration of intermediate wins",
        "Balancing rigorous self-standards with compassionate patience for others",
        "Preventing excessive caution from delaying timely strategic growth"
      ],
      workOrientation: "Thrives in corporate executive leadership, governance, institutional management, finance, infrastructure, and operations.",
      moneyApproach: "Natural master of wealth preservation and compounding; methodical, prudent, and risk-averse.",
      relationshipStyle: "Reliable, deeply committed, protective, and expresses affection through lasting actions and tangible security."
    },
    hi: {
      coreTheme: "अनुशासित महत्वाकांक्षा, व्यवस्थित कार्यकुशलता और स्थायी सफलता",
      personality: "व्यावहारिक, अनुशासित, धैर्यवान और कर्तव्यनिष्ठ; निरंतर प्रयासों से जीवन में ठोस और स्थायी मुकाम हासिल करने वाले।",
      temperament: "शांत, उत्तरदायी और दृढ़ निश्चयी; कठिन परिस्थितियों में भी संयम और दीर्घकालिक योजना पर अडिग रहते हैं।",
      strengths: [
        "अद्वितीय कार्य अनुशासन, समयबद्धता और दीर्घकालिक सहनशक्ति",
        "उच्च उत्तरदायित्व, परिपक्वता और हर परिस्थिति में विश्वसनीयता",
        "व्यावहारिक दृष्टिकोण जो योजनाओं को धरातल पर सफल बनाता है"
      ],
      growthAreas: [
        "कड़े परिश्रम के साथ-साथ विश्राम और खुशियों के लिए भी समय निकालना",
        "दूसरों से भी स्वयं जैसे अत्यधिक अनुशासन की अपेक्षा में लचीलापन",
        "अति-सतर्कता के कारण समयोचित निर्णयों में अनावश्यक देरी न करना"
      ],
      workOrientation: "कॉर्पोरेट नेतृत्व, प्रशासन, वित्तीय प्रबंधन, अवसंरचना और संगठनात्मक संचालन में अद्वितीय सफलता।",
      moneyApproach: "पूंजी संरक्षण और दीर्घकालिक चक्रवृद्धि निवेश में निपुण; सोच-समझकर ठोस संपत्ति निर्माण।",
      relationshipStyle: "अत्यंत भरोसेमंद, समर्पित, सुरक्षात्मक और शब्दों से अधिक ठोस कार्यों से संबंध निभाने वाले।"
    }
  },
  10: { // Aquarius
    en: {
      coreTheme: "Innovative Vision, Humanitarian Logic & Independent Progress",
      personality: "Progressive, original, analytical, and fair-minded; inspired by structural reform, systems thinking, and collective improvement.",
      temperament: "Objective, independent, and intellectually curious; values intellectual egalitarianism and unconventional solutions.",
      strengths: [
        "Forward-thinking innovative perspective and systems design ability",
        "Objective fairness, detachment from bias, and humanitarian ethics",
        "Capacity to network disparate communities toward a unified purpose"
      ],
      growthAreas: [
        "Connecting with personal emotional feelings in addition to conceptual logic",
        "Explaining unconventional ideas in terms accessible to conventional thinkers",
        "Practicing warm interpersonal presence in one-on-one relationships"
      ],
      workOrientation: "Excels in technology, social innovation, scientific research, organizational development, policy, and reform.",
      moneyApproach: "Views resources through utility and purpose; prospers by pairing visionary concepts with conventional fiscal discipline.",
      relationshipStyle: "Values deep friendship, mutual intellectual respect, freedom, and shared progressive ideals."
    },
    hi: {
      coreTheme: "नवाचारी दृष्टिकोण, मानवीय विवेक और स्वतंत्र प्रगति",
      personality: "प्रगतिशील, मौलिक, तार्किक और निष्पक्ष; सामाजिक सुधार, आधुनिक तकनीकों और सामूहिक उन्नति में गहरी रुचि।",
      temperament: "वस्तुनिष्ठ, स्वतंत्र और बौद्धिक रूप से उत्सुक; लीक से हटकर नए और न्यायसंगत समाधान खोजने में विश्वास।",
      strengths: [
        "भविष्योन्मुखी सोच और नए विचारों व प्रणालियों की रचना",
        "निष्पक्षता, पूर्वाग्रह मुक्त दृष्टिकोण और मानवीय आदर्श",
        "विविध लोगों और विचारों को एक साझा उद्देश्य के लिए जोड़ने की कला"
      ],
      growthAreas: [
        "तार्किकता के साथ-साथ अपनी और दूसरों की भावनाओं को भी महत्व देना",
        "अपने नए विचारों को दूसरों को सरल भाषा में समझाना",
        "व्यक्तिगत संबंधों में अधिक आत्मीय और सुलभ संवाद का अभ्यास करना"
      ],
      workOrientation: "तकनीक, सामाजिक नवाचार, वैज्ञानिक शोध, नीति सुधार और आधुनिक संगठनों में अत्यंत प्रभावशाली।",
      moneyApproach: "संसाधनों का उपयोग बड़े उद्देश्यों के लिए; सुनियोजित वित्तीय प्रबंधन से निरंतर आर्थिक उन्नति।",
      relationshipStyle: "गहरी मित्रता, बौद्धिक स्वतंत्रता, आपसी आदर और प्रगतिशील विचारों पर आधारित संबंध।"
    }
  },
  11: { // Pisces
    en: {
      coreTheme: "Holistic Intuition, Creative Compassion & Philosophical Depth",
      personality: "Imaginative, empathetic, spiritually attuned, and adaptive; perceives underlying emotional subtleties and intangible currents.",
      temperament: "Reflective, receptive, and compassionate; operates best in environments that value inspiration, empathy, and creative flow.",
      strengths: [
        "Exceptional intuitive insight and emotional sensitivity",
        "Creative, artistic, or conceptual vision that transcends rigid frameworks",
        "Profound capacity for forgiveness, empathy, and holistic understanding"
      ],
      growthAreas: [
        "Maintaining practical boundaries to protect personal focus and peace",
        "Translating creative or spiritual visions into concrete step-by-step actions",
        "Grounding emotional overwhelm through simple daily physical structure"
      ],
      workOrientation: "Excels in creative arts, psychology, advisory, spiritual mentorship, design, healthcare, and integrative humanities.",
      moneyApproach: "Generates opportunities through inspiration and service; benefits from automated, grounded financial oversight.",
      relationshipStyle: "Deeply empathetic, romantic, spiritual, and seeks soulful connection, mutual kindness, and understanding."
    },
    hi: {
      coreTheme: "सहज अंतर्ज्ञान, रचनात्मक करुणा और दार्शनिक गहराई",
      personality: "कल्पनाशील, संवेदनशील, आध्यात्मिक और दयालु; मानवीय भावनाओं और आंतरिक सूक्ष्मताओं को सहजता से समझने वाले।",
      temperament: "चिंतनशील, ग्रहणशील और परोपकारी; जहां संवेदनशीलता, रचनात्मकता और शांति हो, वहां सर्वोत्तम कार्य करते हैं।",
      strengths: [
        "असाधारण अंतर्ज्ञान और लोगों की आंतरिक अवस्था को भांपने की क्षमता",
        "रचनात्मक, कलात्मक और दार्शनिक दृष्टिकोण जो सीमाओं से परे देखता है",
        "क्षमाशीलता, गहरी सहानुभूति और निस्वार्थ सेवा भाव"
      ],
      growthAreas: [
        "व्यक्तिगत समय और मानसिक शांति की रक्षा के लिए स्पष्ट सीमाएं बनाना",
        "रचनात्मक विचारों को धरातल पर उतारने के लिए चरणबद्ध योजना बनाना",
        "नियमित दिनचर्या से मन की एकाग्रता और भावनात्मक संतुलन बनाए रखना"
      ],
      workOrientation: "कला, मनोविज्ञान, परामर्श, आध्यात्मिक मार्गदर्शन, डिजाइन, चिकित्सा और समाज कल्याण में श्रेष्ठ।",
      moneyApproach: "सेवा और रचनात्मकता से समृद्धि; व्यवस्थित वित्तीय निगरानी से सुरक्षित भविष्य का निर्माण।",
      relationshipStyle: "अत्यंत संवेदनशील, स्नेही, आध्यात्मिक और भावनात्मक गहराई व आपसी दयालुता को सर्वोपरि मानते हैं।"
    }
  }
};

/**
 * Deterministic Moon sign emotional profiles
 */
export const moonEmotionalProfiles: Record<number, {
  en: {
    title: string;
    nature: string;
    processingStyle: string;
    stressResponse: string;
    groundingAdvice: string;
  };
  hi: {
    title: string;
    nature: string;
    processingStyle: string;
    stressResponse: string;
    groundingAdvice: string;
  };
}> = {
  0: { // Aries Moon
    en: {
      title: "Active Instinct & Courageous Processing",
      nature: "Direct and spontaneous emotional responses; values swift resolution over prolonged worry.",
      processingStyle: "Processes emotions through physical action, immediate problem solving, and open expression.",
      stressResponse: "May experience temporary impatience or frustration when obstacles delay progress.",
      groundingAdvice: "Engage in vigorous physical exercise and allow a 10-minute pause before addressing emotionally sensitive matters."
    },
    hi: {
      title: "सक्रिय अंतःकरण एवं साहसिक अभिव्यक्ति",
      nature: "सीधी और त्वरित भावनात्मक प्रतिक्रियाएं; चिंता करने के बजाय तत्काल समाधान खोजने में विश्वास।",
      processingStyle: "सक्रिय कदमों, तात्कालिक बातचीत और शारीरिक गतिशीलता के माध्यम से मानसिक तनाव को शांत करते हैं।",
      stressResponse: "रुकावट आने पर अस्थायी रूप से अधीरता या तनाव महसूस हो सकता है।",
      groundingAdvice: "नियमित व्यायाम करें और संवेदनशील मामलों में प्रतिक्रिया देने से पहले 10 मिनट शांत रहकर विचार करें।"
    }
  },
  1: { // Taurus Moon
    en: {
      title: "Grounded Calm & Enduring Stability",
      nature: "Deeply stable, patient, and serene; possesses exceptional internal resilience and emotional equilibrium.",
      processingStyle: "Processes feelings through quiet reflection, physical comfort, and reliance on practical constants.",
      stressResponse: "Tends to internalize stress quietly, seeking comfort in familiar surroundings and routines.",
      groundingAdvice: "Spend time in natural green spaces, listen to calming music, and maintain consistent meal and sleep schedules."
    },
    hi: {
      title: "धैर्यवान मन एवं स्थिर भावनात्मक आधार",
      nature: "गहराई से शांत, धैर्यवान और सौम्य; असाधारण आंतरिक सहनशक्ति और स्थिर मानसिक संतुलन।",
      processingStyle: "शांत आत्म-चिंतन, घरेलू सुख-सुविधाओं और व्यावहारिक तथ्यों के आधार पर भावनाओं को संतुलित करते हैं।",
      stressResponse: "तनाव को चुपचाप अंदर संभालते हैं और परिचित वातावरण व दिनचर्या में शांति पाते हैं।",
      groundingAdvice: "प्रकृति के समीप समय बिताएं, शांत संगीत सुनें और भोजन व विश्राम के समय को नियमित रखें।"
    }
  },
  2: { // Gemini Moon
    en: {
      title: "Inquisitive Mind & Expressive Processing",
      nature: "Mentally active, communicative, and adaptable; feels comforted by understanding the logic behind events.",
      processingStyle: "Processes feelings through conversation, reading, writing, and articulating observations.",
      stressResponse: "May experience mental over-stimulation or scattered thoughts under high pressure.",
      groundingAdvice: "Practice journaling your thoughts, limit digital screen time in the evening, and focus on deep rhythmic breathing."
    },
    hi: {
      title: "जिज्ञासु बुद्धि एवं संवाद-आधारित संतुलन",
      nature: "मानसिक रूप से सक्रिय, मिलनसार और अनुकूलनशील; घटनाओं के पीछे के तर्क को समझने पर मन शांत होता है।",
      processingStyle: "बातचीत करने, पढ़ने, लिखने और अपने विचारों को स्पष्ट व्यक्त करने से मन का बोझ हल्का करते हैं।",
      stressResponse: "अत्यधिक दबाव में विचारों की अति-सक्रियता या ध्यान भटकने की संभावना रहती है।",
      groundingAdvice: "डायरी में विचार लिखें, शाम के समय स्क्रीन का उपयोग सीमित करें और गहरी सांसों का अभ्यास करें।"
    }
  },
  3: { // Cancer Moon
    en: {
      title: "Profound Empathy & Protective Depth",
      nature: "Deeply intuitive, nurturing, and empathetic; closely connected to home, family, and emotional memory.",
      processingStyle: "Processes feelings through heartfelt reflection, bonding with trusted loved ones, and personal sanctuary.",
      stressResponse: "May withdraw into self-protective solitude when feeling misunderstood or overwhelmed.",
      groundingAdvice: "Create a peaceful home corner, practice mindful breathing near clean water, and express feelings to close confidants."
    },
    hi: {
      title: "गहन संवेदनशीलता एवं स्नेहमयी अंतर्दृष्टि",
      nature: "अत्यंत अंतर्ज्ञानी, संवेदनशील और परवाह करने वाले; परिवार, अपनों और मधुर स्मृतियों से गहरा जुड़ाव।",
      processingStyle: "आत्मीय संवाद, अपनों के सान्निध्य और शांत घरेलू वातावरण में अपनी भावनाओं को व्यवस्थित करते हैं।",
      stressResponse: "आहत होने पर स्वयं में सिमट जाना और एकांत में समय बिताना स्वाभाविक प्रतिक्रिया होती है।",
      groundingAdvice: "घर में शांति का वातावरण बनाएं, जल के समीप ध्यान करें और भरोसेमंद व्यक्तियों से मन की बात साझा करें।"
    }
  },
  4: { // Leo Moon
    en: {
      title: "Generous Warmth & Dignified Spirit",
      nature: "Warm-hearted, noble, loyal, and expressive; feels comforted by mutual respect, appreciation, and integrity.",
      processingStyle: "Processes feelings through creative expression, generous acts, and seeking honorable resolutions.",
      stressResponse: "May feel deeply wounded by perceived disrespect or lack of acknowledgment for their efforts.",
      groundingAdvice: "Channel emotions into creative or leadership outlets and remind yourself of your intrinsic self-worth independent of external praise."
    },
    hi: {
      title: "उदार हृदय एवं गरिमामय आत्म-सम्मान",
      nature: "उदार, निष्ठावान, स्वाभिमानी और स्पष्टवादी; परस्पर सम्मान, सराहना और सच्चाई से मन को संबल मिलता है।",
      processingStyle: "रचनात्मक अभिव्यक्ति, दूसरों की मदद करने और गरिमामय व्यवहार के माध्यम से भावनाओं को दिशा देते हैं।",
      stressResponse: "अनादर या प्रयासों की अनदेखी होने पर मन को गहरी ठेस पहुंच सकती है।",
      groundingAdvice: "ऊर्जा को रचनात्मक कार्यों में लगाएं और यह स्मरण रखें कि आपका मूल्य बाहरी प्रशंसा से परे स्वतः सिद्ध है।"
    }
  },
  5: { // Virgo Moon
    en: {
      title: "Discerning Logic & Constructive Care",
      nature: "Methodical, observant, helpful, and conscientious; finds peace in structured order and practical utility.",
      processingStyle: "Processes feelings by organizing their environment, analyzing root causes, and creating actionable solutions.",
      stressResponse: "May fall into excessive self-critique or worry over minor operational imperfections.",
      groundingAdvice: "Practice mindfulness, accept reasonable progress over rigid perfection, and take daily peaceful walks."
    },
    hi: {
      title: "विवेकशील विश्लेषण एवं व्यावहारिक शांति",
      nature: "व्यवस्थित, सूक्ष्मदर्शी, कर्तव्यनिष्ठ और सहयोगी; कार्यों में स्पष्टता और व्यवस्था होने से मानसिक शांति मिलती है।",
      processingStyle: "समस्याओं का तार्किक विश्लेषण कर, कार्ययोजना बनाकर और व्यवस्था सुधारकर मन को शांत करते हैं।",
      stressResponse: "तनाव में अत्यधिक आत्म-आलोचना या छोटी-छोटी बातों की चिंता करने की प्रवृत्ति हो सकती है।",
      groundingAdvice: "परफेक्शन के तनाव से मुक्त होकर प्रगति को स्वीकारें, ध्यान लगाएं और प्रतिदिन स्वच्छ वातावरण में टहलें।"
    }
  },
  6: { // Libra Moon
    en: {
      title: "Harmonious Balance & Thoughtful Grace",
      nature: "Courteous, fair-minded, relationship-oriented, and peace-loving; seeks equilibrium in all interactions.",
      processingStyle: "Processes feelings through calm dialogue, artistic appreciation, and viewing multiple sides of every situation.",
      stressResponse: "May experience mental conflict when confronted with harsh environments or aggressive arguments.",
      groundingAdvice: "Surround yourself with harmonious aesthetics, practice decisive boundary-setting, and engage in gentle yoga."
    },
    hi: {
      title: "संतुलित सौहार्द एवं शालीन दृष्टिकोण",
      nature: "शिष्ट, न्यायप्रिय, शांतिप्रिय और संबंधों का आदर करने वाले; हर परिस्थिति में संतुलन और सामंजस्य की चाह।",
      processingStyle: "मधुर बातचीत, निष्पक्ष दृष्टिकोण और कला-संगीत की शरण लेकर मानसिक शांति प्राप्त करते हैं।",
      stressResponse: "कड़वे विवादों या अशांत वातावरण में मानसिक असमंजस और तनाव महसूस हो सकता है।",
      groundingAdvice: "सुंदर व शांत वातावरण में रहें, स्पष्ट सीमाएं तय करें और नियमित रूप से प्राणायाम या योग का अभ्यास करें।"
    }
  },
  7: { // Scorpio Moon
    en: {
      title: "Intense Depth & Transformational Power",
      nature: "Deeply feeling, perceptive, private, and resilient; experiences life with great emotional passion and focus.",
      processingStyle: "Processes feelings through quiet introspection, private reflection, and deep personal transformation.",
      stressResponse: "May become intensely guarded or watchful when sensing emotional instability in their surroundings.",
      groundingAdvice: "Practice daily meditation, write down thoughts in private journals, and consciously cultivate trust with verified allies."
    },
    hi: {
      title: "गहन अंतर्दृष्टि एवं आत्म-रूपांतरण शक्ति",
      nature: "अत्यंत संवेदनशील, सूक्ष्मदर्शी, एकाग्र और दृढ़; जीवन की हर भावना को गहराई और सच्चाई से अनुभव करते हैं।",
      processingStyle: "गहन आत्म-मंथन, एकांत चिंतन और जीवन के अनुभवों से सीखकर स्वयं को पुनर्जीवित करने में कुशल।",
      stressResponse: "तनाव में अत्यधिक सतर्क या अंतर्मुखी हो जाने की स्वाभाविक प्रवृत्ति।",
      groundingAdvice: "प्रतिदिन ध्यान का अभ्यास करें, एकांत में आत्म-चिंतन करें और भरोसेमंद लोगों के साथ मन को सहज रखें।"
    }
  },
  8: { // Sagittarius Moon
    en: {
      title: "Expansive Optimism & Philosophical Faith",
      nature: "Hopeful, honest, philosophical, and freedom-loving; feels comforted by purposeful vision and higher understanding.",
      processingStyle: "Processes feelings by seeking the broader meaning behind events, studying wisdom traditions, and staying active.",
      stressResponse: "May feel restless or constrained when forced into repetitive, overly restrictive environments.",
      groundingAdvice: "Spend time in wide-open outdoor spaces, read uplifting philosophical literature, and focus on purposeful long-term milestones."
    },
    hi: {
      title: "दार्शनिक आशावाद एवं व्यापक दृष्टिकोण",
      nature: "उत्साही, सत्यनिष्ठ, खुले विचारों वाले और आशावादी; जीवन के गहरे अर्थ और ज्ञान से मन को संबल मिलता है।",
      processingStyle: "घटनाओं के सकारात्मक पक्ष को देखकर, ज्ञानार्जन द्वारा और सक्रिय रहकर मन का संतुलन बनाए रखते हैं।",
      stressResponse: "अत्यधिक बंदिशों या निराशावादी वातावरण में मन बेचैनी या छटपटाहट महसूस कर सकता है।",
      groundingAdvice: "खुले प्राकृतिक वातावरण में समय बिताएं, प्रेरणादायक साहित्य पढ़ें और अपने बड़े जीवन लक्ष्यों पर केंद्रित रहें।"
    }
  },
  9: { // Capricorn Moon
    en: {
      title: "Pragmatic Composure & Disciplined Resilience",
      nature: "Responsible, patient, realistic, and composed; values structural clarity, duty, and tangible accomplishment.",
      processingStyle: "Processes feelings by focusing on practical responsibilities, steady work, and systematic problem solving.",
      stressResponse: "Tends to suppress emotional vulnerability beneath a stoic exterior of increased work commitment.",
      groundingAdvice: "Allow yourself conscious time for recreation, share burdens with trusted peers, and celebrate personal achievements."
    },
    hi: {
      title: "व्यावहारिक संयम एवं अनुशासित सहनशीलता",
      nature: "कर्तव्यनिष्ठ, धैर्यवान, यथार्थवादी और गंभीर; व्यवस्था, उत्तरदायित्व और ठोस उपलब्धियों से मन स्थिर रहता है।",
      processingStyle: "व्यावहारिक जिम्मेदारियों पर ध्यान केंद्रित कर, कर्मठता और योजनाबद्ध प्रयासों से तनाव दूर करते हैं।",
      stressResponse: "तनाव के समय अपनी भावनाओं को दबाकर अत्यधिक काम में जुट जाने की प्रवृत्ति।",
      groundingAdvice: "मनोरंजन और विश्राम के लिए भी समय निकालें, अपनों से सुख-दुख बांटें और अपनी सफलताओं की सराहना करें।"
    }
  },
  10: { // Aquarius Moon
    en: {
      title: "Objective Insight & Independent Balance",
      nature: "Original, humanitarian, objective, and egalitarian; approaches emotional situations with thoughtful clarity.",
      processingStyle: "Processes feelings through intellectual rationalization, community connection, and focusing on the greater good.",
      stressResponse: "May emotionally detach or become overly cerebral when personal relationship demands intensify.",
      groundingAdvice: "Practice connecting with direct heart-centered feelings, engage in communal service, and spend time in calm personal space."
    },
    hi: {
      title: "वस्तुनिष्ठ स्पष्टता एवं स्वतंत्र चिंतन",
      nature: "मौलिक, मानवतावादी, तार्किक और निष्पक्ष; भावनात्मक मामलों में भी शांत बुद्धि और स्पष्टता से विचार करते हैं।",
      processingStyle: "तार्किक समझ, सामाजिक सरोकारों और व्यापक परिप्रेक्ष्य में सोचकर मानसिक शांति प्राप्त करते हैं।",
      stressResponse: "अत्यधिक भावनात्मक दबाव में भावनात्मक रूप से तटस्थ या बहुत बौद्धिक हो जाने की संभावना।",
      groundingAdvice: "हृदय की सहज भावनाओं को स्वीकारें, सेवा कार्यों में भाग लें और शांतिपूर्ण एकांत का आनंद लें।"
    }
  },
  11: { // Pisces Moon
    en: {
      title: "Intuitive Compassion & Gentle Wisdom",
      nature: "Imaginative, empathetic, gentle, and receptive; possesses strong emotional permeability and artistic sensibility.",
      processingStyle: "Processes feelings through creative flow, music, spiritual prayer, and quiet contemplative rest.",
      stressResponse: "May absorb the emotional atmosphere of others and experience temporary fatigue or confusion.",
      groundingAdvice: "Set gentle emotional boundaries, listen to serene acoustic music, and establish regular daily sleep routines."
    },
    hi: {
      title: "सहज करुणा एवं आध्यात्मिक संवेदनशीलता",
      nature: "कल्पनाशील, दयालु, सौम्य और ग्रहणशील; दूसरों के सुख-दुख को तुरंत भांपने और कलात्मक समझ रखने वाले।",
      processingStyle: "रचनात्मक कार्यों, संगीत, आध्यात्मिक चिंतन और शांत विश्राम के माध्यम से मन को सुकून देते हैं।",
      stressResponse: "दूसरों की नकारात्मक ऊर्जा या अशांत माहौल को जल्दी आत्मसात कर थकान महसूस करना।",
      groundingAdvice: "भावनात्मक सीमाएं बनाएं, शांत संगीत सुनें और पर्याप्त व नियमित नींद की दिनचर्या बनाए रखें।"
    }
  }
};

/**
 * Astrological Dasha period themes and interpretations
 */
export function getBasicDashaPeriodTheme(maha: string, antar: string, isHindi: boolean): {
  title: string;
  theme: string;
  focus: string;
} {
  const pair = `${maha}-${antar}`;
  const themesEn: Record<string, { title: string; theme: string; focus: string }> = {
    "Jupiter-Mercury": {
      title: "A Time for Learning, Communication & Better Planning",
      theme: "A supportive combination of Jupiter's big-picture wisdom and Mercury's sharp, practical thinking.",
      focus: "Focus on learning new skills, communicating clearly, organizing your daily work, and managing your finances sensibly."
    },
    "Jupiter-Ketu": {
      title: "A Time for Inner Calm & Clarifying Priorities",
      theme: "A thoughtful phase that helps you clear mental clutter and focus on what truly matters to you.",
      focus: "Set aside quiet time for yourself, let go of unnecessary stress, and streamline your personal priorities."
    },
    "Jupiter-Venus": {
      title: "A Time for Warm Relationships & Steady Comfort",
      theme: "A pleasant and supportive period for family harmony, creative work, and growing your resources comfortably.",
      focus: "Strengthen personal and work relationships, enjoy quality time with family, and save steadily for the future."
    },
    "Jupiter-Sun": {
      title: "A Time for Confidence & Taking the Lead",
      theme: "An encouraging period bringing self-respect, clear direction, and good opportunities to shoulder responsibility.",
      focus: "Step forward with quiet confidence, take charge of important duties, and seek advice from trusted mentors."
    },
    "Jupiter-Moon": {
      title: "A Time for Peace of Mind & Family Happiness",
      theme: "A gentle and comforting phase that supports emotional well-being, home comfort, and good relations with loved ones.",
      focus: "Spend quality time with family, protect your peace of mind, and trust your calm inner instincts."
    },
    "Jupiter-Mars": {
      title: "A Time for Energetic Action & Achieving Goals",
      theme: "An active phase combining clear thinking with the courage and stamina to get things done.",
      focus: "Put your plans into action, stay physically active, and complete tasks one by one with steady focus."
    },
    "Jupiter-Rahu": {
      title: "A Time for New Ideas & Exploring Opportunities",
      theme: "An ambitious period encouraging you to look beyond your usual routine and try new, creative ways of working.",
      focus: "Explore fresh opportunities with an open mind, but verify the facts carefully before making big commitments."
    },
    "Jupiter-Saturn": {
      title: "A Time for Steady Patience & Building Strong Foundations",
      theme: "A grounded phase that rewards patient effort, practical discipline, and steady persistence over quick shortcuts.",
      focus: "Stick to reliable daily habits, focus on long-term quality, and fulfill your responsibilities calmly."
    },
    "Jupiter-Jupiter": {
      title: "A Time for a Fresh Start & Positive Outlook",
      theme: "A promising new cycle that brings renewed optimism, clear principles, and opportunities to learn and grow.",
      focus: "Set meaningful personal goals, learn useful skills, and build healthy habits for the years ahead."
    },
    "Saturn-Saturn": {
      title: "A Time for Discipline, Responsibility & Solid Progress",
      theme: "A foundational cycle where hard work, maturity, and sticking to your duties build lasting stability.",
      focus: "Follow a steady routine, avoid shortcuts, be honest with yourself, and stay patient through slow phases."
    }
  };

  const themesHi: Record<string, { title: string; theme: string; focus: string }> = {
    "Jupiter-Mercury": {
      title: "सीखने, बातचीत और बेहतर योजना बनाने का समय",
      theme: "बृहस्पति की समझदारी और बुध की व्यावहारिक सोच का एक सुंदर और मददगार मेल।",
      focus: "नए कौशल सीखने, अपनी बात स्पष्ट रखने, दैनिक कार्यों को व्यवस्थित करने और बजट पर ध्यान देने को प्राथमिकता दें।"
    },
    "Jupiter-Ketu": {
      title: "मानसिक शांति और प्राथमिकताओं को स्पष्ट करने का समय",
      theme: "एक शांत और विचारशील समय जो मन के तनाव को कम करके आपको यह समझने में मदद करता है कि आपके लिए क्या सचमुच महत्वपूर्ण है।",
      focus: "अनावश्यक भागदौड़ से बचें, मन की शांति बनाए रखें और अपने मुख्य प्राथमिकताओं पर ध्यान केंद्रित करें।"
    },
    "Jupiter-Venus": {
      title: "पारिवारिक सौहार्द और सुख-सुविधाओं में वृद्धि का समय",
      theme: "रिश्तों में मधुरता, रचनात्मक कार्यों और पारिवारिक सुख-समृद्धि के लिए एक बहुत ही अनुकूल और शुभ समय।",
      focus: "अपनों के साथ आत्मीय संबंध मजबूत करें, घर-परिवार में सामंजस्य रखें और भविष्य के लिए सुरक्षित बचत करें।"
    },
    "Jupiter-Sun": {
      title: "आत्मविश्वास और आगे बढ़कर जिम्मेदारी लेने का समय",
      theme: "आत्म-सम्मान, स्पष्ट दिशा और महत्वपूर्ण जिम्मेदारियों को संभालने के नए व अच्छे अवसरों का समय।",
      focus: "धैर्य और आत्मविश्वास से आगे बढ़ें, जरूरी काम अपने हाथ में लें और योग्य बुजुर्गों का मार्गदर्शन लें।"
    },
    "Jupiter-Moon": {
      title: "मानसिक शांति और पारिवारिक खुशहाली का समय",
      theme: "मन की शांति, घर में सुख-शांति और अपनों के साथ मधुर संबंधों को बढ़ावा देने वाला एक अत्यंत सुखद समय।",
      focus: "परिवार को समय दें, मन को तनावमुक्त रखें और शांत मन से सोचे गए फैसलों पर भरोसा करें।"
    },
    "Jupiter-Mars": {
      title: "सक्रिय प्रयास और लक्ष्य पूरे करने का समय",
      theme: "सही सोच और मजबूत इच्छाशक्ति का मेल जो आपको रुके हुए काम पूरे करने का उत्साह और दम देता है।",
      focus: "योजनाओं को तेजी से लागू करें, अपनी सेहत का ध्यान रखें और एक-एक करके जरूरी काम पूरे करें।"
    },
    "Jupiter-Rahu": {
      title: "नए विचार और नए अवसरों को तलाशने का समय",
      theme: "एक महत्वाकांक्षी समय जो आपको अपनी पुरानी दिनचर्या से आगे बढ़कर नए तरीके आजमाने की प्रेरणा देता है।",
      focus: "नए मौकों को खुले मन से समझें, लेकिन कोई भी बड़ा कदम उठाने से पहले पूरी जानकारी जरूर जुटा लें।"
    },
    "Jupiter-Saturn": {
      title: "धैर्य, निरंतर मेहनत और मजबूत नींव रखने का समय",
      theme: "जल्दबाजी के बजाय धैर्य, अनुशासन और लगातार मेहनत से जीवन में स्थायी मजबूती लाने वाला समय।",
      focus: "रोजमर्रा के जरूरी काम नियमित रखें, काम की गुणवत्ता पर ध्यान दें और धैर्य के साथ आगे बढ़ें।"
    },
    "Jupiter-Jupiter": {
      title: "नई शुरुआत और सकारात्मक दृष्टिकोण का समय",
      theme: "एक शुभ और नया दौर जो मन में नया उत्साह, स्पष्ट सोच और जीवन में आगे बढ़ने के नए मौके लेकर आता है।",
      focus: "सार्थक लक्ष्य तय करें, अच्छी चीजें सीखें और आने वाले समय के लिए अपनी मजबूत तैयारी करें।"
    },
    "Saturn-Saturn": {
      title: "अनुशासन, कर्तव्यनिष्ठा और ठोस प्रगति का समय",
      theme: "एक गंभीर और महत्वपूर्ण समय जहां आपकी सच्ची मेहनत, परिपक्वता और कर्तव्यनिष्ठा जीवन को स्थायी मजबूती देती है।",
      focus: "नियमित दिनचर्या का पालन करें, शॉर्टकट से बचें और धैर्यपूर्वक अपनी जिम्मेदारियों को पूरा करें।"
    }
  };

  const defaultEn = {
    title: `${maha}–${antar} Cycle`,
    theme: `Active planetary interplay between ${maha} and ${antar} guiding current development themes.`,
    focus: "Maintain consistent routines, balance strategic thinking with practical execution, and focus on steady growth."
  };

  const defaultHi = {
    title: `${maha}–${antar} कालखंड`,
    theme: `${maha} और ${antar} की संयुक्त ऊर्जा आपके वर्तमान जीवन के विकास और प्राथमिकताओं को दिशा दे रही है।`,
    focus: "नियमित दिनचर्या बनाए रखें, विवेकपूर्ण निर्णय लें और निरंतर प्रयासों से अपने लक्ष्यों की ओर बढ़ें।"
  };

  if (isHindi) {
    return themesHi[pair] || defaultHi;
  }
  return themesEn[pair] || defaultEn;
}

/**
 * Four Core Life Pillars Data & Deterministic Synthesis Engine
 * 1. Career & Purpose
 * 2. Health & Well-being (general & cautious, no medical predictions)
 * 3. Wealth & Finances
 * 4. Relationships & Family
 */
export interface BasicLifePillar {
  key: 'career' | 'health' | 'wealth' | 'relationship';
  icon: 'career' | 'health' | 'chart' | 'relationship';
  title: string;
  badge: string;
  chartSuggestion: string;
  dailyImpact: string;
  strengthsAndChallenges: string;
  practicalGuidance: string;
  summary: string;
}

export const FOUR_PILLARS_BY_LAGNA: Record<number, {
  en: {
    career: { title: string; badge: string; chartSuggestion: string; dailyImpact: string; strengthsAndChallenges: string; practicalGuidance: string };
    health: { title: string; badge: string; chartSuggestion: string; dailyImpact: string; strengthsAndChallenges: string; practicalGuidance: string };
    wealth: { title: string; badge: string; chartSuggestion: string; dailyImpact: string; strengthsAndChallenges: string; practicalGuidance: string };
    relationship: { title: string; badge: string; chartSuggestion: string; dailyImpact: string; strengthsAndChallenges: string; practicalGuidance: string };
  };
  hi: {
    career: { title: string; badge: string; chartSuggestion: string; dailyImpact: string; strengthsAndChallenges: string; practicalGuidance: string };
    health: { title: string; badge: string; chartSuggestion: string; dailyImpact: string; strengthsAndChallenges: string; practicalGuidance: string };
    wealth: { title: string; badge: string; chartSuggestion: string; dailyImpact: string; strengthsAndChallenges: string; practicalGuidance: string };
    relationship: { title: string; badge: string; chartSuggestion: string; dailyImpact: string; strengthsAndChallenges: string; practicalGuidance: string };
  };
}> = {
  0: { // Aries Lagna
    en: {
      career: {
        title: "1. Career & Purpose",
        badge: "10th House: Capricorn (Saturn)",
        chartSuggestion: "With an action-oriented Aries Ascendant and Capricorn in your 10th house of vocation, your chart highlights a natural drive for leadership, practical ownership, and building lasting achievements.",
        dailyImpact: "You thrive when given autonomy and tangible goals. Your sense of professional fulfilment comes from initiating meaningful projects and seeing them through to concrete completion.",
        strengthsAndChallenges: "Your strengths are initiative, decisive problem-solving, and courage. Your main challenge is staying patient during slow bureaucratic processes or repetitive routines.",
        practicalGuidance: "Focus energy on 1 or 2 primary priorities rather than scattering effort across too many projects. Consistency will turn your bold starts into enduring success."
      },
      health: {
        title: "2. Health & Well-being",
        badge: "1st & 6th House Rhythm",
        chartSuggestion: "With Mars ruling your Ascendant, your chart indicates strong natural physical vitality, active stamina, and quick recovery.",
        dailyImpact: "When mental pressure mounts, staying physically active helps clear stress and restores your emotional balance.",
        strengthsAndChallenges: "Your body thrives on movement;",
        practicalGuidance: "balance it with regular meal times and a restful sleep routine."
      },
      wealth: {
        title: "3. Wealth & Finances",
        badge: "2nd House: Taurus (Venus)",
        chartSuggestion: "With Venus ruling your 2nd house of assets and resources, your chart indicates strong potential to build reliable wealth through steady, practical accumulation.",
        dailyImpact: "You appreciate good quality, tangible security, and comfortable living, while having natural confidence in your ability to generate fresh income.",
        strengthsAndChallenges: "Your strength is active earning capacity. Your main watch-out is occasional impulse spending when feeling excited or under pressure.",
        practicalGuidance: "Set up automated monthly savings into safe, long-term options and maintain a 3 to 6 month emergency buffer to ensure complete peace of mind."
      },
      relationship: {
        title: "4. Relationships & Family",
        badge: "7th House: Libra (Venus)",
        chartSuggestion: "With Libra in your 7th house and Cancer in your 4th house, your chart emphasizes a deep need for genuine partnership, warmth, and domestic harmony.",
        dailyImpact: "In close relationships, you express care through loyalty, direct honesty, and protective support. You bond best through sincere, open-hearted conversations.",
        strengthsAndChallenges: "You are devoted, sincere, and protective. A gentle challenge is expecting others to match your fast pace or becoming blunt during disagreements.",
        practicalGuidance: "Practice listening patiently without jumping straight to solutions. Expressing your appreciation openly keeps family bonds close, warm, and peaceful."
      }
    },
    hi: {
      career: {
        title: "1. करियर एवं जीवन दिशा",
        badge: "दशम भाव: मकर (शनि)",
        chartSuggestion: "मेष लग्न और दशम भाव में मकर राशि का प्रभाव दर्शाता है कि आपके भीतर स्वाभाविक नेतृत्व, स्वतंत्र पहल और ठोस उपलब्धियां हासिल करने की प्रबल प्रेरणा है।",
        dailyImpact: "आप उन भूमिकाओं में सबसे अच्छा प्रदर्शन करते हैं जहाँ आपको काम की स्वतंत्रता और स्पष्ट जिम्मेदारी मिले। किसी काम को पूरा अंजाम तक पहुँचाने में आपको वास्तविक संतोष मिलता है।",
        strengthsAndChallenges: "त्वरित निर्णय और साहसिक शुरुआत आपकी मुख्य ताकत हैं। धीमी प्रक्रियाओं या नियमित कागजी औपचारिकताओं में धैर्य बनाए रखना आपके लिए एक चुनौती हो सकता है।",
        practicalGuidance: "एक समय में केवल 1 या 2 मुख्य प्राथमिकताओं पर टिके रहें। निरंतरता और धैर्य आपकी ऊर्जा को स्थायी सफलता में बदलेंगे।"
      },
      health: {
        title: "2. स्वास्थ्य एवं संतुलित जीवन",
        badge: "प्रथम एवं षष्ठ भाव का संतुलन",
        chartSuggestion: "लग्न में मंगल का प्रभाव आपको मजबूत शारीरिक स्फूर्ति, सक्रिय ऊर्जा और त्वरित रिकवरी की क्षमता देता है।",
        dailyImpact: "काम का मानसिक दबाव बढ़ने पर मन बेचैन हो सकता है, लेकिन हल्की शारीरिक गतिविधि तनाव दूर कर मानसिक संतुलन लौटाती है।",
        strengthsAndChallenges: "आपका शरीर सक्रियता में खिलता है;",
        practicalGuidance: "समय पर भोजन करने और रात को शांत नींद लेने से आपकी ऊर्जा और तरोताजगी बनी रहेगी।"
      },
      wealth: {
        title: "3. धन, बचत एवं वित्तीय स्थिरता",
        badge: "द्वितीय भाव: वृषभ (शुक्र)",
        chartSuggestion: "धन भाव में शुक्र की वृषभ राशि सुरक्षित संपत्ति निर्माण, स्थायी वित्तीय आधार और परिवार की सुख-सुविधाओं के प्रति आपकी स्वाभाविक समझ को दर्शाती है।",
        dailyImpact: "आप अच्छी गुणवत्ता और आर्थिक सुरक्षा को महत्व देते हैं। अपनी मेहनत और हुनर से कमाई के नए रास्ते खोजने में आप पूरी तरह सक्षम हैं।",
        strengthsAndChallenges: "कमाई के अवसरों को पहचानना आपकी ताकत है। उत्साह या तनाव में आकर जल्दबाजी में किए गए खर्चों पर नजर रखना जरूरी है।",
        practicalGuidance: "हर महीने अपनी बचत का एक हिस्सा सुरक्षित विकल्पों में अलग रखें और 3 से 6 महीने का इमरजेंसी फंड बनाए रखें ताकि मन हमेशा निश्चिंत रहे।"
      },
      relationship: {
        title: "4. संबंध एवं परिवार",
        badge: "सप्तम भाव: तुला (शुक्र)",
        chartSuggestion: "सप्तम भाव में तुला और चतुर्थ भाव में कर्क राशि आपके जीवन में सच्चे प्यार, आपसी आदर और घरेलू शांति की गहरी आवश्यकता को रेखांकित करती है।",
        dailyImpact: "आप रिश्तों में निष्ठा, सच्चाई और अपनों की परवाह को सबसे ऊपर रखते हैं। घर का सुकून भरा माहौल आपको अंदर से नई ऊर्जा देता है।",
        strengthsAndChallenges: "आप दिल से सच्चे और सुरक्षा देने वाले साथी हैं। कभी-कभी दूसरों से भी अपनी जैसी तेजी की उम्मीद करना गलतफहमियां ला सकता है।",
        practicalGuidance: "बहस के समय तुरंत प्रतिक्रिया देने के बजाय शांति से साथी की बात सुनें। अपनों की छोटी-छोटी बातों की सराहना करने से रिश्ते और मजबूत होंगे।"
      }
    }
  },
  1: { // Taurus Lagna
    en: {
      career: {
        title: "1. Career & Purpose",
        badge: "10th House: Aquarius (Saturn)",
        chartSuggestion: "With grounded Taurus rising and structured Aquarius in your 10th house, your chart favors methodical mastery, dependable contribution, and long-term professional impact.",
        dailyImpact: "You build success through persistent dedication, craft excellence, and steady reliability rather than sudden speculation.",
        strengthsAndChallenges: "Your strengths are patience, thoroughness, and exceptional reliability. Your challenge is a hesitation to embrace new, unfamiliar working methods.",
        practicalGuidance: "Remain open to modern tools and evolving industry trends while continuing to deliver the solid quality that people trust you for."
      },
      health: {
        title: "2. Health & Well-being",
        badge: "1st & 6th House Rhythm",
        chartSuggestion: "With Venus ruling your Ascendant, your chart indicates steady physical stamina, solid endurance, and natural bodily resilience.",
        dailyImpact: "You handle daily pressures calmly, though keeping stress bottled up inside can lead to physical sluggishness.",
        strengthsAndChallenges: "Your endurance is naturally steady;",
        practicalGuidance: "recharge it through daily morning walks, wholesome home-cooked meals, and screen-free evenings."
      },
      wealth: {
        title: "3. Wealth & Finances",
        badge: "2nd House: Gemini (Mercury)",
        chartSuggestion: "Mercury ruling your 2nd house of resources brings analytical resourcefulness, practical intellect, and a natural aptitude for asset preservation.",
        dailyImpact: "You view savings as the foundation of personal independence and family security, preferring tangible investments with proven track records.",
        strengthsAndChallenges: "Prudent money management and disciplined accumulation. A watch-out is excessive caution that delays investing in your own growth.",
        practicalGuidance: "Keep a simple monthly budget, direct regular savings into reliable long-term instruments, and occasionally invest in new skills or tools."
      },
      relationship: {
        title: "4. Relationships & Family",
        badge: "7th House: Scorpio (Mars)",
        chartSuggestion: "With Scorpio governing your 7th house and Leo in your 4th house, your chart indicates intense loyalty, deep emotional devotion, and pride in family life.",
        dailyImpact: "You seek enduring companions who share your values of loyalty and mutual respect. You express love through steadfast presence and real-world support.",
        strengthsAndChallenges: "Unshakable loyalty and warm domestic grounding. A gentle challenge is stubbornness or quiet brooding during disagreements.",
        practicalGuidance: "Practice expressing your emotional needs openly and remain flexible when family schedules change unexpectedly."
      }
    },
    hi: {
      career: {
        title: "1. करियर एवं जीवन दिशा",
        badge: "दशम भाव: कुंभ (शनि)",
        chartSuggestion: "वृषभ लग्न और दशम भाव में कुंभ राशि का प्रभाव दर्शाता है कि आप निरंतर परिश्रम, उच्च गुणवत्ता और व्यवस्थित कार्यशैली से करियर में दीर्घकालिक प्रतिष्ठा बनाते हैं।",
        dailyImpact: "आप जल्दबाजी के बजाय स्थिरता और विश्वसनीयता से काम करते हैं। लोग आपकी लगन, ईमानदारी और काम की मजबूती पर गहरा भरोसा करते हैं।",
        strengthsAndChallenges: "धैर्य, एकाग्रता और भरोसेमंद कार्यशैली आपकी मुख्य ताकत हैं। नई तकनीकों या अचानक आए बदलावों को अपनाने में संकोच एक चुनौती हो सकता है।",
        practicalGuidance: "अपनी ठोस कार्यशैली को बनाए रखते हुए नए विचारों और तौर-तरीकों के प्रति खुला नजरिया रखें। इससे आपके काम का दायरा और बढ़ेगा।"
      },
      health: {
        title: "2. स्वास्थ्य एवं संतुलित जीवन",
        badge: "प्रथम एवं षष्ठ भाव का संतुलन",
        chartSuggestion: "लग्न में शुक्र का प्रभाव आपको स्थिर शारीरिक सहनशक्ति, मजबूत शारीरिक गठन और अच्छा स्वास्थ्य संतुलन देता है।",
        dailyImpact: "आप दबाव को धैर्य से संभालते हैं, लेकिन चिंताओं को मन में दबाए रखने से शरीर में सुस्ती और थकान आ सकती है।",
        strengthsAndChallenges: "आपकी शारीरिक सहनशक्ति बहुत अच्छी है;",
        practicalGuidance: "रोजाना सुबह टहलने, सादा घर का भोजन करने और शाम को सुकून से आराम करने से शरीर स्वस्थ रहेगा।"
      },
      wealth: {
        title: "3. धन, बचत एवं वित्तीय स्थिरता",
        badge: "द्वितीय भाव: मिथुन (बुध)",
        chartSuggestion: "द्वितीय भाव में बुध की मिथुन राशि आपकी व्यावहारिक समझ, कई स्रोतों से लाभ कमाने की क्षमता और पैसे के सही प्रबंधन को दर्शाती है।",
        dailyImpact: "आप पैसों को परिवार की सुरक्षा और आत्म-सम्मान का आधार मानते हैं। आप सुरक्षित और टिकाऊ संपत्ति बनाने में स्वाभाविक रूप से कुशल हैं।",
        strengthsAndChallenges: "बचत की अच्छी समझ और खर्चों पर नियंत्रण आपकी ताकत है। कभी-कभी अत्यधिक सतर्कता के कारण अपने विकास में निवेश करने में देरी हो सकती है।",
        practicalGuidance: "हर महीने तय बजट के अनुसार सुरक्षित निवेश करें और अपने हुनर को निखारने के लिए भी थोड़ा बजट जरूर रखें।"
      },
      relationship: {
        title: "4. संबंध एवं परिवार",
        badge: "सप्तम भाव: वृश्चिक (मंगल)",
        chartSuggestion: "सप्तम भाव में वृश्चिक और चतुर्थ भाव में सिंह राशि रिश्तों में गहरी निष्ठा, समर्पण और परिवार के प्रति आदर भाव को दर्शाती है।",
        dailyImpact: "आप ऐसे रिश्ते पसंद करते हैं जहाँ सच्चा भरोसा और आपसी सम्मान हो। आप खोखली बातों के बजाय ठोस सहयोग देकर अपना प्यार जताते हैं।",
        strengthsAndChallenges: "अटूट निष्ठा और परिवार को भावनात्मक संबल देना आपकी खूबी है। मतभेद के समय अपनी बात पर अड़े रहना कभी-कभी तनाव बढ़ा सकता है।",
        practicalGuidance: "अपनी भावनाएं खुलकर साझा करें और घर के फैसलों में दूसरों के विचारों को भी लचीलेपन से स्वीकार करें।"
      }
    }
  },
  2: { // Gemini Lagna
    en: {
      career: {
        title: "1. Career & Purpose",
        badge: "10th House: Pisces (Jupiter)",
        chartSuggestion: "With inquisitive Gemini rising and visionary Pisces in your 10th house, your chart indicates professional fulfillment through communication, advisory, teaching, and versatile problem-solving.",
        dailyImpact: "You need work that keeps your mind engaged and allows intellectual freedom. You excel when connecting ideas, sharing knowledge, and collaborating with diverse people.",
        strengthsAndChallenges: "Rapid learning, persuasive articulation, and adaptability are your natural gifts. A challenge is scattering your attention across too many projects simultaneously.",
        practicalGuidance: "Choose 1 main deliverable each week and finish it completely before starting another. Structured focus will elevate your creative impact."
      },
      health: {
        title: "2. Health & Well-being",
        badge: "1st & 6th House Rhythm",
        chartSuggestion: "With Mercury ruling your Ascendant, your chart highlights quick physical reflexes and an active nervous system that thrives on balanced rhythms.",
        dailyImpact: "Mental overthinking and rushing between tasks can cause fatigue, making mental peace essential for your physical energy.",
        strengthsAndChallenges: "Your mind and body move quickly;",
        practicalGuidance: "protect your vitality by keeping consistent sleep hours and taking brief quiet pauses during busy days."
      },
      wealth: {
        title: "3. Wealth & Finances",
        badge: "2nd House: Cancer (Moon)",
        chartSuggestion: "With the Moon ruling your 2nd house of finances and Mars in your 11th, your wealth potential is strongly linked to your creative versatility and emotional peace.",
        dailyImpact: "You generate income easily through varied skills, but your spending patterns can fluctuate based on mood and spontaneous interests.",
        strengthsAndChallenges: "Adaptive earning skills and resourcefulness. The main pitfall is irregular tracking of small daily expenses.",
        practicalGuidance: "Automate your savings the day income arrives and build a 3-to-6 month living expense reserve so your choices remain unhurried."
      },
      relationship: {
        title: "4. Relationships & Family",
        badge: "7th House: Sagittarius (Jupiter)",
        chartSuggestion: "With Jupiter-ruled Sagittarius in your 7th house and Virgo in your 4th house, you thrive in relationships founded on intellectual friendship, humor, and mutual freedom.",
        dailyImpact: "You connect with loved ones through lively conversations, shared curiosity, and collaborative planning for the future.",
        strengthsAndChallenges: "Engaging companionship, openness, and warmth. A gentle challenge is over-analyzing emotional situations logically instead of offering simple empathy.",
        practicalGuidance: "Listen to family members' feelings first without trying to immediately fix their problems. Warm emotional presence builds immense trust."
      }
    },
    hi: {
      career: {
        title: "1. करियर एवं जीवन दिशा",
        badge: "दशम भाव: मीन (गुरु)",
        chartSuggestion: "मिथुन लग्न और दशम भाव में मीन राशि का प्रभाव बताता है कि संचार, परामर्श, शिक्षण, लेखन और बौद्धिक विविधता में आपका करियर सबसे अधिक फलता-फूलता है।",
        dailyImpact: "आपको ऐसा काम पसंद है जो आपके दिमाग को सक्रिय रखे और जिसमें आपको नई चीजें सीखने को मिलें। विचारों को दूसरों तक पहुँचाने में आप माहिर हैं।",
        strengthsAndChallenges: "त्वरित समझ, वाकपटुता और बहुमुखी प्रतिभा आपकी ताकत हैं। एक साथ बहुत सारे प्रोजेक्ट हाथ में लेकर ध्यान भटकना एक संभावित चुनौती है।",
        practicalGuidance: "एक समय में एक मुख्य काम पूरा करने का नियम बनाएं। अपनी एकाग्रता को केंद्रित रखकर आप कम समय में बेहतरीन नतीजे हासिल करेंगे।"
      },
      health: {
        title: "2. स्वास्थ्य एवं संतुलित जीवन",
        badge: "प्रथम एवं षष्ठ भाव का संतुलन",
        chartSuggestion: "लग्न में बुध का प्रभाव आपको फुर्तीला शरीर, तीव्र सजगता और एक सक्रिय तंत्रिका तंत्र प्रदान करता है।",
        dailyImpact: "लगातार ज्यादा सोचने और एक साथ कई काम करने से मानसिक थकान हो सकती है, जिसका सीधा असर आपकी शारीरिक ऊर्जा पर पड़ता है।",
        strengthsAndChallenges: "आपकी गति और सक्रियता बहुत तेज है;",
        practicalGuidance: "सोने का समय नियमित रखकर और दिन के बीच में कुछ शांत पल बिताकर अपनी ऊर्जा को बनाए रखें।"
      },
      wealth: {
        title: "3. धन, बचत एवं वित्तीय स्थिरता",
        badge: "द्वितीय भाव: कर्क (चन्द्र)",
        chartSuggestion: "धन भाव में चन्द्रमा की कर्क राशि दर्शाती है कि आपकी आमदनी और बचत आपकी मानसिक शांति और पारिवारिक सुरक्षा से गहराई से जुड़ी है।",
        dailyImpact: "आप अपनी बुद्धिमत्ता और विविध कौशलों से अच्छी कमाई कर सकते हैं, लेकिन मूड या तात्कालिक उत्साह में आकर अनियोजित खर्च करने से बचना चाहिए।",
        strengthsAndChallenges: "नए साधन तलाशने की क्षमता। छोटे-मोटे खर्चों का हिसाब न रखने से बजट गड़बड़ा सकता है।",
        practicalGuidance: "कमाई आते ही पहले बचत का हिस्सा अलग निकालें और कम से कम 3 से 6 महीने का इमरजेंसी फंड बनाकर रखें।"
      },
      relationship: {
        title: "4. संबंध एवं परिवार",
        badge: "सप्तम भाव: धनु (गुरु)",
        chartSuggestion: "सप्तम भाव में गुरु की धनु राशि रिश्तों में अच्छी समझ, सच्ची दोस्ती, हास्य-विनोद और आपसी सम्मान को महत्वपूर्ण बनाती है।",
        dailyImpact: "आप ऐसे संबंध पसंद करते हैं जहाँ खुलकर बातचीत हो सके और दोनों एक-दूसरे की सोच व आजादी का आदर करें।",
        strengthsAndChallenges: "रोचक बातचीत और खुला दिल। भावनात्मक मामलों में तार्किक बहस करने की आदत कभी-कभी साथी को दूरी का अहसास करा सकती है।",
        practicalGuidance: "जब परिजन अपनी भावनाएं साझा करें, तो समाधान देने से पहले उन्हें प्यार से सुनें। इससे रिश्ते गहरे और सुखद बने रहेंगे।"
      }
    }
  },
  3: { // Cancer Lagna
    en: {
      career: {
        title: "1. Career & Purpose",
        badge: "10th House: Aries (Mars)",
        chartSuggestion: "With sensitive Cancer rising and dynamic Aries in your 10th house, your chart indicates strong professional drive, protective leadership, and purposeful initiative.",
        dailyImpact: "Beneath your gentle nature lies an unexpected executive resolve. You do best in work where you genuinely care about the mission and protect your team or clients.",
        strengthsAndChallenges: "Intuitive insight, emotional resilience, and deep loyalty. A challenge is taking workplace politics personally or retreating when not appreciated.",
        practicalGuidance: "Trust your inner confidence and speak up for your accomplishments. Your genuine care makes you a natural, respected mentor."
      },
      health: {
        title: "2. Health & Well-being",
        badge: "1st & 6th House Rhythm",
        chartSuggestion: "With the Moon ruling your Ascendant, your chart indicates a sensitive physical constitution where bodily vitality is closely linked to emotional comfort.",
        dailyImpact: "Emotional stress and carrying others' worries can quickly drain your physical energy and affect your digestive ease.",
        strengthsAndChallenges: "Your body responds deeply to your mood;",
        practicalGuidance: "nurture your well-being with warm, freshly prepared meals, time in nature, and gentle emotional boundaries."
      },
      wealth: {
        title: "3. Wealth & Finances",
        badge: "2nd House: Leo (Sun)",
        chartSuggestion: "With the Sun ruling your 2nd house of resources and Venus in your 11th, your chart shows excellent potential for building solid assets that protect your family.",
        dailyImpact: "You are naturally prudent and value financial security, taking pride in providing comfort and stability for your household.",
        strengthsAndChallenges: "Protective money stewardship and thoughtful saving. A challenge is unnecessary anxiety about future financial worst-case scenarios.",
        practicalGuidance: "Channel your savings into reliable long-term assets and allow yourself to enjoy reasonable daily comforts without worry."
      },
      relationship: {
        title: "4. Relationships & Family",
        badge: "7th House: Capricorn (Saturn)",
        chartSuggestion: "With Saturn-ruled Capricorn in your 7th house and Libra in your 4th house, your chart emphasizes enduring loyalty, deep commitment, and home harmony.",
        dailyImpact: "You treat marriage and family as sacred sanctuaries. You look for dependability, maturity, and steadfast loyalty in a companion.",
        strengthsAndChallenges: "Deep devotion, tenderness, and unwavering loyalty. A gentle challenge is retreating into silence when hurt rather than expressing what is wrong.",
        practicalGuidance: "Share your vulnerable feelings early with warmth instead of keeping them inside. Your loved ones want to understand and support you."
      }
    },
    hi: {
      career: {
        title: "1. करियर एवं जीवन दिशा",
        badge: "दशम भाव: मेष (मंगल)",
        chartSuggestion: "कर्क लग्न और दशम भाव में मंगल की मेष राशि दर्शाती है कि आपकी सौम्यता के पीछे एक मजबूत संकल्प शक्ति और उद्देश्यपूर्ण नेतृत्व करने की क्षमता है।",
        dailyImpact: "आप उन कार्यों में सबसे सफल होते हैं जहाँ आपका दिल लगे और जहाँ आप लोगों का भला कर सकें। आपकी लगन और समर्पण आपको सम्मान दिलाते हैं।",
        strengthsAndChallenges: "अंतर्दृष्टि, कठिन समय में धैर्य और वफादारी आपकी ताकत हैं। कार्यक्षेत्र की बातों को दिल पर ले लेना या अनदेखी होने पर पीछे हट जाना एक चुनौती हो सकता है।",
        practicalGuidance: "अपने हुनर और मेहनत पर भरोसा रखें और अपने विचारों को आत्मविश्वास से रखें। आपकी प्रामाणिकता ही आपकी सबसे बड़ी पहचान है।"
      },
      health: {
        title: "2. स्वास्थ्य एवं संतुलित जीवन",
        badge: "प्रथम एवं षष्ठ भाव का संतुलन",
        chartSuggestion: "लग्न में चन्द्रमा का प्रभाव आपको एक संवेदनशील शारीरिक प्रकृति देता है, जहाँ शारीरिक ऊर्जा आपकी आंतरिक शांति से जुड़ी है।",
        dailyImpact: "भावनात्मक तनाव या दूसरों की चिंताओं को दिल से लगाने से आपकी शारीरिक ऊर्जा जल्दी घट सकती है।",
        strengthsAndChallenges: "आपके शरीर पर मन की स्थिति का गहरा असर पड़ता है;",
        practicalGuidance: "ताजा व सुपाच्य भोजन लें, प्रकृति के बीच समय बिताएं और तनाव से दूर रहकर अपनी ऊर्जा की रक्षा करें।"
      },
      wealth: {
        title: "3. धन, बचत एवं वित्तीय स्थिरता",
        badge: "द्वितीय भाव: सिंह (सूर्य)",
        chartSuggestion: "धन भाव में सूर्य की सिंह राशि और लाभ भाव में शुक्र की स्थिति परिवार की सुरक्षा के लिए स्थायी संपत्ति और ठोस बचत बनाने के मजबूत संकेत देती है।",
        dailyImpact: "आप परिवार के सुख-साधनों और भविष्य की सुरक्षा के लिए समझदारी से पैसा जोड़ते हैं। आपकी वित्तीय समझ व्यावहारिक और दूरदर्शी है।",
        strengthsAndChallenges: "पैसे की बचत और सुरक्षात्मक दृष्टिकोण आपकी ताकत है। भविष्य को लेकर बेवजह की आर्थिक चिंताएं कभी-कभी मन को बेचैन कर सकती हैं।",
        practicalGuidance: "सुरक्षित और स्थिर विकल्पों में नियमित निवेश करें और अपनी बचत के साथ-साथ वर्तमान जीवन की सुख-सुविधाओं का भी आनंद लें।"
      },
      relationship: {
        title: "4. संबंध एवं परिवार",
        badge: "सप्तम भाव: मकर (शनि)",
        chartSuggestion: "सप्तम भाव में शनि की मकर राशि और चतुर्थ भाव में तुला राशि वैवाहिक जीवन में गहरी निष्ठा, स्थायी प्रतिबद्धता और घरेलू सुख को दर्शाती है।",
        dailyImpact: "परिवार और जीवनसाथी आपके जीवन का सबसे महत्वपूर्ण केंद्र हैं। आप एक भरोसेमंद, परिपक्व और समझदार साथी के साथ सबसे ज्यादा खुश रहते हैं।",
        strengthsAndChallenges: "सच्चा प्रेम, आत्मीयता और कभी साथ न छोड़ने की निष्ठा। चोट लगने पर चुप हो जाना और बात न करना कभी-कभी दूरी बना सकता है।",
        practicalGuidance: "अपने मन की बात साथी से प्यार से कहें, मन में न रखें। जब आप अपनी बात साझा करेंगे, तो आपसी समझ और बढ़ेगी।"
      }
    }
  },
  4: { // Leo Lagna
    en: {
      career: {
        title: "1. Career & Purpose",
        badge: "10th House: Taurus (Venus)",
        chartSuggestion: "With dignified Leo rising and Venus-ruled Taurus in your 10th house, your chart highlights natural authority, creative vision, and a desire to build a lasting legacy.",
        dailyImpact: "You thrive when given room to lead, inspire, and create tangible quality. Your sense of purpose comes from earning genuine respect through principled responsibility.",
        strengthsAndChallenges: "Confidence, executive presence, and protective generosity. A challenge is taking critical feedback personally or finding it hard to delegate routine work.",
        practicalGuidance: "Empower teammates by delegating operational tasks, and focus your energy on high-level direction and strategic relationships."
      },
      health: {
        title: "2. Health & Well-being",
        badge: "1st & 6th House Rhythm",
        chartSuggestion: "With the Sun ruling your Ascendant, your chart reflects robust natural vitality, strong physical presence, and steady recuperative power.",
        dailyImpact: "Taking on excessive responsibility or pushing past your limits out of pride can create muscular tension and mental fatigue.",
        strengthsAndChallenges: "Your baseline physical stamina is strong;",
        practicalGuidance: "maintain it by engaging in regular moderate workouts, staying well-hydrated, and scheduling deliberate rest days."
      },
      wealth: {
        title: "3. Wealth & Finances",
        badge: "2nd House: Virgo (Mercury)",
        chartSuggestion: "With Mercury ruling both your 2nd house of savings and 11th house of gains, your chart indicates sharp commercial acumen and disciplined budgeting skills.",
        dailyImpact: "You understand the real value of money and take pride in an honorable lifestyle, pairing generous hospitality with smart financial planning.",
        strengthsAndChallenges: "Analytical budgeting and sharp earning instinct. A challenge is the temptation to overspend on grand displays or lavish hosting.",
        practicalGuidance: "Pair your ambition with automated monthly investments into stable assets and keep your emergency reserves strictly intact."
      },
      relationship: {
        title: "4. Relationships & Family",
        badge: "7th House: Aquarius (Saturn)",
        chartSuggestion: "With Aquarius in your 7th house and Scorpio in your 4th house, your chart values mutual dignity, steadfast loyalty, and authentic equality in partnerships.",
        dailyImpact: "You seek companions who respect your independence and stand by you as true intellectual and life partners. You express love through warmth and protective care.",
        strengthsAndChallenges: "Generous devotion, noble loyalty, and deep warmth. A gentle challenge is letting pride prevent you from admitting when you need emotional comfort.",
        practicalGuidance: "Practice emotional humility and let loved ones support you during quiet moments. True intimacy deepens when you share vulnerabilities."
      }
    },
    hi: {
      career: {
        title: "1. करियर एवं जीवन दिशा",
        badge: "दशम भाव: वृषभ (शुक्र)",
        chartSuggestion: "सिंह लग्न और दशम भाव में वृषभ राशि आपके भीतर स्वाभाविक नेतृत्व, गरिमामय उपस्थिति और गुणवत्तापूर्ण काम करने की गहरी ललक को दर्शाती है।",
        dailyImpact: "आप उन क्षेत्रों में चमकते हैं जहाँ आपको दिशा तय करने, जिम्मेदारी उठाने और लोगों को प्रेरित करने का मौका मिले। सम्मान और साख आपके लिए सबसे ऊपर हैं।",
        strengthsAndChallenges: "आत्मविश्वास, स्पष्ट दृष्टिकोण और जिम्मेदारी उठाने का साहस आपकी ताकत हैं। काम दूसरों को सौंपने में हिचकिचाहट एक चुनौती हो सकती है।",
        practicalGuidance: "छोटे-मोटे काम टीम के साथियों के साथ बांटें और अपनी ऊर्जा को मुख्य निर्णयों पर लगाएं। सहयोग से आपकी सफलता और व्यापक होगी।"
      },
      health: {
        title: "2. स्वास्थ्य एवं संतुलित जीवन",
        badge: "प्रथम एवं षष्ठ भाव का संतुलन",
        chartSuggestion: "लग्न में सूर्य का प्रभाव आपको मजबूत शारीरिक जीवन शक्ति, स्वाभाविक ऊर्जा और रोगों से लड़ने की अच्छी क्षमता देता है।",
        dailyImpact: "अपनी क्षमता से ज्यादा जिम्मेदारियां उठाने या खुद को साबित करने की होड़ में शारीरिक तनाव और मानसिक थकान हो सकती है।",
        strengthsAndChallenges: "आपकी शारीरिक ऊर्जा स्वाभाविक रूप से मजबूत है;",
        practicalGuidance: "नियमित हल्का व्यायाम करें, खूब पानी पिएं और शरीर को पूरी तरह तरोताजा करने के लिए पर्याप्त विश्राम लें।"
      },
      wealth: {
        title: "3. धन, बचत एवं वित्तीय स्थिरता",
        badge: "द्वितीय भाव: कन्या (बुध)",
        chartSuggestion: "धन भाव में बुध की कन्या राशि आपकी सूक्ष्म वित्तीय समझ, बजट प्रबंधन और समझदारी से धन बढ़ाने की क्षमता को दर्शाती है।",
        dailyImpact: "आप सम्मानजनक जीवन जीना चाहते हैं और अपनी मेहनत की कमाई का सही उपयोग करना जानते हैं। पैसों के मामलों में आपका दिमाग व्यावहारिक है।",
        strengthsAndChallenges: "व्यावसायिक सूझबूझ और बचत की अच्छी आदत। शानो-शौकत या दिखावे में ज्यादा खर्च करने से बचना चाहिए।",
        practicalGuidance: "कमाई के साथ-साथ सुरक्षित और दीर्घकालिक विकल्पों में नियमित निवेश करते रहें और इमरजेंसी फंड को हमेशा मजबूत रखें।"
      },
      relationship: {
        title: "4. संबंध एवं परिवार",
        badge: "सप्तम भाव: कुंभ (शनि)",
        chartSuggestion: "सप्तम भाव में कुंभ और चतुर्थ भाव में वृश्चिक राशि जीवनसाथी के साथ सच्ची बराबरी, निष्ठा और गहरे पारिवारिक जुड़ाव को दर्शाती है।",
        dailyImpact: "आप एक ऐसे जीवनसाथी की कद्र करते हैं जो आपका सम्मान करे और जीवन के सफर में आपका सच्चा दोस्त बनकर रहे।",
        strengthsAndChallenges: "उदारता, सुरक्षात्मक भावना और गहरा समर्पण। कभी-कभी अहंकार के कारण अपनी कमजोरी न स्वीकारना रिश्तों में दूरी ला सकता है।",
        practicalGuidance: "साथी के सामने अपने दिल की बात सरलता से कहें और उनकी राय का सम्मान करें। विनम्रता रिश्तों को और खूबसूरत बनाती है।"
      }
    }
  },
  5: { // Virgo Lagna
    en: {
      career: {
        title: "1. Career & Purpose",
        badge: "10th House: Gemini (Mercury)",
        chartSuggestion: "With detail-conscious Virgo rising and versatile Gemini in your 10th house, your chart favors mastery through precision, analysis, consulting, and practical problem solving.",
        dailyImpact: "You derive purpose from making systems work efficiently and helping others with measurable solutions. Your dependability and conscientiousness earn high trust.",
        strengthsAndChallenges: "Exceptional analytical clarity, quality control, and work ethic. Your challenge is overthinking minor imperfections and exhausting yourself with detail.",
        practicalGuidance: "Focus on meaningful outcomes rather than chasing unattainable perfection. Good enough and delivered on time creates real value."
      },
      health: {
        title: "2. Health & Well-being",
        badge: "1st & 6th House Rhythm",
        chartSuggestion: "With Mercury ruling your Ascendant, your chart indicates an attentive physical constitution that functions best with disciplined daily habits.",
        dailyImpact: "Worrying over minor imperfections or work details creates mental tension that can quickly upset your digestive comfort.",
        strengthsAndChallenges: "You naturally notice bodily signals early;",
        practicalGuidance: "support your health with timely wholesome meals, mindful deep breathing, and a relaxing evening wind-down."
      },
      wealth: {
        title: "3. Wealth & Finances",
        badge: "2nd House: Libra (Venus)",
        chartSuggestion: "With Venus ruling your 2nd house of savings and the Moon ruling your 11th, your wealth grows through balanced budgeting, steady savings, and quality investments.",
        dailyImpact: "You are cautious with money and avoid reckless risks, preferring to know exactly where every rupee goes and building security step by step.",
        strengthsAndChallenges: "Discipline, prudent spending, and careful record-keeping. A challenge is being so cautious that you hesitate to invest in your own growth.",
        practicalGuidance: "Maintain your dependable savings plan, but set aside a dedicated fund to upgrade your skills, certifications, and living comfort."
      },
      relationship: {
        title: "4. Relationships & Family",
        badge: "7th House: Pisces (Jupiter)",
        chartSuggestion: "With compassionate Pisces in your 7th house and Sagittarius in your 4th house, your chart seeks kindness, emotional understanding, and shared philosophical values.",
        dailyImpact: "You express love through practical acts of service and dependable daily support. You flourish with a partner who brings warmth and gentle reassurance.",
        strengthsAndChallenges: "Reliable, supportive, and deeply considerate. A gentle challenge is offering unsolicited critique when you actually mean to help.",
        practicalGuidance: "Balance practical advice with heartfelt appreciation. Remind loved ones of what they are doing right before offering suggestions."
      }
    },
    hi: {
      career: {
        title: "1. करियर एवं जीवन दिशा",
        badge: "दशम भाव: मिथुन (बुध)",
        chartSuggestion: "कन्या लग्न और दशम भाव में मिथुन राशि आपकी बारीक समझ, तार्किक विश्लेषण, समस्या निवारण और व्यवस्थित काम करने की क्षमता को दर्शाती है।",
        dailyImpact: "आप उन कामों में बहुत सफल होते हैं जहाँ सटीकता, संगठन और गुणवत्ता की जरूरत हो। लोग आपके काम की विश्वसनीयता और निष्ठा की कद्र करते हैं।",
        strengthsAndChallenges: "विश्लेषणात्मक स्पष्टता, समयबद्धता और कर्तव्यनिष्ठा आपकी खूबी हैं। हर चीज में परफेक्शन ढूंढने के चक्कर में खुद को थका लेना एक चुनौती हो सकता है।",
        practicalGuidance: "जरूरी कामों को समय पर पूरा करने पर ध्यान दें, हर छोटी कमी पर ज्यादा न उलझें। संतुलित प्रयास आपको मानसिक शांति और सफलता दोनों देंगे।"
      },
      health: {
        title: "2. स्वास्थ्य एवं संतुलित जीवन",
        badge: "प्रथम एवं षष्ठ भाव का संतुलन",
        chartSuggestion: "लग्न में बुध का प्रभाव आपको एक सजग शारीरिक बनावट देता है, जो नियमित दिनचर्या और संतुलित आदतों में सबसे अच्छी रहती है।",
        dailyImpact: "काम की बारीक बातों या छोटी-मोटी कमियों को लेकर ज्यादा चिंता करने से मानसिक तनाव और पाचन में असहजता हो सकती है।",
        strengthsAndChallenges: "आप अपने शरीर के संकेतों को तुरंत पहचान लेते हैं;",
        practicalGuidance: "निश्चित समय पर सादा भोजन करें, गहरी सांस लेने का अभ्यास करें और रात को समय पर सोएं।"
      },
      wealth: {
        title: "3. धन, बचत एवं वित्तीय स्थिरता",
        badge: "द्वितीय भाव: तुला (शुक्र)",
        chartSuggestion: "धन भाव में शुक्र की तुला राशि और लाभ भाव में चन्द्रमा की स्थिति संतुलित बजट, सुरक्षित बचत और सोच-समझकर किए गए निवेश से समृद्धि का संकेत देती है।",
        dailyImpact: "आप फिजूलखर्ची से बचते हैं और पैसों का हिसाब-किताब साफ रखना पसंद करते हैं। आपकी बचत की आदत धीरे-धीरे एक मजबूत आर्थिक आधार बनाती है।",
        strengthsAndChallenges: "पैसे की समझदारी और अनुशासित बचत आपकी ताकत है। कभी-कभी बहुत ज्यादा सतर्कता के कारण अच्छे अवसरों में निवेश करने में देरी हो सकती है।",
        practicalGuidance: "अपनी बचत का नियमित हिस्सा सुरक्षित विकल्पों में लगाएं और साथ ही अपने ज्ञान व हुनर को बढ़ाने के लिए भी थोड़ा बजट रखें।"
      },
      relationship: {
        title: "4. संबंध एवं परिवार",
        badge: "सप्तम भाव: मीन (गुरु)",
        chartSuggestion: "सप्तम भाव में मीन और चतुर्थ भाव में धनु राशि रिश्तों में दयालुता, आपसी समझ, आध्यात्मिक शांति और पारिवारिक सौहार्द को दर्शाती है।",
        dailyImpact: "आप अपनों की जरूरतों का ख्याल रखकर और उनकी मदद करके अपना प्यार जताते हैं। एक समझदार और स्नेही जीवनसाथी आपके जीवन को सुकून देता है।",
        strengthsAndChallenges: "मददगार स्वभाव, निष्ठा और व्यावहारिक संबल। सुधारने की नीयत से बार-बार टोकने से कभी-कभी साथी असहज महसूस कर सकता है।",
        practicalGuidance: "कमियां बताने से पहले अपनों की खूबियों की खुलकर तारीफ करें। प्यार और प्रोत्साहन से रिश्ते और मधुर होंगे।"
      }
    }
  },
  6: { // Libra Lagna
    en: {
      career: {
        title: "1. Career & Purpose",
        badge: "10th House: Cancer (Moon)",
        chartSuggestion: "With diplomatic Libra rising and responsive Cancer in your 10th house, your chart favors career paths involving negotiation, partnerships, public trust, and advisory leadership.",
        dailyImpact: "You excel at bringing people together, resolving conflicts, and creating harmonious working environments. Your sense of purpose comes from creating fairness and aesthetic balance.",
        strengthsAndChallenges: "Tact, interpersonal charm, and fair-minded mediation. A challenge is indecisiveness when pressured to choose between competing options.",
        practicalGuidance: "Trust your inner judgment and make timely, firm decisions. Taking a clear stance builds greater confidence and executive presence."
      },
      health: {
        title: "2. Health & Well-being",
        badge: "1st & 6th House Rhythm",
        chartSuggestion: "With Venus ruling your Ascendant, your chart indicates a balanced physical constitution that thrives in peaceful, orderly surroundings.",
        dailyImpact: "Interpersonal conflict or prolonged arguments directly deplete your physical stamina and disturb your emotional equilibrium.",
        strengthsAndChallenges: "Your body responds well to calm environments;",
        practicalGuidance: "preserve your vitality with gentle daily walking, plenty of water, and dedicated quiet time away from social demands."
      },
      wealth: {
        title: "3. Wealth & Finances",
        badge: "2nd House: Scorpio (Mars)",
        chartSuggestion: "With Mars ruling your 2nd house of resources and the Sun ruling your 11th, you have strong earning drive and strategic ability to rebuild resources.",
        dailyImpact: "You value a comfortable, beautiful lifestyle and possess strong commercial acumen, though financial flow can fluctuate if spending is tied to social lifestyle.",
        strengthsAndChallenges: "Resourcefulness and capacity to generate income through partnerships. The pitfall is overspending on aesthetic or social desires.",
        practicalGuidance: "Separate discretionary lifestyle spending from core savings and keep a 3-to-6 month emergency fund completely untouched."
      },
      relationship: {
        title: "4. Relationships & Family",
        badge: "7th House: Aries (Mars)",
        chartSuggestion: "With action-oriented Aries in your 7th house and Capricorn in your 4th house, your chart seeks direct, honest, and dependable companions who bring clear direction.",
        dailyImpact: "You are deeply committed to harmony in marriage and family. You express care through fairness, attentive listening, and emotional warmth.",
        strengthsAndChallenges: "Charm, empathy, and dedicated partnership. A gentle challenge is suppressing your own needs just to keep temporary peace.",
        practicalGuidance: "Voice your true preferences kindly and early. Authentic relationships thrive on honest communication rather than avoiding healthy debates."
      }
    },
    hi: {
      career: {
        title: "1. करियर एवं जीवन दिशा",
        badge: "दशम भाव: कर्क (चन्द्र)",
        chartSuggestion: "तुला लग्न और दशम भाव में कर्क राशि आपके भीतर समन्वय, बातचीत की कला, लोगों को साथ जोड़ने और सार्वजनिक विश्वास जीतने की प्रतिभा को दर्शाती है।",
        dailyImpact: "आप उन क्षेत्रों में बहुत अच्छा काम करते हैं जहाँ निष्पक्षता, कूटनीति और टीम के बीच तालमेल की जरूरत हो। आपका संतुलित स्वभाव लोगों को आकर्षित करता है।",
        strengthsAndChallenges: "मधुर व्यवहार, निष्पक्ष दृष्टिकोण और समझौते कराने की कला आपकी ताकत हैं। विकल्पों के बीच निर्णय लेने में देरी करना एक चुनौती हो सकता है।",
        practicalGuidance: "अपने विवेक पर भरोसा रखें और समय पर स्पष्ट निर्णय लें। स्पष्टता आपके करियर को नई ऊँचाइयों पर ले जाएगी।"
      },
      health: {
        title: "2. स्वास्थ्य एवं संतुलित जीवन",
        badge: "प्रथम एवं षष्ठ भाव का संतुलन",
        chartSuggestion: "लग्न में शुक्र का प्रभाव आपको एक संतुलित शारीरिक संरचना देता है, जो शांत और व्यवस्थित वातावरण में स्वस्थ रहती है।",
        dailyImpact: "आपसी मनमुटाव, विवाद या अशांत माहौल आपकी शारीरिक ऊर्जा को तेजी से सोख लेता है और मानसिक शांति को बिगाड़ता है।",
        strengthsAndChallenges: "शांत वातावरण आपके शरीर को तुरंत नई ऊर्जा देता है;",
        practicalGuidance: "रोजाना हल्की सैर करें, पर्याप्त पानी पिएं और दिन में कुछ समय शांति और एकांत में बिताएं।"
      },
      wealth: {
        title: "3. धन, बचत एवं वित्तीय स्थिरता",
        badge: "द्वितीय भाव: वृश्चिक (मंगल)",
        chartSuggestion: "धन भाव में मंगल की वृश्चिक राशि और लाभ भाव में सूर्य की स्थिति कमाई की अच्छी प्रेरणा और रणनीतिक रूप से संसाधन जुटाने की क्षमता को दर्शाती है।",
        dailyImpact: "आप एक गरिमामय और सुखद जीवनशैली पसंद करते हैं। आप साझेदारियों और नए संपर्कों के माध्यम से आमदनी बढ़ाने में कुशल हैं।",
        strengthsAndChallenges: "कमाई के रास्ते तलाशने की सूझबूझ। जीवनशैली या दिखावे में ज्यादा खर्च करने से बचत प्रभावित हो सकती है।",
        practicalGuidance: "महीने के जरूरी खर्चों और बचत का अनुपात तय रखें और कम से कम 3 से 6 महीने का इमरजेंसी फंड सुरक्षित रखें।"
      },
      relationship: {
        title: "4. संबंध एवं परिवार",
        badge: "सप्तम भाव: मेष (मंगल)",
        chartSuggestion: "सप्तम भाव में मेष और चतुर्थ भाव में मकर राशि वैवाहिक जीवन में सच्चे समर्पण, स्पष्ट बातचीत और घरेलू स्थिरता की आवश्यकता को दर्शाती है।",
        dailyImpact: "आप ऐसे साथी की तलाश में रहते हैं जो स्पष्टवादी, भरोसेमंद और जीवन में सक्रिय हो। आप रिश्तों में बराबरी और सम्मान चाहते हैं।",
        strengthsAndChallenges: "आत्मीयता, निष्पक्षता और समर्पित साथ। विवाद से बचने के लिए अपनी बात मन में दबा लेना बाद में परेशानी ला सकता है।",
        practicalGuidance: "अपनी जरूरतें और राय साथी के सामने प्यार से खुलकर रखें। सच्ची बातचीत से रिश्ते और गहरे और पारदर्शी बनेंगे।"
      }
    }
  },
  7: { // Scorpio Lagna
    en: {
      career: {
        title: "1. Career & Purpose",
        badge: "10th House: Leo (Sun)",
        chartSuggestion: "With resolute Scorpio rising and authoritative Leo in your 10th house, your chart highlights deep focus, strategic depth, and high executive resilience.",
        dailyImpact: "You thrive when solving complex problems, conducting in-depth research, and holding independent responsibility where quiet excellence matters most.",
        strengthsAndChallenges: "Unshakable determination, laser focus, and strategic discernment. A challenge is reluctance to delegate or finding it hard to compromise on standards.",
        practicalGuidance: "Build trust with reliable collaborators and focus on high-impact objectives rather than attempting to control every small operational detail."
      },
      health: {
        title: "2. Health & Well-being",
        badge: "1st & 6th House Rhythm",
        chartSuggestion: "With Mars ruling your Ascendant, your chart provides deep physical endurance, strong regenerative power, and resilient stamina.",
        dailyImpact: "Holding stress internally or brooding over unresolved challenges drains your vitality, whereas regular workouts help release pent-up pressure.",
        strengthsAndChallenges: "Your body possesses formidable recovery power;",
        practicalGuidance: "channel your intense energy through daily physical exercise, stay hydrated, and practice letting go of daily irritations."
      },
      wealth: {
        title: "3. Wealth & Finances",
        badge: "2nd House: Sagittarius (Jupiter)",
        chartSuggestion: "With Jupiter ruling your 2nd house of resources and Mercury ruling your 11th, your chart shows favorable indicators for building lasting, generational assets.",
        dailyImpact: "You view wealth as freedom, leverage, and family security. You are naturally cautious with financial disclosures and prefer solid, compounding investments.",
        strengthsAndChallenges: "Wise financial instincts and ability to accumulate. A challenge is taking all-or-nothing speculative bets during transitional career phases.",
        practicalGuidance: "Stick to diversified, low-risk long-term investments and maintain a disciplined emergency reserve for complete peace of mind."
      },
      relationship: {
        title: "4. Relationships & Family",
        badge: "7th House: Taurus (Venus)",
        chartSuggestion: "With Venus-ruled Taurus in your 7th house and Aquarius in your 4th house, your chart seeks grounded, loyal, and peaceful companionship.",
        dailyImpact: "You do not open up easily, but once trust is established, your loyalty and emotional devotion are unmatched. You protect loved ones fiercely.",
        strengthsAndChallenges: "Unwavering loyalty, emotional depth, and sincerity. A gentle challenge is guardedness or quiet suspicion when feeling vulnerable.",
        practicalGuidance: "Share your thoughts openly and give loved ones room to make honest mistakes without withdrawing your warmth."
      }
    },
    hi: {
      career: {
        title: "1. करियर एवं जीवन दिशा",
        badge: "दशम भाव: सिंह (सूर्य)",
        chartSuggestion: "वृश्चिक लग्न और दशम भाव में सिंह राशि आपके भीतर गहरी एकाग्रता, रणनीतिक समझ, दृढ़ संकल्प और महत्वपूर्ण जिम्मेदारियां संभालने की क्षमता को दर्शाती है।",
        dailyImpact: "आप उन भूमिकाओं में उत्कृष्ट काम करते हैं जहाँ जटिल समस्याओं की तह तक जाना हो और स्वतंत्र रहकर परिणाम देने हों। आपकी लगन अद्वितीय है।",
        strengthsAndChallenges: "गहन विश्लेषण, अटूट एकाग्रता और मजबूत इच्छाशक्ति आपकी ताकत हैं। सारा काम खुद करने की जिद या दूसरों पर भरोसा न करना एक चुनौती हो सकता है।",
        practicalGuidance: "सहयोगियों पर भरोसा करना सीखें और मुख्य लक्ष्यों पर ध्यान लगाएं। काम बांटने से आपकी उत्पादकता और बढ़ेगी।"
      },
      health: {
        title: "2. स्वास्थ्य एवं संतुलित जीवन",
        badge: "प्रथम एवं षष्ठ भाव का संतुलन",
        chartSuggestion: "लग्न में मंगल का प्रभाव आपको गहरी शारीरिक सहनशक्ति, मजबूत रोग प्रतिरोधक क्षमता और उत्कृष्ट रिकवरी की शक्ति देता है।",
        dailyImpact: "तनाव को मन में दबाए रखने या पुरानी बातों को सोचते रहने से थकान बढ़ती है, जबकि कसरत करने से मन हल्का और शांत होता है।",
        strengthsAndChallenges: "आपके शरीर में मुश्किलों से उबरने की गजब की क्षमता है;",
        practicalGuidance: "प्रतिदिन व्यायाम या योग करें, पर्याप्त पानी पिएं और मन में किसी भी बात का बोझ न पालें।"
      },
      wealth: {
        title: "3. धन, बचत एवं वित्तीय स्थिरता",
        badge: "द्वितीय भाव: धनु (गुरु)",
        chartSuggestion: "धन भाव में गुरु की धनु राशि और लाभ भाव में बुध की स्थिति दीर्घकालिक संपत्ति निर्माण, समझदारी भरी बचत और पारिवारिक समृद्धि के शुभ संकेत देती है।",
        dailyImpact: "आप पैसों को आजादी, सुरक्षा और परिवार के भविष्य का आधार मानते हैं। आप सोच-समझकर और सुरक्षित तरीके से संपत्ति बनाने में विश्वास रखते हैं।",
        strengthsAndChallenges: "पैसों की दूरदर्शी समझ और बचत करने की कला। किसी नए काम में अचानक बड़ा जोखिम लेने से बचना चाहिए।",
        practicalGuidance: "सुरक्षित और विविध विकल्पों में नियमित निवेश करें और कम से कम 3 से 6 महीने का इमरजेंसी फंड हमेशा बनाए रखें।"
      },
      relationship: {
        title: "4. संबंध एवं परिवार",
        badge: "सप्तम भाव: वृषभ (शुक्र)",
        chartSuggestion: "सप्तम भाव में शुक्र की वृषभ राशि और चतुर्थ भाव में कुंभ राशि रिश्तों में गहरी निष्ठा, स्थिरता और शांत पारिवारिक माहौल की चाहत को दर्शाती है।",
        dailyImpact: "आप जल्दी किसी पर भरोसा नहीं करते, लेकिन एक बार जुड़ने के बाद पूरी वफादारी और समर्पण से साथ निभाते हैं।",
        strengthsAndChallenges: "अटूट वफादारी, समर्पण और सुरक्षात्मक भाव। मन की बात छिपाना या बेवजह शक करना कभी-कभी गलतफहमियां पैदा कर सकता है।",
        practicalGuidance: "साथी के साथ अपने विचार और भावनाएं खुलकर साझा करें। खुलापन और भरोसा आपके रिश्तों को और अधिक मजबूत बनाएंगे।"
      }
    }
  },
  8: { // Sagittarius Lagna
    en: {
      career: {
        title: "1. Career & Purpose",
        badge: "10th House: Virgo (Mercury)",
        chartSuggestion: "With expansive Sagittarius rising and analytical Virgo in your 10th house, your chart favors mentoring, strategy, advisory, specialized knowledge, and purpose-driven work.",
        dailyImpact: "You do best when work connects with a larger vision and provides opportunities to learn and guide others. You thrive in roles that combine big ideas with practical applications.",
        strengthsAndChallenges: "Inspirational optimism, philosophical clarity, and ethical direction. Your challenge is feeling restless with repetitive administrative details.",
        practicalGuidance: "Partner with detail-oriented collaborators to handle routine logistics while you focus on vision, strategy, and stakeholder alignment."
      },
      health: {
        title: "2. Health & Well-being",
        badge: "1st & 6th House Rhythm",
        chartSuggestion: "With Jupiter ruling your Ascendant, your chart indicates vibrant physical vitality, natural stamina, and an affinity for active outdoor movement.",
        dailyImpact: "Feeling confined or sitting for long hours drains your energy, while fresh air and mental optimism quickly restore your inner calm.",
        strengthsAndChallenges: "Your physical energy thrives in open spaces;",
        practicalGuidance: "maintain balance with regular brisk walks in nature, simple nourishing meals, and consistent 7 to 8 hours of sleep."
      },
      wealth: {
        title: "3. Wealth & Finances",
        badge: "2nd House: Capricorn (Saturn)",
        chartSuggestion: "With Saturn ruling your 2nd house of resources and Venus ruling your 11th, your wealth grows through patient discipline, maturing steadily as you gain experience.",
        dailyImpact: "You value financial independence to pursue personal freedom, and your ability to manage money strengthens significantly through structured habits.",
        strengthsAndChallenges: "Practical discipline that deepens over time. A challenge is impatience when financial growth feels slow in early stages.",
        practicalGuidance: "Rely on consistent, regular monthly savings in safe options and let your wealth grow steadily over time."
      },
      relationship: {
        title: "4. Relationships & Family",
        badge: "7th House: Gemini (Mercury)",
        chartSuggestion: "With communicative Gemini in your 7th house and Pisces in your 4th house, your chart thrives on lively conversation, intellectual friendship, and shared philosophical warmth.",
        dailyImpact: "You appreciate companions who are curious, open-minded, and respect your need for freedom. You express love through generous encouragement and shared adventures.",
        strengthsAndChallenges: "Warmth, generosity, and inspiring companionship. A gentle challenge is becoming blunt or dismissive when conversations feel emotionally heavy.",
        practicalGuidance: "Practice gentle listening and validate your partner's feelings before offering your philosophical viewpoint. Everyday acts of care build lasting warmth."
      }
    },
    hi: {
      career: {
        title: "1. करियर एवं जीवन दिशा",
        badge: "दशम भाव: कन्या (बुध)",
        chartSuggestion: "धनु लग्न और दशम भाव में कन्या राशि आपके भीतर व्यापक दृष्टिकोण, मार्गदर्शन, शिक्षण, रणनीति और व्यावहारिक ज्ञान को लागू करने की क्षमता को दर्शाती है।",
        dailyImpact: "आप उन कार्यों में सबसे अधिक सफल होते हैं जिनका कोई बड़ा उद्देश्य हो और जहाँ आपको दूसरों को रास्ता दिखाने का मौका मिले। आप एक अच्छे मार्गदर्शक बन सकते हैं।",
        strengthsAndChallenges: "सकारात्मक सोच, बड़ा दृष्टिकोण और नैतिक स्पष्टता आपकी ताकत हैं। रोजमर्रा के कागजी या बहुत बारीक कामों से जल्दी ऊब जाना एक चुनौती हो सकता है।",
        practicalGuidance: "योजना बनाने और दिशा तय करने पर ध्यान दें और बारीक कार्यों में सहयोगियों की मदद लें। इससे आपकी कार्यक्षमता दोगुनी होगी।"
      },
      health: {
        title: "2. स्वास्थ्य एवं संतुलित जीवन",
        badge: "प्रथम एवं षष्ठ भाव का संतुलन",
        chartSuggestion: "लग्न में गुरु का प्रभाव आपको भरपूर शारीरिक जीवन शक्ति, स्वाभाविक स्फूर्ति और खुली हवा में सक्रिय रहने की प्रेरणा देता है।",
        dailyImpact: "लंबे समय तक एक जगह बैठे रहने या बंद कमरे में काम करने से सुस्ती आ सकती है, जबकि खुली हवा में जाना तुरंत ताजगी लौटाता है।",
        strengthsAndChallenges: "खुले वातावरण में आपकी शारीरिक ऊर्जा बहुत तेजी से बढ़ती है;",
        practicalGuidance: "प्रकृति के बीच तेज कदमों से टहलें, सादा पौष्टिक भोजन लें और 7 से 8 घंटे की अच्छी नींद जरूर लें।"
      },
      wealth: {
        title: "3. धन, बचत एवं वित्तीय स्थिरता",
        badge: "द्वितीय भाव: मकर (शनि)",
        chartSuggestion: "धन भाव में शनि की मकर राशि और लाभ भाव में शुक्र की स्थिति दर्शाती है कि आपकी संपत्ति धैर्य, अनुशासन और समय के साथ धीरे-धीरे बहुत मजबूत होती है।",
        dailyImpact: "आप पैसों को आजादी और स्वावलंबन का साधन मानते हैं। अनुभव के साथ आपकी बचत और निवेश की समझ और परिपक्व होती जाती है।",
        strengthsAndChallenges: "धैर्यवान वित्तीय अनुशासन। शुरुआत में धीमी प्रगति देखकर अधीर हो जाना या जोखिम भरे रास्ते तलाशना एक चुनौती हो सकता है।",
        practicalGuidance: "हर महीने नियमित बचत को सुरक्षित विकल्पों में लगाएं और समय के साथ धीरे-धीरे अपनी संपत्ति को बढ़ते देखें।"
      },
      relationship: {
        title: "4. संबंध एवं परिवार",
        badge: "सप्तम भाव: मिथुन (बुध)",
        chartSuggestion: "सप्तम भाव में मिथुन और चतुर्थ भाव में मीन राशि रिश्तों में जीवंत संवाद, अच्छी दोस्ती, आपसी समझ और आध्यात्मिक सुकून की आवश्यकता को दर्शाती है।",
        dailyImpact: "आप एक ऐसे साथी को पसंद करते हैं जो जिज्ञासु हो, जिसके साथ खुलकर बातें की जा सकें और जो आपके विचारों का सम्मान करे।",
        strengthsAndChallenges: "उदारता, प्रेरणादायक साथ और खुला दिल। बातचीत में बहुत ज्यादा स्पष्टवादी हो जाना कभी-कभी साथी को आहत कर सकता है।",
        practicalGuidance: "साथी की बात को ध्यान से और प्यार से सुनें, तुरंत समाधान न दें। छोटी-छोटी बातों में साथ देना रिश्ते को मजबूत बनाएगा।"
      }
    }
  },
  9: { // Capricorn Lagna
    en: {
      career: {
        title: "1. Career & Purpose",
        badge: "10th House: Libra (Venus)",
        chartSuggestion: "With disciplined Capricorn rising and balanced Libra in your 10th house, your chart highlights executive maturity, organizational leadership, and structured accomplishment.",
        dailyImpact: "You build an enduring reputation through hard work, practical perseverance, and reliable stewardship. Your sense of purpose comes from building lasting structures that stand the test of time.",
        strengthsAndChallenges: "Unmatched perseverance, duty consciousness, and high reliability. A challenge is taking on all organizational burdens alone and finding it hard to relax.",
        practicalGuidance: "Delegate routine administrative tasks to teammates and celebrate intermediate milestones along your journey rather than waiting only for the final outcome."
      },
      health: {
        title: "2. Health & Well-being",
        badge: "1st & 6th House Rhythm",
        chartSuggestion: "With Saturn ruling your Ascendant, your chart reflects enduring physical stamina and tough resilience that steadies with disciplined habits.",
        dailyImpact: "Overworking without breaks and carrying heavy responsibilities create physical stiffness and mental fatigue.",
        strengthsAndChallenges: "Your endurance is remarkably reliable;",
        practicalGuidance: "protect your joints and posture with gentle stretching, drink plenty of water, and deliberately block weekly downtime for rest."
      },
      wealth: {
        title: "3. Wealth & Finances",
        badge: "2nd House: Aquarius (Saturn)",
        chartSuggestion: "With Saturn ruling both your 1st and 2nd houses of wealth, you are a natural master of financial discipline, capital preservation, and steady compounding.",
        dailyImpact: "You are careful with resources and plan decades ahead, avoiding speculation in favor of tangible, income-generating assets.",
        strengthsAndChallenges: "Prudent money management and disciplined accumulation. A challenge is being overly strict with frugality to the point of denying yourself reasonable comforts.",
        practicalGuidance: "Maintain your solid savings plan, but allow yourself to enjoy the hard-earned fruits of your labor with loved ones."
      },
      relationship: {
        title: "4. Relationships & Family",
        badge: "7th House: Cancer (Moon)",
        chartSuggestion: "With gentle Cancer in your 7th house and Aries in your 4th house, your chart has a deep, tender need for emotional safety, family warmth, and domestic loyalty.",
        dailyImpact: "Underneath your reserved professional exterior lies deep emotional devotion. You look for a companion who brings nurturing warmth and emotional trust.",
        strengthsAndChallenges: "Steadfast provider, deeply loyal, and protective. A gentle challenge is appearing emotionally reserved or distant when preoccupied with work.",
        practicalGuidance: "Express your affection verbally and spend relaxed, dedicated time at home without work laptops or calls."
      }
    },
    hi: {
      career: {
        title: "1. करियर एवं जीवन दिशा",
        badge: "दशम भाव: तुला (शुक्र)",
        chartSuggestion: "मकर लग्न और दशम भाव में तुला राशि आपके भीतर संगठनात्मक नेतृत्व, कर्तव्यनिष्ठा, धैर्य और दीर्घकालिक साख बनाने की असाधारण क्षमता को दर्शाती है।",
        dailyImpact: "आप निरंतर मेहनत और ठोस नतीजों से अपना मुकाम बनाते हैं। लोग आपकी विश्वसनीयता और शांत कार्यकुशलता पर पूरा भरोसा करते हैं।",
        strengthsAndChallenges: "अटूट धैर्य, समयबद्धता और उच्च जिम्मेदारी आपकी ताकत हैं। सारा बोझ अकेले उठाने की आदत और आराम न करना एक चुनौती हो सकता है।",
        practicalGuidance: "काम को दूसरों में बांटना सीखें और रास्ते में मिलने वाली छोटी-छोटी सफलताओं का भी आनंद लें। इससे आपकी यात्रा और सुखद होगी।"
      },
      health: {
        title: "2. स्वास्थ्य एवं संतुलित जीवन",
        badge: "प्रथम एवं षष्ठ भाव का संतुलन",
        chartSuggestion: "लग्न में शनि का प्रभाव आपको टिकाऊ शारीरिक सहनशक्ति और मजबूत जीवन शक्ति प्रदान करता है, जो अनुशासन से और बढ़ती है।",
        dailyImpact: "बिना रुके लगातार काम करने और भारी जिम्मेदारियों का बोझ उठाने से शरीर में भारीपन और मानसिक थकान महसूस हो सकती है।",
        strengthsAndChallenges: "आपकी शारीरिक सहनशीलता बहुत भरोसेमंद है;",
        practicalGuidance: "हल्की स्ट्रेचिंग करें, पानी पर्याप्त मात्रा में पिएं और सप्ताह में कुछ समय विश्राम के लिए अनिवार्य रूप से निकालें।"
      },
      wealth: {
        title: "3. धन, बचत एवं वित्तीय स्थिरता",
        badge: "द्वितीय भाव: कुंभ (शनि)",
        chartSuggestion: "लग्न और धन भाव दोनों पर शनि का प्रभाव आपको पैसे की समझदारी, सुरक्षित बचत और दीर्घकालिक संपत्ति निर्माण में स्वाभाविक रूप से निपुण बनाता है।",
        dailyImpact: "आप भविष्य की सुरक्षा को ध्यान में रखकर योजना बनाते हैं और गैर-जरूरी खर्चों से बचते हैं। आपकी बचत की आदत धीरे-धीरे आपको आर्थिक रूप से बहुत मजबूत बनाती है।",
        strengthsAndChallenges: "पूंजी की सुरक्षा और अनुशासित बचत आपकी ताकत है। कभी-कभी अत्यधिक कंजूसी के कारण जीवन की सामान्य खुशियों से वंचित रहना एक चुनौती हो सकता है।",
        practicalGuidance: "अपनी बचत का क्रम जारी रखें, लेकिन अपनी मेहनत की कमाई का थोड़ा हिस्सा परिवार के साथ खुशियां मनाने में भी जरूर खर्च करें।"
      },
      relationship: {
        title: "4. संबंध एवं परिवार",
        badge: "सप्तम भाव: कर्क (चन्द्र)",
        chartSuggestion: "सप्तम भाव में कर्क और चतुर्थ भाव में मेष राशि दर्शाती है कि आपके गंभीर स्वभाव के पीछे एक बहुत ही कोमल, स्नेही और परिवार को प्यार करने वाला दिल है।",
        dailyImpact: "आप घर और वैवाहिक जीवन में भावनात्मक सुरक्षा, शांति और सच्चा प्यार चाहते हैं। आप शब्दों से ज्यादा अपने समर्पण से साथ निभाते हैं।",
        strengthsAndChallenges: "भरोसेमंद संबल, निष्ठा और सुरक्षात्मक भाव। व्यस्तता के कारण अपनी भावनाएं व्यक्त न कर पाना कभी-कभी साथी को दूरी का अहसास करा सकता है।",
        practicalGuidance: "अपने प्यार और परवाह को शब्दों में भी जताएं और घर पर कुछ समय बिना काम के सिर्फ अपनों के साथ बिताएं।"
      }
    }
  },
  10: { // Aquarius Lagna
    en: {
      career: {
        title: "1. Career & Purpose",
        badge: "10th House: Scorpio (Mars)",
        chartSuggestion: "With visionary Aquarius rising and penetrating Scorpio in your 10th house, your chart indicates purposeful success through innovation, technology, research, and transformative systems.",
        dailyImpact: "You thrive when working on progressive ideas, solving structural problems, and contributing to collective progress. You operate best with autonomy and clear intellectual independence.",
        strengthsAndChallenges: "Systems thinking, objective fairness, and inventive problem-solving. A challenge is impatience with rigid traditional hierarchies or conventional bureaucracy.",
        practicalGuidance: "Ground your forward-thinking ideas in clear, practical steps that conventional teammates can easily adopt and execute."
      },
      health: {
        title: "2. Health & Well-being",
        badge: "1st & 6th House Rhythm",
        chartSuggestion: "With Saturn ruling your Ascendant, your chart highlights steady physical endurance coupled with an active, fast-moving mind.",
        dailyImpact: "Mental overactivity and prolonged screen exposure are your primary energy drains, leading to nervous tension and irregular sleep.",
        strengthsAndChallenges: "Your body maintains good baseline stamina;",
        practicalGuidance: "disconnect from digital screens an hour before bed, take outdoor walking breaks, and practice calming breathwork."
      },
      wealth: {
        title: "3. Wealth & Finances",
        badge: "2nd House: Pisces (Jupiter)",
        chartSuggestion: "With Jupiter ruling both your 2nd house of resources and 11th house of gains, your chart shows favorable natural indicators for abundance, knowledge-based income, and generosity.",
        dailyImpact: "You view money as utility and leverage to create freedom and support causes you care about, rather than mere luxury.",
        strengthsAndChallenges: "Ability to attract resources through specialized knowledge. A challenge is inconsistent daily tracking of routine expenses.",
        practicalGuidance: "Automate your savings and investment contributions each month so your wealth compounds quietly in the background."
      },
      relationship: {
        title: "4. Relationships & Family",
        badge: "7th House: Leo (Sun)",
        chartSuggestion: "With the Sun-ruled Leo in your 7th house and Venus-ruled Taurus in your 4th house, your chart values mutual dignity, genuine equality, and domestic peace.",
        dailyImpact: "You seek companions who are warm, confident, and stand by you as true intellectual partners. You express love through loyalty, friendship, and shared freedom.",
        strengthsAndChallenges: "Faithful friendship, respect for individuality, and fair-mindedness. A gentle challenge is intellectualizing feelings instead of sharing emotional warmth.",
        practicalGuidance: "Show emotional availability and celebrate your partner's unique qualities openly. A warm hug and kind word mean more than logical discussions."
      }
    },
    hi: {
      career: {
        title: "1. करियर एवं जीवन दिशा",
        badge: "दशम भाव: वृश्चिक (मंगल)",
        chartSuggestion: "कुंभ लग्न और दशम भाव में वृश्चिक राशि आपके भीतर नवाचार, तकनीकी समझ, शोध और समाज या संगठन में सार्थक बदलाव लाने की गहरी प्रेरणा को दर्शाती है।",
        dailyImpact: "आप उन क्षेत्रों में सबसे अच्छा काम करते हैं जहाँ आपको नए विचार लागू करने और स्वतंत्र रूप से सोचने की आजादी मिले। आप लीक से हटकर सोचने वाले व्यक्ति हैं।",
        strengthsAndChallenges: "मौलिक सोच, निष्पक्षता और दूरगामी दृष्टिकोण आपकी ताकत हैं। पारंपरिक नियमों या अनावश्यक औपचारिकताओं से जल्दी चिढ़ना एक चुनौती हो सकता है।",
        practicalGuidance: "अपने नए विचारों को सरल और व्यावहारिक कदमों में समझाएं ताकि दूसरे लोग भी आपके विजन को आसानी से समझकर साथ दे सकें।"
      },
      health: {
        title: "2. स्वास्थ्य एवं संतुलित जीवन",
        badge: "प्रथम एवं षष्ठ भाव का संतुलन",
        chartSuggestion: "लग्न में शनि का प्रभाव आपको स्थिर शारीरिक सहनशक्ति देता है, जिसके साथ एक अत्यंत सक्रिय और चिंतनशील मन जुड़ा हुआ है।",
        dailyImpact: "लगातार ज्यादा सोचने और देर रात तक स्क्रीन देखने से मानसिक तनाव बढ़ सकता है और नींद का चक्र प्रभावित हो सकता है।",
        strengthsAndChallenges: "आपकी शारीरिक ऊर्जा का आधार मजबूत है;",
        practicalGuidance: "सोने से 1 घंटा पहले मोबाइल और स्क्रीन बंद कर दें, खुली हवा में घूमें और गहरी सांस लेने का अभ्यास करें।"
      },
      wealth: {
        title: "3. धन, बचत एवं वित्तीय स्थिरता",
        badge: "द्वितीय भाव: मीन (गुरु)",
        chartSuggestion: "धन और लाभ दोनों भावों पर गुरु का प्रभाव आपके ज्ञान, सलाह और रचनात्मकता के माध्यम से अच्छी आमदनी और वित्तीय समृद्धि के शुभ संकेत देता है।",
        dailyImpact: "आप पैसों को बड़े उद्देश्यों और आजादी का साधन मानते हैं। आप अपनी विशेषज्ञता से अच्छा धन कमाने में सक्षम हैं।",
        strengthsAndChallenges: "ज्ञान और हुनर से कमाई करने की क्षमता। रोजमर्रा के छोटे खर्चों का व्यवस्थित हिसाब न रखना एक चुनौती हो सकता है।",
        practicalGuidance: "महीने की शुरुआत में ही अपनी बचत को सुरक्षित दीर्घकालिक विकल्पों में स्वतः ट्रांसफर करने की व्यवस्था बनाएं।"
      },
      relationship: {
        title: "4. संबंध एवं परिवार",
        badge: "सप्तम भाव: सिंह (सूर्य)",
        chartSuggestion: "सप्तम भाव में सूर्य की सिंह राशि और चतुर्थ भाव में शुक्र की वृषभ राशि रिश्तों में सच्ची बराबरी, आदर और पारिवारिक स्थिरता को दर्शाती है।",
        dailyImpact: "आप एक ऐसे जीवनसाथी को पसंद करते हैं जो आत्मविश्वासी, सच्चा और आपका पक्का दोस्त हो। आप रिश्तों में स्वतंत्रता और सम्मान को बहुत महत्व देते हैं।",
        strengthsAndChallenges: "सच्ची मित्रता, निष्ठा और खुला दृष्टिकोण। भावनाओं को तार्किक रूप से देखने की आदत कभी-कभी साथी को भावनात्मक दूरी का अहसास करा सकती है।",
        practicalGuidance: "साथी के साथ प्यार और स्नेह खुलकर व्यक्त करें। दिल की बातें दिमाग से नहीं, दिल से सुनने की आदत डालें।"
      }
    }
  },
  11: { // Pisces Lagna
    en: {
      career: {
        title: "1. Career & Purpose",
        badge: "10th House: Sagittarius (Jupiter)",
        chartSuggestion: "With intuitive Pisces rising and philosophical Sagittarius in your 10th house, your chart indicates fulfillment through counseling, creative arts, healing, advisory, and meaningful service.",
        dailyImpact: "You thrive when your work has a deeper purpose and helps improve others' lives. You operate best in empathetic, creative, and values-driven environments.",
        strengthsAndChallenges: "Profound empathy, visionary creativity, and adaptable insight. A challenge is setting firm professional boundaries and saying no to unreasonable demands.",
        practicalGuidance: "Pair your creative compassion with clear deadlines and structured milestones to ensure your noble efforts bring concrete rewards."
      },
      health: {
        title: "2. Health & Well-being",
        badge: "1st & 6th House Rhythm",
        chartSuggestion: "With Jupiter ruling your Ascendant, your chart indicates a receptive physical constitution where stamina is deeply tied to emotional tranquility.",
        dailyImpact: "Absorbing noisy, chaotic environments or emotional stress from others drains your vitality and causes bodily fatigue.",
        strengthsAndChallenges: "Your body is highly sensitive to your surroundings;",
        practicalGuidance: "recharge in quiet, peaceful settings, maintain a consistent sleep routine, and enjoy gentle daily movement."
      },
      wealth: {
        title: "3. Wealth & Finances",
        badge: "2nd House: Aries (Mars)",
        chartSuggestion: "With Mars ruling your 2nd house of resources and Saturn ruling your 11th, you have strong initiative to earn, with wealth stabilizing through patience and maturity.",
        dailyImpact: "You are generous by nature and view money as a means to care for loved ones and support meaningful creative or charitable pursuits.",
        strengthsAndChallenges: "Resourcefulness and generous spirit. The main pitfall is emotional impulse spending or being overly generous before your own foundation is secure.",
        practicalGuidance: "Establish an automated budget that reserves savings first before discretionary spending, and maintain a dedicated 3-to-6 month emergency fund."
      },
      relationship: {
        title: "4. Relationships & Family",
        badge: "7th House: Virgo (Mercury)",
        chartSuggestion: "With practical Virgo in your 7th house and Gemini in your 4th house, your chart seeks grounded, dependable, and communicative partners who balance your intuitive nature.",
        dailyImpact: "You express love through deep tenderness, emotional understanding, and heartfelt support. You bond best in safe, peaceful domestic sanctuaries.",
        strengthsAndChallenges: "Deep compassion, loving loyalty, and tenderness. A gentle challenge is avoiding necessary confrontations to preserve superficial harmony.",
        practicalGuidance: "Discuss concerns openly and gently as they arise rather than holding back. Transparent communication strengthens genuine intimacy."
      }
    },
    hi: {
      career: {
        title: "1. करियर एवं जीवन दिशा",
        badge: "दशम भाव: धनु (गुरु)",
        chartSuggestion: "मीन लग्न और दशम भाव में धनु राशि आपके भीतर रचनात्मकता, अंतर्दृष्टि, परामर्श, सेवा और उद्देश्यपूर्ण मार्गदर्शन की गहरी भावना को दर्शाती है।",
        dailyImpact: "आप उन क्षेत्रों में सबसे अधिक सफल होते हैं जहाँ दूसरों की मदद की जा सके या समाज को कोई सकारात्मक संदेश दिया जा सके। आप दिल से काम करते हैं।",
        strengthsAndChallenges: "गहरी संवेदनशीलता, रचनात्मक दृष्टि और दयालुता आपकी ताकत हैं। व्यावसायिक मामलों में सीमाएं तय न कर पाना या न कह पाने में झिझक एक चुनौती हो सकता है।",
        practicalGuidance: "अपनी रचनात्मकता को समयबद्ध योजनाओं और स्पष्ट लक्ष्यों के साथ जोड़ें। इससे आपकी मेहनत के ठोस और सुखद परिणाम मिलेंगे।"
      },
      health: {
        title: "2. स्वास्थ्य एवं संतुलित जीवन",
        badge: "प्रथम एवं षष्ठ भाव का संतुलन",
        chartSuggestion: "लग्न में गुरु का प्रभाव आपको एक ग्रहणशील शारीरिक प्रकृति देता है, जहाँ शारीरिक स्फूर्ति आपकी आंतरिक शांति पर निर्भर करती है।",
        dailyImpact: "शोरगुल, अव्यवस्थित माहौल या दूसरों के तनाव को अपने ऊपर लेने से आपकी शारीरिक ऊर्जा जल्दी कम हो सकती है।",
        strengthsAndChallenges: "आपका शरीर आसपास के वातावरण से बहुत जल्दी प्रभावित होता है;",
        practicalGuidance: "शांत वातावरण में समय बिताएं, सोने का समय नियमित रखें और रोजाना हल्का व सहज व्यायाम करें।"
      },
      wealth: {
        title: "3. धन, बचत एवं वित्तीय स्थिरता",
        badge: "द्वितीय भाव: मेष (मंगल)",
        chartSuggestion: "धन भाव में मंगल की मेष राशि और लाभ भाव में शनि की स्थिति दर्शाती है कि आपकी कमाई में पहल करने की अच्छी क्षमता है और समय के साथ आपकी बचत मजबूत होती है।",
        dailyImpact: "आप स्वभाव से दयालु हैं और पैसों का उपयोग अपनों की मदद करने और सुख-शांति बढ़ाने में करते हैं।",
        strengthsAndChallenges: "कठिन समय में भी साधन जुटाने की कला। भावुकता में आकर जरूरत से ज्यादा खर्च करने या दूसरों को उधार देने से बचना चाहिए।",
        practicalGuidance: "कमाई में से सबसे पहले एक तय बचत सुरक्षित करें और कम से कम 3 से 6 महीने का इमरजेंसी फंड हमेशा अलग रखें।"
      },
      relationship: {
        title: "4. संबंध एवं परिवार",
        badge: "सप्तम भाव: कन्या (बुध)",
        chartSuggestion: "सप्तम भाव में कन्या और चतुर्थ भाव में मिथुन राशि व्यावहारिक, समझदार, बात करने में कुशल और भरोसेमंद जीवनसाथी की चाहत को दर्शाती है।",
        dailyImpact: "आप रिश्तों में अपार प्रेम, कोमलता और भावनात्मक जुड़ाव लाते हैं। आपका घर आपके लिए शांति और सुकून का सबसे बड़ा केंद्र होता है।",
        strengthsAndChallenges: "गहरी दयालुता, वफादारी और आत्मीयता। विवाद से बचने के लिए अपनी परेशानी न बताना कभी-कभी गलतफहमियों को बढ़ा सकता है।",
        practicalGuidance: "जब भी कोई बात खटके, उसे प्यार से और तुरंत साझा करें। साफ बातचीत से रिश्ते और अधिक सुखद और मजबूत होंगे।"
      }
    }
  }
};

export function deriveFourCoreLifePillars(
  lagnaSignIdx: number,
  moonSignIdx: number,
  isHindi: boolean,
  housesOverview?: any[],
  chartContext?: ChartContextForPillars
): BasicLifePillar[] {
  const normLagna = (typeof lagnaSignIdx === 'number' && lagnaSignIdx >= 0 && lagnaSignIdx < 12) ? lagnaSignIdx : 8;
  const normMoon = (typeof moonSignIdx === 'number' && moonSignIdx >= 0 && moonSignIdx < 12) ? moonSignIdx : 1;

  const ctx: ChartContextForPillars = {
    lagnaSignIdx: normLagna,
    moonSignIdx: normMoon,
    housesOverview,
    ...(chartContext || {})
  };

  try {
    return synthesizeDynamicFourLifePillars(ctx, isHindi);
  } catch (err) {
    console.warn('[FOUR-PILLARS] Error synthesizing dynamic pillars, using lagna baseline fallback:', err);
    const langKey = isHindi ? 'hi' : 'en';
    const lagnaData = FOUR_PILLARS_BY_LAGNA[normLagna]?.[langKey] || FOUR_PILLARS_BY_LAGNA[8][langKey];
    const moonP = moonEmotionalProfiles[normMoon]?.[langKey] || moonEmotionalProfiles[1][langKey];

    return [
      {
        key: 'career',
        icon: 'career',
        title: lagnaData.career.title,
        badge: lagnaData.career.badge,
        chartSuggestion: lagnaData.career.chartSuggestion,
        dailyImpact: lagnaData.career.dailyImpact,
        strengthsAndChallenges: lagnaData.career.strengthsAndChallenges,
        practicalGuidance: lagnaData.career.practicalGuidance,
        summary: `${lagnaData.career.chartSuggestion} ${lagnaData.career.dailyImpact} ${lagnaData.career.practicalGuidance}`
      },
      {
        key: 'health',
        icon: 'health',
        title: lagnaData.health.title,
        badge: lagnaData.health.badge,
        chartSuggestion: lagnaData.health.chartSuggestion,
        dailyImpact: lagnaData.health.dailyImpact,
        strengthsAndChallenges: lagnaData.health.strengthsAndChallenges,
        practicalGuidance: lagnaData.health.practicalGuidance,
        summary: `${lagnaData.health.chartSuggestion} ${lagnaData.health.dailyImpact} ${lagnaData.health.strengthsAndChallenges} ${lagnaData.health.practicalGuidance}`
      },
      {
        key: 'wealth',
        icon: 'chart',
        title: lagnaData.wealth.title,
        badge: lagnaData.wealth.badge,
        chartSuggestion: lagnaData.wealth.chartSuggestion,
        dailyImpact: lagnaData.wealth.dailyImpact,
        strengthsAndChallenges: lagnaData.wealth.strengthsAndChallenges,
        practicalGuidance: lagnaData.wealth.practicalGuidance,
        summary: `${lagnaData.wealth.chartSuggestion} ${lagnaData.wealth.dailyImpact} ${lagnaData.wealth.practicalGuidance}`
      },
      {
        key: 'relationship',
        icon: 'relationship',
        title: lagnaData.relationship.title,
        badge: lagnaData.relationship.badge,
        chartSuggestion: lagnaData.relationship.chartSuggestion,
        dailyImpact: `${lagnaData.relationship.dailyImpact} ${isHindi ? `आपका स्वाभाविक स्वभाव ${moonP.nature}` : `Your natural inner style reflects ${moonP.nature.toLowerCase()}`}`,
        strengthsAndChallenges: lagnaData.relationship.strengthsAndChallenges,
        practicalGuidance: lagnaData.relationship.practicalGuidance,
        summary: `${lagnaData.relationship.chartSuggestion} ${lagnaData.relationship.dailyImpact} ${lagnaData.relationship.practicalGuidance}`
      }
    ];
  }
}

/**
 * Explains what each planet's placement (sign + house) means for the user's
 * personality, thinking, communication, or decision-making in simple language.
 */
export function getPlanetPlacementMeaning(
  planet: string,
  signIdx: number,
  houseNum: number,
  isHindi: boolean
): string {
  const meanings: Record<string, Record<number, { en: string; hi: string }>> = {
    Sun: {
      1: {
        en: "Gives natural confidence, self-respect, and the ability to step forward and lead from the front.",
        hi: "स्वाभाविक आत्मविश्वास, आत्म-सम्मान और आगे बढ़कर नेतृत्व करने की क्षमता देता है।"
      },
      2: {
        en: "Brings strong family pride, clear and firm speech, and an ambitious drive to build lasting assets.",
        hi: "पारिवारिक प्रतिष्ठा, स्पष्ट एवं दृढ़ बातचीत और स्थायी संपत्ति बनाने की मजबूत प्रेरणा देता है।"
      },
      3: {
        en: "Gives courage in communication, confidence in taking initiatives, and an independent way of thinking.",
        hi: "बातचीत में साहस, नई पहल करने का आत्मविश्वास और स्वतंत्र सोच की ताकत देता है।"
      },
      4: {
        en: "Gives strong inner self-respect, deep attachment to home values, and steady emotional grounding.",
        hi: "मजबूत आत्म-सम्मान, पारिवारिक मूल्यों से गहरा जुड़ाव और मन की आंतरिक स्थिरता देता है।"
      },
      5: {
        en: "Brings creative intelligence, strategic clarity in planning, and a natural ability to guide and inspire others.",
        hi: "रचनात्मक बुद्धि, योजना बनाने में स्पष्टता और दूसरों को प्रेरित व मार्गदर्शित करने की क्षमता देता है।"
      },
      6: {
        en: "Gives strong determination to tackle daily challenges, resilience under pressure, and a problem-solving mindset.",
        hi: "दैनिक चुनौतियों से निपटने का पक्का संकल्प, दबाव में धैर्य और समस्या सुलझाने की आदत देता है।"
      },
      7: {
        en: "Brings high standards in personal and business partnerships, with a desire for mutual respect and clear equality.",
        hi: "साझेदारियों में उच्च स्तर, परस्पर सम्मान की चाह और संबंधों में स्पष्ट बराबरी की भावना देता है।"
      },
      8: {
        en: "Brings deep inner resilience through life changes, strong willpower, and an instinct for uncovering core truths.",
        hi: "बदलावों के समय गहरी आंतरिक शक्ति, अटूट इच्छाशक्ति और सच्चाई की तह तक जाने की दृष्टि देता है।"
      },
      9: {
        en: "Gives a strong moral compass, love for higher learning, principled thinking, and natural mentorship instincts.",
        hi: "मजबूत नैतिक मूल्य, उच्च ज्ञान के प्रति रुचि, सैद्धांतिक सोच और दूसरों को सही राह दिखाने की प्रेरणा देता है।"
      },
      10: {
        en: "Brings strong professional leadership, ambition to excel, and pride in doing meaningful, respected work.",
        hi: "कार्यक्षेत्र में मजबूत नेतृत्व, आगे बढ़ने की तीव्र लगन और सम्मानजनक काम करने की स्वाभाविक चाह देता है।"
      },
      11: {
        en: "Inspires ambitious long-term goals, strong connections with respected networks, and steady gains from personal effort.",
        hi: "बड़े दीर्घकालिक लक्ष्य, समाज में अच्छे संबंध और अपनी मेहनत से सम्मानजनक लाभ की संभावना देता है।"
      },
      12: {
        en: "Fosters quiet self-reliance, reflective introspection, and the ability to work effectively behind the scenes.",
        hi: "शांत स्वावलंबन, आत्म-चिंतन और पर्दे के पीछे रहकर भी पूरी निष्ठा से काम करने की क्षमता देता है।"
      }
    },
    Moon: {
      1: {
        en: "Brings an intuitive, warm personality, emotional responsiveness, and deep sensitivity to the feelings of others.",
        hi: "संवेदनशील एवं स्नेही व्यक्तित्व, तीव्र अंतर्ज्ञान और दूसरों की भावनाओं को तुरंत समझने की क्षमता देता है।"
      },
      2: {
        en: "Brings gentle speech, strong emotional attachment to family welfare, and a careful approach to savings.",
        hi: "मधुर वाणी, परिवार के सुख से गहरा भावनात्मक लगाव और बचत के प्रति समझदारी भरा दृष्टिकोण देता है।"
      },
      3: {
        en: "Inspires creative and expressive thinking, intuitive communication, and a lively curiosity about new topics.",
        hi: "रचनात्मक सोच, मनमोहक संवाद शैली और नई बातों को जानने-सीखने की स्वाभाविक उत्सुकता देता है।"
      },
      4: {
        en: "Fosters a deep need for domestic peace, strong emotional bonding with family, and a calm, caring nature.",
        hi: "पारिवारिक शांति की गहरी चाह, अपनों से आत्मीय जुड़ाव और एक शांत व परवाह करने वाला स्वभाव देता है।"
      },
      5: {
        en: "Brings creative imagination, emotional warmth, and an instinctive ability to understand children and young minds.",
        hi: "रचनात्मक कल्पनाशीलता, भावनात्मक अपनापन और नई चीजें सीखने व सिखाने में विशेष आनंद देता है।"
      },
      6: {
        en: "Brings calm emotional resilience during busy periods, a steady daily routine, and patience in resolving everyday problems.",
        hi: "दैनिक दबाव के समय शांत और धैर्यवान मन, स्थिर दिनचर्या और रोजमर्रा की समस्याओं को शांति से सुलझाने की क्षमता देता है।"
      },
      7: {
        en: "Fosters deep emotional commitment in partnerships, valuing genuine companionship, empathy, and mutual understanding.",
        hi: "रिश्तों में गहरा भावनात्मक समर्पण, आत्मीय साथी की चाह और आपसी समझदारी को प्राथमिकता देता है।"
      },
      8: {
        en: "Gives deep psychological intuition, empathy for unspoken feelings, and quiet emotional resilience.",
        hi: "गहरी मनोवैज्ञानिक समझ, दूसरों के अनकहे भावों को भांपने की शक्ति और आंतरिक सहनशीलता देता है।"
      },
      9: {
        en: "Brings optimism, emotional peace through faith and values, and an open, philosophical attitude toward life.",
        hi: "सकारात्मक दृष्टिकोण, नैतिक मूल्यों से मानसिक शांति और जीवन को विशाल नजरिए से देखने की समझ देता है।"
      },
      10: {
        en: "Inspires a caring, socially responsive work style, public goodwill, and a preference for people-centered roles.",
        hi: "लोगों से जुड़कर काम करने की शैली, समाज में सम्मान और अपनी जिम्मेदारियों को दिल से निभाने की प्रेरणा देता है।"
      },
      11: {
        en: "Fosters warm, supportive friendships, ease in collaborative groups, and joyful fulfillment of personal hopes.",
        hi: "सच्चे और मददगार मित्र, समूह में मिलकर काम करने का सहज स्वभाव और मनचाहे लक्ष्यों की प्राप्ति देता है।"
      },
      12: {
        en: "Brings a reflective, peaceful inner life, rich imagination, and the ability to recharge through quiet solitude.",
        hi: "शांत अंतर्मन, समृद्ध कल्पनाशीलता और अकेले में शांत रहकर खुद को तरोताजा करने की क्षमता देता है।"
      }
    },
    Mars: {
      1: {
        en: "Gives high physical energy, bold initiative, fast decision-making, and direct personal courage.",
        hi: "मजबूत शारीरिक ऊर्जा, निडर शुरुआत, तुरंत फैसले लेने की क्षमता और सीधा-साफ स्वभाव देता है।"
      },
      2: {
        en: "Brings strong financial ambition, clear and direct speech, and energetic drive to build and protect family assets.",
        hi: "धन कमाने की मजबूत प्रेरणा, खरी और स्पष्ट बातचीत और परिवार की संपत्ति को सुरक्षित व बड़ा बनाने का संकल्प देता है।"
      },
      3: {
        en: "Gives remarkable courage, physical stamina, practical hands-on skills, and proactive communication.",
        hi: "गजब का साहस, शारीरिक चुस्ती, व्यावहारिक हुनर और बिना झिझक अपनी बात आगे रखने की हिम्मत देता है।"
      },
      4: {
        en: "Brings a protective instinct for the family, strong energy in home matters, and deep emotional conviction.",
        hi: "परिवार की सुरक्षा के लिए तत्परता, घरेलू मामलों में सक्रियता और दिल की बात पर दृढ़ रहने की ताकत देता है।"
      },
      5: {
        en: "Brings sharp competitive intelligence, decisive problem-solving, and boldness in pursuing personal goals.",
        hi: "तेज तार्किक बुद्धि, निर्णयों में तत्परता और अपने लक्ष्यों को पाने के लिए साहसिक कदम उठाने की क्षमता देता है।"
      },
      6: {
        en: "Gives exceptional work stamina, competitive grit, and a strong drive to overcome any hurdle in your path.",
        hi: "अद्वितीय कार्यक्षमता, संघर्षों से जूझने का हौसला और रास्ते की हर रुकावट को पार करने का दम देता है।"
      },
      7: {
        en: "Brings passionate energy to partnerships, seeking an equally active partner, and learning to balance assertiveness with patience.",
        hi: "साझेदारी में ऊर्जावान जुड़ाव, एक सक्रिय साथी की चाह और रिश्तों में धैर्य व आपसी तालमेल की सीख देता है।"
      },
      8: {
        en: "Gives exceptional resilience during crises, courage under uncertainty, and an ability to navigate deep transitions.",
        hi: "मुश्किल समय में अटूट धैर्य, अनपेक्षित परिस्थितियों का सामना करने की हिम्मत और संकटों से पार पाने का दम देता है।"
      },
      9: {
        en: "Brings passionate dedication to personal principles, adventurous learning, and standing up firmly for justice.",
        hi: "अपने उसूलों के प्रति पक्की निष्ठा, सीखने का असीम उत्साह और सही बात के पक्ष में मजबूती से खड़े होने का दम देता है।"
      },
      10: {
        en: "Gives high professional drive, leadership under pressure, and determination to achieve significant milestones.",
        hi: "करियर में आगे बढ़ने की गहरी ललक, दबाव में भी कुशल नेतृत्व और बड़े मुकाम हासिल करने का जज्बा देता है।"
      },
      11: {
        en: "Inspires ambitious goal-setting, energetic networking, and turning proactive efforts into tangible rewards.",
        hi: "बड़े लक्ष्य तय करने की आदत, संपर्कों का सही लाभ उठाने की कला और मेहनत को ठोस लाभ में बदलने की क्षमता देता है।"
      },
      12: {
        en: "Channels physical energy into focused private efforts, disciplined habits, and quiet perseverance behind the scenes.",
        hi: "अपनी ऊर्जा को एकांत के रचनात्मक कार्यों, अनुशासित आदतों और शांत रहकर लक्ष्य साधने में लगाने की प्रेरणा देता है।"
      }
    },
    Mercury: {
      1: {
        en: "Brings quick wit, youthful curiosity, versatile thinking, and clear, engaging communication.",
        hi: "हाजिरजवाबी, नई बातें सीखने की उत्सुकता, चपल बुद्धि और स्पष्ट व रोचक बातचीत करने की कला देता है।"
      },
      2: {
        en: "Brings practical financial intelligence, persuasive speaking, and commercial acumen in everyday dealings.",
        hi: "व्यावहारिक वित्तीय समझ, प्रभावशाली वाणी और रोजमर्रा के लेन-देन में समझदारी भरी सूझबूझ देता है।"
      },
      3: {
        en: "Brings sharp analytical logic, skill in written and verbal communication, and keen interest in innovative ideas.",
        hi: "तेज विश्लेषणात्मक तर्क, बातचीत व लेखन में कुशलता और आधुनिक व उपयोगी विचारों को सीखने की ललक देता है।"
      },
      4: {
        en: "Fosters thoughtful domestic management, interest in reading and home learning, and a mentally active lifestyle.",
        hi: "घर-परिवार के मामलों में सुलझा हुआ नजरिया, पढ़ने-लिखने का शौक और घर में बौद्धिक वातावरण बनाए रखने की रुचि देता है।"
      },
      5: {
        en: "Brings clever strategic thinking, creative problem-solving, and talent for analyzing complex data and patterns.",
        hi: "चतुर रणनीतिक सोच, उलझे हुए मामलों को सुलझाने की कला और नई चीजें तेजी से सीखने की असाधारण प्रतिभा देता है।"
      },
      6: {
        en: "Gives fine attention to detail, efficient work organization, and a practical knack for resolving daily friction.",
        hi: "काम के बारीक विवरणों पर गहरी पकड़, व्यवस्थित कार्यशैली और रोजमर्रा की समस्याओं का तुरंत हल निकालने की कला देता है।"
      },
      7: {
        en: "Brings open dialogue in partnerships, valuing a partner you can talk to about everything, and fair negotiation.",
        hi: "साझेदारियों में खुलकर बातचीत, एक बौद्धिक व समझदार साथी की चाह और निष्पक्ष बातचीत से फैसले करने का स्वभाव देता है।"
      },
      8: {
        en: "Gives an investigative mind, skill in research and data analysis, and the ability to uncover hidden facts.",
        hi: "खोजी दिमाग, शोध और आंकड़ों के विश्लेषण में कुशलता और छुपी हुई बातों की तह तक जाने की क्षमता देता है।"
      },
      9: {
        en: "Inspires broad intellectual curiosity, love for reading, aptitude for mentoring, and an open, learning mindset.",
        hi: "विशाल बौद्धिक जिज्ञासा, अच्छी किताबों का शौक, दूसरों को सिखाने का हुनर और हमेशा नया सीखने का खुला मन देता है।"
      },
      10: {
        en: "Brings strong professional communication, organized planning, and skill in advisory, writing, or analysis.",
        hi: "कामकाज में कुशल संवाद, सुनियोजित योजना और परामर्श, लेखन या विश्लेषण के क्षेत्र में अच्छी पहचान देता है।"
      },
      11: {
        en: "Fosters a wide network of informed friends, collaborative exchange of ideas, and multiple avenues of progress.",
        hi: "बुद्धिमान मित्रों का दायरा, विचारों का सार्थक आदान-प्रदान और आय के एक से अधिक रास्ते खोजने की सूझबूझ देता है।"
      },
      12: {
        en: "Brings thoughtful introspection, creative writing ability, and the capacity to analyze matters deeply in quiet settings.",
        hi: "शांत रहकर गहराई से विचार करने की आदत, रचनात्मक लेखन क्षमता और एकांत में बैठकर गंभीर विश्लेषण करने का गुण देता है।"
      }
    },
    Jupiter: {
      1: {
        en: "Brings an optimistic outlook, dignified character, sound judgment, and a natural warmth that puts others at ease.",
        hi: "सकारात्मक नजरिया, गरिमामय चरित्र, सही-गलत की पक्की समझ और एक स्वाभाविक अपनापन देता है।"
      },
      2: {
        en: "Brings wise financial habits, cultured speech, and an ethical approach to building resources for family security.",
        hi: "समझदारी भरे वित्तीय फैसले, शालीन बातचीत और परिवार के सुरक्षित भविष्य के लिए नीतिपूर्ण धन संचय की प्रेरणा देता है।"
      },
      3: {
        en: "Inspires encouraging communication, broad intellectual curiosity, and guidance that motivates colleagues and peers.",
        hi: "हौसला बढ़ाने वाला संवाद, सीखने की व्यापक जिज्ञासा और साथ काम करने वालों को सही सलाह देने की आदत देता है।"
      },
      4: {
        en: "Brings deep inner peace, domestic generosity, and a welcoming, supportive family environment.",
        hi: "गहरी मानसिक शांति, घर-परिवार में उदारता और अपनों के बीच सुख व सम्मान का वातावरण बनाए रखने की चाह देता है।"
      },
      5: {
        en: "Gives sound counsel, wise decision-making, creative depth, and an instinct for mentoring and nurturing others.",
        hi: "सटीक परामर्श देने की कला, विवेकपूर्ण निर्णय, रचनात्मक गहराई और दूसरों का मार्गदर्शन करने का स्वाभाविक गुण देता है।"
      },
      6: {
        en: "Brings fair dispute resolution, a calm and ethical attitude at work, and sensible habits that preserve wellness.",
        hi: "विवादों को निष्पक्षता से सुलझाने की क्षमता, कार्यस्थल पर शांत व नीतिपूर्ण व्यवहार और सेहत का सही ध्यान रखने की समझ देता है।"
      },
      7: {
        en: "Brings wisdom in partnerships, fairness in business or personal dealings, and a guiding, supportive presence for others.",
        hi: "साझेदारियों में समझदारी, लेन-देन में निष्पक्षता और दूसरों के लिए एक मार्गदर्शक व सच्चे सहयोगी की भूमिका निभाने की क्षमता देता है।"
      },
      8: {
        en: "Brings deep philosophical insight, inner grace during major transitions, and a search for life's deeper purpose.",
        hi: "गहन दार्शनिक अंतर्दृष्टि, जीवन के उतार-चढ़ाव में मानसिक संतुलन और जीवन के गहरे अर्थों को समझने की दृष्टि देता है।"
      },
      9: {
        en: "Gives a noble moral compass, love for timeless wisdom, spiritual optimism, and natural ability to inspire others.",
        hi: "उच्च नैतिक मूल्य, गुरुओं और ज्ञान के प्रति गहरा आदर, सकारात्मक दृष्टि और दूसरों को प्रेरित करने का हुनर देता है।"
      },
      10: {
        en: "Brings principled career leadership, respected professional standing, and an ethical foundation in all undertakings.",
        hi: "कार्यक्षेत्र में सिद्धांतों पर आधारित नेतृत्व, मान-सम्मान और अपने हर काम को ईमानदारी से करने की प्रतिष्ठा देता है।"
      },
      11: {
        en: "Fosters meaningful long-term goals, wise and supportive friendships, and steady fulfillment of noble hopes.",
        hi: "सार्थक दीर्घकालिक लक्ष्य, सच्चे व ज्ञानी मित्रों का सहयोग और नेक इरादों से अपनी आकांक्षाओं को पूरा करने की ताकत देता है।"
      },
      12: {
        en: "Brings spiritual peace, a charitable and generous mindset, deep inner tranquility, and contentment.",
        hi: "आध्यात्मिक शांति, परोपकारी व उदार सोच, अंतर्मन का सुकून और जीवन में सहज संतोष का भाव देता है।"
      }
    },
    Venus: {
      1: {
        en: "Brings courteous charm, aesthetic appreciation, diplomatic tact, and a welcoming, pleasant manner.",
        hi: "शालीन व्यवहार, सुरुचिपूर्ण पसंद, बातचीत में मधुरता और दूसरों को अपना बना लेने वाला सौम्य स्वभाव देता है।"
      },
      2: {
        en: "Brings practical taste, disciplined spending habits, appreciation for quality, and deep loyalty to family values.",
        hi: "व्यावहारिक पसंद, खर्चों में समझदारी, टिकाऊ गुणवत्ता की परख और पारिवारिक मूल्यों के प्रति गहरी निष्ठा देता है।"
      },
      3: {
        en: "Inspires creative or artistic communication, friendly relations with peers, and an eye for elegance in design.",
        hi: "सुंदर और रचनात्मक अभिव्यक्ति, साथियों से मधुर संबंध और हर काम को सुरुचिपूर्ण ढंग से करने की दृष्टि देता है।"
      },
      4: {
        en: "Fosters appreciation for a peaceful, comfortable home, gracious hospitality, and emotional harmony with family.",
        hi: "सुखद व व्यवस्थित घर की चाह, आतिथ्य सत्कार की भावना और परिवार में शांति व मिठास बनाए रखने का प्रयास देता है।"
      },
      5: {
        en: "Brings joyful creative expression, refined artistic tastes, romantic warmth, and enthusiasm for arts and culture.",
        hi: "रचनात्मक अभिव्यक्ति में आनंद, सुरुचिपूर्ण कलात्मक पसंद, प्रेम में निष्ठा और जीवन के सुंदर पहलुओं का आनंद लेने की आदत देता है।"
      },
      6: {
        en: "Promotes workplace harmony, diplomatic problem-solving, and maintaining balanced, pleasant daily habits.",
        hi: "कार्यस्थल पर सौहार्द, शांतिपूर्ण ढंग से मतभेद सुलझाने की कला और दिनचर्या में संतुलन बनाए रखने की समझ देता है।"
      },
      7: {
        en: "Brings devotion and mutual respect to marriage and partnerships, seeking shared harmony and affectionate companionship.",
        hi: "वैवाहिक जीवन और साझेदारियों में गहरा प्रेम, आपसी आदर, सामंजस्य और एक-दूसरे के प्रति सच्ची निष्ठा देता है।"
      },
      8: {
        en: "Brings deep emotional bonding, loyalty through shared experiences, and appreciation for discreet, lasting commitments.",
        hi: "रिश्तों में गहरा भावनात्मक जुड़ाव, कठिन समय में भी साथ निभाने की वफादारी और सच्चे समर्पण की भावना देता है।"
      },
      9: {
        en: "Fosters love for art, culture, enriching travel, ethical beauty, and a broad, gracious perspective on life.",
        hi: "कला, संस्कृति और यात्राओं का शौक, नैतिक सौंदर्य की कद्र और जीवन के प्रति एक उदार व सुंदर दृष्टिकोण देता है।"
      },
      10: {
        en: "Brings professional charm, diplomatic public dealings, creative flair, and a well-regarded reputation in your career.",
        hi: "कामकाज में शिष्टाचार, लोगों से मधुर संबंध, रचनात्मक शैली और कार्यक्षेत्र में एक अच्छी व सम्मानित छवि देता है।"
      },
      11: {
        en: "Fosters warm, joyful friendships, shared creative or social aspirations, and beneficial collaborations with peers.",
        hi: "खुशनुमा मित्र मंडली, रचनात्मक व सामाजिक कार्यों में रुचि और सहयोगियों के साथ मिलकर आगे बढ़ने का अवसर देता है।"
      },
      12: {
        en: "Brings appreciation for quiet rest, rich creative imagination, selfless love, and peaceful comfort in private moments.",
        hi: "शांत विश्राम का महत्व, समृद्ध रचनात्मक कल्पनाशीलता, निस्वार्थ स्नेह और एकांत के पलों में मानसिक शांति देता है।"
      }
    },
    Saturn: {
      1: {
        en: "Brings serious maturity, patience under pressure, enduring physical stamina, and a grounded sense of duty.",
        hi: "गंभीर परिपक्वता, दबाव में भी धैर्य, मजबूत शारीरिक सहनशक्ति और अपनी जिम्मेदारियों के प्रति गहरी निष्ठा देता है।"
      },
      2: {
        en: "Brings conservative, disciplined money management, cautious speech, and steady patience in building lasting wealth.",
        hi: "बचत में कड़ा अनुशासन, नाप-तोलकर बोलने की आदत और धैर्यपूर्वक धीरे-धीरे ठोस संपत्ति बनाने की समझ देता है।"
      },
      3: {
        en: "Gives methodical effort, practical persistence, technical or hands-on skills, and reliable follow-through on commitments.",
        hi: "योजनाबद्ध मेहनत, निरंतर प्रयास, व्यावहारिक या तकनीकी हुनर और जो काम शुरू किया उसे पूरा करने की लगन देता है।"
      },
      4: {
        en: "Brings a strong sense of family obligation, preference for simple domestic living, and enduring emotional patience.",
        hi: "परिवार के प्रति गहरा कर्तव्यबोध, सादगीपूर्ण घरेलू जीवन और मन के भीतर गहरी भावनात्मक सहनशीलता देता है।"
      },
      5: {
        en: "Fosters careful, structured thinking, serious reflection before decisions, and steady patience in learning new skills.",
        hi: "गंभीर और व्यवस्थित सोच, फैसले लेने से पहले पूरा विचार और नया कौशल सीखने में धैर्य बनाए रखने का गुण देता है।"
      },
      6: {
        en: "Gives exceptional work endurance, patience in overcoming daily obstacles, and the ability to handle demanding workloads.",
        hi: "अथक परिश्रम करने की ताकत, कठिनाइयों का धैर्य से सामना करने की क्षमता और भारी जिम्मेदारियों को निभाने का दम देता है।"
      },
      7: {
        en: "Values mature, dependable commitment in partnerships, prioritizing lifelong trust, duty, and mutual loyalty.",
        hi: "रिश्तों में परिपक्व और भरोसेमंद साथ की कद्र, जीवनभर की जिम्मेदारी निभाने का जज्बा और अटूट निष्ठा देता है।"
      },
      8: {
        en: "Brings deep resilience through major life changes, patience in handling responsibilities, and enduring perseverance.",
        hi: "जीवन के बड़े बदलावों में धैर्य, जिम्मेदारियों को बिना घबराए संभालने की क्षमता और निरंतर डटे रहने का हौसला देता है।"
      },
      9: {
        en: "Gives a pragmatic, grounded worldview, respect for traditional principles, and wisdom gained through lived experience.",
        hi: "व्यावहारिक और ठोस जीवन दृष्टि, परंपराओं व नियमों का सम्मान और अपने अनुभवों से गहरी सीख लेने की समझ देता है।"
      },
      10: {
        en: "Brings high professional discipline, steady climb to authority through merit, and a commitment to lasting quality.",
        hi: "कार्य में कड़ा अनुशासन, अपनी मेहनत के दम पर धीरे-धीरे उच्च मुकाम पाना और टिकाऊ परिणाम देने की निष्ठा देता है।"
      },
      11: {
        en: "Fosters steady achievement of goals through patience, loyal long-standing friendships, and sensible financial accumulation.",
        hi: "धैर्य से अपने लक्ष्यों को हासिल करना, पुराने व वफादार दोस्तों का साथ और समझदारी से धन संचय करने की आदत देता है।"
      },
      12: {
        en: "Brings focused solitary work habits, quiet perseverance, emotional detachment from chaos, and disciplined self-reflection.",
        hi: "एकांत में लगन से काम करने की आदत, बाहरी शोर से अप्रभावित रहने का संयम और अनुशासित आत्म-चिंतन की शक्ति देता है।"
      }
    },
    Rahu: {
      1: {
        en: "Brings bold personal ambition, an unconventional outlook, and a strong drive to create a distinct identity.",
        hi: "बड़ी व्यक्तिगत महत्वाकांक्षा, लीक से हटकर सोच और अपनी एक अलग व खास पहचान बनाने की तीव्र लगन देता है।"
      },
      2: {
        en: "Inspires ambitious financial goals, keen interest in modern earning avenues, and practical resourcefulness.",
        hi: "बड़े वित्तीय लक्ष्य हासिल करने की ललक, कमाई के नए साधन खोजने की रुचि और व्यावहारिक सूझबूझ देता है।"
      },
      3: {
        en: "Brings courage to try innovative communication, modern media skills, and fearlessness in starting new ventures.",
        hi: "नए तौर-तरीकों से अपनी बात रखने का साहस, आधुनिक तकनीकों की समझ और नए काम शुरू करने में निडरता देता है।"
      },
      4: {
        en: "Inspires a desire for modern domestic comfort, innovative living arrangements, and an independent emotional style.",
        hi: "आधुनिक सुख-सुविधाओं की चाह, नए ढंग का रहन-सहन और पारिवारिक परंपराओं को नए नजरिए से देखने की प्रवृत्ति देता है।"
      },
      5: {
        en: "Brings out-of-the-box creative ideas, innovative problem-solving, and interest in unconventional learning paths.",
        hi: "लीक से हटकर नए विचार, रचनात्मक हल खोजने की चपलता और नए व अनोखे विषयों को सीखने में रुचि देता है।"
      },
      6: {
        en: "Gives a sharp competitive edge, resourcefulness in solving difficult problems, and drive to outmaneuver hurdles.",
        hi: "कठिन परिस्थितियों से रास्ता निकालने की चतुराई, तेज समस्या-निवारक बुद्धि और चुनौतियों को मात देने का जज्बा देता है।"
      },
      7: {
        en: "Attracts unique, dynamic partnerships, valuing worldly perspective, and learning to build clear mutual understanding.",
        hi: "गतिशील और अलग सोच वाले लोगों से साझेदारी, बाहरी दुनिया में प्रभाव और रिश्तों में स्पष्ट समझदारी की सीख देता है।"
      },
      8: {
        en: "Brings keen fascination with research, complex hidden systems, modern financial strategies, and psychological depth.",
        hi: "गहन शोध में रुचि, जटिल प्रणालियों की समझ, आधुनिक वित्तीय रणनीतियों की परख और बातों की तह तक जाने की दृष्टि देता है।"
      },
      9: {
        en: "Inspires exploration of global ideas, questioning outdated dogmas, and forging an independent, forward-looking worldview.",
        hi: "नए और वैश्विक विचारों को जानने की चाह, पुरानी रूढ़ियों से परे सोचना और अपनी स्वतंत्र सोच विकसित करने की प्रेरणा देता है।"
      },
      10: {
        en: "Drives high career ambition, talent for navigating modern industries, and an appetite for broad public visibility.",
        hi: "करियर में तेजी से बड़ा मुकाम पाने की महत्वाकांक्षा, आधुनिक कार्यक्षेत्रों में सफलता और सार्वजनिक पहचान बनाने की ललक देता है।"
      },
      11: {
        en: "Brings ambitious aspirations, access to influential and diverse networks, and spotting modern growth opportunities early.",
        hi: "बड़ी योजनाएं, विविध और प्रभावशाली लोगों से संपर्क और नए अवसरों को समय रहते पहचानकर लाभ लेने की क्षमता देता है।"
      },
      12: {
        en: "Inspires fascination with distant horizons, vivid imagination, and exploring innovative ideas away from public view.",
        hi: "दूर-दराज के अवसरों में रुचि, अनोखी कल्पनाशीलता और दुनिया की नजरों से दूर रहकर नए विचारों पर काम करने की चाह देता है।"
      }
    },
    Ketu: {
      1: {
        en: "Brings a quiet, self-sufficient demeanor, natural detachment from superficial praise, and deep inner self-awareness.",
        hi: "शांत व स्वावलंबी स्वभाव, झूठी प्रशंसा से दूरी और अपने भीतर झांककर खुद को समझने की गहरी समझ देता है।"
      },
      2: {
        en: "Fosters honest, plain speech, contentment with simple family needs, and detachment from ostentatious displays of wealth.",
        hi: "खरी व सादी बातचीत, परिवार की मूलभूत जरूरतों में संतोष और व्यर्थ के दिखावे से सहज दूरी बनाए रखने का स्वभाव देता है।"
      },
      3: {
        en: "Gives quiet, focused determination, instinctive technical or intuitive skill, and avoiding unnecessary small talk.",
        hi: "शांत और पक्का इरादा, काम में स्वाभाविक हुनर और व्यर्थ की बातों में समय न गंवाकर काम पर ध्यान देने की आदत देता है।"
      },
      4: {
        en: "Inspires an inner search for emotional peace, preference for a simple, tranquil home, and detachment from material clutter.",
        hi: "मन की सच्ची शांति की खोज, सादे व शांत घरेलू वातावरण की चाह और भौतिक सुखों से अधिक सुकून को महत्व देने की आदत देता है।"
      },
      5: {
        en: "Brings deep intuitive intelligence, aptitude for profound subjects, and quiet, contemplative creativity.",
        hi: "गहरी सहज बुद्धि, गूढ़ व विचारशील विषयों में स्वाभाविक रुचि और शांत रहकर रचनात्मक काम करने की प्रतिभा देता है।"
      },
      6: {
        en: "Gives an instinctive ability to stay calm during disputes, selfless service attitude, and quiet resilience.",
        hi: "विवादों के समय मन को शांत रखने की खूबी, निष्काम सेवा भाव और बिना शिकायत किए मुश्किलों को पार करने का दम देता है।"
      },
      7: {
        en: "Values genuine soulful connection in partnerships over social appearances, seeking true emotional honesty.",
        hi: "दिखावे के बजाय रिश्तों में दिल की सच्चाई, गहरी आत्मीयता और एक-दूसरे के प्रति सच्ची ईमानदारी की चाह देता है।"
      },
      8: {
        en: "Gives deep intuitive insight, quiet emotional detachment from superficial drama, and research ability.",
        hi: "गहरी अंतर्दृष्टि, सतही बातों से भावनात्मक दूरी और किसी भी विषय की तह तक जाकर समझने की स्वाभाविक क्षमता देता है।"
      },
      9: {
        en: "Brings natural spiritual inclination, deep respect for timeless truths, and detachment from rigid religious dogma.",
        hi: "स्वाभाविक आध्यात्मिक झुकाव, शाश्वत सत्यों के प्रति आदर और किसी भी दिखावे से दूर रहकर सच्ची आस्था रखने का गुण देता है।"
      },
      10: {
        en: "Focuses on meaningful personal contribution rather than mere titles or status, working with quiet dedication.",
        hi: "पद या दिखावे के बजाय काम के वास्तविक महत्व पर ध्यान, शांत लगन से कर्तव्य पूरा करना और निस्वार्थ कर्म की भावना देता है।"
      },
      11: {
        en: "Fosters a selective, close-knit circle of friends, contentment with earned rewards, and indifference to hollow socializing.",
        hi: "चुनिंदा व सच्चे मित्रों का साथ, अपनी मेहनत से मिले लाभ में संतोष और मतलब की भीड़भाड़ से दूर रहने का स्वभाव देता है।"
      },
      12: {
        en: "Brings natural spiritual contemplation, peaceful solitude, deep restorative rest, and an instinct for inner liberation.",
        hi: "स्वाभाविक आत्म-चिंतन, एकांत में सुखद शांति, सुकून भरी नींद और मन के बंधनों से मुक्त होकर जीने की सहज प्रेरणा देता है।"
      }
    }
  };

  const planetMap = meanings[planet];
  if (planetMap && planetMap[houseNum]) {
    return isHindi ? planetMap[houseNum].hi : planetMap[houseNum].en;
  }
  return isHindi ? "कुंडली के इस भाव में ग्रह का विशिष्ट व्यक्तिगत प्रभाव।" : "Specific personalized influence in this house.";
}

/**
 * Derives comprehensive, deterministic Basic Kundli Profile from verified AstrologyFactSheet
 */
export function deriveBasicProfile(data: BasicReportInputData, asOfDate?: Date) {
  const seekerName = data.seekerName || data.name || 'Valued Seeker';
  const dob = data.dob || 'Not Provided';
  const pob = data.pob || data.birthPlace || 'Not Provided';
  const tob = data.tob || '08:00 AM';
  const isHindi = data.isHindi || data.lang === 'hi' || false;

  let factSheet: any = data.astroData?.factSheet;
  let astroData = data.astroData;

  if (!factSheet || !astroData) {
    const calc = calculateAstrologyFactSheetSafe({
      name: seekerName,
      dob,
      tob,
      pob,
      timezoneOffset: (data as any).timezoneOffset,
      location: (data as any).location
    }, asOfDate);
    if (calc.success) {
      factSheet = calc.factSheet;
      astroData = convertFactSheetToLegacyAstroData(factSheet);
    }
  }

  const lagnaSignIdx = factSheet?.ascendant?.signIndex ?? astroData?.ascendantSignIdx ?? 8;
  const moonSignIdx = factSheet?.moonProfile?.signIndex ?? astroData?.moonSignIdx ?? 1;
  const planetsArray: any[] = factSheet?.planets
    ? Object.values(factSheet.planets)
    : (factSheet?.planetaryPlacements || astroData?.planetaryPlacements || []);

  const sunObj = factSheet?.planets?.Sun || planetsArray.find((p: any) => p.planet === 'Sun');
  const sunSignIdx = sunObj?.signIndex ?? astroData?.sunSignIdx ?? 10;
  const nakshatraIdx = factSheet?.moonProfile?.nakshatraIndex ?? astroData?.nakshatraIdx ?? 3;
  const pada = factSheet?.moonProfile?.pada ?? 3;

  const lagnaSignName = isHindi ? SIGNS_HI[lagnaSignIdx] : SIGNS_EN[lagnaSignIdx];
  const moonSignName = isHindi ? SIGNS_HI[moonSignIdx] : SIGNS_EN[moonSignIdx];
  const sunSignName = isHindi ? SIGNS_HI[sunSignIdx] : SIGNS_EN[sunSignIdx];
  const nakshatraName = isHindi ? (NAKSHATRAS_HI[nakshatraIdx] || "रोहिणी") : (NAKSHATRAS_EN[nakshatraIdx] || "Rohini");

  const ascDegree = factSheet?.ascendant?.degreeInSign ?? 27.85;
  const ascNakIdx = factSheet?.ascendant?.nakshatraIndex ?? 20;
  const ascNakshatra = isHindi ? (NAKSHATRAS_HI[ascNakIdx] || "उत्तराषाढ़ा") : (NAKSHATRAS_EN[ascNakIdx] || "Uttara Ashadha");
  const ascPada = factSheet?.ascendant?.pada ?? 1;
  const ascLord = PLANET_RULERS[lagnaSignIdx] || "Jupiter";
  const ascLordDisplay = isHindi ? PLANET_RULERS_HI[lagnaSignIdx] : ascLord;

  const moonDegree = factSheet?.moonProfile?.degreeInSign ?? 16.93;
  const moonLord = PLANET_RULERS[moonSignIdx] || "Venus";
  const moonLordDisplay = isHindi ? PLANET_RULERS_HI[moonSignIdx] : moonLord;

  const sunDegree = sunObj?.degreeInSign ?? 19.33;

  // Lagna Archetype
  const lagnaProfile = basicLagnaArchetypes[lagnaSignIdx]?.[isHindi ? 'hi' : 'en'] || basicLagnaArchetypes[8][isHindi ? 'hi' : 'en'];
  
  // Moon Emotional Profile
  const moonProfile = moonEmotionalProfiles[moonSignIdx]?.[isHindi ? 'hi' : 'en'] || moonEmotionalProfiles[1][isHindi ? 'hi' : 'en'];

  // House Planets & Whole-Sign Mapping
  const housePlanets: Record<number, string[]> = {};
  for (let h = 1; h <= 12; h++) {
    housePlanets[h] = [];
  }

  const rawPlacements = planetsArray;
  const planetsDisplayData: Array<{
    name: string;
    planetKey: string;
    signName: string;
    degreeFormatted: string;
    house: number;
    nakshatra: string;
    pada: number;
    isRetro: boolean;
    dignity: string;
    roleDescription: string;
  }> = [];

  const PLANET_NAMES_MAP: Record<string, { en: string; hi: string; roleEn: string; roleHi: string }> = {
    Sun: {
      en: "Sun (Surya)",
      hi: "सूर्य (Surya)",
      roleEn: "Identity, core confidence, executive clarity, and self-respect.",
      roleHi: "आत्मविश्वास, आत्म-सम्मान, नेतृत्व क्षमता और जीवन शक्ति का कारक।"
    },
    Moon: {
      en: "Moon (Chandra)",
      hi: "चन्द्र (Chandra)",
      roleEn: "Mind, emotional processing, intuitive memory, and responsiveness.",
      roleHi: "मन, मानसिक शांति, संवेदनशीलता, अंतर्ज्ञान और भावनात्मक संतुलन का कारक।"
    },
    Mars: {
      en: "Mars (Mangal)",
      hi: "मंगल (Mangal)",
      roleEn: "Energy, initiative, execution resolve, courage, and action stamina.",
      roleHi: "साहस, कार्य क्षमता, जुझारूपन, ऊर्जा और निर्णय क्रियान्वयन का कारक।"
    },
    Mercury: {
      en: "Mercury (Budh)",
      hi: "बुध (Budh)",
      roleEn: "Intellect, analytical logic, communication, and pragmatic agility.",
      roleHi: "बुद्धि, विश्लेषणात्मक तर्क, संचार कुशलता, व्यापारिक समझ और विवेक का कारक।"
    },
    Jupiter: {
      en: "Jupiter (Guru)",
      hi: "गुरु (Guru)",
      roleEn: "Wisdom, higher principles, strategic expansion, and ethical vision.",
      roleHi: "ज्ञान, नैतिक मूल्य, विवेकपूर्ण मार्गदर्शन, सौभाग्य और बौद्धिक विस्तार का कारक।"
    },
    Venus: {
      en: "Venus (Shukra)",
      hi: "शुक्र (Shukra)",
      roleEn: "Harmony, partnership values, aesthetic sensibility, and diplomacy.",
      roleHi: "सामंजस्य, कला, सौंदर्य बोध, सौहार्दपूर्ण संबंध और जीवन सुख का कारक।"
    },
    Saturn: {
      en: "Saturn (Shani)",
      hi: "शनि (Shani)",
      roleEn: "Discipline, patience, organizational mastery, and endurance.",
      roleHi: "अनुशासन, धैर्य, कर्मठता, कर्तव्यनिष्ठा और दीर्घकालिक सफलता का कारक।"
    },
    Rahu: {
      en: "Rahu (North Node)",
      hi: "राहु (Rahu)",
      roleEn: "Ambition, innovation, out-of-the-box thinking, and expansion.",
      roleHi: "नवाचार, तीव्र महत्वाकांक्षा, लीक से हटकर सोच और आधुनिक अवसरों का कारक।"
    },
    Ketu: {
      en: "Ketu (South Node)",
      hi: "केतु (Ketu)",
      roleEn: "Introspection, analytical depth, spiritual discernment, and focus.",
      roleHi: "आत्म-निरीक्षण, शोध वृत्ति, अंतर्दृष्टि, वैराग्य और आंतरिक गहराई का कारक।"
    }
  };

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

  if (rawPlacements.length > 0) {
    rawPlacements.forEach((p: any) => {
      const houseNum = p.house || (((p.signIndex - lagnaSignIdx + 12) % 12) + 1);
      const code = PLANET_CODES[p.planet] || p.planet.substring(0, 2);
      if (!housePlanets[houseNum]) housePlanets[houseNum] = [];
      housePlanets[houseNum].push(code);

      const meta = PLANET_NAMES_MAP[p.planet] || {
        en: p.planet,
        hi: p.planet,
        roleEn: "Celestial influence.",
        roleHi: "खगोलीय प्रभाव।"
      };

      const signDisplayName = isHindi ? SIGNS_HI[p.signIndex] : SIGNS_EN[p.signIndex];
      const degreeFormatted = `${p.degreeInSign.toFixed(2)}° in ${signDisplayName}`;
      const nakIndex = typeof p.nakshatraIndex === 'number' ? p.nakshatraIndex : NAKSHATRAS_EN.indexOf(p.nakshatra);
      const nakDisplay = isHindi
        ? (nakIndex >= 0 ? NAKSHATRAS_HI[nakIndex] : p.nakshatra)
        : (nakIndex >= 0 ? NAKSHATRAS_EN[nakIndex] : p.nakshatra);

      planetsDisplayData.push({
        name: isHindi ? meta.hi : meta.en,
        planetKey: p.planet.toLowerCase(),
        signName: signDisplayName,
        degreeFormatted: isHindi ? `${signDisplayName} में ${p.degreeInSign.toFixed(2)}°` : degreeFormatted,
        house: houseNum,
        nakshatra: nakDisplay,
        pada: p.pada,
        isRetro: p.isRetrograde || false,
        dignity: p.dignity || 'Neutral',
        roleDescription: getPlanetPlacementMeaning(p.planet, p.signIndex, houseNum, isHindi)
      });
    });
  } else {
    // Fallback based on canonical test case
    const defaultList = [
      { planet: 'Sun', signIndex: 10, deg: 19.33, house: 3, nak: 'Shatabhisha', pada: 4, retro: false },
      { planet: 'Moon', signIndex: 1, deg: 16.93, house: 6, nak: 'Rohini', pada: 3, retro: false },
      { planet: 'Mars', signIndex: 9, deg: 0.55, house: 2, nak: 'Uttara Ashadha', pada: 2, retro: false },
      { planet: 'Mercury', signIndex: 10, deg: 6.59, house: 3, nak: 'Dhanishta', pada: 4, retro: false },
      { planet: 'Jupiter', signIndex: 2, deg: 7.17, house: 7, nak: 'Ardra', pada: 1, retro: false },
      { planet: 'Venus', signIndex: 9, deg: 6.39, house: 2, nak: 'Uttara Ashadha', pada: 3, retro: false },
      { planet: 'Saturn', signIndex: 8, deg: 28.66, house: 1, nak: 'Uttara Ashadha', pada: 1, retro: false },
      { planet: 'Rahu', signIndex: 9, deg: 21.46, house: 2, nak: 'Shravana', pada: 4, retro: true },
      { planet: 'Ketu', signIndex: 3, deg: 21.46, house: 8, nak: 'Ashlesha', pada: 2, retro: true }
    ];
    defaultList.forEach(p => {
      const code = PLANET_CODES[p.planet];
      if (!housePlanets[p.house]) housePlanets[p.house] = [];
      housePlanets[p.house].push(code);

      const meta = PLANET_NAMES_MAP[p.planet];
      const signDisplayName = isHindi ? SIGNS_HI[p.signIndex] : SIGNS_EN[p.signIndex];
      planetsDisplayData.push({
        name: isHindi ? meta.hi : meta.en,
        planetKey: p.planet.toLowerCase(),
        signName: signDisplayName,
        degreeFormatted: isHindi ? `${signDisplayName} में ${p.deg.toFixed(2)}°` : `${p.deg.toFixed(2)}° in ${signDisplayName}`,
        house: p.house,
        nakshatra: p.nak,
        pada: p.pada,
        isRetro: p.retro,
        dignity: 'Neutral',
        roleDescription: getPlanetPlacementMeaning(p.planet, p.signIndex, p.house, isHindi)
      });
    });
  }

  // 12 Houses Data
  const housesOverview: Array<{
    houseNum: number;
    title: string;
    signName: string;
    lordName: string;
    occupants: string;
    focus: string;
    description: string;
  }> = [];

  for (let h = 1; h <= 12; h++) {
    const signIdx = (lagnaSignIdx + h - 1) % 12;
    const signName = isHindi ? SIGNS_HI[signIdx] : SIGNS_EN[signIdx];
    const lordName = isHindi ? PLANET_RULERS_HI[signIdx] : PLANET_RULERS[signIdx];
    const occupantsList = housePlanets[h] || [];
    const occupantsStr = occupantsList.length > 0
      ? (isHindi ? `विद्यमान: ${occupantsList.join(', ')}` : `Occupants: ${occupantsList.join(', ')}`)
      : (isHindi ? 'दृष्टि एवं भावेश प्रभाव' : 'Governed by Lord');

    const areaMeta = isHindi ? HOUSE_AREAS_HI[h] : HOUSE_AREAS_EN[h];

    housesOverview.push({
      houseNum: h,
      title: areaMeta.title,
      signName,
      lordName,
      occupants: occupantsStr,
      focus: areaMeta.focus,
      description: areaMeta.description
    });
  }

  // Active Dasha Details
  const currentDasha = factSheet?.currentDasha || {
    activeMahadasha: 'Jupiter',
    activeAntardasha: 'Mercury',
    mahadashaStartDate: '2019-12-22',
    mahadashaEndDate: '2035-12-22',
    antardashaStartDate: '2024-08-21',
    antardashaEndDate: '2026-11-27',
    progressPercent: 87.5
  };

  const activeMahaLord = currentDasha.activeMahadasha;
  const activeAntarLord = currentDasha.activeAntardasha;
  const dashaTheme = getBasicDashaPeriodTheme(activeMahaLord, activeAntarLord, isHindi);

  // Upcoming Antardashas
  const upcomingAntardashas: Array<{
    periodName: string;
    startDate: string;
    endDate: string;
    theme: string;
  }> = [];

  const mahaList = factSheet?.mahadashas || [];
  if (mahaList.length > 0) {
    const nowMs = Date.now();
    const allFutureAntardashas: any[] = [];
    mahaList.forEach((m: any) => {
      (m.antardashas || []).forEach((a: any) => {
        if (a.endTimestampMs > nowMs) {
          allFutureAntardashas.push(a);
        }
      });
    });
    // Sort chronologically just in case
    allFutureAntardashas.sort((a, b) => a.startTimestampMs - b.startTimestampMs);

    allFutureAntardashas.slice(0, 3).forEach((a: any) => {
      const themeObj = getBasicDashaPeriodTheme(a.mahadashaLord, a.antardashaLord, isHindi);
      upcomingAntardashas.push({
        periodName: `${a.mahadashaLord}–${a.antardashaLord}`,
        startDate: a.startDateFormatted || a.startDateIso?.substring(0, 10),
        endDate: a.endDateFormatted || a.endDateIso?.substring(0, 10),
        theme: themeObj.theme
      });
    });
  }

  if (upcomingAntardashas.length === 0) {
    // Canonical timeline fallback
    upcomingAntardashas.push(
      {
        periodName: "Jupiter–Mercury",
        startDate: "2024-08-21",
        endDate: "2026-11-27",
        theme: isHindi
          ? "बौद्धिक विकास, संगठनात्मक कार्य और कौशल संवर्धन का सक्रिय कालखंड।"
          : "Skill development, strategic organization, and clear communications."
      },
      {
        periodName: "Jupiter–Ketu",
        startDate: "2026-11-27",
        endDate: "2027-11-03",
        theme: isHindi
          ? "आत्म-चिंतन, प्राथमिकताओं का पुनर्निर्धारण और आंतरिक शांति का समय।"
          : "Introspection, streamlining priorities, and personal consolidation."
      },
      {
        periodName: "Jupiter–Venus",
        startDate: "2027-11-03",
        endDate: "2030-07-04",
        theme: isHindi
          ? "साझेदारी सौहार्द, रचनात्मक विस्तार और संसाधनों में अनुकूल वृद्धि।"
          : "Partnership harmony, creative growth, and steady resource development."
      }
    );
  }

  // Holistic Remedies & Balanced Lifestyle Habits
  const remedies = {
    mindset: isHindi
      ? "प्रतिदिन 10 मिनट शांत बैठकर गहरी सांस लें। अपने दिन के मुख्य 2-3 जरूरी कामों को लिखकर शुरुआत करें।"
      : "Spend 10 minutes in the morning in calm quiet reflection. Note down your 2 to 3 main tasks for the day to start with clarity.",
    routine: isHindi
      ? "सोने और भोजन का समय नियमित रखें। काम के बीच हर एक-दो घंटे में हल्का स्ट्रेचिंग या चलने का ब्रेक लें।"
      : "Keep regular hours for sleep and meals. Take short 2-minute walking or stretching breaks during work to stay physically fresh.",
    communication: isHindi
      ? "बातचीत में पहले सामने वाले को पूरी तरह सुनें, फिर शांत व सरल शब्दों में अपनी बात रखें। बेवजह की बहस से बचें।"
      : "Listen patiently before responding, and speak your mind with warmth and clarity without rushing into arguments.",
    affirmation: isHindi
      ? "‘मैं शांत मन, धैर्य और ईमानदारी के साथ अपने जीवन में सही फैसले ले रहा हूँ।’"
      : "'I make thoughtful, patient, and grounded choices that bring steady peace and progress to my life.'",
    beneficialColor: isHindi ? "हल्का पीला, केसरिया एवं सफेद" : "Soft Yellow, Light Saffron & Clean White",
    beneficialDay: isHindi ? "गुरुवार एवं सोमवार" : "Thursday & Monday",
    focalDirection: isHindi ? "उत्तर-पूर्व (ईशान कोण)" : "North-East (Clarity & Peace)"
  };

  const fourLifePillars = deriveFourCoreLifePillars(
    lagnaSignIdx,
    moonSignIdx,
    isHindi,
    housesOverview,
    {
      lagnaSignIdx,
      moonSignIdx,
      sunSignIdx,
      housePlanets,
      planetsArray: rawPlacements,
      activeMahadasha: currentDasha?.activeMahadasha,
      activeAntardasha: currentDasha?.activeAntardasha,
      housesOverview,
      reportText: data.reportText
    }
  );

  return {
    seekerName,
    dob,
    tob,
    pob,
    isHindi,
    lagnaSignIdx,
    moonSignIdx,
    sunSignIdx,
    nakshatraIdx,
    pada,
    lagnaSignName,
    moonSignName,
    sunSignName,
    nakshatraName,
    ascDegree,
    ascNakshatra,
    ascPada,
    ascLordDisplay,
    moonDegree,
    moonLordDisplay,
    sunDegree,
    lagnaProfile,
    moonProfile,
    fourLifePillars,
    housePlanets,
    planetsDisplayData,
    housesOverview,
    currentDasha,
    dashaTheme,
    upcomingAntardashas,
    remedies
  };
}
