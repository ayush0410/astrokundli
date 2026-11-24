/**
 * AstroKundli AI — Dynamic Four Core Life Pillars Synthesis Engine
 * 
 * Synthesizes the Four Core Life Pillars (Page 4 of Basic Kundli Report):
 * 1. Career & Purpose
 * 2. Health & Well-being
 * 3. Wealth & Finances
 * 4. Relationships & Family
 * 
 * Sources:
 * - Direct seeker birth data (10th, 1st, 6th, 2nd, 11th, 7th houses, occupying planets, ruling lords, Moon sign, and active Mahadasha)
 * - Or structured AI content from Gemini (reportText) if generated
 * 
 * Guarantees:
 * - Everyday conversational language without corporate buzzwords or heavy Sanskrit jargon
 * - 2-3 short, natural sentences per pillar
 * - Strict Health safety: balanced physical vitality + mental calm + lifestyle habit; zero disease predictions or medical claims
 * - Complete English and natural Devanagari Hindi parity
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
  0: "Mars", 1: "Venus", 2: "Mercury", 3: "Moon",
  4: "Sun", 5: "Mercury", 6: "Venus", 7: "Mars",
  8: "Jupiter", 9: "Saturn", 10: "Saturn", 11: "Jupiter"
};

const PLANET_RULERS_HI: Record<number, string> = {
  0: "मंगल", 1: "शुक्र", 2: "बुध", 3: "चन्द्र",
  4: "सूर्य", 5: "बुध", 6: "शुक्र", 7: "मंगल",
  8: "गुरु", 9: "शनि", 10: "शनि", 11: "गुरु"
};

export interface ChartContextForPillars {
  lagnaSignIdx: number;
  moonSignIdx: number;
  sunSignIdx?: number;
  housePlanets?: Record<number, string[]>;
  planetsArray?: any[];
  activeMahadasha?: string;
  activeAntardasha?: string;
  housesOverview?: any[];
  reportText?: string;
}

const PLANET_NAMES_EN: Record<string, string> = {
  Su: 'Sun',
  Mo: 'Moon',
  Ma: 'Mars',
  Me: 'Mercury',
  Ju: 'Jupiter',
  Ve: 'Venus',
  Sa: 'Saturn',
  Ra: 'Rahu',
  Ke: 'Ketu',
  Sun: 'Sun',
  Moon: 'Moon',
  Mars: 'Mars',
  Mercury: 'Mercury',
  Jupiter: 'Jupiter',
  Venus: 'Venus',
  Saturn: 'Saturn',
  Rahu: 'Rahu',
  Ketu: 'Ketu'
};

const PLANET_NAMES_HI: Record<string, string> = {
  Su: 'सूर्य',
  Mo: 'चन्द्र',
  Ma: 'मंगल',
  Me: 'बुध',
  Ju: 'गुरु',
  Ve: 'शुक्र',
  Sa: 'शनि',
  Ra: 'राहु',
  Ke: 'केतु',
  Sun: 'सूर्य',
  Moon: 'चन्द्र',
  Mars: 'मंगल',
  Mercury: 'बुध',
  Jupiter: 'गुरु',
  Venus: 'शुक्र',
  Saturn: 'शनि',
  Rahu: 'राहु',
  Ketu: 'केतु'
};

function getOccupantNames(codes: string[] | undefined, isHindi: boolean): string[] {
  if (!codes || !Array.isArray(codes) || codes.length === 0) return [];
  const map = isHindi ? PLANET_NAMES_HI : PLANET_NAMES_EN;
  return codes
    .map(c => map[c] || c)
    .filter((v, i, a) => a.indexOf(v) === i);
}

function getPrimaryPlanetKey(houseNum: number, ctx: ChartContextForPillars, defaultLord: string): string {
  const codes = ctx.housePlanets?.[houseNum];
  if (codes && codes.length > 0) {
    const raw = codes[0];
    const canonical = PLANET_NAMES_EN[raw] || raw;
    if (canonical) return canonical;
  }
  return defaultLord;
}

/**
 * Parses Gemini report text if structured JSON or markdown pillars are present.
 */
export function parseBasicReportAIContent(reportText?: string): Record<string, Partial<BasicLifePillar>> | null {
  if (!reportText || typeof reportText !== 'string' || reportText.trim().length < 50) {
    return null;
  }

  const clean = reportText.trim();

  // 1. Try JSON block extraction
  try {
    let jsonStr = clean;
    if (jsonStr.includes('```json')) {
      jsonStr = jsonStr.split('```json')[1].split('```')[0].trim();
    } else if (jsonStr.includes('```')) {
      jsonStr = jsonStr.split('```')[1].split('```')[0].trim();
    }
    const firstBrace = jsonStr.indexOf('{');
    const lastBrace = jsonStr.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const parsed = JSON.parse(jsonStr.substring(firstBrace, lastBrace + 1));
      const pillars = parsed.fourLifePillars || parsed.pillars || parsed;
      if (pillars && (pillars.career || Array.isArray(pillars))) {
        const result: Record<string, Partial<BasicLifePillar>> = {};
        if (Array.isArray(pillars)) {
          pillars.forEach((p: any) => {
            const k = (p.key || p.type || '').toLowerCase();
            if (k.includes('career')) result.career = p;
            else if (k.includes('health')) result.health = p;
            else if (k.includes('wealth')) result.wealth = p;
            else if (k.includes('relation')) result.relationship = p;
          });
        } else {
          if (pillars.career) result.career = pillars.career;
          if (pillars.health) result.health = pillars.health;
          if (pillars.wealth) result.wealth = pillars.wealth;
          if (pillars.relationship || pillars.relationships) result.relationship = pillars.relationship || pillars.relationships;
        }
        if (result.career && result.health && result.wealth && result.relationship) {
          return result;
        }
      }
    }
  } catch {
    // Ignore JSON parse errors and continue
  }

  return null;
}

/**
 * 1. Career & Purpose Synthesizer
 */
function buildCareerPillar(
  ctx: ChartContextForPillars,
  isHindi: boolean
): BasicLifePillar {
  const tenthSignIdx = (ctx.lagnaSignIdx + 9) % 12;
  const tenthSignName = isHindi ? SIGNS_HI[tenthSignIdx] : SIGNS_EN[tenthSignIdx];
  const tenthLord = PLANET_RULERS[tenthSignIdx];
  const tenthLordDisplay = isHindi ? PLANET_RULERS_HI[tenthSignIdx] : tenthLord;
  const tenthOccupants = getOccupantNames(ctx.housePlanets?.[10], isHindi);
  const activeDasha = ctx.activeMahadasha || tenthLord;
  const activeDashaDisplay = isHindi ? (PLANET_NAMES_HI[activeDasha] || activeDasha) : activeDasha;

  let badge = isHindi
    ? `दशम भाव: ${tenthSignName} (${tenthLordDisplay})`
    : `10th House: ${tenthSignName} (${tenthLord})`;

  if (tenthOccupants.length > 0) {
    badge += isHindi ? ` + ${tenthOccupants.join(', ')}` : ` + ${tenthOccupants.join(', ')}`;
  }

  let chartSuggestion = "";
  let dailyImpact = "";
  let strengthsAndChallenges = "";
  let practicalGuidance = "";

  const primaryCareer = getPrimaryPlanetKey(10, ctx, tenthLord);

  if (isHindi) {
    if (tenthOccupants.length > 0) {
      chartSuggestion = `आपकी कुंडली के 10वें भाव में ${tenthSignName} राशि पर ${tenthOccupants.join(' और ')} का सीधा प्रभाव है, जिसके स्वामी ${tenthLordDisplay} हैं।`;
    } else {
      chartSuggestion = `आपकी कुंडली का 10वां भाव ${tenthSignName} राशि में स्थित है, जिसके स्वामी ${tenthLordDisplay} आपके कार्यक्षेत्र और जीवन दिशा को आकार देते हैं।`;
    }

    if (primaryCareer === 'Sun' || primaryCareer === 'Mars') {
      dailyImpact = "आप स्वाभाविक रूप से जिम्मेदारी लेना, फैसले करना और अपनी शर्तों पर सार्थक परिणाम देना पसंद करते हैं। कार्यस्थल पर आपका आत्मविश्वास साफ झलकता है।";
      strengthsAndChallenges = "मजबूत इच्छाशक्ति, त्वरित निर्णय और नेतृत्व करने की क्षमता आपकी ताकत है। अत्यधिक दबाव में जल्दबाजी या अधीरता से बचना एक चुनौती हो सकता है।";
      practicalGuidance = "महत्वपूर्ण फैसलों में टीम के साथियों की राय भी सुनें और बड़े लक्ष्यों को छोटे-छोटे चरणों में पूरा करें।";
    } else if (primaryCareer === 'Mercury' || primaryCareer === 'Jupiter') {
      dailyImpact = "आप अपनी विश्लेषणात्मक सोच, समझदारी भरी बातचीत और रणनीतिक योजना से काम में सफलता पाते हैं। लोग सलाह के लिए आपके पास आते हैं।";
      strengthsAndChallenges = "उत्कृष्ट संवाद, नई चीजें तेजी से सीखना और दूरगामी सोच आपकी पूंजी है। कई कार्यों को एक साथ हाथ में लेने से ऊर्जा बिखरने का जोखिम रहता है।";
      practicalGuidance = "अपनी प्राथमिकताओं की सूची बनाएं और एक समय में एक ही मुख्य प्रोजेक्ट पर पूरी ऊर्जा केंद्रित करें।";
    } else if (primaryCareer === 'Venus') {
      dailyImpact = "आप काम के माहौल में सौहार्द, रचनात्मकता और बेहतरीन तालमेल को प्राथमिकता देते हैं। आपकी प्रस्तुति और शैली दूसरों को प्रभावित करती है।";
      strengthsAndChallenges = "सहानुभूतिपूर्ण समझ, सुरुचिपूर्ण काम और लोगों को जोड़ने की कला आपकी ताकत है। विवाद से बचने के लिए कठिन फैसलों को टालना चुनौती बन सकता है।";
      practicalGuidance = "ज़रूरत पड़ने पर अपनी सीमाएं स्पष्ट रखें और काम की गुणवत्ता के साथ समय-सीमा का भी कड़ाई से ध्यान रखें।";
    } else if (primaryCareer === 'Saturn') {
      dailyImpact = "आप काम में धैर्य, ईमानदारी और निरंतर मेहनत पर भरोसा करते हैं। आप रातों-रात सफलता के बजाय मजबूत नींव बनाने में विश्वास रखते हैं।";
      strengthsAndChallenges = "अटूट निष्ठा, संगठन क्षमता और व्यावहारिक अनुभव आपकी सबसे बड़ी ताकत हैं। धीमी प्रगति के दौरान खुद पर अधिक कठोर होना आपकी चुनौती हो सकती है।";
      practicalGuidance = "अपनी छोटी-छोटी उपलब्धियों की भी सराहना करें और काम के साथ-साथ खुद को मानसिक आराम देने का समय जरूर निकालें।";
    } else {
      dailyImpact = "आप अपने काम में गहरी लगन, संवेदनशीलता और उद्देश्यपूर्ण योगदान देने की भावना से प्रेरित रहते हैं।";
      strengthsAndChallenges = "समर्पण, लोगों से आत्मीय जुड़ाव और अनुकूलन क्षमता आपकी खूबी है। कार्यस्थल की अनिश्चितताओं से ज्यादा प्रभावित होना चुनौती हो सकता है।";
      practicalGuidance = "अपने दैनिक कार्य लक्ष्यों को स्पष्ट रखें और पेशेवर फैसलों में भावनाओं के बजाय व्यावहारिक तथ्यों को प्राथमिकता दें।";
    }

    if (activeDasha) {
      practicalGuidance += ` वर्तमान ${activeDashaDisplay} महादशा के दौरान निरंतरता और नए कौशल सीखना आपके लिए बहुत फलदायी रहेगा।`;
    }
  } else {
    // English
    if (tenthOccupants.length > 0) {
      chartSuggestion = `Your 10th house is located in ${tenthSignName}, ruled by ${tenthLord} and energized by ${tenthOccupants.join(' and ')}.`;
    } else {
      chartSuggestion = `Your 10th house is placed in ${tenthSignName}, guided by ${tenthLord} as the governing influence on your career path.`;
    }

    if (primaryCareer === 'Sun' || primaryCareer === 'Mars') {
      dailyImpact = "You naturally gravitate toward ownership, clear accountability, and work where you can see direct results from your effort.";
      strengthsAndChallenges = "Decisive initiative, stamina, and self-confidence are your core strengths. A gentle challenge is impatience when projects face administrative delays.";
      practicalGuidance = "Involve colleagues early in key decisions, and break large goals into steady milestones to maintain momentum.";
    } else if (primaryCareer === 'Mercury' || primaryCareer === 'Jupiter') {
      dailyImpact = "You thrive when solving complex problems, analyzing data, communicating clearly, and guiding others with thoughtful advice.";
      strengthsAndChallenges = "Clear planning, adaptability, and persuasive communication serve you well. A common hurdle is juggling too many ideas at once.";
      practicalGuidance = "Focus your week on your 2 to 3 most important tasks, and keep steady habits to build solid results over time.";
    } else if (primaryCareer === 'Venus') {
      dailyImpact = "You bring creative refinement, diplomatic tact, and collaborative harmony to every project you handle.";
      strengthsAndChallenges = "Strong interpersonal rapport, design sensibility, and fairness. A challenge can be hesitating to voice tough feedback in team settings.";
      practicalGuidance = "Pair your natural diplomacy with firm boundaries, ensuring project timelines remain well respected.";
    } else if (primaryCareer === 'Saturn') {
      dailyImpact = "You believe in steady persistence, disciplined craft, and building reliable systems rather than chasing shortcuts.";
      strengthsAndChallenges = "Exceptional endurance, reliability, and structured execution. A challenge is being overly self-critical during slow-moving phases.";
      practicalGuidance = "Acknowledge incremental milestones, and trust that your steady groundwork will yield lasting professional rewards.";
    } else {
      dailyImpact = "You are drawn to purposeful work that allows you to contribute meaningfully while staying true to your core values.";
      strengthsAndChallenges = "High dedication, empathy, and intuitive resilience. A challenge is letting everyday workplace stress affect your peace of mind.";
      practicalGuidance = "Keep your daily priorities clear and well organized, grounding career decisions in practical realities.";
    }

    if (activeDasha) {
      practicalGuidance += ` Under your current ${activeDasha} period, focusing on skill refinement and trusted partnerships brings steady progress.`;
    }
  }

  return {
    key: 'career',
    icon: 'career',
    title: isHindi ? '1. करियर एवं जीवन दिशा' : '1. Career & Purpose',
    badge,
    chartSuggestion,
    dailyImpact,
    strengthsAndChallenges,
    practicalGuidance,
    summary: `${chartSuggestion} ${dailyImpact} ${practicalGuidance}`
  };
}

/**
 * 2. Health & Well-being Synthesizer
 * Strictly compliant with safety guidelines:
 * - Balanced physical vitality + mental calm + lifestyle suggestion
 * - 2-3 short sentences
 * - NO disease predictions, no medical terms, no vulnerable organs
 */
function buildHealthPillar(
  ctx: ChartContextForPillars,
  isHindi: boolean
): BasicLifePillar {
  const lagnaSignIdx = ctx.lagnaSignIdx;
  const lagnaSignName = isHindi ? SIGNS_HI[lagnaSignIdx] : SIGNS_EN[lagnaSignIdx];
  const lagnaLord = PLANET_RULERS[lagnaSignIdx];
  const lagnaLordDisplay = isHindi ? PLANET_RULERS_HI[lagnaSignIdx] : lagnaLord;
  const firstOccupants = getOccupantNames(ctx.housePlanets?.[1], isHindi);
  const sixthOccupants = getOccupantNames(ctx.housePlanets?.[6], isHindi);

  let badge = isHindi
    ? `प्रथम व षष्ठ भाव: ऊर्जा एवं दिनचर्या`
    : `1st & 6th House: Vitality & Daily Routine`;

  let chartSuggestion = "";
  let dailyImpact = "";
  let strengthsAndChallenges = "";
  let practicalGuidance = "";

  const primaryHealth = getPrimaryPlanetKey(1, ctx, lagnaLord);

  if (isHindi) {
    if (primaryHealth === 'Mars' || primaryHealth === 'Sun') {
      chartSuggestion = `लग्न पर ${firstOccupants.length > 0 ? firstOccupants.join(' और ') : lagnaLordDisplay} का प्रभाव आपको मजबूत शारीरिक ऊर्जा, सक्रिय जीवन शक्ति और किसी भी काम को उत्साह से शुरू करने का दम देता है।`;
      dailyImpact = "दिनभर की व्यस्तता और मानसिक दबाव के समय यदि आप पर्याप्त विश्राम न लें तो थकान जल्दी महसूस हो सकती है।";
      strengthsAndChallenges = "आपकी स्वाभाविक ऊर्जा और रिकवरी क्षमता बहुत अच्छी है;";
      practicalGuidance = "प्रतिदिन 20-30 मिनट पैदल चलना या योग करना और समय पर संतुलित भोजन लेना आपके शरीर और मन दोनों को तरोताजा रखेगा।";
    } else if (primaryHealth === 'Saturn') {
      chartSuggestion = `लग्न में ${firstOccupants.length > 0 ? firstOccupants.join(' और ') + ' की स्थिति' : lagnaLordDisplay + ' का प्रभाव'} आपको गहरी शारीरिक सहनशक्ति, मजबूत ढांचा और नियमित दिनचर्या से स्वस्थ रहने की ताकत देती है।`;
      dailyImpact = "अधिक काम का बोझ या लंबे समय तक एक ही जगह बैठकर काम करने से मांसपेशियों में खिंचाव या मानसिक थकान आ सकती है।";
      strengthsAndChallenges = "आपकी जीवन शक्ति निरंतर और टिकाऊ है;";
      practicalGuidance = "समय पर सोने की आदत बनाएं, काम के बीच हल्का टहलें और दिनभर में पर्याप्त पानी पिएं।";
    } else if (primaryHealth === 'Mercury' || primaryHealth === 'Moon') {
      chartSuggestion = `लग्न पर ${firstOccupants.length > 0 ? firstOccupants.join(' और ') : lagnaLordDisplay} का प्रभाव आपके शरीर में फुर्ती और मानसिक सक्रियता का सुंदर संतुलन दर्शाता है।`;
      dailyImpact = "लगातार तेज गति से सोचने और कई जिम्मेदारियां संभालने से कभी-कभी मानसिक थकान या नींद में व्यवधान हो सकता है।";
      strengthsAndChallenges = "आपकी ऊर्जा शांत माहौल और विश्राम से बहुत जल्दी रीचार्ज हो जाती है;";
      practicalGuidance = "रात को सोने से एक घंटा पहले स्क्रीन से दूरी बनाएं और गहरी सांस लेने का अभ्यास कर मानसिक शांति बनाए रखें।";
    } else {
      // Jupiter / Venus
      chartSuggestion = `लग्न पर ${firstOccupants.length > 0 ? firstOccupants.join(' और ') : lagnaLordDisplay} का अनुकूल प्रभाव आपको सहज आरोग्यता, सकारात्मक जीवन शक्ति और संतुलित ऊर्जा प्रदान करता है।`;
      dailyImpact = "अनियमित खानपान या आराम की कमी कभी-कभी आपकी दैनिक कार्यकुशलता और ताजगी को प्रभावित कर सकती है।";
      strengthsAndChallenges = "आपका शरीर प्राकृतिक संतुलन और सात्विक वातावरण में सबसे अच्छा काम करता है;";
      practicalGuidance = "घर का बना ताजा, पौष्टिक भोजन खाएं और काम व निजी जीवन के बीच एक स्वस्थ संतुलन बनाए रखें।";
    }
  } else {
    // English
    if (primaryHealth === 'Mars' || primaryHealth === 'Sun') {
      chartSuggestion = `With ${firstOccupants.length > 0 ? firstOccupants.join(' and ') : lagnaLord} influencing your 1st house, your chart indicates robust physical stamina, high energy, and natural vitality.`;
      dailyImpact = "When handling demanding commitments, pushing yourself without adequate recovery can lead to mental stress and physical fatigue.";
      strengthsAndChallenges = "Your natural energy and constitutional endurance are strong;";
      practicalGuidance = "maintain a steady 30-minute daily walking or fitness routine, stay well hydrated, and prioritize quality restorative sleep.";
    } else if (primaryHealth === 'Saturn') {
      chartSuggestion = `With ${firstOccupants.length > 0 ? firstOccupants.join(' and ') + ' placed in your ascendant' : lagnaLord + ' governing your ascendant'}, your chart reflects steady physical stamina, enduring resistance, and long-term vitality.`;
      dailyImpact = "Long working hours without movement can create muscular stiffness or mental fatigue if daily breaks are overlooked.";
      strengthsAndChallenges = "Your natural physical endurance is reliable and responds best to a predictable daily rhythm;";
      practicalGuidance = "maintain consistent sleeping hours, take gentle movement breaks during desk work, and stay well hydrated throughout the day.";
    } else if (primaryHealth === 'Mercury' || primaryHealth === 'Moon') {
      chartSuggestion = `Influenced by ${firstOccupants.length > 0 ? firstOccupants.join(' and ') : lagnaLord}, your chart highlights an agile physical rhythm and an active, responsive mind.`;
      dailyImpact = "Multitasking under tight deadlines can occasionally lead to restlessness or disrupted sleep if stress is held inward.";
      strengthsAndChallenges = "Your vitality recovers quickly with quiet downtime and peaceful surroundings;";
      practicalGuidance = "disconnect from screens an hour before bed, practice calm breathing, and set a fixed daily wind-down routine.";
    } else {
      // Jupiter / Venus
      chartSuggestion = `Guided by ${firstOccupants.length > 0 ? firstOccupants.join(' and ') : lagnaLord}, your chart indicates balanced physical vitality, pleasant stamina, and overall wholesome wellness.`;
      dailyImpact = "Irregular meal timings or neglecting rest during busy weeks can subtly reduce your day-to-day focus and enthusiasm.";
      strengthsAndChallenges = "Your constitution thrives on moderation, wholesome meals, and peaceful surroundings;";
      practicalGuidance = "enjoy wholesome fresh meals, step outside for morning daylight, and maintain a calm, steady daily pace.";
    }
  }

  return {
    key: 'health',
    icon: 'health',
    title: isHindi ? '2. स्वास्थ्य एवं संतुलित जीवन' : '2. Health & Well-being',
    badge,
    chartSuggestion,
    dailyImpact,
    strengthsAndChallenges,
    practicalGuidance,
    summary: `${chartSuggestion} ${dailyImpact} ${strengthsAndChallenges} ${practicalGuidance}`
  };
}

/**
 * 3. Wealth & Finances Synthesizer
 */
function buildWealthPillar(
  ctx: ChartContextForPillars,
  isHindi: boolean
): BasicLifePillar {
  const secondSignIdx = (ctx.lagnaSignIdx + 1) % 12;
  const secondSignName = isHindi ? SIGNS_HI[secondSignIdx] : SIGNS_EN[secondSignIdx];
  const secondLord = PLANET_RULERS[secondSignIdx];
  const secondLordDisplay = isHindi ? PLANET_RULERS_HI[secondSignIdx] : secondLord;
  const secondOccupants = getOccupantNames(ctx.housePlanets?.[2], isHindi);

  const eleventhSignIdx = (ctx.lagnaSignIdx + 10) % 12;
  const eleventhSignName = isHindi ? SIGNS_HI[eleventhSignIdx] : SIGNS_EN[eleventhSignIdx];
  const eleventhLord = PLANET_RULERS[eleventhSignIdx];
  const eleventhLordDisplay = isHindi ? PLANET_RULERS_HI[eleventhSignIdx] : eleventhLord;
  const eleventhOccupants = getOccupantNames(ctx.housePlanets?.[11], isHindi);

  let badge = isHindi
    ? `द्वितीय भाव: ${secondSignName} (${secondLordDisplay})`
    : `2nd House: ${secondSignName} (${secondLord})`;

  if (secondOccupants.length > 0) {
    badge += isHindi ? ` + ${secondOccupants.join(', ')}` : ` + ${secondOccupants.join(', ')}`;
  }

  let chartSuggestion = "";
  let dailyImpact = "";
  let strengthsAndChallenges = "";
  let practicalGuidance = "";

  const primaryWealth = getPrimaryPlanetKey(2, ctx, secondLord);

  if (isHindi) {
    if (secondOccupants.length > 0) {
      chartSuggestion = `आपकी कुंडली के धन भाव (द्वितीय भाव) में ${secondSignName} राशि और ${secondOccupants.join(', ')} की स्थिति है, तथा लाभ भाव के स्वामी ${eleventhLordDisplay} हैं।`;
    } else {
      chartSuggestion = `आपकी कुंडली में धन भाव के स्वामी ${secondLordDisplay} (${secondSignName}) और लाभ भाव के स्वामी ${eleventhLordDisplay} वित्तीय स्थिरता के मजबूत संकेत देते हैं।`;
    }

    if (primaryWealth === 'Saturn') {
      dailyImpact = "आप पैसे खर्च करने में स्वभाव से बहुत सतर्क और समझदार हैं। आप मेहनत की कमाई को व्यर्थ के दिखावे में उड़ाने से हमेशा बचते हैं।";
      strengthsAndChallenges = "कड़ा वित्तीय अनुशासन और निरंतर बचत आपकी सबसे बड़ी ताकत हैं। धन के मामले में कभी-कभी अत्यधिक चिंता करना आपके मानसिक सुकून को कम कर सकता है।";
      practicalGuidance = "सुरक्षित लंबी अवधि के विकल्पों में नियमित निवेश जारी रखें और जरूरी जरूरतों पर बिना हिचक के खर्च करना सीखें।";
    } else if (primaryWealth === 'Mercury') {
      dailyImpact = "आप अपनी व्यापारिक सूझबूझ, सौदेबाजी की कला और आय के कई रास्ते तलाशने की क्षमता से धन जुटाने में कुशल हैं।";
      strengthsAndChallenges = "तेज वित्तीय समझ और नए अवसरों को तुरंत भांपने की क्षमता आपकी खूबी है। कई छोटी-छोटी योजनाओं में पैसा उलझाना कभी-कभी ध्यान भटका सकता है।";
      practicalGuidance = "अपने हर महीने के खर्चों का साफ हिसाब रखें और किसी भी नए वित्तीय निवेश से पहले नियमों को अच्छी तरह समझें।";
    } else if (primaryWealth === 'Mars' || primaryWealth === 'Sun') {
      dailyImpact = "आप धन कमाने के लिए बड़े और साहसी प्रयास करने से नहीं हिचकते। आप अपने काम और उद्यम के बल पर बड़ी वित्तीय स्थिति बनाना चाहते हैं।";
      strengthsAndChallenges = "सक्रिय कमाई की क्षमता और वित्तीय स्वावलंबन आपकी ताकत है। किसी आकर्षक अवसर में बिना सोचे-समझे जल्दबाजी में पैसा लगाना जोखिम भरा हो सकता है।";
      practicalGuidance = "कम से कम 6 महीने का इमरजेंसी फंड सुरक्षित रखें और किसी भी नए जोखिम भरे सौदे से पहले 48 घंटे का समय लेकर सोचें।";
    } else if (primaryWealth === 'Jupiter' || primaryWealth === 'Venus') {
      dailyImpact = "आप धन को परिवार की सुरक्षा, जीवन में सहजता और दीर्घकालिक खुशहाली का साधन मानते हैं। आप सुरक्षित और टिकाऊ संपत्ति बनाने में रुचि रखते हैं।";
      strengthsAndChallenges = "पैसों की सही समझ, विवेकपूर्ण बचत और अच्छी क्रय क्षमता आपकी ताकत है। प्रियजनों पर ज़रूरत से ज़्यादा खर्च करना कभी-कभी बजट बिगाड़ सकता है।";
      practicalGuidance = "अपनी नियमित आय का एक निश्चित हिस्सा हर महीने अपने आप अलग बचत या निवेश खाते में ट्रांसफर करने का नियम बनाएं।";
    } else {
      dailyImpact = "आप अपने आर्थिक जीवन में स्थिरता, पारिवारिक सुख और भविष्य की निश्चिंतता को सर्वोच्च प्राथमिकता देते हैं।";
      strengthsAndChallenges = "सुरक्षात्मक दृष्टिकोण और सोच-समझकर चलने की आदत। आर्थिक उतार-चढ़ाव को लेकर बेवजह तनाव लेना एक चुनौती हो सकता है।";
      practicalGuidance = "पारिवारिक बजट को व्यवस्थित रखें और भरोसेमंद, स्थापित वित्तीय साधनों में ही अपनी बचत लगाएं।";
    }
  } else {
    // English
    if (secondOccupants.length > 0) {
      chartSuggestion = `With ${secondSignName} in your 2nd house of resources influenced by ${secondOccupants.join(', ')} and governed by ${secondLord}, your chart highlights concrete wealth-building potential.`;
    } else {
      chartSuggestion = `With ${secondLord} ruling your 2nd house of assets and ${eleventhLord} guiding your 11th house of income, your chart emphasizes steady financial accumulation.`;
    }

    if (primaryWealth === 'Saturn') {
      dailyImpact = "You naturally approach finances with patience, care, and a healthy dislike for wasteful or showy spending.";
      strengthsAndChallenges = "Disciplined saving habits and steady patience in building assets. A challenge can be worrying too much about money even when stable.";
      practicalGuidance = "Keep up your regular, patient savings habit, and give yourself permission to spend reasonably on daily comfort and personal health.";
    } else if (primaryWealth === 'Mercury') {
      dailyImpact = "You possess practical business sense, an eye for good opportunities, and skill in finding new ways to earn.";
      strengthsAndChallenges = "Quick financial thinking and sensible deal-making. A hurdle is spreading money across too many ideas at once.";
      practicalGuidance = "Track your monthly expenses simply and keep your main savings in dependable, well-understood avenues.";
    } else if (primaryWealth === 'Mars' || primaryWealth === 'Sun') {
      dailyImpact = "You take an active, ambitious approach toward earning and aim to become financially independent through your own hard work.";
      strengthsAndChallenges = "Strong earning capacity and confidence in exploring opportunities. A challenge is making quick financial decisions on impulse.";
      practicalGuidance = "Maintain an emergency fund of at least 6 months of basic expenses, and pause for a couple of days before making large unplanned purchases.";
    } else if (primaryWealth === 'Jupiter' || primaryWealth === 'Venus') {
      dailyImpact = "You view money as a means to provide family comfort, peaceful security, and support for those you care about.";
      strengthsAndChallenges = "Good money instincts and an eye for quality. A gentle challenge is spending generously on others, which can occasionally stretch your monthly budget.";
      practicalGuidance = "Set aside a fixed amount for savings as soon as your monthly income arrives, letting your wealth grow steadily in the background.";
    } else {
      dailyImpact = "You look for genuine stability and peace of mind in your finances, treating savings as a dependable safety net for your family.";
      strengthsAndChallenges = "Sensible money management and prudent planning. A challenge is overthinking minor short-term changes.";
      practicalGuidance = "Keep your savings in reliable, balanced options and maintain a simple, transparent household budget.";
    }
  }

  return {
    key: 'wealth',
    icon: 'chart',
    title: isHindi ? '3. धन, बचत एवं वित्तीय स्थिरता' : '3. Wealth & Finances',
    badge,
    chartSuggestion,
    dailyImpact,
    strengthsAndChallenges,
    practicalGuidance,
    summary: `${chartSuggestion} ${dailyImpact} ${practicalGuidance}`
  };
}

/**
 * 4. Relationships & Family Synthesizer
 */
function buildRelationshipPillar(
  ctx: ChartContextForPillars,
  isHindi: boolean
): BasicLifePillar {
  const seventhSignIdx = (ctx.lagnaSignIdx + 6) % 12;
  const seventhSignName = isHindi ? SIGNS_HI[seventhSignIdx] : SIGNS_EN[seventhSignIdx];
  const seventhLord = PLANET_RULERS[seventhSignIdx];
  const seventhLordDisplay = isHindi ? PLANET_RULERS_HI[seventhSignIdx] : seventhLord;
  const seventhOccupants = getOccupantNames(ctx.housePlanets?.[7], isHindi);

  const fourthSignIdx = (ctx.lagnaSignIdx + 3) % 12;
  const fourthLord = PLANET_RULERS[fourthSignIdx];
  const fourthLordDisplay = isHindi ? PLANET_RULERS_HI[fourthSignIdx] : fourthLord;

  let badge = isHindi
    ? `सप्तम भाव: ${seventhSignName} (${seventhLordDisplay})`
    : `7th House: ${seventhSignName} (${seventhLord})`;

  if (seventhOccupants.length > 0) {
    badge += isHindi ? ` + ${seventhOccupants.join(', ')}` : ` + ${seventhOccupants.join(', ')}`;
  }

  let chartSuggestion = "";
  let dailyImpact = "";
  let strengthsAndChallenges = "";
  let practicalGuidance = "";

  if (isHindi) {
    if (seventhOccupants.length > 0) {
      chartSuggestion = `आपकी कुंडली के संबंध भाव (सप्तम भाव) में ${seventhSignName} राशि पर ${seventhOccupants.join(', ')} का प्रभाव है, जिसके स्वामी ${seventhLordDisplay} हैं।`;
    } else {
      chartSuggestion = `सप्तम भाव में ${seventhSignName} राशि और इसके स्वामी ${seventhLordDisplay} आपके रिश्तों में आत्मीयता, सम्मान और स्थिरता के कारक हैं।`;
    }

    if (seventhLord === 'Venus' || seventhOccupants.includes('शुक्र') || seventhLord === 'Jupiter' || seventhOccupants.includes('गुरु')) {
      dailyImpact = "आप रिश्तों में गहरा प्रेम, सौहार्द और परस्पर सम्मान को सबसे अधिक महत्व देते हैं। आप अपने घर को शांति और खुशियों का केंद्र बनाए रखना चाहते हैं।";
      strengthsAndChallenges = "गहरी आत्मीयता, वफादारी और सामंजस्य बनाने की कला। कभी-कभी विवाद से बचने के लिए अपनी जरूरतें न बताना मनमुटाव का कारण बन सकता है।";
      practicalGuidance = "अपनी भावनाएं और अपेक्षाएं साथी के साथ प्यार से और समय रहते साझा करें। स्पष्ट संवाद से प्रेम और विश्वास गहरा होगा।";
    } else if (seventhLord === 'Saturn' || seventhOccupants.includes('शनि')) {
      dailyImpact = "आप रिश्तों में दिखावे के बजाय गहरी वफादारी, जिम्मेदारी और जीवनभर के भरोसे को तवज्जो देते हैं। आप आसानी से किसी से नहीं जुड़ते, पर जुड़ने पर पूरा साथ निभाते हैं।";
      strengthsAndChallenges = "अटूट प्रतिबद्धता और मुश्किल समय में साथ निभाने का जज्बा। स्वभाव में थोड़ी दूरी या भावनाओं को व्यक्त करने में संकोच एक चुनौती हो सकता है।";
      practicalGuidance = "अपनी भावनाएं शब्दों और छोटी-छोटी बातों में व्यक्त करें। साथी के साथ नियमित रूप से सहज और खुशनुमा समय बिताएं।";
    } else if (seventhLord === 'Mercury' || seventhOccupants.includes('बुध')) {
      dailyImpact = "आप अपने साथी के साथ एक दोस्त की तरह रहना, खुलकर बातें करना और हर विषय पर विचारों का आदान-प्रदान करना पसंद करते हैं।";
      strengthsAndChallenges = "उत्कृष्ट बातचीत, आपसी समझ और हंसी-मजाक का माहौल। कभी-कभी भावनात्मक मुद्दों पर भी अत्यधिक तर्क-वितर्क करना गलतफहमी पैदा कर सकता है।";
      practicalGuidance = "महत्वपूर्ण बातचीत में सामने वाले की भावना को बिना बीच में टोके पूरे ध्यान से सुनें।";
    } else if (seventhLord === 'Mars' || seventhOccupants.includes('मंगल') || seventhLord === 'Sun' || seventhOccupants.includes('सूर्य')) {
      dailyImpact = "आप रिश्तों में बहुत ईमानदार, सीधे और सुरक्षात्मक स्वभाव के हैं। आप अपनों के लिए मजबूती से खड़े रहते हैं।";
      strengthsAndChallenges = "गहरा समर्पण और रक्षात्मक भावना। मतभेद के समय अपनी बात मनवाने की जिद या अधीरता एक चुनौती हो सकती है।";
      practicalGuidance = "गुस्से या तनाव के क्षणों में तुरंत प्रतिक्रिया देने से बचें। शांत होकर बात करने से हर समस्या का समाधान आसानी से निकलेगा।";
    } else {
      dailyImpact = "आप परिवार और करीबी रिश्तों में गहरी संवेदनशीलता, देखभाल और सुरक्षा का माहौल बनाए रखना पसंद करते हैं।";
      strengthsAndChallenges = "गहरी सहानुभूति और अपनों की देखभाल की स्वाभाविक भावना। छोटी बातों को दिल से लगा लेना कभी-कभी परेशानी का कारण बनता है।";
      practicalGuidance = "रिश्तों में संतुलन बनाए रखें और दूसरों की देखभाल के साथ-साथ अपनी मानसिक शांति का भी पूरा ख्याल रखें।";
    }
  } else {
    // English
    if (seventhOccupants.length > 0) {
      chartSuggestion = `With ${seventhSignName} in your 7th house energized by ${seventhOccupants.join(' and ')} and guided by ${seventhLord}, your chart seeks meaningful, loyal partnerships.`;
    } else {
      chartSuggestion = `With ${seventhLord} ruling your 7th house in ${seventhSignName}, your chart highlights mutual respect, loyalty, and emotional balance in partnerships.`;
    }

    if (seventhLord === 'Venus' || seventhOccupants.includes('Venus') || seventhLord === 'Jupiter' || seventhOccupants.includes('Jupiter')) {
      dailyImpact = "You place high value on genuine warmth, considerate companionship, and a peaceful, harmonious home environment.";
      strengthsAndChallenges = "Deep loyalty, gentle diplomacy, and sincere affection. A challenge is staying quiet during minor disagreements to preserve peace, allowing unspoken friction to linger.";
      practicalGuidance = "Express your feelings and needs directly with kindness rather than expecting your partner to guess them.";
    } else if (seventhLord === 'Saturn' || seventhOccupants.includes('Saturn')) {
      dailyImpact = "You value dependable commitment, shared responsibilities, and enduring trust far above superficial charm or quick promises.";
      strengthsAndChallenges = "Unshakable loyalty and dependability through life's ups and downs. A challenge is appearing reserved or hesitant to show affection openly.";
      practicalGuidance = "Make conscious time for warmth and shared leisure, reassuring loved ones through verbal appreciation and presence.";
    } else if (seventhLord === 'Mercury' || seventhOccupants.includes('Mercury')) {
      dailyImpact = "You connect best through shared laughter, engaging conversations, mental companionship, and learning together as equals.";
      strengthsAndChallenges = "Strong communication, adaptability, and friendship. A hurdle is turning emotional moments into intellectual debates.";
      practicalGuidance = "Practice active, empathetic listening during sensitive conversations before offering advice or logical explanations.";
    } else if (seventhLord === 'Mars' || seventhOccupants.includes('Mars') || seventhLord === 'Sun' || seventhOccupants.includes('Sun')) {
      dailyImpact = "You are fiercely protective, loyal, and passionate in your relationships, standing firmly beside those you love.";
      strengthsAndChallenges = "Deep devotion and proactive support for family. A challenge is stubbornness or reacting quickly when feeling misunderstood.";
      practicalGuidance = "Pause before responding during tense moments, and make shared decisions collaboratively rather than taking charge unilaterally.";
    } else {
      dailyImpact = "You foster close bonds rooted in care, mutual support, and a comforting domestic sanctuary.";
      strengthsAndChallenges = "Empathetic listening and heartfelt dedication. A challenge is internalizing small interpersonal tensions.";
      practicalGuidance = "Give each other healthy space to grow while keeping daily channels of affectionate communication wide open.";
    }
  }

  return {
    key: 'relationship',
    icon: 'relationship',
    title: isHindi ? '4. संबंध एवं परिवार' : '4. Relationships & Family',
    badge,
    chartSuggestion,
    dailyImpact,
    strengthsAndChallenges,
    practicalGuidance,
    summary: `${chartSuggestion} ${dailyImpact} ${practicalGuidance}`
  };
}

/**
 * Main dynamic synthesizer
 */
export function synthesizeDynamicFourLifePillars(
  ctx: ChartContextForPillars,
  isHindi: boolean
): BasicLifePillar[] {
  // 1. Check if AI-generated content is available in reportText
  const parsedAI = parseBasicReportAIContent(ctx.reportText);
  if (parsedAI && parsedAI.career && parsedAI.health && parsedAI.wealth && parsedAI.relationship) {
    const defaultCareer = buildCareerPillar(ctx, isHindi);
    const defaultHealth = buildHealthPillar(ctx, isHindi);
    const defaultWealth = buildWealthPillar(ctx, isHindi);
    const defaultRel = buildRelationshipPillar(ctx, isHindi);

    return [
      {
        key: 'career',
        icon: 'career',
        title: parsedAI.career.title || defaultCareer.title,
        badge: parsedAI.career.badge || defaultCareer.badge,
        chartSuggestion: parsedAI.career.chartSuggestion || defaultCareer.chartSuggestion,
        dailyImpact: parsedAI.career.dailyImpact || defaultCareer.dailyImpact,
        strengthsAndChallenges: parsedAI.career.strengthsAndChallenges || defaultCareer.strengthsAndChallenges,
        practicalGuidance: parsedAI.career.practicalGuidance || defaultCareer.practicalGuidance,
        summary: parsedAI.career.summary || `${parsedAI.career.chartSuggestion || defaultCareer.chartSuggestion} ${parsedAI.career.dailyImpact || defaultCareer.dailyImpact} ${parsedAI.career.practicalGuidance || defaultCareer.practicalGuidance}`
      },
      {
        key: 'health',
        icon: 'health',
        title: parsedAI.health.title || defaultHealth.title,
        badge: parsedAI.health.badge || defaultHealth.badge,
        chartSuggestion: parsedAI.health.chartSuggestion || defaultHealth.chartSuggestion,
        dailyImpact: parsedAI.health.dailyImpact || defaultHealth.dailyImpact,
        strengthsAndChallenges: parsedAI.health.strengthsAndChallenges || defaultHealth.strengthsAndChallenges,
        practicalGuidance: parsedAI.health.practicalGuidance || defaultHealth.practicalGuidance,
        summary: parsedAI.health.summary || `${parsedAI.health.chartSuggestion || defaultHealth.chartSuggestion} ${parsedAI.health.dailyImpact || defaultHealth.dailyImpact} ${parsedAI.health.strengthsAndChallenges || defaultHealth.strengthsAndChallenges} ${parsedAI.health.practicalGuidance || defaultHealth.practicalGuidance}`
      },
      {
        key: 'wealth',
        icon: 'chart',
        title: parsedAI.wealth.title || defaultWealth.title,
        badge: parsedAI.wealth.badge || defaultWealth.badge,
        chartSuggestion: parsedAI.wealth.chartSuggestion || defaultWealth.chartSuggestion,
        dailyImpact: parsedAI.wealth.dailyImpact || defaultWealth.dailyImpact,
        strengthsAndChallenges: parsedAI.wealth.strengthsAndChallenges || defaultWealth.strengthsAndChallenges,
        practicalGuidance: parsedAI.wealth.practicalGuidance || defaultWealth.practicalGuidance,
        summary: parsedAI.wealth.summary || `${parsedAI.wealth.chartSuggestion || defaultWealth.chartSuggestion} ${parsedAI.wealth.dailyImpact || defaultWealth.dailyImpact} ${parsedAI.wealth.practicalGuidance || defaultWealth.practicalGuidance}`
      },
      {
        key: 'relationship',
        icon: 'relationship',
        title: parsedAI.relationship.title || defaultRel.title,
        badge: parsedAI.relationship.badge || defaultRel.badge,
        chartSuggestion: parsedAI.relationship.chartSuggestion || defaultRel.chartSuggestion,
        dailyImpact: parsedAI.relationship.dailyImpact || defaultRel.dailyImpact,
        strengthsAndChallenges: parsedAI.relationship.strengthsAndChallenges || defaultRel.strengthsAndChallenges,
        practicalGuidance: parsedAI.relationship.practicalGuidance || defaultRel.practicalGuidance,
        summary: parsedAI.relationship.summary || `${parsedAI.relationship.chartSuggestion || defaultRel.chartSuggestion} ${parsedAI.relationship.dailyImpact || defaultRel.dailyImpact} ${parsedAI.relationship.practicalGuidance || defaultRel.practicalGuidance}`
      }
    ];
  }

  // 2. Deterministic Chart Data Synthesis directly from birth chart coordinates
  return [
    buildCareerPillar(ctx, isHindi),
    buildHealthPillar(ctx, isHindi),
    buildWealthPillar(ctx, isHindi),
    buildRelationshipPillar(ctx, isHindi)
  ];
}
