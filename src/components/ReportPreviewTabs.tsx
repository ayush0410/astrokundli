import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, FileText, Lock, ArrowRight, ShieldCheck, Compass, HeartHandshake, ShieldAlert, Award } from 'lucide-react';

interface ReportPreviewTabsProps {
  lang: 'en' | 'hi';
  onCtaClick: () => void;
}

export default function ReportPreviewTabs({ lang, onCtaClick }: ReportPreviewTabsProps) {
  const [activeTab, setActiveTab] = useState<'lagna' | 'dasha' | 'match' | 'remedy'>('lagna');

  const tabs = [
    {
      id: 'lagna',
      titleEn: '1. Lagna & Birth Chart',
      titleHi: '1. लग्न व जन्म चक्र',
      icon: Compass,
      descEn: 'Ascendant analysis & planetary degree placement in all 12 houses.',
      descHi: 'लग्न विश्लेषण और सभी 12 भावों में ग्रहों की डिग्री स्थिति।'
    },
    {
      id: 'dasha',
      titleEn: '2. Mahadasha Timeline',
      titleHi: '2. विंशोत्तरी महादशा समय-चक्र',
      icon: FileText,
      descEn: 'Year-by-year Vimshottari Dasha periods & life transition dates.',
      descHi: 'वर्ष-दर-वर्ष विंशोत्तरी दशा काल और जीवन परिवर्तन की तिथियां।'
    },
    {
      id: 'match',
      titleEn: '3. 36-Guna Match Matrix',
      titleHi: '3. 36-गुण मिलान तालिका',
      icon: HeartHandshake,
      descEn: 'Ashtakoot compatibility, Manglik Dosha, & Nadi Nadi analysis.',
      descHi: 'अष्टकूट मिलान, मांगलिक दोष विश्लेषण एवं नाड़ी दोष समाधान।'
    },
    {
      id: 'remedy',
      titleEn: '4. Vedic Remedies',
      titleHi: '4. वैदिक उपाय एवं समाधान',
      icon: Award,
      descEn: 'Authentic Lal Kitab remedies, protective mantras, & planetary solutions.',
      descHi: 'प्रामाणिक लाल किताब उपाय, निवारक मंत्र एवं ग्रह समाधान।'
    },
  ];

  return (
    <section id="whats-inside" className="py-20 px-4 sm:px-6 relative bg-[#07041a]">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 font-extrabold text-[11px] uppercase tracking-widest mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            {lang === 'en' ? "Sample Report Interactive Preview" : "नमूना रिपोर्ट इंटरैक्टिव झलक"}
          </span>
          <h2 className="text-2xl sm:text-4xl font-serif font-bold text-white mb-3">
            {lang === 'en' ? "Explore What Is Inside Your PDF Report" : "अपनी PDF रिपोर्ट के अंदर देखें"}
          </h2>
          <p className="text-slate-300 text-sm sm:text-base">
            {lang === 'en'
              ? "Every report is calculated using NASA-grade planetary ephemeris data combined with classical Vedic Brihat Parashara Hora Shastra logic."
              : "प्रत्येक रिपोर्ट नासा-ग्रेड ग्रह स्थिति डेटा और शास्त्रीय बृहत् पराशर होरा शास्त्र के सिद्धांतों पर सटीक रूप से तैयार की जाती है।"}
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-xs transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20 scale-105'
                    : 'bg-[#120e36] text-slate-300 border-white/10 hover:border-amber-500/40 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                <span>{lang === 'en' ? tab.titleEn : tab.titleHi}</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Preview Canvas Box */}
        <div className="bg-[#0f0b33] rounded-3xl border border-amber-500/20 shadow-2xl p-6 sm:p-10 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {activeTab === 'lagna' && (
              <motion.div
                key="lagna"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
              >
                <div>
                  <div className="inline-block px-3 py-1 bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider rounded-lg mb-3">
                    {lang === 'en' ? "Sample Chart Section" : "नमूना जन्म चक्र"}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-white mb-3">
                    {lang === 'en' ? "Lagna & Planetary Placement Analysis" : "लग्न एवं ग्रह स्थिति विश्लेषण"}
                  </h3>
                  <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-4">
                    {lang === 'en'
                      ? "Identifies your true Ascendant (Lagna), moon sign, star constellation (Nakshatra), and the precise degree position of Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, and Ketu."
                      : "यह आपके वास्तविक लग्न, चंद्र राशि, नक्षत्र और सूर्य, चंद्रमा, मंगल, बुध, गुरु, शुक्र, शनि, राहू और केतु की सटीक अंश (डिग्री) स्थिति की पहचान करता है।"}
                  </p>

                  <div className="space-y-2 text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{lang === 'en' ? "Ascendant House & Planet Strength (Bala) Matrix" : "लग्न भाव और ग्रह बल (बल) मैट्रिक्स"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{lang === 'en' ? "North & South Indian Style Chart Rendering" : "उत्तर और दक्षिण भारतीय शैली चार्ट प्रस्तुति"}</span>
                    </div>
                  </div>
                </div>

                {/* Mock Chart Graphic */}
                <div className="relative bg-[#08051e] p-6 rounded-2xl border border-amber-500/30 text-center font-serif text-amber-200">
                  <div className="aspect-square max-w-[280px] mx-auto border-2 border-amber-500/40 relative flex items-center justify-center p-4 rounded-xl bg-amber-950/20">
                    {/* Diamond North Indian Chart Lines */}
                    <div className="absolute inset-0 border border-amber-500/20 transform rotate-45 scale-75" />
                    <div className="relative z-10 space-y-3">
                      <div className="text-sm font-bold text-amber-300">{lang === 'en' ? "Simha Lagna (Leo)" : "सिंह लग्न"}</div>
                      <div className="text-xs text-emerald-400 font-sans">{lang === 'en' ? "Sun in 1st House (Exalted)" : "सूर्य प्रथम भाव (उच्च)"}</div>
                      <div className="text-xs text-slate-400 font-sans">{lang === 'en' ? "Jupiter in 9th House (Bhagya)" : "गुरु नवम भाव (भाग्य)"}</div>
                    </div>
                  </div>

                  {/* Lock Overlay */}
                  <div className="absolute inset-0 bg-[#08051e]/85 backdrop-blur-[3px] flex flex-col items-center justify-center p-4 rounded-2xl">
                    <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center mb-2">
                      <Lock className="w-5 h-5 text-amber-400" />
                    </div>
                    <p className="text-xs font-bold text-white mb-3 text-center">
                      {lang === 'en' ? "Unlock Your Personal Natal Chart" : "अपनी व्यक्तिगत जन्म कुंडली अनलॉक करें"}
                    </p>
                    <button
                      onClick={onCtaClick}
                      className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-transform"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{lang === 'en' ? "Generate My Kundli" : "मेरी कुंडली बनाएं"}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'dasha' && (
              <motion.div
                key="dasha"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
              >
                <div>
                  <div className="inline-block px-3 py-1 bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider rounded-lg mb-3">
                    {lang === 'en' ? "Dasha Timeline" : "दशा समय चक्र"}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-white mb-3">
                    {lang === 'en' ? "Vimshottari Dasha & Golden Growth Windows" : "विंशोत्तरी महादशा एवं मुख्य अवसर समय"}
                  </h3>
                  <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-4">
                    {lang === 'en'
                      ? "Uncovers your active Mahadasha, Antardasha, and Pratyantardasha. Reveals the precise timing for career leaps, marriage windows, financial peaks, and period warnings."
                      : "यह आपकी सक्रिय महादशा, अंतरदशा और प्रत्यंतरदशा का खुलासा करता है। करियर में उछाल, विवाह के अवसर, वित्तीय लाभ और सावधानी अवधियों का सटीक समय दिखाता है।"}
                  </p>
                </div>

                <div className="bg-[#08051e] p-6 rounded-2xl border border-amber-500/30 relative">
                  <div className="space-y-3 opacity-30">
                    <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20 flex justify-between text-xs text-amber-200">
                      <span>Jupiter Mahadasha</span>
                      <span>2024 - 2040</span>
                    </div>
                    <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 flex justify-between text-xs text-emerald-300">
                      <span>Saturn Antardasha</span>
                      <span>2026 - 2028</span>
                    </div>
                  </div>

                  <div className="absolute inset-0 bg-[#08051e]/85 backdrop-blur-[3px] flex flex-col items-center justify-center p-4 rounded-2xl">
                    <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center mb-2">
                      <Lock className="w-5 h-5 text-amber-400" />
                    </div>
                    <p className="text-xs font-bold text-white mb-3 text-center">
                      {lang === 'en' ? "Calculate Your Active Dasha Dates" : "अपनी वर्तमान दशा तिथियों की गणना करें"}
                    </p>
                    <button
                      onClick={onCtaClick}
                      className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-1.5 hover:scale-105 transition-transform"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{lang === 'en' ? "Get Dasha Forecast" : "दशा फलादेश प्राप्त करें"}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'match' && (
              <motion.div
                key="match"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
              >
                <div>
                  <div className="inline-block px-3 py-1 bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider rounded-lg mb-3">
                    {lang === 'en' ? "Compatibility Matrix" : "अनुकूलता विश्लेषण"}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-white mb-3">
                    {lang === 'en' ? "36-Guna Match & Manglik Remedies" : "36-गुण मिलान एवं मांगलिक निवारण"}
                  </h3>
                  <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-4">
                    {lang === 'en'
                      ? "Evaluates Varna, Vashya, Tara, Yoni, Maitri, Gana, Bhakoot, and Nadi scores out of 36 points alongside Manglik Dosha status."
                      : "यह 36 अंकों में से वर्ण, वश्य, तारा, योनि, मैत्री, गण, भकूट और नाड़ी स्कोर के साथ-साथ मांगलिक दोष स्थिति का विश्लेषण करता है।"}
                  </p>
                </div>

                <div className="bg-[#08051e] p-6 rounded-2xl border border-amber-500/30 relative text-center">
                  <div className="opacity-30 py-4">
                    <div className="text-3xl font-serif font-black text-amber-400">28.5 / 36</div>
                    <p className="text-xs text-slate-300 mt-1">Excellent Ashtakoot Compatibility Score</p>
                  </div>

                  <div className="absolute inset-0 bg-[#08051e]/85 backdrop-blur-[3px] flex flex-col items-center justify-center p-4 rounded-2xl">
                    <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center mb-2">
                      <Lock className="w-5 h-5 text-amber-400" />
                    </div>
                    <p className="text-xs font-bold text-white mb-3 text-center">
                      {lang === 'en' ? "Check Your Guna Score & Compatibility" : "अपना गुण मिलान स्कोर और अनुकूलता जांचें"}
                    </p>
                    <button
                      onClick={onCtaClick}
                      className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-1.5 hover:scale-105 transition-transform"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{lang === 'en' ? "Analyze Match" : "अनुकूलता जांचें"}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'remedy' && (
              <motion.div
                key="remedy"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
              >
                <div>
                  <div className="inline-block px-3 py-1 bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider rounded-lg mb-3">
                    {lang === 'en' ? "Remedial Astrology" : "वैदिक उपाय"}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-white mb-3">
                    {lang === 'en' ? "Personalized Lal Kitab & Vedic Remedies" : "व्यक्तिगत लाल किताब एवं सटीक वैदिक उपाय"}
                  </h3>
                  <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-4">
                    {lang === 'en'
                      ? "Custom remedy recommendations matched to your favorable planets along with simple daily mantras and planetary alignment practices."
                      : "आपकी अनुकूल ग्रहों की स्थिति के आधार पर व्यक्तिगत उपाय सुझाव और सरल दैनिक मंत्र।"}
                  </p>
                </div>

                <div className="bg-[#08051e] p-6 rounded-2xl border border-amber-500/30 relative">
                  <div className="opacity-30 space-y-2 text-xs text-slate-300">
                    <div className="p-2.5 bg-amber-500/10 rounded-lg">Recommended Remedy: Vedic Mantra & Charity (Daana)</div>
                    <div className="p-2.5 bg-amber-500/10 rounded-lg">Mantra: Om Graam Greem Graum Sah Gurve Namah</div>
                  </div>

                  <div className="absolute inset-0 bg-[#08051e]/85 backdrop-blur-[3px] flex flex-col items-center justify-center p-4 rounded-2xl">
                    <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center mb-2">
                      <Lock className="w-5 h-5 text-amber-400" />
                    </div>
                    <p className="text-xs font-bold text-white mb-3 text-center">
                      {lang === 'en' ? "Unlock Your Custom Vedic Remedy Guide" : "अपने व्यक्तिगत वैदिक उपाय अनलॉक करें"}
                    </p>
                    <button
                      onClick={onCtaClick}
                      className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-1.5 hover:scale-105 transition-transform"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{lang === 'en' ? "Unlock Remedies" : "उपाय अनलॉक करें"}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
