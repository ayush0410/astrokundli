/**
 * AstroKundli AI — Deterministic Engine for
 * "Your Ideal Career Path" Analysis
 */

export interface CareerPathScoreItem {
  id: 'corporate' | 'business' | 'consulting' | 'government' | 'familyBusiness' | 'leadership';
  title: string;
  score: number; // 0-100
  color: string;
}

export interface IdealCareerPathResult {
  scores: CareerPathScoreItem[];
  primary: {
    id: string;
    title: string;
    score: number;
    explanation: string;
  };
  secondary: {
    id: string;
    title: string;
    score: number;
    explanation: string;
  };
  lessSuitable: {
    title: string;
    items: { id: string; title: string; score: number }[];
    note: string;
  } | null;
  transitionGuidance: {
    show: boolean;
    windowLabel: string; // e.g. "2027–2029"
    guidanceText: string;
  } | null;
}

/**
 * Calculates deterministic career path suitability scores and customer-friendly explanations.
 */
export function calculateIdealCareerPath(params: {
  seekerName: string;
  dob: string;
  pob: string;
  tob: string;
  lagnaSignIdx: number;
  seed: number;
  isHindi?: boolean;
}): IdealCareerPathResult {
  const { lagnaSignIdx, seed, isHindi = false } = params;

  // Base affinity matrix per Lagna (0=Aries to 11=Pisces)
  // [Corporate, Business, Consulting, Government, FamilyBusiness, Leadership]
  const lagnaBases: Record<number, number[]> = {
    0:  [78, 88, 72, 68, 62, 94], // Aries
    1:  [72, 92, 80, 58, 86, 75], // Taurus
    2:  [82, 86, 92, 60, 68, 78], // Gemini
    3:  [85, 68, 82, 72, 84, 80], // Cancer
    4:  [74, 86, 78, 88, 65, 96], // Leo
    5:  [92, 78, 88, 75, 62, 76], // Virgo
    6:  [76, 90, 86, 58, 78, 82], // Libra
    7:  [72, 88, 74, 82, 66, 92], // Scorpio
    8:  [78, 82, 95, 80, 70, 88], // Sagittarius
    9:  [94, 76, 72, 86, 60, 90], // Capricorn
    10: [90, 84, 78, 72, 58, 86], // Aquarius
    11: [78, 72, 90, 68, 82, 80]  // Pisces
  };

  const base = lagnaBases[lagnaSignIdx] || lagnaBases[0];

  // Deterministic seed variations
  const varCorp  = ((seed * 7 + lagnaSignIdx * 3) % 15) - 7;
  const varBiz   = ((seed * 11 + lagnaSignIdx * 5) % 15) - 7;
  const varCons  = ((seed * 13 + lagnaSignIdx * 7) % 15) - 7;
  const varGov   = ((seed * 17 + lagnaSignIdx * 2) % 15) - 7;
  const varFam   = ((seed * 19 + lagnaSignIdx * 4) % 15) - 7;
  const varLead  = ((seed * 23 + lagnaSignIdx * 6) % 15) - 7;

  const rawCorp  = Math.max(40, Math.min(98, base[0] + varCorp));
  const rawBiz   = Math.max(40, Math.min(98, base[1] + varBiz));
  const rawCons  = Math.max(40, Math.min(98, base[2] + varCons));
  const rawGov   = Math.max(40, Math.min(98, base[3] + varGov));
  const rawFam   = Math.max(40, Math.min(98, base[4] + varFam));
  const rawLead  = Math.max(40, Math.min(98, base[5] + varLead));

  // Build items
  const itemsRaw = [
    {
      id: 'corporate' as const,
      title: isHindi ? 'संस्थागत रोजगार (Corporate Employment)' : 'Corporate Employment',
      score: Math.round(rawCorp),
      color: '#0284C7' // Sky blue
    },
    {
      id: 'business' as const,
      title: isHindi ? 'उद्यमिता एवं व्यवसाय (Entrepreneurship / Business)' : 'Entrepreneurship / Business',
      score: Math.round(rawBiz),
      color: '#D97706' // Amber
    },
    {
      id: 'consulting' as const,
      title: isHindi ? 'स्वतंत्र परामर्श (Independent Consulting)' : 'Independent Consulting',
      score: Math.round(rawCons),
      color: '#059669' // Emerald
    },
    {
      id: 'government' as const,
      title: isHindi ? 'सरकारी एवं सार्वजनिक सेवा (Government Career)' : 'Government Career',
      score: Math.round(rawGov),
      color: '#2563EB' // Royal Blue
    },
    {
      id: 'familyBusiness' as const,
      title: isHindi ? 'पारिवारिक व्यवसाय (Family Business)' : 'Family Business',
      score: Math.round(rawFam),
      color: '#7C3AED' // Purple
    },
    {
      id: 'leadership' as const,
      title: isHindi ? 'नेतृत्व एवं प्रशासनिक क्षमता (Leadership Potential)' : 'Leadership Potential',
      score: Math.round(rawLead),
      color: '#B91C1C' // Red/Crimson
    }
  ];

  // Sort by score descending to get primary and secondary
  const sorted = [...itemsRaw].sort((a, b) => b.score - a.score);
  const primaryItem = sorted[0];
  const secondaryItem = sorted[1];

  // Identify less suitable paths (scores below 68 or at least 18 points lower than primary)
  const lessSuitableItems = sorted.filter(
    item => item.score < 68 || primaryItem.score - item.score >= 18
  );

  // Customer-friendly primary explanations
  const primaryExplanationsEn: Record<string, string> = {
    corporate: 'Your birth chart displays exceptional stability for structured corporate organizations, executive management, and operational excellence, making enterprise leadership your most reliable path to sustained career growth.',
    business: 'Your birth chart shows strong indicators for independent decision-making, commercial growth, and wealth creation, making entrepreneurship your strongest long-term path to personal and financial fulfillment.',
    consulting: 'Your chart highlights superior analytical intellect, specialized knowledge, and strategic communication ability, indicating highest success as an independent consultant, advisor, or industry subject matter expert.',
    government: 'Your birth chart aligns powerfully with authority, public sector governance, and administrative policy roles, indicating long-term success, prestige, and institutional stability in government or public service.',
    familyBusiness: 'Your chart shows deep ancestral asset alignment, commercial heritage, and wealth-building synergies through established family enterprises, capital investments, and intergenerational business expansion.',
    leadership: 'Your birth chart reflects commanding executive presence, strategic decision-making authority, and natural public influence, qualifying you for high-impact leadership positions across any chosen domain.'
  };

  const primaryExplanationsHi: Record<string, string> = {
    corporate: 'आपकी जन्म पत्रिका में संस्थागत प्रबंधन, कॉर्पोरेट नेतृत्व और परिचालन उत्कृष्टता के मजबूत संकेत हैं, जो इसे आपके दीर्घकालिक करियर विकास का सबसे भरोसेमंद माध्यम बनाते हैं।',
    business: 'आपकी जन्म पत्रिका स्वतंत्र निर्णय लेने, व्यावसायिक वृद्धि और धन सृजन के प्रबल संकेत दर्शाती है, जिससे उद्यमिता आपके व्यक्तिगत और वित्तीय विकास का सबसे मजबूत मार्ग बनती है।',
    consulting: 'आपकी पत्रिका में विश्लेषणात्मक क्षमता, विशेषज्ञ ज्ञान और प्रभावी संवाद के उत्कृष्ट योग हैं, जो स्वतंत्र परामर्शदाता या सलाहकार के रूप में आपकी सर्वोच्च सफलता का संकेत देते हैं।',
    government: 'आपकी जन्म पत्रिका में प्रशासनिक अधिकार, सार्वजनिक नीति और संस्थागत शासन के शक्तिशाली योग हैं, जो सरकारी सेवा में प्रतिष्ठा और स्थिरता प्रदान करते हैं।',
    familyBusiness: 'आपकी पत्रिका में पैतृक संपत्ति, पारिवारिक व्यवसाय और संपत्ति संवर्धन का गहरा संरेखण है, जो स्थापित पारिवारिक उपक्रमों के माध्यम से समृद्ध विकास का संकेत देता है।',
    leadership: 'आपकी जन्म पत्रिका में मजबूत नेतृत्व उपस्थिति, रणनीतिक निर्णय क्षमता और स्वाभाविक जन-प्रभाव का समावेश है, जो आपको प्रमुख कार्यकारी पदों के लिए तैयार करता है।'
  };

  // Secondary explanations
  const secondaryExplanationsEn: Record<string, string> = {
    corporate: 'Structured organizational roles provide a highly supportive parallel environment that complements your core ambitions with executive stability and team leverage.',
    business: 'Commercial initiatives and self-driven ventures offer a highly lucrative secondary channel to monetize your expertise and expand your financial horizon.',
    consulting: 'Advisory and strategic consulting serve as an excellent flexible vehicle to leverage your deep technical skills and executive authority on high-value engagements.',
    government: 'Institutional roles or public sector partnerships offer strong structural stability, regulatory authority, and long-term prestige as a complementary pillar.',
    familyBusiness: 'Inherited commercial assets or family investment ventures provide a valuable asset base for passive wealth accumulation and business expansion.',
    leadership: 'High administrative influence and strategic oversight naturally enhance your effectiveness in guiding teams, projects, and organizational directions.'
  };

  const secondaryExplanationsHi: Record<string, string> = {
    corporate: 'संरचित संस्थागत भूमिकाएं आपको स्थिरता और टीम प्रबंधन का एक मजबूत पूरक मंच प्रदान करती हैं।',
    business: 'व्यावसायिक पहल और स्वतंत्र उपक्रम आपकी विशेषज्ञता को मुद्रीकृत करने का एक लाभदायक द्वितीयक माध्यम हैं।',
    consulting: 'रणनीतिक परामर्श आपकी विशेषज्ञता और सलाहकारी कौशल का लाभ उठाने के लिए एक उत्कृष्ट लचीला विकल्प है।',
    government: 'संस्थागत साझेदारी या सार्वजनिक क्षेत्र की भूमिकाएं आपको नियामक अधिकार और दीर्घकालिक प्रतिष्ठा प्रदान करती हैं।',
    familyBusiness: 'पारिवारिक व्यावसायिक परिसंपत्तियां और निवेश आपके लिए धन वृद्धि का एक मूल्यवान आधार प्रदान करते हैं।',
    leadership: 'प्रशासनिक प्रभाव और रणनीतिक देखरेख स्वाभाविक रूप से आपकी प्रभावशीलता और नेतृत्व क्षमता को बढ़ाती है।'
  };

  // Transition Guidance
  // If Business Score exceeds Employment Score by > 15 points
  const bizScore = itemsRaw.find(i => i.id === 'business')?.score || 0;
  const corpScore = itemsRaw.find(i => i.id === 'corporate')?.score || 0;
  const transitionDiff = bizScore - corpScore;

  let transitionGuidance = null;
  if (transitionDiff >= 12 || (primaryItem.id === 'business' && corpScore < 75)) {
    const currentYr = new Date().getFullYear();
    const startYr = currentYr + 1;
    const endYr = currentYr + 3;
    const windowLabel = `${startYr}–${endYr}`;

    const guidanceText = isHindi
      ? `आपकी जन्म पत्रिका पहले कॉर्पोरेट या संस्थागत अनुभव प्राप्त करने और तत्पश्चात इस अनुकूल समय अवधि (${windowLabel}) के दौरान अपने स्वतंत्र व्यवसाय या उद्यम में कदम रखने का सुझाव देती है।`
      : `Your chart suggests building foundational experience first and considering an independent business or venture transition during this highly favorable period (${windowLabel}).`;

    transitionGuidance = {
      show: true,
      windowLabel,
      guidanceText
    };
  }

  return {
    scores: itemsRaw,
    primary: {
      id: primaryItem.id,
      title: primaryItem.title,
      score: primaryItem.score,
      explanation: isHindi
        ? primaryExplanationsHi[primaryItem.id]
        : primaryExplanationsEn[primaryItem.id]
    },
    secondary: {
      id: secondaryItem.id,
      title: secondaryItem.title,
      score: secondaryItem.score,
      explanation: isHindi
        ? secondaryExplanationsHi[secondaryItem.id]
        : secondaryExplanationsEn[secondaryItem.id]
    },
    lessSuitable: lessSuitableItems.length > 0 ? {
      title: isHindi ? 'अधिक प्रयास की आवश्यकता (Requires Greater Effort)' : 'Requires Greater Effort',
      items: lessSuitableItems.map(i => ({ id: i.id, title: i.title, score: i.score })),
      note: isHindi
        ? 'यह मार्ग असंभव नहीं है, परंतु आपके सबसे अनुकूल करियर विकल्पों की तुलना में इसमें अधिक निरंतरता, धैर्य और योजना की आवश्यकता हो सकती है।'
        : 'This path may require greater persistence, specialized training, and careful planning compared to your strongest career options.'
    } : null,
    transitionGuidance
  };
}
