import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ArrowRight } from 'lucide-react';

interface FeatureCarouselProps {
  lang: 'en' | 'hi';
  onFreeKundliClick: (e: React.MouseEvent) => void;
  onCompareZodiacsClick: () => void;
  onFindPartnerClick: () => void;
  onDiscoverMoreClick: () => void;
}

export default function FeatureCarousel({
  lang,
  onFreeKundliClick,
  onCompareZodiacsClick,
  onFindPartnerClick,
  onDiscoverMoreClick,
}: FeatureCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % 4);
    }, 4000);
    return () => clearInterval(interval);
  }, [isHovered]);

  const cards = [
    {
      id: 0,
      icon: "🔮",
      title: lang === 'en' ? 'Free Kundli' : 'मुफ़्त कुंडली',
      desc: lang === 'en' ? 'Generate your birth chart instantly.' : 'तुरंत अपना जन्म चार्ट बनाएं।',
      actionText: lang === 'en' ? 'Get Free Kundli' : 'मुफ़्त कुंडली प्राप्त करें',
      onClick: onFreeKundliClick,
    },
    {
      id: 1,
      icon: "❤️",
      title: lang === 'en' ? 'Compare Zodiacs' : 'राशि मिलान',
      desc: lang === 'en' ? 'Compare compatibility between any two zodiac signs.' : 'किन्हीं दो राशियों के बीच अनुकूलता की तुलना करें।',
      actionText: lang === 'en' ? 'Compare Zodiacs' : 'राशि मिलान',
      onClick: onCompareZodiacsClick,
    },
    {
      id: 2,
      icon: "✨",
      title: lang === 'en' ? 'Find My Partner' : 'पार्टनर खोजें',
      desc: lang === 'en' ? 'Discover your most compatible zodiac matches.' : 'अपनी सबसे अनुकूल राशियों के मिलान खोजें।',
      actionText: lang === 'en' ? 'Find My Partner' : 'पार्टनर खोजें',
      onClick: onFindPartnerClick,
    },
    {
      id: 3,
      icon: "💫",
      title: lang === 'en' ? 'Discover More' : 'अधिक जानें',
      desc: lang === 'en' ? 'Get specific insights to your relationship, career and life.' : 'अपने संबंधों, करियर और जीवन के बारे में विशिष्ट अंतर्दृष्टि प्राप्त करें।',
      actionText: lang === 'en' ? 'Discover More' : 'अधिक जानें',
      onClick: onDiscoverMoreClick,
    },
  ];

  const handleDragEnd = (event: any, info: any) => {
    const swipeThreshold = 50;
    if (info.offset.x < -swipeThreshold) {
      // Swiped left
      setActiveIndex((prev) => (prev + 1) % 4);
    } else if (info.offset.x > swipeThreshold) {
      // Swiped right
      setActiveIndex((prev) => (prev - 1 + 4) % 4);
    }
  };

  const getWrappedDistance = (index: number, currentActive: number) => {
    let diff = index - currentActive;
    if (diff > 2) diff -= 4;
    if (diff < -2) diff += 4;
    return diff;
  };

  // Card size metrics
  const cardWidth = isMobile ? 260 : 340;
  const offsetDistance = isMobile ? 165 : 240;

  return (
    <div 
      className="w-full flex flex-col items-center mt-3 z-10"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Carousel Outer Container with overflow-hidden */}
      <div className="relative w-full overflow-hidden h-[280px] sm:h-[310px] flex items-center justify-center select-none px-4">
        <div className="relative w-full max-w-2xl md:max-w-3xl h-full flex items-center justify-center">
          {cards.map((card, idx) => {
            const diff = getWrappedDistance(idx, activeIndex);
            const isActive = diff === 0;
            const isVisible = Math.abs(diff) <= 1;

            if (!isVisible) return null;

            // Compute inline visual transformations
            const scale = isActive ? 1.0 : 0.86;
            const opacity = isActive ? 1.0 : isMobile ? 0.70 : 0.85;
            const zIndex = isActive ? 30 : 20;
            const xOffset = diff * offsetDistance;
            const blurAmount = isActive ? '0px' : '0.5px';

            return (
              <motion.div
                key={card.id}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={handleDragEnd}
                onClick={() => {
                  if (!isActive) {
                    setActiveIndex(idx);
                  }
                }}
                animate={{
                  x: xOffset,
                  scale: scale,
                  opacity: opacity,
                  zIndex: zIndex,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 280,
                  damping: 28,
                  mass: 0.8
                }}
                style={{
                  width: `${cardWidth}px`,
                  filter: `blur(${blurAmount})`,
                }}
                className={`absolute p-6 sm:p-8 rounded-2xl border backdrop-blur-md transition-all duration-300 flex flex-col items-start justify-between text-left h-[230px] sm:h-[260px] pointer-events-auto cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-br from-white/10 to-white/5 border-amber-500/50 shadow-[0_0_30px_rgba(245,158,11,0.25),_0_0_30px_rgba(168,85,247,0.15)] ring-1 ring-amber-500/30'
                    : 'bg-white/5 border-white/10 shadow-none hover:border-white/20'
                }`}
              >
                <div className="w-full">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-3xl sm:text-4xl filter drop-shadow-md">{card.icon}</span>
                    {isActive && (
                      <span className="text-[10px] bg-amber-500/10 border border-amber-500/30 text-amber-400 font-extrabold uppercase px-2 py-0.5 rounded-full tracking-widest flex items-center gap-1">
                        {card.id === 3 ? (lang === 'en' ? 'PREMIUM' : 'प्रीमियम') : (lang === 'en' ? 'FREE' : 'मुफ़्त')} <Sparkles className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>
                  <h3 className={`text-base sm:text-lg font-serif font-black tracking-wide mb-2 transition-colors ${
                    isActive ? 'text-amber-400' : 'text-white'
                  }`}>
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed font-sans font-medium line-clamp-3">
                    {card.desc}
                  </p>
                </div>

                {/* The CTA only lives inside the active card */}
                {isActive && (
                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      card.onClick(e);
                    }}
                    className="mt-4 px-5 py-2.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest transition-all duration-300 flex items-center gap-2 shadow-md shadow-amber-500/20 hover:shadow-amber-500/40 relative z-50 cursor-pointer border border-amber-400/20"
                  >
                    <span>{card.actionText}</span>
                    <span className="text-xs">{card.icon}</span>
                  </motion.button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Pagination Dots */}
      <div className="flex justify-center gap-2 mt-4 relative z-50">
        {[0, 1, 2, 3].map((idx) => (
          <button
            key={idx}
            onClick={() => setActiveIndex(idx)}
            className={`w-2 h-2 rounded-full transition-all duration-300 cursor-pointer ${
              activeIndex === idx
                ? 'bg-amber-500 w-5 sm:w-6'
                : 'bg-white/20 hover:bg-white/40'
            }`}
            aria-label={`Go to feature ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
