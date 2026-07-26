import React from 'react';
import { motion } from 'motion/react';
import { XCircle, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';

interface BeforeAfterComparisonProps {
  lang: 'en' | 'hi';
  onCtaClick: () => void;
}

export default function BeforeAfterComparison({ lang, onCtaClick }: BeforeAfterComparisonProps) {
  const content = {
    en: {
      badge: "Vedic Guidance Impact",
      title: "Why 10,000+ People Depend On Authentic Kundli Reports",
      subtitle: "Stop navigating major life decisions blindfolded. Discover how celestial planetary alignment transforms your choices.",
      withoutHeader: "Without Kundli Insights",
      withoutSub: "Trial & Error Decisions",
      withHeader: "With Authentic Blueprint",
      withSub: "99.8% Planetary Math",
      recommended: "RECOMMENDED",
      cta: "Unlock My Vedic Blueprint Now",
      rows: [
        {
          category: "Career & Wealth",
          without: "Uncertainty about career growth & job transition timing",
          with: "Exact month-by-month career & wealth acceleration windows"
        },
        {
          category: "Relationships & Marriage",
          without: "Anxiety regarding relationship compatibility & marriage delays",
          with: "Deep relationship compatibility match clarity & harmony guidance"
        },
        {
          category: "Life Timing & Decisions",
          without: "Financial investments made during unfavorable planetary periods",
          with: "Advance awareness of major life phases & favorable timing"
        },
        {
          category: "Overcoming Setbacks",
          without: "Confusion about missing opportunities or recurring setbacks",
          with: "Clear roadmap based on 99.8% accurate planetary math"
        },
        {
          category: "Vedic Remedies",
          without: "Guessing life remedies without chart alignment",
          with: "Actionable simple remedies & guidance for your chart"
        }
      ]
    },
    hi: {
      badge: "वैदिक मार्गदर्शन का प्रभाव",
      title: "10,000+ लोग प्रामाणिक कुंडली रिपोर्ट पर भरोसा क्यों करते हैं?",
      subtitle: "जीवन के महत्वपूर्ण निर्णय अंधेरे में लेना बंद करें। जानें कि कैसे ग्रहों की स्थिति आपके निर्णयों को सही दिशा देती है।",
      withoutHeader: "बिना कुंडली अंतर्दृष्टि के",
      withoutSub: "अनुमानों पर आधारित जीवन",
      withHeader: "प्रामाणिक वैदिक ब्लूप्रिंट",
      withSub: "99.8% सटीक ग्रह गणित",
      recommended: "अनुशंसित",
      cta: "अभी अपना वैदिक ब्लूप्रिंट अनलॉक करें",
      rows: [
        {
          category: "करियर और धन",
          without: "करियर वृद्धि और नौकरी बदलने के सही समय पर अनिश्चितता",
          with: "महीने-दर-महीने करियर और धन वृद्धि के सटीक अवसर समय"
        },
        {
          category: "रिश्ते और विवाह",
          without: "रिश्तों की अनुकूलता और विवाह में देरी को लेकर चिंता",
          with: "गहन संबंध अनुकूलता स्पष्टता एवं सामंजस्य मार्गदर्शन"
        },
        {
          category: "जीवन का सही समय",
          without: "प्रतिकूल ग्रह अवधि के दौरान किए गए वित्तीय निवेश",
          with: "जीवन के महत्वपूर्ण चरणों और अनुकूल समय की अग्रिम जानकारी"
        },
        {
          category: "बाधाओं का समाधान",
          without: "बार-बार आने वाली बाधाओं और छुपे अवसरों को न समझ पाना",
          with: "99.8% सटीक ग्रह गणित पर आधारित स्पष्ट मार्गदर्शिका"
        },
        {
          category: "वैदिक उपाय",
          without: "बिना कुंडली विश्लेषण के उपाय चुनना",
          with: "आपकी जन्मपत्री के अनुकूल व्यावहारिक उपाय एवं मार्गदर्शन"
        }
      ]
    }
  };

  const t = content[lang];

  return (
    <section className="py-12 sm:py-20 px-3 sm:px-6 relative overflow-hidden bg-gradient-to-b from-[#08051e] via-[#0d0933] to-[#08051e] border-y border-amber-500/10">
      {/* Background glow effects */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-80 sm:w-96 h-80 sm:h-96 bg-rose-900/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-80 sm:w-96 h-80 sm:h-96 bg-emerald-900/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-14">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 font-extrabold text-[10px] sm:text-[11px] uppercase tracking-widest mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            {t.badge}
          </span>
          <h2 className="text-xl sm:text-3xl md:text-4xl font-serif font-bold text-white mb-3 leading-tight px-2">
            {t.title}
          </h2>
          <p className="text-slate-300 text-xs sm:text-base leading-relaxed max-w-2xl mx-auto px-2">
            {t.subtitle}
          </p>
        </div>

        {/* Side-by-Side Comparison Matrix */}
        <div className="bg-[#0f0b2e]/90 rounded-2xl sm:rounded-3xl border border-purple-800/40 shadow-2xl p-2.5 sm:p-6 backdrop-blur-md">
          {/* Table Header Row */}
          <div className="grid grid-cols-2 gap-2 sm:gap-4 mb-3 sm:mb-5">
            {/* Left Header - Without */}
            <div className="bg-rose-950/40 border border-rose-500/25 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 text-center flex flex-col items-center justify-center relative overflow-hidden">
              <div className="flex items-center gap-1.5 mb-1">
                <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-rose-400 shrink-0" />
                <h3 className="text-xs sm:text-base font-serif font-bold text-rose-200 leading-tight">
                  {t.withoutHeader}
                </h3>
              </div>
              <p className="text-[10px] sm:text-xs text-rose-300/70 font-medium hidden sm:block">
                {t.withoutSub}
              </p>
            </div>

            {/* Right Header - With */}
            <div className="bg-gradient-to-br from-emerald-950/80 via-emerald-900/60 to-emerald-950/80 border-2 border-emerald-400/50 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 text-center flex flex-col items-center justify-center relative shadow-lg shadow-emerald-950/40">
              <span className="absolute -top-2.5 right-2 sm:right-4 px-2 py-0.5 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-[9px] uppercase tracking-wider rounded-full shadow-md">
                {t.recommended}
              </span>
              <div className="flex items-center gap-1.5 mb-1">
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0" />
                <h3 className="text-xs sm:text-base font-serif font-bold text-emerald-200 leading-tight">
                  {t.withHeader}
                </h3>
              </div>
              <p className="text-[10px] sm:text-xs text-emerald-400 font-semibold hidden sm:block">
                {t.withSub}
              </p>
            </div>
          </div>

          {/* Table Body Rows */}
          <div className="space-y-2.5 sm:space-y-3.5">
            {t.rows.map((row, idx) => (
              <div key={idx} className="group">
                {/* Category label for mobile context */}
                <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400/90 mb-1 px-1 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                  {row.category}
                </div>

                <div className="grid grid-cols-2 gap-2 sm:gap-4">
                  {/* Left Cell - Without */}
                  <div className="bg-rose-950/20 hover:bg-rose-950/30 border border-rose-500/15 rounded-xl p-2.5 sm:p-3.5 transition-colors flex items-start gap-1.5 sm:gap-2">
                    <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-400/80 shrink-0 mt-0.5" />
                    <span className="text-[11px] sm:text-xs md:text-sm text-slate-300 leading-snug">
                      {row.without}
                    </span>
                  </div>

                  {/* Right Cell - With */}
                  <div className="bg-emerald-950/30 hover:bg-emerald-950/45 border border-emerald-500/30 rounded-xl p-2.5 sm:p-3.5 transition-colors flex items-start gap-1.5 sm:gap-2 shadow-sm">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="text-[11px] sm:text-xs md:text-sm text-emerald-100 font-semibold leading-snug">
                      {row.with}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-purple-800/30 text-center">
            <button
              onClick={onCtaClick}
              className="w-full sm:w-auto px-8 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white font-extrabold uppercase tracking-wider text-xs sm:text-sm shadow-xl shadow-amber-500/25 transition-all inline-flex items-center justify-center gap-2 cursor-pointer border border-amber-300/30 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              <span>{t.cta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
