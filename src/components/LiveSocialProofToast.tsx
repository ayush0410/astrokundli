import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Zap } from 'lucide-react';

interface LiveSocialProofToastProps {
  lang: 'en' | 'hi';
}

const proofEvents = [
  { name: 'Rahul S.', city: 'Delhi', planEn: '2026 Life Forecast', planHi: '2026 लाइफ फोरकास्ट', timeEn: '2 mins ago', timeHi: '2 मिनट पहले' },
  { name: 'Priya M.', city: 'Lucknow', planEn: 'Compatibility Analysis', planHi: 'अनुकूलता विश्लेषण', timeEn: '1 min ago', timeHi: '1 मिनट पहले' },
  { name: 'Amit K.', city: 'Indore', planEn: 'Career & Wealth Blueprint', planHi: 'करियर और धन ब्लूप्रिंट', timeEn: '4 mins ago', timeHi: '4 मिनट पहले' },
  { name: 'Sneha R.', city: 'Varanasi', planEn: 'Discover Yourself (Free Kundli)', planHi: 'स्वयं को खोजें (मुफ़्त कुंडली)', timeEn: 'Just now', timeHi: 'अभी-अभी' },
  { name: 'Vikram T.', city: 'Jaipur', planEn: 'Relationship & Marriage Blueprint', planHi: 'रिलेशनशिप एवं मैरिज ब्लूप्रिंट', timeEn: '5 mins ago', timeHi: '5 मिनट पहले' },
  { name: 'Ananya D.', city: 'Patna', planEn: '2026 Life Forecast', planHi: '2026 लाइफ फोरकास्ट', timeEn: '3 mins ago', timeHi: '3 मिनट पहले' },
  { name: 'Rajesh P.', city: 'Surat', planEn: 'Career & Wealth Blueprint', planHi: 'करियर और धन ब्लूप्रिंट', timeEn: '2 mins ago', timeHi: '2 मिनट पहले' },
  { name: 'Meera K.', city: 'Dehradun', planEn: 'Compatibility Analysis', planHi: 'अनुकूलता विश्लेषण', timeEn: '6 mins ago', timeHi: '6 मिनट पहले' },
  { name: 'Deepak V.', city: 'Ranchi', planEn: 'Discover Yourself (Free Kundli)', planHi: 'स्वयं को खोजें (मुफ़्त कुंडली)', timeEn: '1 min ago', timeHi: '1 मिनट पहले' },
  { name: 'Siddharth N.', city: 'Nagpur', planEn: 'Relationship & Marriage Blueprint', planHi: 'रिलेशनशिप एवं मैरिज ब्लूप्रिंट', timeEn: '4 mins ago', timeHi: '4 मिनट पहले' },
];

export default function LiveSocialProofToast({ lang }: LiveSocialProofToastProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Initial delay before showing first social proof toast (allow user to explore first)
    const initialTimer = setTimeout(() => {
      setIsVisible(true);
    }, 22000);

    return () => clearTimeout(initialTimer);
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    // Show toast for 5.5 seconds, then hide for 28 seconds before next
    const hideTimer = setTimeout(() => {
      setIsVisible(false);
      
      const nextTimer = setTimeout(() => {
        setCurrentIdx((prev) => (prev + 1) % proofEvents.length);
        setIsVisible(true);
      }, 28000);

      return () => clearTimeout(nextTimer);
    }, 5500);

    return () => clearTimeout(hideTimer);
  }, [isVisible, currentIdx]);

  const currentEvent = proofEvents[currentIdx];
  const planName = lang === 'en' ? currentEvent.planEn : currentEvent.planHi;
  const timeText = lang === 'en' ? currentEvent.timeEn : currentEvent.timeHi;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="fixed bottom-[84px] sm:bottom-6 left-4 z-30 max-w-[260px] sm:max-w-xs bg-[#0c082e]/95 backdrop-blur-md border border-amber-500/30 p-2.5 sm:p-3.5 rounded-2xl shadow-xl shadow-amber-950/40 text-white flex items-center gap-2.5 pointer-events-auto"
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0 shadow-md">
            <CheckCircle2 className="w-5 h-5 text-white" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-bold text-white truncate">
                {currentEvent.name} ({currentEvent.city})
              </span>
              <span className="text-[10px] text-slate-400 font-medium shrink-0">
                {timeText}
              </span>
            </div>

            <p className="text-[11px] text-amber-300 font-semibold truncate mt-0.5">
              {lang === 'en' ? `Generated ${planName}` : `${planName} प्राप्त किया`}
            </p>

            <div className="flex items-center gap-1.5 mt-1 text-[10px] text-emerald-400 font-medium">
              <Zap className="w-3 h-3 text-emerald-400 fill-emerald-400/30 shrink-0" />
              <span>
                {lang === 'en' ? "Verified Order • Instant PDF" : "सत्यापित ऑर्डर • त्वरित PDF"}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
