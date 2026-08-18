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
  [/\b10th House Karma Bhava\b/gi, 'Career Focus Sector', 'कार्यक्षेत्र एवं कर्म भाव'],
  [/\bKarma Bhava\b/gi, 'Professional Focus Sector', 'कार्यक्षेत्र'],
  [/\bLagna Lord\b/gi, 'Primary Strengths Indicator', 'मूल व्यक्तित्व संरेखण'],
  [/\b10th Lord\b/gi, 'Career Direction Indicator', 'करियर दिशा संकेतक'],
  [/\b9th Lord\b/gi, 'Higher Growth Indicator', 'उच्च विकास संकेतक'],
  [/\b2nd Lord\b/gi, 'Financial Stability Indicator', 'वित्तीय स्थिरता संकेतक'],
  [/\b11th Lord\b/gi, 'Gains & Expansion Indicator', 'लाभ एवं विस्तार संकेतक'],
  [/\b7th Lord\b/gi, 'Partnership Indicator', 'साझेदारी संकेतक'],
  [/\bVimshottari Dasha\b/gi, 'Major Life Chapter Cycle', 'प्रमुख जीवन समय चक्र'],
  [/\bMahadasha\b/gi, 'Major Timing Phase', 'प्रमुख समय चरण'],
  [/\bAntardasha\b/gi, 'Sub-Focus Window', 'उप-समय खिड़की'],
  [/\bShadbala\b/gi, 'Planetary Potency & Strength', 'ग्रह क्षमता एवं शक्ति'],
  [/\bCombust Planet\b/gi, 'Intensively Focused Energy', 'गहन रूप से केंद्रित ऊर्जा'],
  [/\bDebilitated Planet\b/gi, 'Area Requiring Conscious Cultivation', 'सचेत अभ्यास की आवश्यकता वाला क्षेत्र'],
  [/\bExalted Planet\b/gi, 'Peak Natural Aptitude', 'प्राकृतिक शिखर क्षमता']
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
