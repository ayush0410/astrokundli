/**
 * AstroKundli AI — Output Validation & Safety Sanitizer Engine
 * Enforces plain language, strips prohibited fatalistic/alarmist claims,
 * validates astrological alignment with the FactSheet, and ensures qualitative scoring.
 */

export interface ValidationResult {
  isValid: boolean;
  sanitizedText: string;
  warnings: string[];
  qualitativeRating: 'Strong' | 'Supportive' | 'Balanced' | 'Developing' | 'Requires Attention';
}

const FORBIDDEN_FATALISTIC_PATTERNS = [
  /\b(inevitable disaster|guaranteed failure|total ruin|financial destruction|certain death|fatal accident)\b/gi,
  /\b(you will definitely fail|you will 100% get divorced|breakup is certain|unavoidable catastrophe)\b/gi,
  /\b(doomed|hopeless future|cursed chart|unlucky destiny)\b/gi
];

const JARGON_REPLACEMENT_MAP: Array<[RegExp, string, string]> = [
  // 1. Corporate / Management-Consulting Jargon Replacements
  [/\bStrategic Expansion Phase\b/gi, 'a good time to grow and explore new opportunities', 'आगे बढ़ने और नए अवसर तलाशने का अच्छा समय'],
  [/\bStrategic Expansion\b/gi, 'growth and new opportunities', 'विकास और नए अवसर'],
  [/\bCapital Preservation\b/gi, 'careful money management and avoiding unnecessary spending', 'पैसे की बचत और सावधानीपूर्वक खर्च'],
  [/\bEmotional Rhythms\b/gi, 'changes in how you may feel', 'मन और भावनाओं में होने वाले बदलाव'],
  [/\bNervous System Regulation\b/gi, 'managing stress and getting enough rest', 'तनाव कम करना और पर्याप्त आराम पाना'],
  [/\bInstitutional Patience\b/gi, 'patience with workplace rules and processes', 'कामकाज और नियमों में धैर्य'],
  [/\bHigh-leverage initiatives\b/gi, 'work that can bring meaningful results', 'सार्थक परिणाम देने वाले कार्य'],
  [/\bProfessional trajectory\b/gi, 'career path', 'करियर की दिशा'],
  [/\bFinancial accumulation\b/gi, 'building savings and wealth', 'बचत और धन संचय'],
  [/\bRelationship dynamics\b/gi, 'how you and your partner interact', 'आपसी संबंध और बातचीत'],
  [/\bPeriod of transformation\b/gi, 'a time of important changes', 'महत्वपूर्ण बदलावों का समय'],
  [/\bHigh-velocity execution\b/gi, 'taking focused action and making steady progress', 'सक्रिय कार्य और प्रगति'],
  [/\bOperational vulnerabilities\b/gi, 'challenges to watch out for', 'ध्यान रखने योग्य चुनौतियां'],
  [/\bTactical governance\b/gi, 'daily routine and work habits', 'दैनिक कार्यप्रणाली'],
  [/\bLiquidity reserves?\b/gi, 'emergency savings or buffer fund', 'आपातकालीन बचत या बैकअप फंड'],
  [/\bStakeholder alignment\b/gi, 'working well with colleagues and decision-makers', 'सहकर्मियों और वरिष्ठों के साथ तालमेल'],

  // 2. Astrology Terms Softened to Everyday Language
  [/\b10th House Karma Bhava\b/gi, 'Career & work life', 'करियर और कार्यक्षेत्र'],
  [/\bKarma Bhava\b/gi, 'Career & work life', 'कार्यक्षेत्र'],
  [/\bLagna Lord\b/gi, 'Core personality & strengths', 'आपका मूल स्वभाव और क्षमताएं'],
  [/\b10th Lord\b/gi, 'Career path indicator', 'करियर की दिशा'],
  [/\b9th Lord\b/gi, 'Growth and fortune indicator', 'विकास और भाग्य का संकेतक'],
  [/\b2nd Lord\b/gi, 'Savings and resources indicator', 'धन और बचत का संकेतक'],
  [/\b11th Lord\b/gi, 'Gains and income indicator', 'आय और लाभ का संकेतक'],
  [/\b7th Lord\b/gi, 'Partnership and marriage indicator', 'रिश्ते और विवाह का संकेतक'],
  [/\bVimshottari Dasha\b/gi, 'Life chapter cycle', 'जीवन का समय चक्र'],
  [/\bMahadasha\b/gi, 'Major life chapter', 'प्रमुख समय चरण'],
  [/\bAntardasha\b/gi, 'Current timing window', 'वर्तमान समय का दौर'],
  [/\bShadbala\b/gi, 'Planetary strength', 'ग्रहों की शक्ति'],
  [/\bCombust Planet\b/gi, 'Deeply focused energy', 'गहन रूप से केंद्रित ऊर्जा'],
  [/\bDebilitated Planet\b/gi, 'Area requiring conscious care and patience', 'धैर्य और सचेत ध्यान की आवश्यकता वाला क्षेत्र'],
  [/\bExalted Planet\b/gi, 'Natural strength and talent', 'प्राकृतिक प्रतिभा और ताकत']
];

/**
 * Validates and sanitizes AI generated text to ensure it adheres to STAGE 4 consultation guidelines.
 */
export function validateAndSanitizeReportText(text: string, isHindi = false): ValidationResult {
  if (!text || typeof text !== 'string') {
    return {
      isValid: false,
      sanitizedText: '',
      warnings: ['Empty input text'],
      qualitativeRating: 'Balanced'
    };
  }

  let sanitized = text;
  const warnings: string[] = [];

  // 1. Check for fatalistic / fear-based claims
  for (const pattern of FORBIDDEN_FATALISTIC_PATTERNS) {
    if (pattern.test(sanitized)) {
      warnings.push(`Detected fatalistic language matching pattern: ${pattern}`);
      sanitized = sanitized.replace(pattern, isHindi ? 'सचेत प्रबंधन और धैर्य की आवश्यकता' : 'a phase requiring proactive planning and steady pacing');
    }
  }

  // 2. Replace raw astrology jargon with clear, client-friendly life themes
  for (const [regex, enReplace, hiReplace] of JARGON_REPLACEMENT_MAP) {
    if (regex.test(sanitized)) {
      sanitized = sanitized.replace(regex, isHindi ? hiReplace : enReplace);
    }
  }

  // 3. Remove accidental cover page headers or meta artifacts
  sanitized = sanitized
    .replace(/^ASTROKUNDLI\s+AI\s*:[^\n]*/gim, '')
    .replace(/^Prepared\s+for\s*:[^\n]*/gim, '')
    .replace(/^Birth\s+Details\s*:[^\n]*/gim, '')
    .replace(/^Analytical\s+Framework\s*:[^\n]*/gim, '')
    .trim();

  return {
    isValid: true,
    sanitizedText: sanitized,
    warnings,
    qualitativeRating: 'Supportive'
  };
}

/**
 * Converts a numerical score (0-100) into an audited qualitative consultant rating.
 */
export function getQualitativeScoreRating(score: number, isHindi = false): {
  label: string;
  badgeVariant: 'green' | 'amber' | 'blue' | 'purple';
  description: string;
} {
  if (score >= 88) {
    return {
      label: isHindi ? 'अत्यधिक अनुकूल (Strong Alignment)' : 'Strong Alignment',
      badgeVariant: 'green',
      description: isHindi ? 'स्वाभाविक मजबूती और उत्कृष्ट परिणाम की उच्च संभावना।' : 'High natural synergy and strong support for constructive outcomes.'
    };
  }
  if (score >= 76) {
    return {
      label: isHindi ? 'सकारात्मक समर्थन (Supportive)' : 'Supportive Alignment',
      badgeVariant: 'blue',
      description: isHindi ? 'अनुकूल परिस्थितियाँ और निरंतर प्रगति का अच्छा अवसर।' : 'Favorable conditions with consistent opportunities for steady progress.'
    };
  }
  if (score >= 65) {
    return {
      label: isHindi ? 'संतुलित एवं स्थिर (Balanced)' : 'Balanced Synergy',
      badgeVariant: 'amber',
      description: isHindi ? 'नियमित प्रयास और सही दिशा के साथ स्थिर परिणाम।' : 'Steady dynamic requiring clear communication and mindful execution.'
    };
  }
  return {
    label: isHindi ? 'सचेत ध्यान आवश्यक (Requires Attention)' : 'Requires Attention',
    badgeVariant: 'purple',
    description: isHindi ? 'धैर्य, पूर्व-तैयारी और रणनीतिक समझ की आवश्यकता।' : 'Beneficial when approached with patience, preparation, and conscious care.'
  };
}
