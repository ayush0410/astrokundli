import React from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';

interface PricingGridProps {
  lang: 'en' | 'hi';
  plans: any[];
  selectedPlan: any;
  onSelectPlan: (plan: any) => void;
  onViewSample?: (planId: string) => void;
}

export default function PricingGrid({
  lang,
  plans,
  selectedPlan,
  onSelectPlan,
  onViewSample,
}: PricingGridProps) {
  return (
    <div className="w-full flex flex-col items-center mt-6 z-10 relative">
      {/* Static Responsive Grid of All 5 Reports */}
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 sm:gap-5">
        {plans.map((plan, idx) => {
          const isBasic = plan.id === 'basic';
          const isSelected = selectedPlan?.id === plan.id || selectedPlan?.name === plan.name;
          const isYearly = plan.id === 'yearly';

          // Discount Math
          let discountPercent = 0;
          if (!isBasic && plan.price && plan.originalPrice) {
            const currentNum = parseInt(plan.price.replace(/[^0-9]/g, ''), 10);
            const originalNum = parseInt(plan.originalPrice.replace(/[^0-9]/g, ''), 10);
            if (originalNum > 0 && currentNum > 0) {
              discountPercent = Math.round((1 - currentNum / originalNum) * 100);
            }
          }

          return (
            <div
              key={plan.id || idx}
              id={`report-card-${plan.id}`}
              onClick={() => onSelectPlan(plan)}
              className={`relative p-6 sm:p-5 rounded-[28px] border transition-all duration-300 flex flex-col justify-between text-left cursor-pointer group ${
                isYearly
                  ? 'bg-gradient-to-br from-[#120738] via-[#0c0528] to-[#040114] border-amber-500/70 shadow-[0_0_30px_rgba(245,158,11,0.18)] hover:shadow-[0_0_40px_rgba(245,158,11,0.3)] ring-1 ring-amber-500/30'
                  : isSelected
                  ? 'bg-gradient-to-br from-[#0e0730] to-[#040114] border-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.2)] ring-1 ring-amber-400/20'
                  : 'bg-white/[0.03] hover:bg-white/[0.06] border-white/10 hover:border-amber-400/40 shadow-md'
              }`}
            >
              {/* Top Badge Header */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                {isBasic ? (
                  <span className="px-3 py-0.5 rounded-full font-extrabold uppercase tracking-widest text-[9px] shadow-md text-white bg-emerald-600 block text-center whitespace-nowrap">
                    {lang === 'en' ? "100% Free" : "100% मुफ़्त"}
                  </span>
                ) : plan.id === 'yearly' ? (
                  <span className="px-3.5 py-0.5 rounded-full font-extrabold uppercase tracking-widest text-[9px] shadow-md text-white bg-gradient-to-r from-amber-500 to-orange-500 block text-center whitespace-nowrap">
                    {lang === 'en' ? "Recommended" : "अनुशंसित"}
                  </span>
                ) : plan.id === 'match' ? (
                  <span className="px-3 py-0.5 rounded-full font-extrabold uppercase tracking-widest text-[9px] shadow-md text-white bg-amber-700 block text-center whitespace-nowrap">
                    {lang === 'en' ? "Most Popular" : "सबसे लोकप्रिय"}
                  </span>
                ) : plan.id === 'marriage' ? (
                  <span className="px-3 py-0.5 rounded-full font-extrabold uppercase tracking-widest text-[9px] shadow-md text-white bg-rose-600 block text-center whitespace-nowrap">
                    {lang === 'en' ? "Love & Marriage" : "प्रेम एवं विवाह"}
                  </span>
                ) : plan.id === 'career' ? (
                  <span className="px-3 py-0.5 rounded-full font-extrabold uppercase tracking-widest text-[9px] shadow-md text-white bg-amber-600 block text-center whitespace-nowrap">
                    {lang === 'en' ? "Wealth Code" : "धन योग"}
                  </span>
                ) : plan.badge ? (
                  <span className="px-3 py-0.5 rounded-full font-extrabold uppercase tracking-widest text-[9px] shadow-md text-white bg-amber-800 block text-center whitespace-nowrap">
                    {plan.badge}
                  </span>
                ) : null}
              </div>

              <div className="w-full flex-1 flex flex-col justify-between pt-1">
                {/* Title and Description */}
                <div>
                  <div className="mb-3">
                    <h3 className={`text-base sm:text-lg font-serif font-black tracking-tight mb-1.5 transition-colors ${
                      isYearly || isSelected ? 'text-white' : 'text-slate-200 group-hover:text-white'
                    }`}>
                      {plan.name}
                    </h3>
                    <p className="text-[11px] sm:text-xs leading-relaxed font-sans text-slate-300 min-h-[36px] line-clamp-2">
                      {plan.desc}
                    </p>
                  </div>

                  {/* Price and Original Price Row */}
                  <div className="mb-4 border-b border-white/10 pb-3.5">
                    {!isBasic && plan.originalPrice ? (
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-serif font-bold text-slate-400 line-through">
                          {plan.originalPrice}
                        </span>
                        {discountPercent > 0 && (
                          <span className="text-[9px] font-black tracking-wide text-emerald-400 bg-emerald-950/50 px-1.5 py-0.5 rounded border border-emerald-500/20">
                            SAVE {discountPercent}%
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="h-5 mb-1" />
                    )}
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl sm:text-3xl font-serif font-black text-white">
                        {isBasic ? (lang === 'en' ? "FREE" : "मुफ़्त") : plan.price}
                      </span>
                    </div>
                  </div>

                  {/* Features List */}
                  <ul className="space-y-2 sm:space-y-2.5 mb-6">
                    {plan.features.map((feature: string, fIdx: number) => (
                      <li key={fIdx} className="flex items-start gap-2 text-[11px] sm:text-xs leading-snug">
                        <CheckCircle2 className="mt-0.5 w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="text-slate-200 font-medium">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Pricing CTA Button (rendered at bottom) */}
                <div className="pt-2 mt-auto flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectPlan(plan);
                    }}
                    className={`w-full py-3 px-3 rounded-xl font-extrabold uppercase tracking-wider text-[10px] sm:text-[11px] transition-all duration-300 border cursor-pointer ${
                      isYearly || isSelected
                        ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white border-transparent shadow-[0_4px_15px_rgba(245,158,11,0.25)] hover:scale-[1.02]'
                        : 'bg-white/10 hover:bg-gradient-to-r hover:from-amber-500 hover:to-orange-500 text-white hover:text-white border-white/10 hover:border-transparent shadow-sm hover:scale-[1.02]'
                    }`}
                  >
                    {plan.cta || (isBasic ? (lang === 'en' ? "Get Free Kundli" : "मुफ़्त कुंडली लें") : (lang === 'en' ? "Select Plan" : "योजना चुनें"))}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onViewSample) onViewSample(plan.id);
                    }}
                    className="text-[10px] font-bold uppercase tracking-wider text-amber-400 hover:text-amber-300 transition-colors underline cursor-pointer text-center py-1"
                  >
                    {lang === 'en' ? "View Sample" : "नमूना देखें"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Trust Guarantee Bar */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs text-slate-300 font-medium z-10">
        <span className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3.5 py-1.5 rounded-full">
          ⚡ {lang === 'en' ? 'Instant Email & PDF Delivery' : 'ईमेल एवं PDF द्वारा त्वरित डिलीवरी'}
        </span>
        <span className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3.5 py-1.5 rounded-full">
          🔒 {lang === 'en' ? '100% Private & Confidential' : '100% व्यक्तिगत एवं सुरक्षित'}
        </span>
        <span className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3.5 py-1.5 rounded-full">
          📜 {lang === 'en' ? 'Authentic Vedic Algorithm' : 'प्रामाणिक वैदिक गणनाएं'}
        </span>
      </div>
    </div>
  );
}
