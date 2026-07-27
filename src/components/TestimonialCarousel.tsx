import React, { useState, useEffect, useRef } from 'react';
import { Star, Sparkles, MapPin, CheckCircle2, Quote, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

export interface TestimonialItem {
  id: string;
  name: string;
  rating: number;
  comment: string;
  location?: string;
  category?: string;
}

interface TestimonialCarouselProps {
  testimonials: TestimonialItem[];
  lang: 'en' | 'hi';
  showFeedbackForm: boolean;
  setShowFeedbackForm: (show: boolean) => void;
  reviewGoalFilter: 'all' | 'career' | 'relationship' | 'yearly';
  setReviewGoalFilter: (filter: 'all' | 'career' | 'relationship' | 'yearly') => void;
  isFetchingTestimonials?: boolean;
}

const DEFAULT_LOCATIONS: Record<string, string> = {
  'f0': 'Delhi, India',
  'f_dhruv': 'Mumbai, India',
  'f1': 'Bengaluru, India',
  'f2': 'Ahmedabad, India',
  'f3': 'Pune, India',
  'f4': 'Jaipur, India',
  'f5': 'Hyderabad, India',
  'f6': 'Chandigarh, India',
  'f7': 'Gurugram, India',
};

const CITY_POOL = [
  'Delhi, India',
  'Mumbai, India',
  'Bengaluru, India',
  'Pune, India',
  'Jaipur, India',
  'Surat, India',
  'Kolkata, India',
  'Lucknow, India',
  'Chandigarh, India',
  'Hyderabad, India',
  'Indore, India',
  'Ahmedabad, India'
];

function getLocationForItem(item: TestimonialItem, index: number): string {
  if (item.location && item.location.trim().length > 0) {
    return item.location;
  }
  if (DEFAULT_LOCATIONS[item.id]) {
    return DEFAULT_LOCATIONS[item.id];
  }
  return CITY_POOL[index % CITY_POOL.length];
}

function getInitials(name: string): string {
  if (!name || name === 'Anonymous' || name === 'अज्ञात') return 'AS';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

export default function TestimonialCarousel({
  testimonials,
  lang,
  showFeedbackForm,
  setShowFeedbackForm,
  reviewGoalFilter,
  setReviewGoalFilter,
  isFetchingTestimonials = false,
}: TestimonialCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [windowWidth, setWindowWidth] = useState<number>(typeof window !== 'undefined' ? window.innerWidth : 768);
  const touchTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Filter list based on goal filter
  const filteredList = testimonials.filter((item) => {
    if (reviewGoalFilter === 'all') return true;
    const commentLower = (item.comment || '').toLowerCase();
    if (reviewGoalFilter === 'career') {
      return /career|job|work|business|promotion|money|wealth|नौकरी|करियर|व्यापार|प्रमोशन|धन/.test(commentLower);
    }
    if (reviewGoalFilter === 'relationship') {
      return /marriag|wedding|spouse|partner|relation|match|love|milan|विवाह|शादी|जीवनसाथी|रिश्ता|मिलान/.test(commentLower);
    }
    if (reviewGoalFilter === 'yearly') {
      return /year|forecast|dasha|future|predict|period|202|वर्ष|भविष्य|दशा|वार्षिक/.test(commentLower);
    }
    return true;
  });

  const displayList = filteredList.length > 0 ? filteredList : testimonials;

  // Reset activeIndex when filter changes or when list changes
  useEffect(() => {
    setActiveIndex(0);
  }, [reviewGoalFilter, displayList.length]);

  // Auto advance active card every 2.5 seconds
  useEffect(() => {
    if (isPaused || displayList.length <= 1) return;

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % displayList.length);
    }, 2500);

    return () => clearInterval(interval);
  }, [isPaused, displayList.length]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + displayList.length) % displayList.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % displayList.length);
  };

  const handleTouchStart = () => {
    setIsPaused(true);
    if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
  };

  const handleTouchEnd = () => {
    touchTimerRef.current = setTimeout(() => {
      setIsPaused(false);
    }, 3000);
  };

  // Dimension settings for smooth centering animation
  const isMobile = windowWidth < 640;
  const cardWidth = isMobile ? 275 : 360;
  const cardGap = isMobile ? 12 : 20;

  // Calculate translateX to perfectly center the active card
  const translateXOffset = `calc(50% - ${cardWidth / 2}px - ${activeIndex * (cardWidth + cardGap)}px)`;

  return (
    <div className="w-full relative">
      {/* Filters & Action Bar */}
      {!showFeedbackForm && (
        <div className="mb-6 sm:mb-8 flex flex-col items-center gap-3.5 sm:gap-4 select-none px-2">
          {/* Goal Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 max-w-3xl mx-auto">
            {[
              { id: 'all' as const, labelEn: '🌟 All Reviews', labelHi: '🌟 सभी समीक्षाएं' },
              { id: 'career' as const, labelEn: '💼 Career & Business', labelHi: '💼 करियर एवं व्यापार' },
              { id: 'relationship' as const, labelEn: '💍 Marriage & Love', labelHi: '💍 विवाह एवं प्रेम' },
              { id: 'yearly' as const, labelEn: '🔮 2026 Forecast', labelHi: '🔮 2026 भविष्यफल' }
            ].map((filterTab) => (
              <button
                key={filterTab.id}
                type="button"
                onClick={() => setReviewGoalFilter(filterTab.id)}
                className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer border whitespace-nowrap ${
                  reviewGoalFilter === filterTab.id
                    ? 'bg-amber-600 text-white border-amber-500 shadow-[0_0_12px_rgba(217,119,6,0.3)] scale-105'
                    : 'bg-slate-900/80 text-slate-300 border-purple-500/20 hover:bg-purple-900/30 hover:border-amber-400/40'
                }`}
              >
                {lang === 'en' ? filterTab.labelEn : filterTab.labelHi}
              </button>
            ))}
          </div>

          {/* Leave a review button */}
          <button 
            type="button"
            onClick={() => {
              setShowFeedbackForm(true);
              setTimeout(() => {
                document.getElementById('feedback-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 100);
            }}
            className="px-4 py-2 sm:px-5 sm:py-2.5 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white rounded-full shadow-lg shadow-amber-900/30 border border-amber-400/30 hover:shadow-amber-500/20 transition-all font-bold tracking-wider text-[11px] sm:text-xs uppercase cursor-pointer hover:scale-105 active:scale-95 inline-flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-200 animate-pulse" />
            <span>{lang === 'en' ? "Loved us? Leave a review" : "पसंद आया? समीक्षा लिखें"}</span>
          </button>
        </div>
      )}

      {/* Loading state */}
      {isFetchingTestimonials ? (
        <div className="py-12 sm:py-16 text-center text-slate-400 text-sm flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-amber-500" />
          <span>{lang === 'en' ? "Aligning cosmic feedback..." : "अनुभव संरेखित किए जा रहे हैं..."}</span>
        </div>
      ) : displayList.length === 0 ? (
        <div className="py-10 text-center text-slate-400 text-sm italic px-4">
          {lang === 'en' ? "No verified testimonials found. Be the first to share your journey!" : "कोई सत्यापित अनुभव उपलब्ध नहीं है। अपना अनुभव साझा करने वाले पहले व्यक्ति बनें!"}
        </div>
      ) : (
        /* Spotlight Card Carousel Container */
        <div 
          className="relative w-full overflow-hidden py-6 sm:py-10 select-none group/carousel"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Subtle Side Gradients for Vignette */}
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 sm:w-24 md:w-36 bg-gradient-to-r from-[#030014] via-[#030014]/80 to-transparent z-20"></div>
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 sm:w-24 md:w-36 bg-gradient-to-l from-[#030014] via-[#030014]/80 to-transparent z-20"></div>

          {/* Navigation Arrows */}
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-slate-900/90 border border-purple-500/30 text-amber-300 hover:text-amber-200 hover:border-amber-400 hover:scale-110 active:scale-95 transition-all flex items-center justify-center shadow-lg backdrop-blur-md cursor-pointer"
            aria-label="Previous review"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-slate-900/90 border border-purple-500/30 text-amber-300 hover:text-amber-200 hover:border-amber-400 hover:scale-110 active:scale-95 transition-all flex items-center justify-center shadow-lg backdrop-blur-md cursor-pointer"
            aria-label="Next review"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Sliding Track */}
          <motion.div 
            className="flex items-center"
            style={{ gap: `${cardGap}px` }}
            animate={{ x: translateXOffset }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          >
            {displayList.map((item, idx) => {
              const isCurrent = idx === activeIndex;
              const location = getLocationForItem(item, idx);
              const initials = getInitials(item.name);

              return (
                <motion.div
                  key={item.id || idx}
                  onClick={() => setActiveIndex(idx)}
                  className={`shrink-0 rounded-2xl md:rounded-3xl p-4 sm:p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                    isCurrent
                      ? 'bg-gradient-to-b from-[#130b38] via-[#0d0726] to-[#08041d] border border-amber-500/40 shadow-[0_12px_36px_rgba(0,0,0,0.6),0_0_20px_rgba(217,119,6,0.12)] z-10 scale-100 sm:scale-105'
                      : 'bg-[#08051c]/80 border border-purple-900/30 shadow-md opacity-45 scale-90 sm:scale-92 hover:opacity-75 hover:border-amber-500/25'
                  }`}
                  style={{
                    width: `${cardWidth}px`,
                    minHeight: isMobile ? '200px' : '230px',
                  }}
                  layout
                >
                  <div>
                    {/* Top Header: Rating Stars & Status */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-1 select-none">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                              i < item.rating 
                                ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.4)]' 
                                : 'text-slate-700'
                            }`} 
                          />
                        ))}
                      </div>

                      <span className="inline-flex items-center gap-1 text-[8.5px] sm:text-[9px] font-extrabold tracking-wider text-emerald-400 uppercase bg-emerald-950/70 border border-emerald-500/30 px-2 sm:px-2.5 py-0.5 rounded-full select-none shadow-sm">
                        <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                        <span>{lang === 'en' ? "Verified" : "सत्यापित"}</span>
                      </span>
                    </div>

                    {/* Review Comment */}
                    <div className="relative mb-4">
                      <Quote className={`w-3.5 sm:w-4 h-3.5 sm:h-4 absolute -top-1.5 -left-1 select-none pointer-events-none ${isCurrent ? 'text-amber-400/40' : 'text-slate-600/30'}`} />
                      <p className={`text-xs sm:text-sm leading-relaxed italic pl-3 select-text ${
                        isCurrent ? 'text-slate-100 font-medium' : 'text-slate-400 line-clamp-3'
                      }`}>
                        "{item.comment}"
                      </p>
                    </div>
                  </div>

                  {/* Footer: User Details */}
                  <div className="flex items-center gap-2.5 sm:gap-3 border-t border-purple-900/40 pt-3 mt-auto">
                    <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full text-white font-serif font-bold text-[11px] sm:text-xs flex items-center justify-center border shrink-0 select-none ${
                      isCurrent 
                        ? 'bg-gradient-to-br from-amber-500 via-amber-600 to-purple-700 border-amber-300 shadow-md' 
                        : 'bg-slate-800 border-slate-700 text-slate-300'
                    }`}>
                      {initials}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className={`font-serif font-bold text-xs sm:text-sm truncate ${isCurrent ? 'text-amber-300' : 'text-slate-200'}`}>
                        {item.name === 'Anonymous' ? (lang === 'en' ? 'Anonymous Seeker' : 'अज्ञात साधक') : item.name}
                      </h4>
                      <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-400 truncate mt-0.5">
                        <MapPin className="w-2.5 h-2.5 text-amber-400/80 shrink-0" />
                        <span className="truncate">{location}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Dot Indicators */}
          <div className="mt-5 flex items-center justify-center gap-1.5 sm:gap-2">
            {displayList.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`transition-all rounded-full cursor-pointer ${
                  idx === activeIndex
                    ? 'w-6 h-2 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                    : 'w-2 h-2 bg-slate-700 hover:bg-slate-500'
                }`}
                aria-label={`Go to review ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

