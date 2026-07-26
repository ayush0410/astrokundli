import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';

interface PricingCarouselProps {
  lang: 'en' | 'hi';
  plans: any[];
  selectedPlan: any;
  onSelectPlan: (plan: any) => void;
  onViewSample?: (planId: string) => void;
}

export default function PricingCarousel({
  lang,
  plans,
  selectedPlan,
  onSelectPlan,
  onViewSample,
}: PricingCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Define dimensions based on width
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
      setIsMobile(window.innerWidth < 1024);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update active index when selectedPlan changes externally
  useEffect(() => {
    if (selectedPlan) {
      const idx = plans.findIndex((p) => p.name === selectedPlan.name);
      if (idx !== -1) {
        setActiveIndex(idx);
      }
    }
  }, [selectedPlan, plans]);

  // Auto-rotate every 4 seconds
  useEffect(() => {
    if (isHovered || !plans.length) return;
    const interval = setInterval(() => {
      const nextIdx = (activeIndex + 1) % plans.length;
      setActiveIndex(nextIdx);
    }, 4000);
    return () => clearInterval(interval);
  }, [activeIndex, plans, isHovered]);

  const handleDragEnd = (event: any, info: any) => {
    const swipeThreshold = 50;
    const numPlans = plans.length;
    if (info.offset.x < -swipeThreshold) {
      // Swiped left
      setActiveIndex((prev) => (prev + 1) % numPlans);
    } else if (info.offset.x > swipeThreshold) {
      // Swiped right
      setActiveIndex((prev) => (prev - 1 + numPlans) % numPlans);
    }
  };

  const getWrappedDistance = (index: number, currentActive: number) => {
    const numPlans = plans.length;
    let diff = index - currentActive;
    if (diff > numPlans / 2) diff -= numPlans;
    if (diff < -numPlans / 2) diff += numPlans;
    return diff;
  };

  const cardWidth = windowWidth < 640 ? 250 : windowWidth < 1024 ? 290 : 350;
  const offsetDistance = windowWidth < 640 ? 190 : windowWidth < 1024 ? 220 : 280;

  return (
    <div 
      className="w-full flex flex-col items-center mt-3 z-10 relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Carousel Container */}
      <div className="relative w-full overflow-hidden h-[540px] sm:h-[580px] flex items-center justify-center select-none">
        <div className="relative w-full max-w-lg md:max-w-xl h-full flex items-center justify-center">
          {plans.map((plan, idx) => {
            const diff = getWrappedDistance(idx, activeIndex);
            const isActive = diff === 0;
            const isVisible = Math.abs(diff) <= 1;

            if (!isVisible) return null;

            const scale = isActive ? 1.0 : 0.88;
            const opacity = isActive ? 1.0 : 0.82;
            const zIndex = isActive ? 30 : 20;
            const xOffset = diff * offsetDistance;
            const blurAmount = '0px';

            const isBasic = plan.id === 'basic';
            const isSelected = selectedPlan?.name === plan.name;

            // Discount Math
            let discountPercent = 0;
            if (!isBasic && plan.price && plan.originalPrice) {
              const currentNum = parseInt(plan.price.replace('₹', ''), 10);
              const originalNum = parseInt(plan.originalPrice.replace('₹', ''), 10);
              if (originalNum > 0) {
                discountPercent = Math.round((1 - currentNum / originalNum) * 100);
              }
            }

            return (
              <motion.div
                key={plan.id || idx}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={handleDragEnd}
                onClick={() => {
                  if (!isActive) {
                    setActiveIndex(idx);
                  }
                  onSelectPlan(plan);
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
                className={`absolute p-6 sm:p-7 rounded-[32px] border transition-all duration-300 flex flex-col justify-between text-left h-[490px] sm:h-[530px] pointer-events-auto cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-br from-[#0c0633] to-[#030014] border-amber-500 shadow-[0_0_35px_rgba(245,158,11,0.22),_0_0_20px_rgba(249,115,22,0.1)] ring-1 ring-amber-500/20'
                    : 'bg-slate-950/90 border-slate-800 shadow-sm hover:border-amber-400/45'
                }`}
              >
                {/* Badge Header */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-50">
                  {isBasic ? (
                    <span className="px-3.5 py-1 rounded-full font-extrabold uppercase tracking-widest text-[8px] shadow-md text-white bg-emerald-600 block text-center whitespace-nowrap">
                      {lang === 'en' ? "100% Free" : "100% मुफ़्त"}
                    </span>
                  ) : plan.id === 'marriage' ? (
                    <span className="px-3.5 py-1 rounded-full font-extrabold uppercase tracking-widest text-[8px] shadow-md text-white bg-rose-600 block text-center whitespace-nowrap">
                      {lang === 'en' ? "Love" : "प्रेम"}
                    </span>
                  ) : plan.id === 'career' ? (
                    <span className="px-3.5 py-1 rounded-full font-extrabold uppercase tracking-widest text-[8px] shadow-md text-white bg-amber-600 block text-center whitespace-nowrap">
                      {lang === 'en' ? "Wealth Code" : "धन योग"}
                    </span>
                  ) : plan.id === 'yearly' ? (
                    <span className="px-3.5 py-1 rounded-full font-extrabold uppercase tracking-widest text-[8px] shadow-md text-white bg-amber-700 block text-center whitespace-nowrap">
                      {lang === 'en' ? "Recommended" : "अनुशंसित"}
                    </span>
                  ) : plan.badge ? (
                    <span className="px-3.5 py-1 rounded-full font-extrabold uppercase tracking-widest text-[8px] shadow-md text-white bg-amber-800 block text-center whitespace-nowrap">
                      {plan.badge}
                    </span>
                  ) : null}
                </div>

                <div className="w-full flex-1 flex flex-col justify-between">
                  {/* Title and Description */}
                  <div>
                    <div className="mb-4">
                      <h3 className={`text-lg sm:text-xl font-serif font-black tracking-tight mb-1.5 transition-colors ${
                        isActive ? 'text-white' : 'text-slate-300'
                      }`}>
                        {plan.name}
                      </h3>
                      <p className={`text-[11px] sm:text-xs leading-relaxed font-sans line-clamp-2 min-h-[32px] ${
                        isActive ? 'text-slate-300' : 'text-slate-400'
                      }`}>
                        {plan.desc}
                      </p>
                    </div>

                    {/* Price and Original Price Row */}
                    <div className="mb-4 border-b border-slate-800 pb-4">
                      {!isBasic && plan.originalPrice ? (
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-xs sm:text-sm font-serif font-bold text-slate-500 line-through">
                            {plan.originalPrice}
                          </span>
                          {discountPercent > 0 && (
                            <span className="text-[9px] font-black tracking-wide text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-500/20">
                              SAVE {discountPercent}%
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="h-5 mb-1.5" />
                      )}
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl sm:text-4xl font-serif font-black text-white">
                          {isBasic ? (lang === 'en' ? "FREE" : "मुफ़्त") : plan.price}
                        </span>
                      </div>
                    </div>

                    {/* Features List */}
                    <ul className="space-y-2 sm:space-y-3">
                      {plan.features.map((feature: string, fIdx: number) => (
                        <li key={fIdx} className="flex items-start gap-2 text-[11px] sm:text-xs leading-normal">
                          <CheckCircle2 className="mt-0.5 w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="text-slate-200 font-medium line-clamp-2">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Pricing CTA Button (rendered bottom) */}
                  <div className="pt-5 mt-auto flex flex-col gap-2.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPlan(plan);
                      }}
                      className={`w-full py-3.5 rounded-2xl font-extrabold uppercase tracking-widest text-[9px] sm:text-[10px] transition-all duration-300 border cursor-pointer ${
                        isSelected
                          ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white border-transparent shadow-[0_4px_15px_rgba(245,158,11,0.25)] hover:scale-[1.02]'
                          : 'bg-slate-900 text-white hover:bg-amber-600 border-transparent shadow-sm hover:scale-[1.02]'
                      }`}
                    >
                      {plan.cta || (isBasic ? (lang === 'en' ? "Get Free" : "मुफ़्त प्राप्त करें") : (lang === 'en' ? "Select Plan" : "योजना चुनें"))}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onViewSample) onViewSample(plan.id);
                      }}
                      className="text-[10px] font-bold uppercase tracking-wider text-amber-500 hover:text-amber-400 transition-colors underline cursor-pointer"
                    >
                      {lang === 'en' ? "View Sample" : "नमूना देखें"}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Pagination Indicators */}
      <div className="flex justify-center gap-2 mt-2 relative z-40">
        {plans.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setActiveIndex(idx)}
            className={`w-2 h-2 rounded-full transition-all duration-300 cursor-pointer ${
              activeIndex === idx
                ? 'bg-amber-500 w-5 sm:w-6'
                : 'bg-slate-300/60 hover:bg-slate-400/80'
            }`}
            aria-label={`Go to plan ${idx + 1}`}
          />
        ))}
      </div>

      {/* Phase 1 CRO Pricing Trust Guarantee Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400 font-medium z-40">
        <span className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
          ⚡ {lang === 'en' ? 'Instant Email & PDF Delivery' : 'ईमेल एवं PDF द्वारा त्वरित डिलीवरी'}
        </span>
        <span className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
          🔒 {lang === 'en' ? '100% Private & Confidential' : '100% व्यक्तिगत एवं सुरक्षित'}
        </span>
        <span className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
          📜 {lang === 'en' ? 'Authentic Vedic Algorithm' : 'प्रामाणिक वैदिक गणनाएं'}
        </span>
      </div>
    </div>
  );
}
