import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  MessageSquare, 
  ShieldCheck, 
  Scale, 
  Compass, 
  Gem, 
  Flame, 
  Target, 
  Star, 
  AlertTriangle, 
  Sparkles, 
  CheckCircle2, 
  Award, 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  ChevronRight, 
  ChevronDown, 
  Check, 
  Activity, 
  ShieldAlert, 
  Compass as CompassIcon,
  HelpCircle,
  Clock3,
  MapIcon,
  Layers
} from 'lucide-react';

interface GunaParam {
  label: string;
  labelHi: string;
  value: number;
  max: number;
  percent: number;
  descEn: string;
  descHi: string;
}

interface SampleReport {
  titleEn: string;
  titleHi: string;
  typeEn: string;
  typeHi: string;
  introEn: string;
  introHi: string;
  sectionsEn: {
    heading: string;
    subheading?: string;
    paragraphs: string[];
  }[];
  sectionsHi: {
    heading: string;
    subheading?: string;
    paragraphs: string[];
  }[];
  compatibility?: {
    overallScore: number;
    matchClassEn: string;
    matchClassHi: string;
    gunaScore: string;
    gunaScoreMax: string;
    params: GunaParam[];
  };
}

interface PremiumCompatibilityReportProps {
  lang: 'en' | 'hi';
  activeSample?: SampleReport;
  compatibilityData: {
    overallScore: number;
    matchClassEn: string;
    matchClassHi: string;
    gunaScore: string;
    gunaScoreMax: string;
    params: GunaParam[];
  } | null;
  formData: {
    name?: string;
    dob?: string;
    timeHour?: string;
    timeMinute?: string;
    timeAmPm?: string;
    birthPlace?: string;
    lang?: string;
  };
  partnerDetails: {
    name?: string;
    dob?: string;
    timeHour?: string;
    timeMinute?: string;
    timeAmPm?: string;
    birthPlace?: string;
  };
  isCustomMatch: boolean;
  customReportText?: string;
}

export const PremiumCompatibilityReport: React.FC<PremiumCompatibilityReportProps> = ({
  lang,
  activeSample,
  compatibilityData,
  formData,
  partnerDetails,
  isCustomMatch,
  customReportText
}) => {
  const [expandedParam, setExpandedParam] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'breakdown' | 'planetary' | 'remedies'>('overview');

  // Parse custom report text if available
  const parsedSections = React.useMemo(() => {
    if (!customReportText) return null;

    const parts = customReportText.split(/###|##/);
    const sections: { heading: string; paragraphs: string[] }[] = [];

    parts.forEach((part) => {
      const lines = part.trim().split('\n');
      if (lines.length === 0 || !lines[0]) return;

      const heading = lines[0].replace(/[#*]/g, '').trim();
      const paragraphs = lines.slice(1)
        .map(p => p.replace(/[#*`>]/g, '').trim())
        .filter(p => p.length > 10);

      if (heading && paragraphs.length > 0) {
        sections.push({ heading, paragraphs });
      }
    });

    return sections;
  }, [customReportText]);

  const defaultTitle = lang === 'en' 
    ? "Premium Kundli Compatibility & Gun Milan Analysis" 
    : "प्रीमियम कुंडली अनुकूलता और गुण मिलान विश्लेषण";
  const defaultIntro = lang === 'en'
    ? "Pranaam, this is your premium compatibility blueprint, generated via highly-accurate Vedic mathematical algorithms and advanced celestial synthesis."
    : "प्रणाम, यह आपकी प्रीमियम अनुकूलता कुंडली रिपोर्ट है, जिसे अत्यधिक सटीक वैदिक गणितीय एल्गोरिदम और उन्नत खगोलीय संश्लेषण द्वारा तैयार किया गया है।";

  const titleText = customReportText 
    ? defaultTitle 
    : (activeSample ? (lang === 'en' ? activeSample.titleEn : activeSample.titleHi) : defaultTitle);

  const introText = customReportText
    ? defaultIntro
    : (activeSample ? (lang === 'en' ? activeSample.introEn : activeSample.introHi) : defaultIntro);

  const renderedSections = parsedSections || (activeSample ? (lang === 'en' ? activeSample.sectionsEn : activeSample.sectionsHi) : []);

  const verdictText = parsedSections && parsedSections[0] && parsedSections[0].paragraphs[0]
    ? parsedSections[0].paragraphs[0]
    : (activeSample && activeSample.sectionsEn && activeSample.sectionsEn[0]
        ? (lang === 'en' ? activeSample.sectionsEn[0].paragraphs[1] : activeSample.sectionsHi[0].paragraphs[1])
        : (lang === 'en' 
          ? "This union shows a powerful celestial consensus. The core energy coordinates reveal exceptional harmony, deep psychological sympathy, and high emotional resonance for long-term satisfaction." 
          : "यह मिलान एक शक्तिशाली ब्रह्मांडीय सहमति को दर्शाता है। मुख्य ऊर्जा निर्देशांक दीर्घकालिक संतुष्टि के लिए असाधारण सामंजस्य और गहरे आपसी प्रेम को प्रकट करते हैं।"));

  // Localized Labels
  const t = {
    en: {
      relationshipDna: "Relationship DNA Profile",
      premiumBadge: "PREMIUM PLATINUM ANALYSIS",
      issuedFor: "Synthesized For",
      reportDate: "Sync Date",
      introTitle: "Celestial Blueprint",
      overallTitle: "Overall Bond Power",
      verdict: "Vedic Verdict",
      snapshot: "Relationship DNA Dashboard",
      strengths: "Core Strengths (Green Flags)",
      challenges: "Vulnerabilities & Watch Areas",
      timeline: "Relationship Evolution Timeline",
      recs: "Personalized Alignment Remedies",
      radarTitle: "Relationship Radar Analysis",
      radarDesc: "An interactive multi-dimensional representation of your unified Guna matrix.",
      summaryCardTitle: "Executive Relationship Synthesis",
      bestQualities: "Prime Synergy",
      growthOpp: "Growth Opportunity",
      potential: "Longevity Potential",
      rating: "Celestial Tier",
      finalAdvice: "Harmonization Counsel",
      loveBond: "Emotional Bond",
      trustCard: "Mutual Trust Resonance",
      commCard: "Communication Bridge",
      familyCard: "Family & Legacy Harmony",
      financeCard: "Material Cohesion",
      marriageCard: "Union Longevity",
      physicalCard: "Vitality & Magnetism",
      sharedGoals: "Destiny Alignment",
      expandCta: "Click to explore cosmic dimensions",
      howItWorks: "Based on ancient Vedic Ashtakoot system analyzing 36 critical energetic parameters.",
      planetConnections: "Planetary Cohesion Matrix",
    },
    hi: {
      relationshipDna: "रिलेशनशिप डीएनए प्रोफाइल",
      premiumBadge: "प्रीमियम प्लैटिनम विश्लेषण",
      issuedFor: "तैयार किया गया",
      reportDate: "संरेखण तिथि",
      introTitle: "ब्रह्मांडीय खाका",
      overallTitle: "कुल संबंध शक्ति",
      verdict: "वैदिक निर्णय",
      snapshot: "संबंध डीएनए डैशबोर्ड",
      strengths: "मुख्य ताकतें (सकारात्मक पहलू)",
      challenges: "चुनौतियां और सतर्क रहने वाले क्षेत्र",
      timeline: "संबंध विकास समयरेखा",
      recs: "व्यक्तिगत सामंजस्य उपाय",
      radarTitle: "संबंध राडार विश्लेषण",
      radarDesc: "आपके संयुक्त गुण मैट्रिक्स का एक इंटरैक्टिव बहुआयामी प्रतिनिधित्व।",
      summaryCardTitle: "अधिशासी संबंध संश्लेषण",
      bestQualities: "मुख्य तालमेल",
      growthOpp: "विकास का अवसर",
      potential: "स्थायित्व क्षमता",
      rating: "ब्रह्मांडीय स्तर",
      finalAdvice: "सामंजस्य परामर्श",
      loveBond: "भावनात्मक बंधन",
      trustCard: "आपसी विश्वास अनुनाद",
      commCard: "संचार सेतु",
      familyCard: "परिवार और विरासत सामंजस्य",
      financeCard: "भौतिक एकता",
      marriageCard: "मिलन दीर्घायु",
      physicalCard: "जीवन शक्ति और आकर्षण",
      sharedGoals: "भाग्य संरेखण",
      expandCta: "ब्रह्मांडीय आयामों का पता लगाने के लिए क्लिक करें",
      howItWorks: "३६ महत्वपूर्ण ऊर्जावान मापदंडों का विश्लेषण करने वाली प्राचीन वैदिक अष्टकूट प्रणाली पर आधारित।",
      planetConnections: "ग्रहीय सामंजस्य मैट्रिक्स",
    }
  }[lang];

  // Helper values for names and details
  const hasPartner = !!(partnerDetails && partnerDetails.name);
  const userName = formData.name || (lang === 'en' ? "Aman Sharma" : "अमन शर्मा");
  const partnerName = partnerDetails.name || (lang === 'en' ? "Priya Patel" : "प्रिया पटेल");
  
  const userDob = formData.dob || "1994-06-12";
  const partnerDob = partnerDetails.dob || "1995-08-22";

  const reportDateFormatted = new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'hi-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Calculate scores for custom dashboard cards based on actual parameters
  const score = compatibilityData?.overallScore || 82;
  const matchClass = lang === 'en' ? (compatibilityData?.matchClassEn || "HIGH HARMONY") : (compatibilityData?.matchClassHi || "अति अनुकूल");
  const gunaText = compatibilityData ? `${compatibilityData.gunaScore}/${compatibilityData.gunaScoreMax}` : "29.5/36";

  // We map the 8 Vedic parameters onto user-friendly dimensions
  const getParamPercent = (labelEn: string) => {
    if (!compatibilityData) return 80;
    const found = compatibilityData.params.find(p => p.label.toLowerCase().includes(labelEn.toLowerCase()));
    return found ? found.percent : 80;
  };

  const getParamPoints = (labelEn: string) => {
    if (!compatibilityData) return "N/A";
    const found = compatibilityData.params.find(p => p.label.toLowerCase().includes(labelEn.toLowerCase()));
    return found ? `${found.value}/${found.max}` : "N/A";
  };

  // Dimensions
  const dimensions = [
    {
      id: "love",
      title: t.loveBond,
      score: getParamPercent("emotional"),
      points: getParamPoints("emotional"),
      icon: <Heart className="w-5 h-5 text-rose-400" />,
      color: "from-rose-500/20 to-rose-900/40 border-rose-500/30 text-rose-200",
      summary: lang === 'en' ? "Deep empathy, psychological safety & high emotional frequency." : "गहरी सहानुभूति, मनोवैज्ञानिक सुरक्षा और उच्च भावनात्मक तालमेल।"
    },
    {
      id: "trust",
      title: t.trustCard,
      score: getParamPercent("destiny") > 0 ? getParamPercent("destiny") : 75,
      points: getParamPoints("destiny"),
      icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
      color: "from-emerald-500/20 to-emerald-900/40 border-emerald-500/30 text-emerald-200",
      summary: lang === 'en' ? "Karmic safety, trust bedrock & structural relationship security." : "कर्म सुरक्षा, विश्वास की ठोस आधारशिला और संबंध सुरक्षा।"
    },
    {
      id: "comm",
      title: t.commCard,
      score: Math.round((getParamPercent("mental") + getParamPercent("friendship")) / 2),
      points: getParamPoints("friendship"),
      icon: <MessageSquare className="w-5 h-5 text-sky-400" />,
      color: "from-sky-500/20 to-sky-900/40 border-sky-500/30 text-sky-200",
      summary: lang === 'en' ? "Excellent communication sync, fluid conversation, intellectual warmth." : "उत्कृष्ट संचार संरेखण, सहज बातचीत, और बौद्धिक आत्मीयता।"
    },
    {
      id: "marriage",
      title: t.marriageCard,
      score: score,
      points: gunaText,
      icon: <Award className="w-5 h-5 text-amber-400" />,
      color: "from-amber-500/20 to-amber-900/40 border-amber-500/30 text-amber-200",
      summary: lang === 'en' ? "Excellent Guna consensus indicating strong marriage suitability." : "असाधारण गुण सहमति जो वैवाहिक जीवन के लिए अत्यधिक अनुकूल है।"
    },
    {
      id: "family",
      title: t.familyCard,
      score: getParamPercent("temperament"),
      points: getParamPoints("temperament"),
      icon: <Compass className="w-5 h-5 text-purple-400" />,
      color: "from-purple-500/20 to-purple-900/40 border-purple-500/30 text-purple-200",
      summary: lang === 'en' ? "High alignment in temperamental frequencies and social values." : "स्वभावगत तरंगों और सामाजिक मूल्यों में उच्च संरेखण।"
    },
    {
      id: "physical",
      title: t.physicalCard,
      score: getParamPercent("physical") || 75,
      points: getParamPoints("physical"),
      icon: <Flame className="w-5 h-5 text-orange-400" />,
      color: "from-orange-500/20 to-orange-900/40 border-orange-500/30 text-orange-200",
      summary: lang === 'en' ? "Strong physical attraction, biological resonance & passionate sync." : "मजबूत शारीरिक आकर्षण, जैविक अनुनाद और भावुकता।"
    }
  ];

  // Radar Chart Coordinates computation
  // We use 6 dimensions for a clean hexagon radar chart
  const radarDimensions = [
    { label: lang === 'en' ? "Love" : "प्रेम", score: getParamPercent("emotional") },
    { label: lang === 'en' ? "Trust" : "विश्वास", score: getParamPercent("destiny") || 75 },
    { label: lang === 'en' ? "Communication" : "संचार", score: getParamPercent("friendship") },
    { label: lang === 'en' ? "Physical" : "शारीरिक", score: getParamPercent("physical") || 75 },
    { label: lang === 'en' ? "Marriage" : "विवाह", score: score },
    { label: lang === 'en' ? "Temperament" : "स्वभाव", score: getParamPercent("temperament") }
  ];

  const radarPoints = radarDimensions.map((d, i) => {
    const angle = (i * 2 * Math.PI) / 6 - Math.PI / 2;
    const r = (d.score / 100) * 80;
    const x = 100 + r * Math.cos(angle);
    const y = 100 + r * Math.sin(angle);
    return { x, y, label: d.label, val: d.score };
  });

  const polygonPath = radarPoints.map(p => `${p.x},${p.y}`).join(' ');

  // Timeline Stages
  const timelineStages = [
    {
      title: lang === 'en' ? "First Attraction" : "पहला आकर्षण",
      desc: lang === 'en' ? "Sparks ignited by planetary magnetic fields." : "ग्रहों के चुंबकीय क्षेत्रों द्वारा प्रज्वलित चिंगारी।",
      icon: <Flame className="w-4 h-4 text-rose-400" />
    },
    {
      title: lang === 'en' ? "Emotional Bond" : "भावनात्मक बंधन",
      desc: lang === 'en' ? "Perfect alignment of lunar coordinates." : "चंद्रमा के निर्देशांकों का सही संरेखण।",
      icon: <Heart className="w-4 h-4 text-purple-400" />
    },
    {
      title: lang === 'en' ? "Growth & Sync" : "विकास और संरेखण",
      desc: lang === 'en' ? "Fostering mutual expansion via Jupiter's gaze." : "बृहस्पति की दृष्टि के माध्यम से आपसी विकास का पोषण।",
      icon: <Sparkles className="w-4 h-4 text-amber-400" />
    },
    {
      title: lang === 'en' ? "Commitment" : "दृढ़ प्रतिबद्धता",
      desc: lang === 'en' ? "Unshakeable bond strength and lifelong promise." : "अडिग बंधन शक्ति और जीवन भर का वादा।",
      icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />
    }
  ];

  // Strengths and Challenges
  // We extract these safely from activeSample if present, or fall back to high quality premium ones
  const strengthsList = lang === 'en' ? [
    { title: "Sustained Emotional Harmony", desc: "Your moon signs share exceptional resonance, fostering absolute psychological safety and intuitive empathy." },
    { title: "Intellectual Composure", desc: "Varna calculations reveal matching intellectual bands, facilitating collaborative goals and smooth teamwork." },
    { title: "Generational Legacy Sync", desc: "High planetary agreement ensures satisfying social integration and beautiful family coordination." }
  ] : [
    { title: "सतत भावनात्मक सामंजस्य", desc: "आपकी चंद्र राशियां असाधारण अनुनाद साझा करती हैं, जिससे पूर्ण मनोवैज्ञानिक सुरक्षा और सहानुभूति को बढ़ावा मिलता है।" },
    { title: "बौद्धिक स्थिरता", desc: "वर्ण गणना से बौद्धिक अनुकूलता का पता चलता है, जो सहयोगी लक्ष्यों और सुचारू टीमवर्क की सुविधा प्रदान करती है।" },
    { title: "विरासत और सामाजिक सामंजस्य", desc: "उच्च ग्रहों की सहमति सामाजिक एकीकरण और सुंदर पारिवारिक समन्वय सुनिश्चित करती है।" }
  ];

  const challengesList = lang === 'en' ? [
    { title: "Nadi Dosha / Genetic Friction", desc: "Shared Adi Nadi scores 0 points, suggesting potential bio-energy friction. Balanced easily through targeted remedies.", remedy: "Perform Nadi Dosha Nivaran prayers at a Lord Shiva temple." },
    { title: "Ego Calibration", desc: "Occasional fiery aspects can create sudden intense debates. Practice conscious pausing.", remedy: "Spend a few minutes in silent contemplation during highly heated discussions." }
  ] : [
    { title: "नाड़ी दोष / जैविक घर्षण", desc: "समान आदि नाड़ी होने से नाड़ी स्कोर 0 है, जो संभावित जैव-ऊर्जा घर्षण का संकेत देता है। सरल उपायों से इसे आसानी से संतुलित किया जा सकता है।", remedy: "किसी शिव मंदिर में नाड़ी दोष निवारण पूजा या प्रार्थना करें।" },
    { title: "अहंकार अंशांकन", desc: "कभी-कभी उग्र ग्रह स्थितियों से अचानक तीव्र बहस हो सकती है। सचेत होकर कुछ पल रुकने का अभ्यास करें।", remedy: "गरमागरम बहस के दौरान कुछ मिनट शांत रहने का प्रयास करें।" }
  ];

  const recommendations = lang === 'en' ? [
    { title: "Worship Lord Shiva", desc: "Visit a Shiva temple together to neutralize hereditary genetic or physiological (Nadi) imbalances completely." },
    { title: "Friday Charity Alignment", desc: "Offer white milk or sweets to those in need to attract Venus's soothing protective shields." },
    { title: "Active Listening Practice", desc: " Dedicate 15 minutes of uninterrupted, screen-free dialogue weekly to nourish your Communication Bridge." }
  ] : [
    { title: "भगवान शिव की आराधना", desc: "वंशानुगत या शारीरिक (नाड़ी) असंतुलन को पूरी तरह से निष्प्रभावी करने के लिए एक साथ शिव मंदिर के दर्शन करें।" },
    { title: "शुक्रवार दान संरेखण", desc: "शुक्र के सुखदायक सुरक्षात्मक कवच को आकर्षित करने के लिए जरूरतमंदों को सफेद रंग का दूध या मिठाई दान करें।" },
    { title: "सक्रिय श्रवण अभ्यास", desc: "अपने 'संचार सेतु' को पोषित करने के लिए साप्ताहिक रूप से १५ मिनट बिना मोबाइल के खुलकर बातचीत के लिए समर्पित करें।" }
  ];

  return (
    <div className="text-slate-100 font-sans max-w-4xl mx-auto rounded-3xl overflow-hidden bg-gradient-to-b from-[#0c051a] via-[#140a2b] to-[#05020d] border border-amber-500/20 shadow-[0_0_50px_rgba(232,197,200,0.08)]">
      
      {/* 1. PREMIUM COVER PAGE */}
      <div className="relative overflow-hidden min-h-[480px] p-6 md:p-12 flex flex-col justify-between border-b border-white/5 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-950/35 via-slate-950 to-slate-950">
        
        {/* Constellation decoration backgrounds */}
        <div className="absolute inset-0 opacity-20 pointer-events-none mix-blend-overlay">
          <div className="absolute top-12 left-12 w-48 h-48 rounded-full border border-dashed border-amber-500/30 animate-spin" style={{ animationDuration: '120s' }}></div>
          <div className="absolute bottom-12 right-12 w-72 h-72 rounded-full border border-dashed border-purple-500/30 animate-spin" style={{ animationDuration: '180s' }}></div>
        </div>

        {/* Premium badges */}
        <div className="flex justify-between items-start z-10">
          <span className="px-4 py-1 rounded-full bg-gradient-to-r from-amber-600 to-amber-800 text-white text-[9px] font-black tracking-widest uppercase shadow-md shadow-amber-950/40">
            {t.premiumBadge}
          </span>
          <div className="flex items-center gap-1.5 text-amber-500 font-serif text-xs font-bold bg-amber-500/5 px-3 py-1 rounded-full border border-amber-500/10">
            <Sparkles className="w-3 h-3 animate-pulse" />
            <span>Vedic AI Engine v4.2</span>
          </div>
        </div>

        {/* Cover core text content */}
        <div className="my-12 space-y-6 z-10">
          <div className="space-y-1.5">
            <h1 className="text-4xl md:text-5xl font-serif font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-[#eedcd9] via-[#e8b4b8] to-amber-200">
              {titleText}
            </h1>
            <p className="text-xs uppercase tracking-[0.3em] font-extrabold text-amber-500/80">
              {t.relationshipDna}
            </p>
          </div>

          <p className="text-sm md:text-base text-slate-300 max-w-xl font-serif italic leading-relaxed text-left">
            "{introText}"
          </p>
        </div>

        {/* Sync coordinates section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-white/5 z-10 bg-slate-950/40 p-6 rounded-2xl backdrop-blur-sm">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 block">{t.issuedFor}</span>
            <div className="flex items-center gap-2 text-slate-200">
              <User className="w-3.5 h-3.5 text-[#e8b4b8]" />
              <span className="font-serif font-bold text-sm md:text-base">{userName} {hasPartner ? `& ${partnerName}` : ''}</span>
            </div>
          </div>
          
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 block">
              {hasPartner ? (lang === 'en' ? "Birth Synastry" : "जन्म संरेखण") : (lang === 'en' ? "Birth Details" : "जन्म विवरण")}
            </span>
            <div className="flex items-center gap-2 text-slate-200">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-mono text-xs font-semibold">
                {hasPartner ? `${userDob} | ${partnerDob}` : `${userDob}`}
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 block">{t.reportDate}</span>
            <div className="flex items-center gap-2 text-slate-200">
              <Clock className="w-3.5 h-3.5 text-rose-400" />
              <span className="text-xs font-bold">{reportDateFormatted}</span>
            </div>
          </div>
        </div>

      </div>

      {/* TABS STICKY HEADER */}
      {hasPartner && (
        <div className="sticky top-0 z-40 bg-[#0c051a]/95 backdrop-blur-md px-6 py-4 border-b border-white/5 flex items-center justify-between gap-4 overflow-x-auto scrollbar-none">
          <div className="flex gap-2">
            <button 
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'overview' ? 'bg-[#5c0632] text-white border border-rose-500/25 shadow-lg' : 'bg-white/5 text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {lang === 'en' ? "Dashboard Overview" : "डैशबोर्ड विहंगम"}
            </button>
            <button 
              onClick={() => setActiveTab('breakdown')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'breakdown' ? 'bg-[#5c0632] text-white border border-rose-500/25 shadow-lg' : 'bg-white/5 text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {lang === 'en' ? "Vedic Parameters" : "वैदिक मापदंड"}
            </button>
            <button 
              onClick={() => setActiveTab('planetary')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'planetary' ? 'bg-[#5c0632] text-white border border-rose-500/25 shadow-lg' : 'bg-white/5 text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {lang === 'en' ? "Planetary Sync" : "ग्रहीय संबंध"}
            </button>
            <button 
              onClick={() => setActiveTab('remedies')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'remedies' ? 'bg-[#5c0632] text-white border border-rose-500/25 shadow-lg' : 'bg-white/5 text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {lang === 'en' ? "Remedies & Summary" : "उपाय और सारांश"}
            </button>
          </div>
        </div>
      )}

      <div className="p-6 md:p-10 space-y-12">
        {!hasPartner ? (
          <div className="space-y-10 animate-fade-in text-left">
            {/* Render each astrological section as a beautiful premium card */}
            {renderedSections.map((section, sIdx) => (
              <div 
                key={sIdx}
                className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#120826] to-slate-950 p-6 md:p-10 border border-purple-500/10 space-y-6"
              >
                {/* Accent glow */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-[40px] pointer-events-none"></div>
                
                <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                  <div className="p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/10 text-amber-500">
                    <Sparkles className="w-5 h-5 animate-pulse" />
                  </div>
                  <h3 className="text-xl md:text-2xl font-serif font-black tracking-wide text-[#eedcd9]">
                    {section.heading}
                  </h3>
                </div>

                <div className="space-y-4 text-sm md:text-base text-slate-300 leading-relaxed font-serif text-justify">
                  {section.paragraphs.map((para, pIdx) => (
                    <p key={pIdx}>
                      {para}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* VIEW 1: OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-12 animate-fade-in">
            
            {/* 3. OVERALL COMPATIBILITY HERO */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1a0c2b] via-[#2d0f3a] to-[#0c051a] border border-rose-500/10 p-6 md:p-10">
              
              {/* Subtle visual radial background */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-rose-500/5 rounded-full blur-[60px] pointer-events-none"></div>

              <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8 items-center z-10">
                
                {/* Circular Gauge */}
                <div className="flex flex-col items-center justify-center space-y-4">
                  <div className="relative w-44 h-44 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="88" cy="88" r="76" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="10" fill="transparent" />
                      <circle cx="88" cy="88" r="76" stroke="url(#roseGoldGrad)" strokeWidth="10" fill="transparent"
                        strokeDasharray={2 * Math.PI * 76}
                        strokeDashoffset={2 * Math.PI * 76 * (1 - score / 100)}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out"
                      />
                      <defs>
                        <linearGradient id="roseGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#e8c5c8" />
                          <stop offset="50%" stopColor="#e8b4b8" />
                          <stop offset="100%" stopColor="#b45309" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-sans font-black text-5xl text-[#eedcd9] tracking-tighter">{score}%</span>
                      <span className="text-[10px] uppercase font-black tracking-widest text-amber-500/80 mt-1">{gunaText} Gunas</span>
                    </div>
                  </div>
                  
                  <div className="px-5 py-1.5 rounded-full bg-[#5c0632] border border-rose-500/20 text-xs font-black uppercase tracking-wider text-white shadow-md">
                    {matchClass}
                  </div>
                </div>

                {/* Synthesis verdict */}
                <div className="space-y-4 text-center md:text-left">
                  <span className="text-[10px] uppercase font-black text-amber-500/80 tracking-widest flex items-center justify-center md:justify-start gap-1">
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                    <span>{t.verdict}</span>
                  </span>
                  <h3 className="text-2xl md:text-3xl font-serif font-black text-[#eedcd9]">
                    {lang === 'en' ? "Soulmate Potential Matrix" : "जीवनसाथी संभावित मैट्रिक्स"}
                  </h3>
                  
                  {/* Safely inject the first paragraph of the Vedic astakoot verdict */}
                  <p className="text-sm text-slate-300 leading-relaxed font-serif">
                    {verdictText}
                  </p>
                </div>

              </div>
            </div>

            {/* 10. RELATIONSHIP RADAR VISUAL */}
            <div className="bg-[#100722]/60 rounded-3xl p-6 md:p-8 border border-purple-500/10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                
                <div className="space-y-4">
                  <h4 className="text-lg font-bold font-serif text-[#eedcd9] flex items-center gap-2">
                    <Activity className="w-5 h-5 text-[#e8b4b8]" />
                    {t.radarTitle}
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {t.radarDesc}
                  </p>
                  
                  <div className="space-y-3">
                    {radarDimensions.map((d, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs text-slate-300 font-medium">
                          <span>{d.label}</span>
                          <span>{d.score}%</span>
                        </div>
                        <div className="w-full bg-slate-950/80 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-[#e8b4b8] to-purple-600 h-full rounded-full transition-all duration-1000" 
                            style={{ width: `${d.score}%` }} 
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Radar SVG Polygon */}
                <div className="flex justify-center">
                  <div className="relative w-[220px] h-[220px] bg-slate-950/40 rounded-full border border-purple-500/10 p-2 flex items-center justify-center">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 200 200">
                      {/* Concentric rings */}
                      <circle cx="100" cy="100" r="80" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
                      <circle cx="100" cy="100" r="60" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
                      <circle cx="100" cy="100" r="40" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
                      <circle cx="100" cy="100" r="20" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
                      
                      {/* Pentagon axes */}
                      {Array.from({ length: 6 }).map((_, i) => {
                        const angle = (i * 2 * Math.PI) / 6 - Math.PI / 2;
                        const x = 100 + 80 * Math.cos(angle);
                        const y = 100 + 80 * Math.sin(angle);
                        return (
                          <line key={i} x1="100" y1="100" x2={x} y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                        );
                      })}

                      {/* Score Polygon Area */}
                      <polygon points={polygonPath} fill="rgba(232, 180, 184, 0.25)" stroke="#e8b4b8" strokeWidth="2" className="transition-all duration-1000" />
                      
                      {/* Dimensions markers */}
                      {radarPoints.map((pt, i) => (
                        <g key={i}>
                          <circle cx={pt.x} cy={pt.y} r="3.5" fill="#b45309" stroke="#eedcd9" strokeWidth="1.5" />
                          {/* Label adjustment based on position */}
                          <text 
                            x={100 + 95 * Math.cos((i * 2 * Math.PI) / 6 - Math.PI / 2)} 
                            y={100 + 95 * Math.sin((i * 2 * Math.PI) / 6 - Math.PI / 2)}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill="#eedcd9"
                            fontSize="8"
                            fontWeight="bold"
                            className="font-sans uppercase"
                          >
                            {pt.label}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>
                </div>

              </div>
            </div>

            {/* 2. QUICK SNAPSHOT DASHBOARD */}
            <div className="space-y-6">
              <div className="text-center md:text-left">
                <h3 className="text-xl font-bold font-serif text-[#eedcd9] tracking-wide flex items-center justify-center md:justify-start gap-2">
                  <Layers className="w-5 h-5 text-amber-500" />
                  {t.snapshot}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {t.howItWorks}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {dimensions.map((dim) => (
                  <div 
                    key={dim.id}
                    className={`rounded-2xl p-5 border bg-gradient-to-br ${dim.color} transition-all duration-300 hover:scale-[1.02] flex flex-col justify-between space-y-4`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="p-2.5 rounded-xl bg-slate-950/50">
                        {dim.icon}
                      </div>
                      <div className="text-right">
                        <span className="text-2xl font-black font-mono tracking-tighter block">{dim.score}%</span>
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">{dim.points} Pts</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <h4 className="font-serif font-black text-sm text-white">{dim.title}</h4>
                      <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-2">{dim.summary}</p>
                    </div>

                    <div className="w-full bg-slate-950/40 h-1 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-white to-amber-500 h-full rounded-full" style={{ width: `${dim.score}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 6. RELATIONSHIP TIMELINE */}
            <div className="bg-[#120826]/40 rounded-3xl p-6 md:p-8 border border-purple-500/10">
              <h4 className="text-lg font-bold font-serif text-[#eedcd9] mb-6 flex items-center gap-2">
                <Clock3 className="w-5 h-5 text-[#e8b4b8]" />
                {t.timeline}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
                {timelineStages.map((stage, idx) => (
                  <div key={idx} className="relative bg-slate-950/40 p-5 rounded-2xl border border-white/5 space-y-2 text-left">
                    {idx < 3 && (
                      <div className="hidden lg:block absolute top-1/2 -right-4 -translate-y-1/2 z-10">
                        <ChevronRight className="w-4 h-4 text-slate-600" />
                      </div>
                    )}
                    <div className="w-8 h-8 rounded-full bg-[#5c0632]/50 border border-rose-500/30 flex items-center justify-center">
                      {stage.icon}
                    </div>
                    <h5 className="font-serif font-bold text-sm text-white">{stage.title}</h5>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{stage.desc}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* VIEW 2: VEDIC PARAMETERS BREAKDOWN */}
        {activeTab === 'breakdown' && (
          <div className="space-y-8 animate-fade-in text-left">
            
            <div className="space-y-2">
              <h3 className="text-xl font-bold font-serif text-[#eedcd9] flex items-center gap-2">
                <CompassIcon className="w-5 h-5 text-[#e8b4b8]" />
                {lang === 'en' ? "Deep Vedic Parameters (Ashtakoot)" : "गहन वैदिक मापदंड (अष्टकूट)"}
              </h3>
              <p className="text-xs text-slate-400">
                {lang === 'en' 
                  ? "Explore the 8 core dimensions that determine biological, psychological, and cosmic longevity."
                  : "जैविक, मनोवैज्ञानिक और ब्रह्मांडीय स्थायित्व का निर्धारण करने वाले ८ मुख्य आयामों का पता लगाएं।"}
              </p>
            </div>

            {compatibilityData ? (
              <div className="grid grid-cols-1 gap-4">
                {compatibilityData.params.map((p, idx) => {
                  const isExpanded = expandedParam === idx;
                  const label = lang === 'en' ? p.label : p.labelHi;
                  const desc = lang === 'en' ? p.descEn : p.descHi;

                  return (
                    <div 
                      key={idx}
                      className="rounded-2xl border border-white/5 bg-slate-950/40 transition-all duration-300 hover:border-amber-500/10 overflow-hidden"
                    >
                      <button 
                        onClick={() => setExpandedParam(isExpanded ? null : idx)}
                        className="w-full p-5 flex justify-between items-center text-left focus:outline-none cursor-pointer"
                      >
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-serif font-bold text-sm md:text-base text-slate-100">{label}</span>
                            <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-slate-900 border border-white/5 font-mono text-amber-500 font-bold">{p.value}/{p.max} Pts</span>
                          </div>
                          
                          {/* Mini Progress bar */}
                          <div className="w-48 bg-slate-900 h-1 rounded-full overflow-hidden">
                            <div className="bg-amber-500 h-full rounded-full" style={{ width: `${p.percent}%` }} />
                          </div>
                        </div>

                        <div className="p-1 rounded-full bg-slate-900 border border-white/5 text-slate-400">
                          {isExpanded ? <ChevronDown className="w-4 h-4 text-white" /> : <ChevronRight className="w-4 h-4" />}
                        </div>
                      </button>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: "auto" }}
                            exit={{ height: 0 }}
                            className="overflow-hidden bg-[#100722]/40 border-t border-white/5"
                          >
                            <div className="p-5 text-xs text-slate-300 leading-relaxed font-serif space-y-3">
                              <p>{desc}</p>
                              
                              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-[#b45309]/10 text-slate-400 italic">
                                <span className="font-bold text-[#eedcd9] block not-italic mb-1">
                                  {lang === 'en' ? "Astrological Cohesion Tip" : "ज्योतिषीय सामंजस्य सुझाव"}
                                </span>
                                {p.percent === 100 
                                  ? (lang === 'en' ? "Perfect energetic frequency resonance. Keep aligning through shared passions." : "उत्कृष्ट ऊर्जा आवृत्ति अनुनाद। साझा रुचियों के माध्यम से जुड़ें रहें।")
                                  : (lang === 'en' ? "Minor variance noted. Neutralized through daily active validation and understanding." : "मामूली भिन्नता दर्ज की गई। दैनिक वार्तालाप और आपसी समझ द्वारा हल किया जा सकता है।")}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center text-slate-500">
                {lang === 'en' ? "Detailed synastry parameters are loading..." : "विस्तृत संबंध मापदंड लोड हो रहे हैं..."}
              </div>
            )}

            {/* 11. GREEN FLAGS & WATCH AREAS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              
              {/* Green Flags column */}
              <div className="rounded-3xl bg-[#091a14]/60 p-6 md:p-8 border border-emerald-500/10 space-y-4">
                <h4 className="text-base font-bold font-serif text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  {lang === 'en' ? "Green Flags" : "सकारात्मक पहलू (ग्रीन फ्लैग)"}
                </h4>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                    <span><strong>{lang === 'en' ? "Deep Respect" : "गहरा सम्मान"}:</strong> {lang === 'en' ? "Exceptional temperamental alignment means you intuitively honor each other's lifestyle choices." : "असाधारण स्वभाविक संरेखण का अर्थ है कि आप सहज रूप से एक-दूसरे के जीवन शैली के निर्णयों का सम्मान करते हैं।"}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                    <span><strong>{lang === 'en' ? "Emotional Bedrock" : "भावनात्मक आधारशिला"}:</strong> {lang === 'en' ? "High Bhakoot score provides immense safety during hard life phases." : "उच्च भकूट स्कोर कठिन जीवन चरणों के दौरान अत्यधिक सुरक्षा प्रदान करता है।"}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                    <span><strong>{lang === 'en' ? "Intellectual Consensus" : "बौद्धिक सहमति"}:</strong> {lang === 'en' ? "Mercury rulers spark dynamic, satisfying debates with zero ego issues." : "बुध ग्रह अनुकूलता बिना किसी अहंकार के गतिशील, संतोषजनक बातचीत को जन्म देती है।"}</span>
                  </li>
                </ul>
              </div>

              {/* Watch Areas column */}
              <div className="rounded-3xl bg-[#1d0e09]/60 p-6 md:p-8 border border-orange-500/10 space-y-4">
                <h4 className="text-base font-bold font-serif text-orange-300 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-orange-400" />
                  {lang === 'en' ? "Areas to Monitor" : "सचेत रहने वाले क्षेत्र (वॉच एरिया)"}
                </h4>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-orange-400 shrink-0 mt-1" />
                    <span><strong>{lang === 'en' ? "Genetic/Nadi Dosha" : "जैविक/नाड़ी असंतुलन"}:</strong> {lang === 'en' ? "Adi Nadi friction requires conscious biological/health alignment." : "समान आदि नाड़ी के घर्षण के लिए सचेत जैविक/स्वास्थ्य संरेखण की आवश्यकता होती है।"}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-orange-400 shrink-0 mt-1" />
                    <span><strong>{lang === 'en' ? "Communication Gaps" : "बातचीत का अभाव"}:</strong> {lang === 'en' ? "Sudden intense planetary transits can trigger temporary defensive silences." : "अचानक होने वाले ग्रहीय गोचर अस्थायी रूप से बातचीत को रोक सकते हैं।"}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-orange-400 shrink-0 mt-1" />
                    <span><strong>{lang === 'en' ? "Over-Analysis" : "अति-विश्लेषण"}:</strong> {lang === 'en' ? "Tendency to over-dissect partner's shifting expressions." : "साथी के बदलते भावों का अत्यधिक सूक्ष्म विश्लेषण करने की प्रवृत्ति।"}</span>
                  </li>
                </ul>
              </div>

            </div>

          </div>
        )}

        {/* VIEW 3: PLANETARY CONNECTIONS */}
        {activeTab === 'planetary' && (
          <div className="space-y-8 animate-fade-in text-left">
            
            <div className="space-y-2">
              <h3 className="text-xl font-bold font-serif text-[#eedcd9] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                {t.planetConnections}
              </h3>
              <p className="text-xs text-slate-400">
                {lang === 'en' 
                  ? "Analyze deep planetary alignments that dictate attraction, trust, and structural destiny."
                  : "आकर्षण, विश्वास और संरचनात्मक भाग्य को निर्देशित करने वाले गहरे ग्रहीय संरेखण का विश्लेषण करें।"}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Card 1 */}
              <div className="rounded-3xl bg-slate-950/40 p-6 border border-white/5 space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">☀️</span>
                    <span className="text-slate-400 text-xs">↔</span>
                    <span className="text-2xl">🌙</span>
                  </div>
                  <span className="text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {lang === 'en' ? "Excellent Sync" : "उत्कृष्ट संरेखण"}
                  </span>
                </div>
                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-base text-[#eedcd9]">
                    {lang === 'en' ? "Sun & Moon: Core Soul Resonance" : "सूर्य और चंद्रमा: मुख्य आत्मा अनुनाद"}
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-serif">
                    {lang === 'en' 
                      ? "The masculine soul-force (Sun) matches smoothly with the feminine lunar emotional engine. This provides unshakeable friendship and deep intuitive mutual respect."
                      : "सूर्य और चंद्रमा की अनुकूलता मन और आत्मा के सुंदर मिलन को दर्शाती है। यह अटूट मित्रता और गहरे सहज आपसी सम्मान प्रदान करता है।"}
                  </p>
                </div>
              </div>

              {/* Card 2 */}
              <div className="rounded-3xl bg-slate-950/40 p-6 border border-white/5 space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">♀️</span>
                    <span className="text-slate-400 text-xs">↔</span>
                    <span className="text-2xl">♂️</span>
                  </div>
                  <span className="text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    {lang === 'en' ? "High Passion" : "उच्च आकर्षण"}
                  </span>
                </div>
                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-base text-[#eedcd9]">
                    {lang === 'en' ? "Venus & Mars: Magnetic Affinity" : "शुक्र और मंगल: चुंबकीय आकर्षण"}
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-serif">
                    {lang === 'en' 
                      ? "The intense artistic love force (Venus) sparks vibrantly with the physical authority of Mars. Physical chemistry, laughter, and high attraction are exceptionally prominent."
                      : "प्रेम के कारक शुक्र और ऊर्जा के कारक मंगल का मिलन शारीरिक आकर्षण, आपसी चंचलता, और गहरे प्रेम संबंध को बढ़ावा देता है।"}
                  </p>
                </div>
              </div>

              {/* Card 3 */}
              <div className="rounded-3xl bg-slate-950/40 p-6 border border-white/5 space-y-4 col-span-1 md:col-span-2">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🪐</span>
                    <span className="text-slate-400 text-xs">↔</span>
                    <span className="text-2xl">🪐</span>
                  </div>
                  <span className="text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    {lang === 'en' ? "Patience Advised" : "धैर्य की सलाह"}
                  </span>
                </div>
                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-base text-[#eedcd9]">
                    {lang === 'en' ? "Saturn Gaze: Lifetime Longevity bedrock" : "शनि दृष्टि: आजीवन दीर्घायु आधारशिला"}
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-serif">
                    {lang === 'en' 
                      ? "Saturn's presence requires structured patience and healthy, supportive boundary management during heavy global life transitions. This slow, loyal energy ensures your partnership stays strong over decades, outlasting superficial crushes."
                      : "शनि देव की स्थिति गंभीर जीवन परिवर्तनों के दौरान अनुशासित धैर्य और स्वस्थ सीमाओं की मांग करती है। यह वफादार ऊर्जा सुनिश्चित करती है कि आपकी साझेदारी दशकों तक अटूट बनी रहे।"}
                  </p>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* VIEW 4: REMEDIES & SUMMARY */}
        {activeTab === 'remedies' && (
          <div className="space-y-10 animate-fade-in text-left">
            
            {/* 7. RELATIONSHIP STRENGTHS */}
            <div className="space-y-4">
              <h4 className="text-lg font-bold font-serif text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                {t.strengths}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {strengthsList.map((st, idx) => (
                  <div key={idx} className="bg-[#091a14]/40 p-5 rounded-2xl border border-emerald-500/10 space-y-2">
                    <h5 className="font-bold text-sm text-emerald-200">{st.title}</h5>
                    <p className="text-xs text-slate-300 leading-relaxed font-serif">{st.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 8. CHALLENGES */}
            <div className="space-y-4">
              <h4 className="text-lg font-bold font-serif text-orange-300 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-orange-400" />
                {t.challenges}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {challengesList.map((ch, idx) => (
                  <div key={idx} className="bg-[#1d0e09]/40 p-5 rounded-2xl border border-orange-500/10 space-y-3">
                    <div className="space-y-1">
                      <h5 className="font-bold text-sm text-orange-200">{ch.title}</h5>
                      <p className="text-xs text-slate-300 leading-relaxed font-serif">{ch.desc}</p>
                    </div>
                    <div className="pt-2 border-t border-orange-500/15 text-[11px] text-orange-300 italic">
                      <strong className="not-italic text-[#eedcd9] font-bold block mb-0.5">
                        {lang === 'en' ? "Astrological Suggestion:" : "ज्योतिषीय सुझाव:"}
                      </strong>
                      "{ch.remedy}"
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 9. PERSONALIZED RECOMMENDATIONS */}
            <div className="space-y-4">
              <h4 className="text-lg font-bold font-serif text-[#eedcd9] flex items-center gap-2">
                <Gem className="w-5 h-5 text-amber-500" />
                {t.recs}
              </h4>
              <div className="grid grid-cols-1 gap-4">
                {recommendations.map((rec, idx) => (
                  <div key={idx} className="flex gap-4 items-start bg-slate-950/40 p-5 rounded-2xl border border-white/5">
                    <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20 shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="space-y-1">
                      <h5 className="font-serif font-bold text-sm text-white">{rec.title}</h5>
                      <p className="text-xs text-slate-300 leading-relaxed font-serif">{rec.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 12. FINAL RELATIONSHIP SUMMARY */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2d0f3a] via-[#100722] to-slate-950 p-6 md:p-8 border border-purple-500/20">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-[40px] pointer-events-none"></div>
              
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-500 animate-pulse" />
                  <h4 className="text-lg font-serif font-bold text-[#eedcd9]">{t.summaryCardTitle}</h4>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="p-4 rounded-xl bg-slate-950/50 border border-white/5">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">{t.rating}</span>
                    <span className="text-sm font-serif font-bold text-amber-400 mt-1 block">A+ Outstanding</span>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/50 border border-white/5">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">{t.potential}</span>
                    <span className="text-sm font-serif font-bold text-emerald-400 mt-1 block">Lifetime Bond</span>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/50 border border-white/5">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">{t.bestQualities}</span>
                    <span className="text-sm font-serif font-bold text-rose-400 mt-1 block">Emotional Synastry</span>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/50 border border-white/5">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">{t.growthOpp}</span>
                    <span className="text-sm font-serif font-bold text-sky-400 mt-1 block">Bio-Energy (Nadi)</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 space-y-2">
                  <h5 className="font-serif font-bold text-xs uppercase tracking-wider text-amber-500/80">{t.finalAdvice}</h5>
                  <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-serif text-justify">
                    {lang === 'en' 
                      ? "Your partnership is backed by robust ancient Vedic alignments, scoring exceptionally high on emotional and psychological channels. By dedicating mindful effort to biological calibration (Nadi remedies) and maintaining clear, screen-free dialogue, your souls will navigate life transitions with immense elegance and satisfying unity."
                      : "आपकी साझेदारी को मजबूत प्राचीन वैदिक संरेखण का समर्थन प्राप्त है, जो भावनात्मक और मनोवैज्ञानिक चैनलों पर असाधारण रूप से उच्च स्कोर करती है। जैविक संतुलन (नाड़ी उपचार) के प्रति सचेत प्रयास समर्पित करके और स्पष्ट बातचीत बनाए रखकर, आप जीवन के सभी उतार-चढ़ाव को अत्यंत सहजता और संतुष्टि के साथ पार कर लेंगे।"}
                  </p>
                </div>
              </div>
            </div>

          </div>
        )}
          </>
        )}

        {/* Existing AI text support (rendered securely at bottom to retain exact content structure) */}
        <div className="pt-10 border-t border-white/5 text-slate-500 text-[11px] font-serif leading-relaxed text-left space-y-4">
          <p className="uppercase tracking-widest text-[9px] font-black text-amber-500/60">{lang === 'en' ? "Full Astrological Text Reference" : "पूर्ण ज्योतिषीय संदर्भ पाठ"}</p>
          
          {renderedSections.map((section, sIdx) => (
            <div key={sIdx} className="space-y-1">
              <span className="font-bold text-slate-400 block">{section.heading}</span>
              {section.paragraphs.map((pText, pIdx) => (
                <p key={pIdx} className="text-justify line-clamp-3 hover:line-clamp-none transition-all duration-300 cursor-pointer">{pText}</p>
              ))}
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};
