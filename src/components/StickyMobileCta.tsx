import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Sparkles, ShieldCheck, Star } from 'lucide-react';

interface StickyMobileCtaProps {
  lang: 'en' | 'hi';
  onCtaClick: () => void;
  selectedPlanName?: string;
  price?: string;
}

export default function StickyMobileCta({
  lang,
  onCtaClick,
  selectedPlanName,
  price
}: StickyMobileCtaProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      
      const isPastHero = scrollY > 260;
      const isNotNearBottom = (scrollY + windowHeight) < (documentHeight - 140);

      setIsVisible(isPastHero && isNotNearBottom);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: 'spring', damping: 26, stiffness: 300 }}
          className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-[#0a0624]/95 backdrop-blur-xl border-t border-amber-500/30 p-2.5 px-3.5 shadow-[0_-12px_32px_rgba(0,0,0,0.85)]"
        >
          <div className="max-w-md mx-auto flex items-center justify-between gap-2.5">
            {/* Left: Value proposition + Plan price */}
            <div className="min-w-0 flex-1 flex flex-col justify-center">
              <div className="text-amber-400 font-extrabold text-xs sm:text-sm truncate leading-snug">
                {selectedPlanName || (lang === 'en' ? "Instant Vedic Kundli" : "त्वरित वैदिक कुंडली")}
              </div>

              <div className="flex items-center gap-1.5 text-[10px] text-emerald-300 font-semibold truncate mt-0.5">
                <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                <span>{lang === 'en' ? '100% Authentic & Private' : '100% प्रामाणिक एवं गोपनीय'}</span>
              </div>
            </div>

            {/* Right: High-Conversion Primary Button with Shimmer */}
            <button
              onClick={onCtaClick}
              className="relative overflow-hidden inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-700 text-white py-3 px-4 rounded-xl font-black tracking-wide text-xs shadow-lg shadow-amber-500/25 active:scale-95 transition-transform cursor-pointer shrink-0 border border-amber-400/30"
            >
              {/* Subtle shimmer sweep overlay */}
              <motion.div
                animate={{ x: ['-100%', '200%'] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: 'linear' }}
                className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 pointer-events-none"
              />
              <Sparkles className="w-3.5 h-3.5 text-white" />
              <span>{lang === 'en' ? "Get My Kundli" : "कुंडली प्राप्त करें"}</span>
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
