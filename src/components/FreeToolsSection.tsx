import React from 'react';
import { ArrowRight, Sparkles, Sun, Heart, Users } from 'lucide-react';

interface FreeToolsSectionProps {
  lang: 'en' | 'hi';
  onFreeKundliClick: (e: React.MouseEvent) => void;
  onCompareZodiacsClick: () => void;
  onFindPartnerClick: () => void;
}

export default function FreeToolsSection({
  lang,
  onFreeKundliClick,
  onCompareZodiacsClick,
  onFindPartnerClick,
}: FreeToolsSectionProps) {
  const cards = [
    {
      id: 'free-kundli',
      icon: <Sun className="w-5 h-5 text-amber-500" />,
      title: lang === 'en' ? 'Get Your Free Kundli' : 'मुफ़्त कुंडली प्राप्त करें',
      desc: lang === 'en' 
        ? 'Discover your personality, strengths and key life themes.' 
        : 'अपने व्यक्तित्व, शक्तियों और प्रमुख जीवन पहलुओं की खोज करें।',
      cta: lang === 'en' ? 'Get My Free Kundli →' : 'मुफ़्त कुंडली प्राप्त करें →',
      onClick: onFreeKundliClick,
      badge: lang === 'en' ? 'Free Birth Chart' : 'मुफ़्त जन्म कुंडली',
    },
    {
      id: 'zodiac-comp',
      icon: <Heart className="w-5 h-5 text-amber-500" />,
      title: lang === 'en' ? 'Check Zodiac Compatibility' : 'राशि अनुकूलता जांचें',
      desc: lang === 'en' 
        ? 'See how well two zodiac signs match.' 
        : 'देखें कि दो राशियां आपस में कितनी मेल खाती हैं।',
      cta: lang === 'en' ? 'Check Compatibility →' : 'अनुकूलता जांचें →',
      onClick: (e: React.MouseEvent) => {
        e.preventDefault();
        onCompareZodiacsClick();
      },
      badge: lang === 'en' ? 'Instant Match' : 'त्वरित मिलान',
    },
    {
      id: 'find-match',
      icon: <Users className="w-5 h-5 text-amber-500" />,
      title: lang === 'en' ? 'Find Your Best Match' : 'अपना सर्वश्रेष्ठ साथी खोजें',
      desc: lang === 'en' 
        ? 'Discover zodiac signs that may be a good match for you.' 
        : 'उन राशियों को खोजें जो आपके लिए सबसे अनुकूल साथी हो सकती हैं।',
      cta: lang === 'en' ? 'Find My Match →' : 'सर्वश्रेष्ठ साथी खोजें →',
      onClick: (e: React.MouseEvent) => {
        e.preventDefault();
        onFindPartnerClick();
      },
      badge: lang === 'en' ? 'Ideal Partner' : 'आदर्श साथी',
    },
  ];

  return (
    <section id="free-tools" className="py-16 md:py-20 px-6 bg-[#060317] border-t border-white/5 relative z-10">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-10 md:mb-12">
          <span className="text-amber-400 font-bold uppercase tracking-[0.4em] text-[10px] mb-3 block">
            {lang === 'en' ? 'Start Free' : 'मुफ़्त में शुरू करें'}
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-white drop-shadow-md mb-3">
            {lang === 'en' ? 'Start Your Astrology Journey' : 'अपनी ज्योतिष यात्रा शुरू करें'}
          </h2>
          <p className="text-slate-300 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
            {lang === 'en'
              ? 'Explore your personal chart, compare compatibility between signs, or discover your ideal astrological match.'
              : 'अपनी जन्म कुंडली देखें, राशियों के बीच अनुकूलता जांचें, या अपने आदर्श ज्योतिषीय साथी की खोज करें।'}
          </p>
        </div>

        {/* 3 Static Cards: 1 row on Desktop (md:grid-cols-3), stacked vertically on mobile */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {cards.map((card) => (
            <div
              key={card.id}
              id={`free-card-${card.id}`}
              onClick={card.onClick}
              className="bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-amber-400/40 rounded-[28px] p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 group cursor-pointer shadow-lg hover:shadow-amber-500/5 hover:-translate-y-1"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                    {card.icon}
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                    {card.badge}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-serif font-bold text-white mb-2.5 group-hover:text-amber-300 transition-colors">
                  {card.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-6 font-sans">
                  {card.desc}
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    card.onClick(e);
                  }}
                  className="w-full py-3.5 px-5 rounded-full font-extrabold text-xs uppercase tracking-wider bg-white/10 group-hover:bg-gradient-to-r group-hover:from-amber-500 group-hover:via-orange-500 group-hover:to-amber-600 text-white group-hover:text-white border border-white/10 group-hover:border-transparent transition-all duration-300 shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{card.cta}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
