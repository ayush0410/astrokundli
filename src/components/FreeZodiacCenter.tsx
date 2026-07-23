import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Heart, 
  Users, 
  MessageSquare, 
  ShieldCheck, 
  Compass, 
  TrendingUp, 
  AlertTriangle, 
  Check, 
  ArrowRight, 
  ArrowLeft,
  Activity,
  UserCheck,
  Star,
  BookOpen,
  X,
  ChevronDown
} from 'lucide-react';
import { 
  calculateCompatibility, 
  getBestMatches, 
  zodiacList, 
  zodiacSigns,
  CompatibilityResult,
  MatchmakingResult
} from '../lib/zodiacCompatibility';
import Markdown from 'react-markdown';

// Premium Consistent Vector Zodiac Icon Component
export function ZodiacIcon({ sign, className = "w-6 h-6" }: { sign: string; className?: string }) {
  const normSign = sign ? sign.trim().toLowerCase() : '';
  
  let paths = null;
  
  switch(normSign) {
    case 'aries':
      paths = (
        <>
          <path d="M 3,7 C 3,4 7,4 10,8 C 11,9 12,11 12,13 L 12,21" />
          <path d="M 21,7 C 21,4 17,4 14,8 C 13,9 12,11 12,13" />
        </>
      );
      break;
    case 'taurus':
      paths = (
        <>
          <circle cx="12" cy="14" r="5" />
          <path d="M 6,6 C 8,11 16,11 18,6" />
        </>
      );
      break;
    case 'gemini':
      paths = (
        <>
          <path d="M 4,4 C 8,6 16,6 20,4" />
          <path d="M 4,20 C 8,18 16,18 20,20" />
          <path d="M 9,5 L 9,19" />
          <path d="M 15,5 L 15,19" />
        </>
      );
      break;
    case 'cancer':
      paths = (
        <>
          <circle cx="8" cy="8" r="3" />
          <circle cx="16" cy="16" r="3" />
          <path d="M 11,8 C 16,8 19,11 19,16" />
          <path d="M 13,16 C 8,16 5,13 5,8" />
        </>
      );
      break;
    case 'leo':
      paths = (
        <>
          <circle cx="7" cy="15" r="3" />
          <path d="M 10,15 C 10,9 15,6 18,9 C 20,11 18,15 15,15 C 13,15 13,21 17,21" />
        </>
      );
      break;
    case 'virgo':
      paths = (
        <>
          <path d="M 4,8 V 17" />
          <path d="M 4,10 C 5,7 7,7 8,10 V 17" />
          <path d="M 8,10 C 9,7 11,7 12,10 V 17" />
          <path d="M 12,10 C 13,7 15,7 16,10 V 15 C 16,18 18,19 19,16 C 20,13 18,12 16,15 V 21" />
        </>
      );
      break;
    case 'libra':
      paths = (
        <>
          <path d="M 4,19 H 20" />
          <path d="M 4,14 H 8 C 8,10 10,8 12,8 C 14,8 16,10 16,14 H 20" />
        </>
      );
      break;
    case 'scorpio':
      paths = (
        <>
          <path d="M 4,7 V 16" />
          <path d="M 4,10 C 5,7 7,7 8,10 V 16" />
          <path d="M 8,10 C 9,7 11,7 12,10 V 16" />
          <path d="M 12,10 C 13,7 16,8 16,12 V 17 C 16,19 18,20 20,20 L 21,16" />
          <path d="M 18,17 L 21,16 L 21,19" />
        </>
      );
      break;
    case 'sagittarius':
      paths = (
        <>
          <path d="M 4,20 L 20,4" />
          <path d="M 13,4 H 20 V 11" />
          <path d="M 9,15 L 13,19" />
        </>
      );
      break;
    case 'capricorn':
      paths = (
        <>
          <path d="M 4,7 V 14 C 4,17 7,19 10,16 C 12,14 12,10 14,8 C 16,6 19,7 19,10 C 19,13 16,15 14,15 C 12,15 11,18 13,20 C 15,22 19,21 19,18" />
        </>
      );
      break;
    case 'aquarius':
      paths = (
        <>
          <path d="M 3,9 L 6,6 L 9,9 L 12,6 L 15,9 L 18,6 L 21,9" />
          <path d="M 3,16 L 6,13 L 9,16 L 12,13 L 15,16 L 18,13 L 21,16" />
        </>
      );
      break;
    case 'pisces':
      paths = (
        <>
          <path d="M 6,4 C 9,8 9,16 6,20" />
          <path d="M 18,4 C 15,8 15,16 18,20" />
          <path d="M 5,12 H 19" />
        </>
      );
      break;
    default:
      return <span className={className}>✨</span>;
  }
  
  return (
    <svg 
      viewBox="0 0 24 24" 
      className={className} 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      {paths}
    </svg>
  );
}

// Translation Map
const tMap = {
  en: {
    title: "Find Your Perfect Match",
    sub: "Explore zodiac compatibility, discover your ideal partner, or analyze a relationship with detailed Kundli matching",
    tabComp: "Compatibility Checker",
    tabMatch: "Find Your Best Match",
    yourSign: "Your Zodiac Sign",
    partnerSign: "Partner's Zodiac Sign",
    checkBtn: "Check Compatibility",
    matchBtn: "Find My Best Matches",
    overallComp: "Compatibility Score",
    individualScores: "Individual Relationship Dimensions",
    strengths: "Strengths & Harmonious Anchors",
    challenges: "Key Challenges & Conflict Areas",
    aiTitle: "Astrological Explanation",
    aiLoading: "Consulting our Vedic neural engine to synthesize detailed insights...",
    ctaTitleComp: "Want an accurate, comprehensive astronomical match?",
    ctaDescComp: "This complimentary checker analyzes solar alignment. Premium horoscope matching requires matching complete charts (date, time, and exact place of birth) across all 36 gunas (Astagoota matching).",
    ctaBtnComp: "Check Birth Chart Compatibility",
    ctaTitleMatch: "Looking for an absolute soul connection?",
    ctaDescMatch: "Unlock our premium, masterfully drafted Horoscope Compatibility Analysis to deeply explore individual planetary alignments, planetary remedies, and long-term marital success pathways.",
    ctaBtnMatch: "Get Full Premium Compatibility Report",
    bestMatch: "Ultimate Soul Match (5/5 Stars)",
    excellentMatch: "Excellent Complement (4/5 Stars)",
    goodMatch: "Stable & Harmonious (3/5 Stars)",
    challengingMatch: "Growth Connection (2/5 Stars)",
    difficultMatch: "Complex Union (1/5 Stars)",
    bestMatchesTitle: "Your Astrological Compatibility Spectrum",
    selectPlaceholder: "Select Sign",
    love: "Love ❤️",
    friendship: "Friendship 🤝",
    marriage: "Marriage 💍",
    communication: "Communication 💬",
    trust: "Trust 🤝",
    emotional: "Emotional Connection ❤️"
  },
  hi: {
    title: "अपनी सही जोड़ी खोजें",
    sub: "राशि अनुकूलता का पता लगाएं, अपने आदर्श साथी की खोज करें, या विस्तृत कुंडली मिलान के साथ संबंध का विश्लेषण करें",
    tabComp: "अनुकूलता चेकर",
    tabMatch: "अपनी सर्वश्रेष्ठ जोड़ी खोजें",
    yourSign: "आपकी राशि",
    partnerSign: "साथी की राशि",
    checkBtn: "अनुकूलता की जांच करें",
    matchBtn: "सर्वश्रेष्ठ जोड़ियां खोजें",
    overallComp: "अनुकूलता स्कोर",
    individualScores: "व्यक्तिगत संबंध आयाम",
    strengths: "सकारात्मक पहलू और ताकत",
    challenges: "चुनौतियां और सावधानी बिंदु",
    aiTitle: "ज्योतिषीय विश्लेषण",
    aiLoading: "विस्तृत अंतर्दृष्टि के लिए वैदिक गणना की जा रही है...",
    ctaTitleComp: "क्या आप एकदम सटीक ज्योतिषीय मिलान चाहते हैं?",
    ctaDescComp: "यह मुफ़्त चेकर केवल सामान्य सूर्य राशि का मिलान करता है। वास्तविक मिलान के लिए जन्म तिथि, समय और सटीक स्थान के आधार पर संपूर्ण अष्टकूट (36 गुणों का मिलान) आवश्यक है।",
    ctaBtnComp: "जन्म कुंडली मिलान जांचें",
    ctaTitleMatch: "क्या आप जीवनसाथी के साथ अटूट संबंध की तलाश में हैं?",
    ctaDescMatch: "व्यक्तिगत ग्रहों के योग, शांति उपायों और सुखी वैवाहिक जीवन के संपूर्ण विश्लेषण के लिए हमारी प्रीमियम अनुकूलता रिपोर्ट अनलॉक करें।",
    ctaBtnMatch: "प्रीमियम अनुकूलता रिपोर्ट प्राप्त करें",
    bestMatch: "सर्वश्रेष्ठ आत्मिक संबंध (5/5 सितारे)",
    excellentMatch: "उत्कृष्ट पूरक जोड़ी (4/5 सितारे)",
    goodMatch: "स्थिर और सौहार्दपूर्ण (3/5 सितारे)",
    challengingMatch: "सीखने और बढ़ने का संबंध (2/5 सितारे)",
    difficultMatch: "जटिल ग्रहीय मिलान (1/5 सितारे)",
    bestMatchesTitle: "आपकी ज्योतिषीय अनुकूलता का वर्गीकरण",
    selectPlaceholder: "राशि चुनें",
    love: "प्रेम ❤️",
    friendship: "मित्रता 🤝",
    marriage: "विवाह 💍",
    communication: "आपसी संवाद 💬",
    trust: "विश्वास 🤝",
    emotional: "भावनात्मक जुड़ाव ❤️"
  }
};

interface FreeZodiacCenterProps {
  lang: 'en' | 'hi';
  onCtaSelect: () => void;
  activeTab?: 'comp' | 'match';
  userLocation?: string;
}

export default function FreeZodiacCenter({ lang, onCtaSelect, activeTab: propActiveTab, userLocation }: FreeZodiacCenterProps) {
  const [activeTab, setActiveTab] = useState<'comp' | 'match'>('comp');
  const t = tMap[lang];

  useEffect(() => {
    if (propActiveTab) {
      setActiveTab(propActiveTab);
    }
  }, [propActiveTab]);

  // Feature 1 States
  const [sign1, setSign1] = useState<string>('');
  const [sign2, setSign2] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [compResult, setCompResult] = useState<CompatibilityResult | null>(null);
  const [aiText, setAiText] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [aiCache, setAiCache] = useState<Record<string, string>>({});
  const [isAnalyzingComp, setIsAnalyzingComp] = useState<boolean>(false);
  const [analysisStep, setAnalysisStep] = useState<string>('');
  const [showDetailedAi, setShowDetailedAi] = useState<boolean>(false);

  // Feature 2 States
  const [selectedUserSign, setSelectedUserSign] = useState<string>('Aries');
  const [userSign, setUserSign] = useState<string>('Aries');
  const [matchResult, setMatchResult] = useState<MatchmakingResult | null>(null);
  const [matchAiText, setMatchAiText] = useState<string>('');
  const [isMatchAiLoading, setIsMatchAiLoading] = useState<boolean>(false);
  const [matchAiCache, setMatchAiCache] = useState<Record<string, string>>({});
  const [showMatchResult, setShowMatchResult] = useState<boolean>(false);
  const [isAnalyzingMatch, setIsAnalyzingMatch] = useState<boolean>(false);
  const [matchAnalysisStep, setMatchAnalysisStep] = useState<string>('');
  const [showDetailedMatchAi, setShowDetailedMatchAi] = useState<boolean>(false);

  // Zodiac Finder Popup States
  const [isZodiacModalOpen, setIsZodiacModalOpen] = useState<boolean>(false);
  const [birthDay, setBirthDay] = useState<number>(1);
  const [birthMonth, setBirthMonth] = useState<number>(3); // default March
  const [calculatedZodiac, setCalculatedZodiac] = useState<{ sign: string; symbol: string } | null>(null);
  const [applyToField, setApplyToField] = useState<'sign1' | 'sign2' | 'selectedUserSign' | null>(null);
  const [openDropdown, setOpenDropdown] = useState<'sign1' | 'sign2' | 'selectedUserSign' | null>(null);

  const getZodiacFromDate = (day: number, month: number): { sign: string; symbol: string } => {
    if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return { sign: 'Aries', symbol: '♈' };
    if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return { sign: 'Taurus', symbol: '♉' };
    if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return { sign: 'Gemini', symbol: '♊' };
    if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return { sign: 'Cancer', symbol: '♋' };
    if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return { sign: 'Leo', symbol: '♌' };
    if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return { sign: 'Virgo', symbol: '♍' };
    if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return { sign: 'Libra', symbol: '♎' };
    if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return { sign: 'Scorpio', symbol: '♏' };
    if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return { sign: 'Sagittarius', symbol: '♐' };
    if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return { sign: 'Capricorn', symbol: '♑' };
    if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return { sign: 'Aquarius', symbol: '♒' };
    if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return { sign: 'Pisces', symbol: '♓' };
    return { sign: 'Aries', symbol: '♈' };
  };

  const handleFindZodiac = (e: React.FormEvent) => {
    e.preventDefault();
    const result = getZodiacFromDate(birthDay, birthMonth);
    setCalculatedZodiac(result);
  };

  const handleApplyZodiac = () => {
    if (!calculatedZodiac) return;
    if (applyToField === 'sign1') {
      setSign1(calculatedZodiac.sign);
    } else if (applyToField === 'sign2') {
      setSign2(calculatedZodiac.sign);
    } else if (applyToField === 'selectedUserSign') {
      setSelectedUserSign(calculatedZodiac.sign);
    }
    setIsZodiacModalOpen(false);
    setCalculatedZodiac(null);
  };

  // Reset states when switching tabs
  useEffect(() => {
    // Reset compatibility state
    setSign1('');
    setSign2('');
    setCompResult(null);
    setIsAnalyzingComp(false);
    setFormError('');
    setShowDetailedAi(false);

    // Reset matchmaking state
    setSelectedUserSign('Aries');
    setUserSign('Aries');
    setMatchResult(null);
    setShowMatchResult(false);
    setIsAnalyzingMatch(false);
    setMatchAnalysisStep('');
    setShowDetailedMatchAi(false);
  }, [activeTab]);

  // Initial calculations
  useEffect(() => {
    // Only calculate best matches on mount. Compatibility results remain hidden until explicit user selection & submit.
  }, []);

  // Handle Feature 1 Compatibility click
  const handleCalculateComp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!sign1 || !sign2) {
      setFormError(lang === 'en' ? "Please select both zodiac signs to check compatibility." : "कृपया अनुकूलता जांचने के लिए दोनों राशियों का चयन करें।");
      return;
    }
    setFormError('');
    setShowDetailedAi(false);

    setIsAnalyzingComp(true);
    setCompResult(null);
    setAiText('');

    const result = calculateCompatibility(sign1, sign2);

    // Fetch astrological explanation immediately in parallel with calculation animation
    const cacheKey = `${sign1}-${sign2}`;
    if (aiCache[cacheKey]) {
      setAiText(aiCache[cacheKey]);
      setIsAiLoading(false);
    } else {
      setIsAiLoading(true);
      fetch('/api/zodiac/compatibility-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sign1,
          sign2,
          prompt: result.summaryPrompt,
          location: userLocation
        })
      })
      .then(res => res.json())
      .then(data => {
        if (data.text) {
          setAiText(data.text);
          setAiCache(prev => ({ ...prev, [cacheKey]: data.text }));
        } else {
          setAiText(lang === 'en' ? "Please try again later. Traditional matching rules indicate strong resonance!" : "कृपया बाद में पुनः प्रयास करें।");
        }
        setIsAiLoading(false);
      })
      .catch(err => {
        console.error(err);
        setAiText(lang === 'en' ? "An error occurred fetching detailed insights, but our celestial numbers show a strong alignment." : "त्रुटि उत्पन्न हुई, लेकिन ग्रहीय गणना मजबूत संबंध दिखाती है।");
        setIsAiLoading(false);
      });
    }

    const steps = [
      lang === 'en' ? "Consulting celestial ephemeris..." : "पंचांग गणना की जा रही है...",
      lang === 'en' ? "Analyzing elemental & modality alignments..." : "तत्वों और राशि स्वामियों का मिलान किया जा रहा है...",
      lang === 'en' ? "Synthesizing compatibility score..." : "अनुकूलता स्कोर का मिलान किया जा रहा है..."
    ];

    setAnalysisStep(steps[0]);
    await new Promise((resolve) => {
      setTimeout(() => {
        setAnalysisStep(steps[1]);
        setTimeout(() => {
          setAnalysisStep(steps[2]);
          setTimeout(resolve, 800);
        }, 800);
      }, 800);
    });

    setIsAnalyzingComp(false);
    setCompResult(result);
  };

  // Handle Feature 2 Matches calculation
  const handleCalculateMatches = async (activeSign: string) => {
    setUserSign(activeSign);
    const result = getBestMatches(activeSign);
    setMatchResult(result);
    setMatchAiText('');

    const cacheKey = activeSign;
    if (matchAiCache[cacheKey]) {
      setMatchAiText(matchAiCache[cacheKey]);
      return;
    }

    setIsMatchAiLoading(true);
    try {
      const response = await fetch('/api/zodiac/match-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sign: activeSign, location: userLocation })
      });
      const data = await response.json();
      if (data.text) {
        setMatchAiText(data.text);
        setMatchAiCache(prev => ({ ...prev, [cacheKey]: data.text }));
      } else {
        setMatchAiText(lang === 'en' ? "Failed to generate AI summary. Your elemental charts are ready!" : "AI विश्लेषण विफल रहा।");
      }
    } catch (err) {
      console.error(err);
      setMatchAiText(lang === 'en' ? "Celestial database momentarily disconnected. Enjoy your matches summary!" : "ग्रहीय डेटाबेस कुछ समय के लिए डिस्कनेक्ट हो गया है।");
    } finally {
      setIsMatchAiLoading(false);
    }
  };

  // Handle Feature 2 Matches submit
  const handleCalculateMatchesSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsAnalyzingMatch(true);
    setShowMatchResult(false);
    setShowDetailedMatchAi(false);

    const steps = [
      lang === 'en' ? "Synthesizing planetary affinities..." : "ग्रहों के संबंधों का संश्लेषण किया जा रहा है...",
      lang === 'en' ? "Evaluating elemental spectrum..." : "तत्वीय वर्गीकरण का मूल्यांकन किया जा रहा है...",
      lang === 'en' ? "Generating complete matchmaking report..." : "पूर्ण मिलान रिपोर्ट तैयार की जा रही है..."
    ];

    setMatchAnalysisStep(steps[0]);
    await new Promise((resolve) => {
      setTimeout(() => {
        setMatchAnalysisStep(steps[1]);
        setTimeout(() => {
          setMatchAnalysisStep(steps[2]);
          setTimeout(resolve, 800);
        }, 800);
      }, 800);
    });

    setIsAnalyzingMatch(false);
    setShowMatchResult(true);
    await handleCalculateMatches(selectedUserSign);
  };

  return (
    <section id="free-features" className="py-24 px-6 bg-gradient-to-b from-[#0F172A] to-[#03010a] text-white border-t border-white/5 relative overflow-hidden">
      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Header Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-amber-500/10 rounded-full border border-amber-500/20 text-amber-400 font-extrabold uppercase tracking-widest text-[13px] sm:text-[11px] mb-4">
            <Sparkles className="w-3.5 h-3.5 animate-spin-slow" /> {lang === 'en' ? "Love & Compatibility" : "प्यार और अनुकूलता"}
          </div>
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-white drop-shadow-md mb-4">{t.title}</h2>
          <p className="text-slate-300 max-w-2xl mx-auto italic text-md md:text-lg leading-relaxed">
            {t.sub}
          </p>
        </div>

        {/* Custom Premium Tabs */}
        <div className="flex justify-center mb-12">
          <div className="bg-[#0a0724] p-1.5 rounded-full border border-white/10 shadow-inner flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('comp')}
              className={`px-6 py-3 rounded-full font-bold uppercase tracking-wider text-[14px] sm:text-[12px] transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'comp'
                  ? 'bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-white shadow-md shadow-amber-500/10'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${activeTab === 'comp' ? 'fill-current text-rose-400' : ''}`} />
              {t.tabComp}
            </button>
            <button
              onClick={() => setActiveTab('match')}
              className={`px-6 py-3 rounded-full font-bold uppercase tracking-wider text-[14px] sm:text-[12px] transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'match'
                  ? 'bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-white shadow-md shadow-amber-500/10'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              {t.tabMatch}
            </button>
          </div>
        </div>

        {/* Content Modules */}
        <AnimatePresence mode="wait">
          {activeTab === 'comp' ? (
            <motion.div
              key="compatibility-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              
              {!compResult && !isAnalyzingComp ? (
                /* 1. Zodiac Selection Form (Centered, Single-column) */
                <div className="max-w-xl mx-auto bg-[#0f0b34]/60 backdrop-blur-md p-8 rounded-[32px] border border-white/10 shadow-2xl shadow-indigo-950/40 flex flex-col gap-6">
                  <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                    <div className="p-2.5 bg-rose-500/10 rounded-xl text-rose-400">
                      <Heart className="w-5 h-5 fill-current" />
                    </div>
                    <div>
                      <h3 className="font-serif font-bold text-lg text-white">
                        {lang === 'en' ? "Select Signs" : "राशियाँ चुनें"}
                      </h3>
                      <p className="text-[14px] sm:text-[12px] text-amber-500 font-bold uppercase tracking-widest">Traditional Astrology Match</p>
                    </div>
                  </div>

                  <form onSubmit={handleCalculateComp} className="space-y-5">
                    <div className="space-y-2">
                      <label className="text-[13px] sm:text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        {t.yourSign}
                      </label>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setOpenDropdown(openDropdown === 'sign1' ? null : 'sign1')}
                          className="w-full bg-[#130f3a]/80 border border-white/10 rounded-3xl px-5 py-4 font-bold text-white hover:border-white/20 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 cursor-pointer transition-all duration-300 shadow-md flex items-center justify-between text-left relative z-10"
                        >
                          <span className={sign1 ? 'text-white' : 'text-slate-400'}>
                            {sign1 ? `${zodiacSigns[sign1].symbol} ${sign1}` : (t.selectPlaceholder || "Select Sign")}
                          </span>
                          <ChevronDown className={`w-4 h-4 text-amber-400 transition-transform duration-300 ${openDropdown === 'sign1' ? 'rotate-180' : ''}`} />
                        </button>

                        <AnimatePresence>
                          {openDropdown === 'sign1' && (
                            <>
                              <div className="fixed inset-0 z-40" onClick={() => setOpenDropdown(null)} />
                              <motion.div
                                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                                transition={{ duration: 0.2 }}
                                className="absolute left-0 right-0 mt-2 bg-[#120d3f] border border-white/10 rounded-[24px] max-h-60 overflow-y-auto z-50 shadow-2xl py-2.5 scrollbar-thin divide-y divide-white/5"
                              >
                                {zodiacList.map(sign => (
                                  <div
                                    key={sign}
                                    onClick={() => {
                                      setSign1(sign);
                                      setOpenDropdown(null);
                                      setFormError('');
                                    }}
                                    className={`px-4 py-3 mx-2 my-0.5 text-sm font-bold transition-all cursor-pointer flex items-center gap-2.5 rounded-xl hover:bg-amber-500/10 hover:text-amber-300 ${sign1 === sign ? 'text-amber-400 bg-white/5' : 'text-white'}`}
                                  >
                                    <span className="text-base text-amber-500/80">{zodiacSigns[sign].symbol}</span>
                                    <span>{sign}</span>
                                    {sign1 === sign && <Check className="w-3.5 h-3.5 text-amber-400 ml-auto" />}
                                  </div>
                                ))}
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[13px] sm:text-[11px] font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                        {t.partnerSign}
                      </label>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setOpenDropdown(openDropdown === 'sign2' ? null : 'sign2')}
                          className="w-full bg-[#130f3a]/80 border border-white/10 rounded-3xl px-5 py-4 font-bold text-white hover:border-white/20 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 cursor-pointer transition-all duration-300 shadow-md flex items-center justify-between text-left relative z-10"
                        >
                          <span className={sign2 ? 'text-white' : 'text-slate-400'}>
                            {sign2 ? `${zodiacSigns[sign2].symbol} ${sign2}` : (t.selectPlaceholder || "Select Sign")}
                          </span>
                          <ChevronDown className={`w-4 h-4 text-rose-400 transition-transform duration-300 ${openDropdown === 'sign2' ? 'rotate-180' : ''}`} />
                        </button>

                        <AnimatePresence>
                          {openDropdown === 'sign2' && (
                            <>
                              <div className="fixed inset-0 z-40" onClick={() => setOpenDropdown(null)} />
                              <motion.div
                                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                                transition={{ duration: 0.2 }}
                                className="absolute left-0 right-0 mt-2 bg-[#120d3f] border border-white/10 rounded-[24px] max-h-60 overflow-y-auto z-50 shadow-2xl py-2.5 scrollbar-thin divide-y divide-white/5"
                              >
                                {zodiacList.map(sign => (
                                  <div
                                    key={sign}
                                    onClick={() => {
                                      setSign2(sign);
                                      setOpenDropdown(null);
                                      setFormError('');
                                    }}
                                    className={`px-4 py-3 mx-2 my-0.5 text-sm font-bold transition-all cursor-pointer flex items-center gap-2.5 rounded-xl hover:bg-rose-500/10 hover:text-rose-300 ${sign2 === sign ? 'text-rose-400 bg-white/5' : 'text-white'}`}
                                  >
                                    <span className="text-base text-rose-500/80">{zodiacSigns[sign].symbol}</span>
                                    <span>{sign}</span>
                                    {sign2 === sign && <Check className="w-3.5 h-3.5 text-rose-400 ml-auto" />}
                                  </div>
                                ))}
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {formError && (
                      <p className="text-[13px] sm:text-[11px] text-rose-400 font-bold px-1">{formError}</p>
                    )}

                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white py-4 px-6 rounded-2xl font-extrabold uppercase tracking-widest text-[13px] sm:text-[11px] hover:from-amber-600 hover:to-orange-600 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md cursor-pointer mt-2 border border-amber-400/20"
                    >
                      {t.checkBtn} <Sparkles className="w-4 h-4 text-amber-200" />
                    </button>

                    <div className="text-center pt-2 border-t border-white/5 mt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setApplyToField('sign1');
                          setIsZodiacModalOpen(true);
                          setCalculatedZodiac(null);
                        }}
                        className="text-[13px] sm:text-[11px] font-bold text-amber-400 hover:text-amber-300 transition-colors underline cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {lang === 'en' ? "Don't know your Zodiac sign? Find out" : "अपनी राशि नहीं जानते? पता लगाएं"}
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                /* 2. Analysis & Results Section (Centered, Premium Width) */
                <div className="max-w-3xl mx-auto space-y-8 w-full">
                  
                  {isAnalyzingComp && (
                    <div className="bg-[#0f0b34]/60 backdrop-blur-md p-12 rounded-[32px] border border-white/10 shadow-2xl flex flex-col items-center justify-center min-h-[400px] text-center space-y-6">
                      <div className="relative w-24 h-24">
                        <div className="absolute inset-0 rounded-full border-4 border-amber-500/20 border-t-amber-500 animate-spin" />
                        <div className="absolute inset-2 rounded-full border-4 border-rose-500/10 border-b-rose-500 animate-spin-slow" />
                        <Heart className="absolute inset-0 m-auto w-8 h-8 text-rose-500 animate-pulse fill-rose-500/20" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-xl font-serif font-bold text-white">
                          {lang === 'en' ? "Analyzing Cosmic Compatibility" : "ब्रह्मांडीय अनुकूलता का विश्लेषण किया जा रहा है"}
                        </h3>
                        <p className="text-sm text-slate-300 animate-pulse font-medium">
                          {analysisStep}
                        </p>
                      </div>
                    </div>
                  )}

                  {compResult && !isAnalyzingComp && (() => {
                    const radiusValue = 54;
                    const circ = 2 * Math.PI * radiusValue;

                    return (
                      <div className="bg-[#0f0b34]/60 backdrop-blur-md p-8 md:p-10 rounded-[32px] border border-white/10 shadow-2xl shadow-indigo-950/40 space-y-8 text-white">
                        
                        {/* Upper Control Bar with reset button */}
                        <div className="flex flex-col sm:flex-row justify-between items-center sm:items-center gap-5 pb-5 border-b border-white/5 w-full">
                          <button
                            onClick={() => {
                              setCompResult(null);
                              setIsAnalyzingComp(false);
                            }}
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 rounded-xl font-bold text-[13px] sm:text-[11px] text-amber-200 hover:text-white hover:scale-105 transition-all cursor-pointer shadow-sm shrink-0"
                          >
                            <ArrowRight className="w-3.5 h-3.5 rotate-180 text-amber-500" />
                            {lang === 'en' ? "Change Signs" : "राशियाँ बदलें"}
                          </button>
                          
                          <div className="px-3.5 py-1.5 bg-rose-500/10 border border-rose-500/20 rounded-full text-[13px] sm:text-[11px] text-rose-300 font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                            {lang === 'en' ? "Astrological Affinity Report" : "ज्योतिषीय अनुकूलता रिपोर्ट"}
                          </div>
                        </div>

                        {/* Overall & Primary Grid */}
                        <div className="flex flex-col md:flex-row items-center gap-8 pb-8 border-b border-white/5">
                          
                          {/* Circular Progress Gauge and Compatibility Score Below */}
                          <div className="flex flex-col items-center shrink-0 bg-[#130f3a]/50 border border-white/5 p-5 rounded-[24px] shadow-sm">
                            <div className="relative w-28 h-28 flex items-center justify-center">
                              <svg className="w-full h-full transform -rotate-90">
                                <defs>
                                  <linearGradient id="highHarmonyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#34d399" />
                                    <stop offset="100%" stopColor="#06b6d4" />
                                  </linearGradient>
                                  <linearGradient id="averageSynergyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#38bdf8" />
                                    <stop offset="100%" stopColor="#6366f1" />
                                  </linearGradient>
                                  <linearGradient id="needsPatienceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#fbbf24" />
                                    <stop offset="100%" stopColor="#f97316" />
                                  </linearGradient>
                                </defs>
                                <circle
                                  cx="56"
                                  cy="56"
                                  r="48"
                                  className="text-white/5"
                                  strokeWidth="7"
                                  stroke="currentColor"
                                  fill="transparent"
                                />
                                <circle
                                  cx="56"
                                  cy="56"
                                  r="48"
                                  className="transition-all duration-1000 ease-out"
                                  strokeWidth="7"
                                  strokeDasharray={2 * Math.PI * 48}
                                  strokeDashoffset={(2 * Math.PI * 48) - (compResult.overallScore / 100) * (2 * Math.PI * 48)}
                                  strokeLinecap="round"
                                  stroke={`url(#${
                                    compResult.overallScore >= 80 ? 'highHarmonyGrad' 
                                    : compResult.overallScore >= 65 ? 'averageSynergyGrad' 
                                    : 'needsPatienceGrad'
                                  })`}
                                  fill="transparent"
                                />
                              </svg>
                              <div className="absolute text-center flex flex-col items-center">
                                <span className={`text-2xl font-sans font-black block leading-none ${
                                  compResult.overallScore >= 80 ? 'text-emerald-400' :
                                  compResult.overallScore >= 65 ? 'text-sky-400' :
                                  'text-amber-400'
                                }`}>
                                  {compResult.overallScore}%
                                </span>
                              </div>
                            </div>
                            <span className="text-[12px] sm:text-[11px] font-black uppercase tracking-widest text-slate-400 font-sans mt-3">
                              {t.overallComp}
                            </span>
                          </div>

                          {/* Title & Astrological Match Description */}
                          <div className="text-center md:text-left space-y-3 flex-1">
                            <div className="flex flex-wrap justify-center md:justify-start items-center gap-3">
                              <div className="flex items-center gap-1.5 bg-[#130f3a]/50 px-3 py-1.5 rounded-xl border border-white/5 text-white font-bold shadow-sm">
                                <ZodiacIcon sign={sign1} className="w-5 h-5 text-amber-400" />
                                <span>{sign1}</span>
                              </div>
                              <span className="text-slate-500 font-bold">+</span>
                              <div className="flex items-center gap-1.5 bg-[#130f3a]/50 px-3 py-1.5 rounded-xl border border-white/5 text-white font-bold shadow-sm">
                                <ZodiacIcon sign={sign2} className="w-5 h-5 text-rose-400" />
                                <span>{sign2}</span>
                              </div>
                              <span className={`px-2.5 py-1 rounded-lg font-extrabold text-[12px] sm:text-[10px] uppercase tracking-wider ${
                                compResult.overallScore >= 80 ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                                : compResult.overallScore >= 65 ? 'bg-sky-500/10 text-sky-300 border border-sky-500/20'
                                : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                              }`}>
                                {compResult.overallScore >= 80 ? (lang === 'en' ? "HIGH HARMONY" : "अति अनुकूल") 
                                : compResult.overallScore >= 65 ? (lang === 'en' ? "AVERAGE SYNERGY" : "सामान्य") 
                                : (lang === 'en' ? "NEEDS PATIENCE" : "धैर्य आवश्यक")}
                              </span>
                            </div>
                            <p className="text-white md:text-base leading-relaxed max-w-xl italic font-semibold text-[15px] sm:text-[14px]">
                              "{compResult.description}"
                            </p>
                            <p className="text-[12px] sm:text-[10.5px] text-slate-400 font-semibold tracking-wide">
                              * Based on traditional zodiac sign compatibility.
                            </p>
                          </div>
                        </div>

                        {/* Dimension Ratings Grid */}
                        <div className="space-y-4">
                          <h4 className="text-[13px] sm:text-[12px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <Activity className="w-3.5 h-3.5 text-rose-400" />
                            {t.individualScores}
                          </h4>
                          <div className="grid md:grid-cols-2 gap-4">
                            {[
                              { label: t.love, value: compResult.love, color: "bg-rose-500" },
                              { label: t.friendship, value: compResult.friendship, color: "bg-sky-500" },
                              { label: t.marriage, value: compResult.marriage, color: "bg-emerald-500" },
                              { label: t.communication, value: compResult.communication, color: "bg-amber-500" },
                              { label: t.trust, value: compResult.trust, color: "bg-purple-500" },
                              { label: t.emotional, value: compResult.emotionalConnection, color: "bg-pink-500" },
                            ].map((dim, idx) => (
                              <div key={idx} className="p-3.5 bg-[#130f3a]/40 rounded-2xl border border-white/5 shadow-inner">
                                <div className="flex justify-between items-center mb-1.5">
                                  <span className="text-[13px] sm:text-[11.5px] font-bold text-slate-300">{dim.label}</span>
                                  <span className="text-[13px] sm:text-[11.5px] font-black text-slate-100">{dim.value}%</span>
                                </div>
                                <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                                  <div className={`h-full ${dim.color}`} style={{ width: `${dim.value}%` }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* AI explanation segment */}
                        <div className="pt-6 border-t border-white/5 space-y-4">
                          <h4 className="text-[13px] sm:text-[12px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                            {t.aiTitle}
                          </h4>
                          
                          {!showDetailedAi ? (
                            <div className="text-center py-6 bg-amber-500/5 border border-amber-500/10 rounded-3xl">
                              <p className="text-[13px] sm:text-[11px] text-slate-300 mb-3 font-semibold px-4">
                                {lang === 'en' ? "Curious about the deeper planetary alignments behind this score?" : "क्या आप इस स्कोर के पीछे के गहरे ग्रहों के योगों के बारे में जानना चाहते हैं?"}
                              </p>
                              <button
                                onClick={() => setShowDetailedAi(true)}
                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-850 text-white font-bold uppercase tracking-wider text-[12px] sm:text-[10px] rounded-xl transition-all shadow-sm cursor-pointer border border-amber-500/30"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                {lang === 'en' ? "Read Astrological Explanation" : "ज्योतिषीय विवरण पढ़ें"}
                              </button>
                            </div>
                          ) : (
                            <AnimatePresence mode="wait">
                              {isAiLoading ? (
                                <motion.div 
                                  key="shimmer-loading"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  className="space-y-3"
                                >
                                  <div className="h-4 bg-white/5 rounded w-11/12 animate-pulse"></div>
                                  <div className="h-4 bg-white/5 rounded w-10/12 animate-pulse"></div>
                                  <div className="h-4 bg-white/5 rounded w-full animate-pulse"></div>
                                  <div className="h-4 bg-white/5 rounded w-9/12 animate-pulse"></div>
                                  <p className="text-[11px] text-slate-400 font-bold italic mt-4">{t.aiLoading}</p>
                                </motion.div>
                              ) : (
                                <motion.div 
                                  key="ai-text-content"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  className="max-w-none text-slate-250 font-medium leading-relaxed font-sans"
                                >
                                  {aiText ? (
                                    <div className="markdown-body text-xs md:text-sm text-slate-200 font-medium leading-relaxed space-y-3">
                                      <Markdown>{aiText}</Markdown>
                                    </div>
                                  ) : (
                                    <p className="text-xs italic text-slate-400 font-medium">Loading planetary explanation...</p>
                                  )}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          )}
                        </div>

                        {/* Premium Lead Generating CTA */}
                        <div className="p-6 rounded-[28px] bg-gradient-to-br from-[#130f3a]/80 to-[#0c082e] border border-amber-500/25 text-white space-y-4 shadow-2xl flex flex-col md:flex-row justify-between items-center gap-6">
                          <div className="space-y-2 max-w-xl text-center md:text-left">
                            <h5 className="font-serif font-bold text-lg text-amber-400">{t.ctaTitleComp}</h5>
                            <p className="text-xs text-slate-300 leading-relaxed font-sans">
                              {t.ctaDescComp}
                            </p>
                          </div>
                          <button
                            onClick={onCtaSelect}
                            className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white font-bold uppercase tracking-widest text-[11px] sm:text-[9px] px-6 py-4 rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all hover:scale-[1.03] shadow-md shrink-0 cursor-pointer border border-amber-400/25"
                          >
                            {t.ctaBtnComp} <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>

                      </div>
                    );
                  })()}
                </div>
              )}

            </motion.div>
          ) : (
            <motion.div
              key="best-matches-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              
              {/* Selector for Matchmaking */}
              {!showMatchResult && !isAnalyzingMatch && (
                <div className="bg-[#0f0b34]/60 backdrop-blur-md p-8 rounded-[32px] border border-white/10 shadow-2xl shadow-indigo-950/40 max-w-xl mx-auto space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-400">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-serif font-bold text-lg text-white">
                        {lang === 'en' ? "Select Your Sign" : "अपनी राशि चुनें"}
                      </h3>
                      <p className="text-[12px] sm:text-[10px] text-amber-500 font-bold uppercase tracking-wider">Dynamic Match Generator</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setOpenDropdown(openDropdown === 'selectedUserSign' ? null : 'selectedUserSign')}
                        className="w-full bg-[#130f3a]/80 border border-white/10 rounded-3xl px-5 py-4 font-bold text-white hover:border-white/20 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 cursor-pointer transition-all duration-300 shadow-md flex items-center justify-between text-left relative z-10"
                      >
                        <span className={selectedUserSign ? 'text-white' : 'text-slate-400'}>
                          {selectedUserSign ? `${zodiacSigns[selectedUserSign].symbol} ${selectedUserSign}` : (t.selectPlaceholder || "Select Sign")}
                        </span>
                        <ChevronDown className={`w-4 h-4 text-amber-400 transition-transform duration-300 ${openDropdown === 'selectedUserSign' ? 'rotate-180' : ''}`} />
                      </button>

                      <AnimatePresence>
                        {openDropdown === 'selectedUserSign' && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setOpenDropdown(null)} />
                            <motion.div
                              initial={{ opacity: 0, y: -8, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -8, scale: 0.95 }}
                              transition={{ duration: 0.2 }}
                              className="absolute left-0 right-0 mt-2 bg-[#120d3f] border border-white/10 rounded-[24px] max-h-60 overflow-y-auto z-50 shadow-2xl py-2.5 scrollbar-thin divide-y divide-white/5"
                            >
                              {zodiacList.map(sign => (
                                <div
                                  key={sign}
                                  onClick={() => {
                                    setSelectedUserSign(sign);
                                    setOpenDropdown(null);
                                  }}
                                  className={`px-4 py-3 mx-2 my-0.5 text-sm font-bold transition-all cursor-pointer flex items-center gap-2.5 rounded-xl hover:bg-amber-500/10 hover:text-amber-300 ${selectedUserSign === sign ? 'text-amber-400 bg-white/5' : 'text-white'}`}
                                >
                                  <span className="text-base text-amber-500/80">{zodiacSigns[sign].symbol}</span>
                                  <span>{sign}</span>
                                  {selectedUserSign === sign && <Check className="w-3.5 h-3.5 text-amber-400 ml-auto" />}
                                </div>
                              ))}
                            </motion.div>
                          </>
                        )}
                      </AnimatePresence>
                    </div>

                    <button
                      onClick={handleCalculateMatchesSubmit}
                      className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white font-extrabold uppercase tracking-widest text-xs py-4 px-6 rounded-2xl hover:from-amber-600 hover:to-orange-600 transition-all hover:scale-[1.02] shadow-md cursor-pointer border border-amber-400/20"
                    >
                      <Sparkles className="w-4 h-4 text-amber-200" />
                      {lang === 'en' ? "Find My Best Matches" : "सर्वश्रेष्ठ जोड़ियां खोजें"}
                    </button>

                    <div className="text-center pt-2 border-t border-white/5 mt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setApplyToField('selectedUserSign');
                          setIsZodiacModalOpen(true);
                          setCalculatedZodiac(null);
                        }}
                        className="text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors underline cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {lang === 'en' ? "Don't know your Zodiac sign? Find out" : "अपनी राशि नहीं जानते? पता लगाएं"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Loader during Match Analysis */}
              {isAnalyzingMatch && (
                <div className="max-w-md mx-auto text-center py-16 px-8 bg-gradient-to-b from-[#0f0b34]/85 to-[#0c082e] border border-white/10 rounded-[32px] shadow-2xl space-y-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-600"></div>
                  
                  {/* Subtle spinning star field pattern background */}
                  <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <svg className="w-full h-full animate-spin-slow text-amber-500/30" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2, 6" fill="none" />
                      <circle cx="50" cy="50" r="30" stroke="currentColor" strokeWidth="0.5" strokeDasharray="1, 4" fill="none" />
                      <circle cx="50" cy="50" r="20" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4, 8" fill="none" />
                    </svg>
                  </div>

                  <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
                    {/* Outer slow pulse ring */}
                    <div className="absolute inset-0 rounded-full border border-amber-500/20 animate-pulse scale-110"></div>
                    {/* Outer spinning ring */}
                    <div className="absolute inset-0 rounded-full border-2 border-dashed border-amber-500/40 animate-spin-slow"></div>
                    {/* Inner fast spinning gradient ring */}
                    <div className="absolute inset-1.5 rounded-full border-2 border-transparent border-t-amber-500 border-b-orange-500 animate-spin"></div>
                    {/* Inner glowing center */}
                    <div className="absolute inset-4 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400 shadow-inner">
                      <Sparkles className="w-6 h-6 animate-pulse" />
                    </div>
                  </div>
                  <div className="space-y-3 relative z-10">
                    <h4 className="font-serif font-bold text-xl text-white animate-pulse">
                      {lang === 'en' ? "Consulting Stars..." : "तारों से संपर्क..."}
                    </h4>
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-amber-500/10 rounded-full border border-amber-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                      <p className="text-xs font-bold text-amber-400 tracking-wide">{matchAnalysisStep}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Matchmaking cards spectrum & Profile details (shown only after submit) */}
              {showMatchResult && matchResult && (
                <div className="space-y-8">
                  
                  {/* Option to select different zodiac sign / reset */}
                  <div className="flex justify-between items-center flex-wrap gap-4 max-w-6xl mx-auto border-b border-white/5 pb-4 text-white">
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{zodiacSigns[userSign]?.symbol}</span>
                      <div>
                        <h4 className="font-serif font-black text-2xl text-white">
                          {lang === 'en' ? `Matches for ${userSign}` : `${userSign} के लिए मिलान`}
                        </h4>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
                          {lang === 'en' ? "Astrological Affinity Classification" : "ज्योतिषीय अनुकूलता वर्गीकरण"}
                        </p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => {
                        setShowMatchResult(false);
                        setShowDetailedMatchAi(false);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 rounded-xl font-bold text-xs text-amber-400 hover:text-amber-300 transition-all hover:scale-[1.02] cursor-pointer shadow-md"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      {lang === 'en' ? "Select Different Sign" : "अन्य राशि चुनें"}
                    </button>
                  </div>

                  <div className="grid lg:grid-cols-12 gap-8 items-start">
                    
                    {/* Spectrum of signs cards (lg:col-span-7) */}
                    <div className="lg:col-span-7 space-y-4">
                      <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-6">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
                        {t.bestMatchesTitle}
                      </h3>

                      {/* Best Match, Excellent, Good, Challenging, and Difficult matches all unified for a consistent look */}
                      {(() => {
                        const allMatches = [
                          {
                            item: matchResult.bestMatch,
                            label: t.bestMatch,
                            badgeStyle: "bg-amber-500/10 text-amber-300 border-amber-500/20",
                            iconBg: "bg-amber-500/10 border-amber-500/20 text-amber-400"
                          },
                          ...matchResult.excellentMatches.map(item => ({
                            item,
                            label: t.excellentMatch,
                            badgeStyle: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
                            iconBg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                          })),
                          ...matchResult.goodMatches.map(item => ({
                            item,
                            label: t.goodMatch,
                            badgeStyle: "bg-sky-500/10 text-sky-300 border-sky-500/20",
                            iconBg: "bg-sky-500/10 border-sky-500/20 text-sky-400"
                          })),
                          ...matchResult.challengingMatches.map(item => ({
                            item,
                            label: t.challengingMatch,
                            badgeStyle: "bg-purple-500/10 text-purple-300 border-purple-500/20",
                            iconBg: "bg-purple-500/10 border-purple-500/20 text-purple-400"
                          })),
                          {
                            item: matchResult.mostDifficultMatch,
                            label: t.difficultMatch,
                            badgeStyle: "bg-rose-500/10 text-rose-300 border-rose-500/20",
                            iconBg: "bg-rose-500/10 border-rose-500/20 text-rose-400"
                          }
                        ];

                        return allMatches.map((match, index) => {
                          const { item, label, badgeStyle, iconBg } = match;
                          return (
                            <div key={index} className="bg-[#0f0b34]/60 backdrop-blur-md p-5 md:p-6 rounded-3xl border border-white/10 shadow-2xl shadow-indigo-950/20 flex flex-col sm:flex-row gap-4 md:gap-5 items-start hover:shadow-indigo-950/40 hover:border-white/20 transition-all duration-300 text-white">
                              {/* Left icon wrapper: supports horizontal on mobile, vertical stacked on desktop */}
                              <div className="flex sm:flex-col items-center sm:items-start gap-4 sm:gap-0 shrink-0 w-full sm:w-auto">
                                <div className={`w-12 h-12 md:w-14 md:h-14 shrink-0 flex items-center justify-center rounded-2xl shadow-inner border ${iconBg}`}>
                                  <ZodiacIcon sign={item.sign} className="w-6 h-6 md:w-8 md:h-8" />
                                </div>
                                {/* Mobile-only sign info next to the icon */}
                                <div className="sm:hidden flex flex-col gap-1 flex-1">
                                  <span className="font-serif font-bold text-base text-white">{item.sign}</span>
                                  <div>
                                    <span className={`inline-block px-2 py-0.5 rounded-full font-bold text-[8px] uppercase tracking-wider ${badgeStyle}`}>
                                      {label}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Right description column */}
                              <div className="space-y-2 flex-1 w-full">
                                {/* Desktop/tablet header */}
                                <div className="hidden sm:flex flex-wrap items-center gap-2">
                                  <span className="font-serif font-extrabold text-lg text-white">{item.sign}</span>
                                  <span className={`px-2.5 py-0.5 rounded-full font-bold text-[8px] uppercase tracking-widest border ${badgeStyle}`}>
                                    {label}
                                  </span>
                                </div>
                                <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-sans">{item.explanation}</p>
                              </div>
                            </div>
                          );
                        });
                      })()}

                    </div>

                    {/* AI Matchmaking Profile (lg:col-span-5) */}
                    <div className="lg:col-span-5 space-y-6">
                      
                      {/* The detailed AI summary box */}
                      <div className="bg-[#0f0b34]/60 backdrop-blur-md p-8 rounded-[32px] border border-white/10 shadow-2xl shadow-indigo-950/40 space-y-6 text-white">
                        <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                          <div className="p-2 bg-amber-500/10 rounded-xl text-amber-400">
                            <BookOpen className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="font-serif font-bold text-base text-white">
                              {userSign} Matchmaking Profile
                            </h4>
                            <p className="text-[10px] text-amber-400 font-extrabold uppercase tracking-widest">Planetary Guidance Summary</p>
                          </div>
                        </div>

                        {!showDetailedMatchAi ? (
                          <div className="text-center py-6 px-4 bg-[#130f3a]/40 border border-white/5 rounded-2xl space-y-4">
                            <p className="text-xs text-slate-300 leading-relaxed font-sans">
                              {lang === 'en' 
                                ? "Reveal your comprehensive astrological matching profile, planetary remedies, and long-term union insights curated by our Vedic intelligence." 
                                : "अपनी विस्तृत ज्योतिषीय मिलान रिपोर्ट, ग्रह शांति उपाय और सुखी जीवन के मार्गदर्शन की संपूर्ण जानकारी प्राप्त करें।"}
                            </p>
                            <button
                              onClick={() => setShowDetailedMatchAi(true)}
                              className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white font-extrabold uppercase tracking-wider text-[10px] rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-md"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              {lang === 'en' ? "Reveal Matchmaking Profile" : "मिलान प्रोफ़ाइल प्रकट करें"}
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <AnimatePresence mode="wait">
                              {isMatchAiLoading ? (
                                <motion.div
                                  key="match-shimmer"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  className="space-y-3 animate-pulse"
                                >
                                  <div className="h-4 bg-white/5 rounded w-11/12"></div>
                                  <div className="h-4 bg-white/5 rounded w-10/12"></div>
                                  <div className="h-4 bg-white/5 rounded w-full"></div>
                                  <div className="h-4 bg-white/5 rounded w-9/12"></div>
                                  <p className="text-[11px] text-slate-400 italic mt-4">{t.aiLoading}</p>
                                </motion.div>
                              ) : (
                                <motion.div
                                  key="match-ai-content"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  className="max-w-none text-slate-200 leading-relaxed font-sans"
                                >
                                  {matchAiText ? (
                                    <div className="markdown-body text-xs md:text-sm leading-relaxed space-y-3 text-slate-250">
                                      <Markdown>{matchAiText}</Markdown>
                                    </div>
                                  ) : (
                                    <p className="text-xs italic text-slate-400">Loading partnership summary...</p>
                                  )}
                                </motion.div>
                              )}
                            </AnimatePresence>

                            <div className="flex justify-end pt-2 border-t border-white/5">
                              <button
                                onClick={() => setShowDetailedMatchAi(false)}
                                className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400 hover:text-amber-400 transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                {lang === 'en' ? "Hide Profile Details" : "विवरण छिपाएं"}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Call to Action panel */}
                      <div className="bg-gradient-to-br from-[#130f3a]/80 to-[#0c082e] text-white p-8 rounded-[32px] space-y-5 shadow-2xl border border-white/10">
                        <div className="space-y-2">
                          <span className="text-[9px] font-extrabold tracking-widest uppercase text-amber-400">Vedic Chart Matching</span>
                          <h4 className="font-serif font-bold text-lg text-white">{t.ctaTitleMatch}</h4>
                          <p className="text-xs text-slate-300 leading-relaxed font-sans">
                            {t.ctaDescMatch}
                          </p>
                        </div>
                        
                        <button
                          onClick={onCtaSelect}
                          className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white font-extrabold uppercase tracking-widest text-[9px] py-4 px-6 rounded-2xl hover:from-amber-600 hover:to-orange-600 transition-all hover:scale-[1.02] shadow-md cursor-pointer border border-amber-400/20"
                        >
                          {t.ctaBtnMatch} <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                    </div>

                  </div>
                </div>
              )}

            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Find Your Zodiac Sign Popup Modal */}
      <AnimatePresence>
        {isZodiacModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsZodiacModalOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[999] flex items-center justify-center p-4 cursor-pointer"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-gradient-to-b from-[#110c3b] to-[#050314] border border-white/10 rounded-[32px] p-6 sm:p-8 shadow-2xl relative overflow-hidden cursor-default space-y-6"
            >
              {/* Background Glow */}
              <div className="absolute top-0 right-0 w-36 h-36 bg-amber-500/10 rounded-full filter blur-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-36 h-36 bg-rose-500/10 rounded-full filter blur-2xl pointer-events-none" />

              {/* Close Button */}
              <button
                onClick={() => setIsZodiacModalOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer z-10"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Modal Header */}
              <div className="text-center space-y-2 relative z-10">
                <div className="mx-auto w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-2">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-xl sm:text-2xl font-serif font-black text-white">
                  {lang === 'en' ? "Find Your Zodiac Sign" : "अपनी राशि का पता लगाएं"}
                </h3>
                <p className="text-xs text-slate-300 max-w-xs mx-auto leading-relaxed">
                  {lang === 'en' 
                    ? "Select your birth month and day to discover your astrological sign instantly." 
                    : "तुरंत अपनी ज्योतिषीय राशि जानने के लिए अपने जन्म का महीना और दिन चुनें।"}
                </p>
              </div>

              {/* Form Input Section */}
              <form onSubmit={handleFindZodiac} className="space-y-5 relative z-10">
                <div className="grid grid-cols-2 gap-4">
                  {/* Month Selection */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                      {lang === 'en' ? "Month" : "महीना"}
                    </label>
                    <select
                      value={birthMonth}
                      onChange={(e) => setBirthMonth(parseInt(e.target.value, 10))}
                      className="w-full bg-[#130f3a] border border-white/10 rounded-2xl px-4 py-3.5 font-bold text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 cursor-pointer shadow-inner"
                    >
                      {[
                        { value: 1, label: lang === 'en' ? "January" : "जनवरी" },
                        { value: 2, label: lang === 'en' ? "February" : "फरवरी" },
                        { value: 3, label: lang === 'en' ? "March" : "मार्च" },
                        { value: 4, label: lang === 'en' ? "April" : "अप्रैल" },
                        { value: 5, label: lang === 'en' ? "May" : "मई" },
                        { value: 6, label: lang === 'en' ? "June" : "जून" },
                        { value: 7, label: lang === 'en' ? "July" : "जुलाई" },
                        { value: 8, label: lang === 'en' ? "August" : "अगस्त" },
                        { value: 9, label: lang === 'en' ? "September" : "सितंबर" },
                        { value: 10, label: lang === 'en' ? "October" : "अक्टूबर" },
                        { value: 11, label: lang === 'en' ? "November" : "नवंबर" },
                        { value: 12, label: lang === 'en' ? "December" : "दिसंबर" }
                      ].map((m) => (
                        <option key={m.value} value={m.value} className="bg-[#0c082e]">
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Day Selection */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                      {lang === 'en' ? "Day" : "दिन"}
                    </label>
                    <select
                      value={birthDay}
                      onChange={(e) => setBirthDay(parseInt(e.target.value, 10))}
                      className="w-full bg-[#130f3a] border border-white/10 rounded-2xl px-4 py-3.5 font-bold text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 cursor-pointer shadow-inner"
                    >
                      {Array.from(
                        { length: birthMonth === 2 ? 29 : [4, 6, 9, 11].includes(birthMonth) ? 30 : 31 },
                        (_, idx) => idx + 1
                      ).map((d) => (
                        <option key={d} value={d} className="bg-[#0c082e]">
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-extrabold uppercase tracking-widest text-xs rounded-2xl transition-all shadow-md hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                >
                  {lang === 'en' ? "Calculate Zodiac Sign" : "राशि की गणना करें"}
                </button>
              </form>

              {/* Result Animation Section */}
              <AnimatePresence mode="wait">
                {calculatedZodiac && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-5 rounded-2xl bg-white/5 border border-white/10 relative z-10 text-center space-y-4"
                  >
                    <div className="space-y-1">
                      <p className="text-[10px] font-extrabold text-amber-400 uppercase tracking-widest">
                        {lang === 'en' ? "Determined Sun Sign" : "निर्धारित सूर्य राशि"}
                      </p>
                      <h4 className="text-2xl font-serif font-black text-white flex items-center justify-center gap-2">
                        <span className="text-3xl">{calculatedZodiac.symbol}</span>
                        <span>{calculatedZodiac.sign}</span>
                      </h4>
                    </div>

                    {/* Apply Actions */}
                    <div className="grid gap-2 pt-2 border-t border-white/5">
                      {applyToField === 'selectedUserSign' ? (
                        <button
                          onClick={handleApplyZodiac}
                          className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black uppercase tracking-widest text-[10px] rounded-xl transition-all cursor-pointer"
                        >
                          {lang === 'en' ? "Use as My Sign" : "मेरी राशि के रूप में उपयोग करें"}
                        </button>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => {
                              setSign1(calculatedZodiac.sign);
                              setIsZodiacModalOpen(false);
                              setCalculatedZodiac(null);
                            }}
                            className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black uppercase tracking-widest text-[9px] rounded-xl transition-all cursor-pointer"
                          >
                            {lang === 'en' ? "Set as My Sign" : "मेरी राशि सेट करें"}
                          </button>
                          <button
                            onClick={() => {
                              setSign2(calculatedZodiac.sign);
                              setIsZodiacModalOpen(false);
                              setCalculatedZodiac(null);
                            }}
                            className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-black uppercase tracking-widest text-[9px] rounded-xl transition-all cursor-pointer border border-rose-500/20"
                          >
                            {lang === 'en' ? "Set Partner Sign" : "साथी की राशि सेट करें"}
                          </button>
                        </div>
                      )}

                      <button
                        onClick={() => {
                          setIsZodiacModalOpen(false);
                          setCalculatedZodiac(null);
                        }}
                        className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 hover:text-white pt-1 transition-colors cursor-pointer"
                      >
                        {lang === 'en' ? "Close" : "बंद करें"}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Adjust birthDay boundary when birthMonth changes */}
      {(() => {
        const daysMax = birthMonth === 2 ? 29 : [4, 6, 9, 11].includes(birthMonth) ? 30 : 31;
        if (birthDay > daysMax) {
          setBirthDay(daysMax);
        }
        return null;
      })()}
  </section>
);
}
