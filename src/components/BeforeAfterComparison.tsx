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
      badge: "Why a full chart",
      title: "A sun-sign horoscope vs. your own chart",
      subtitle: "Newspaper horoscopes are written for 1 in 12 people. Your report is worked out from your exact birth date, time and place.",
      withoutHeader: "Sun-sign horoscope",
      withoutSub: "Same text for everyone with your sign",
      withHeader: "Your AstroKundli report",
      withSub: "Calculated from your birth details",
      recommended: "YOUR CHART",
      cta: "Get my free Kundli",
      rows: [
        {
          category: "Career & money",
          without: "General advice like \"a good week for work\"",
          with: "Which periods suit a job change, a raise request or new work"
        },
        {
          category: "Relationships",
          without: "Sign-to-sign compatibility lists",
          with: "Your relationship style and, for couples, 36-point Gun Milan"
        },
        {
          category: "Timing",
          without: "Weekly or monthly predictions",
          with: "Your running Dasha period and the months that stand out this year"
        },
        {
          category: "Personality",
          without: "12 personality types",
          with: "Ascendant, Moon sign and Nakshatra read together"
        },
        {
          category: "Remedies",
          without: "Generic lucky colours and numbers",
          with: "A few simple, practical suggestions tied to your chart"
        }
      ]
    },
    hi: {
      badge: "पूरी कुंडली क्यों",
      title: "राशिफल बनाम आपकी अपनी कुंडली",
      subtitle: "अख़बार का राशिफल हर 12 में से 1 व्यक्ति के लिए लिखा जाता है। आपकी रिपोर्ट आपकी सही जन्म तिथि, समय और स्थान से बनती है।",
      withoutHeader: "राशिफल",
      withoutSub: "आपकी राशि वाले सभी के लिए एक जैसा",
      withHeader: "आपकी AstroKundli रिपोर्ट",
      withSub: "आपके जन्म विवरण से गणना",
      recommended: "आपकी कुंडली",
      cta: "मुफ़्त कुंडली पाएं",
      rows: [
        {
          category: "करियर और पैसा",
          without: "\"काम के लिए अच्छा सप्ताह\" जैसी सामान्य बातें",
          with: "नौकरी बदलने, प्रमोशन या नए काम के लिए कौन-सा समय ठीक है"
        },
        {
          category: "रिश्ते",
          without: "राशि-से-राशि मिलान की सूचियां",
          with: "आपका रिश्तों का स्वभाव और जोड़ों के लिए 36 गुण मिलान"
        },
        {
          category: "समय",
          without: "साप्ताहिक या मासिक भविष्यवाणी",
          with: "आपकी चल रही दशा और इस साल के ख़ास महीने"
        },
        {
          category: "स्वभाव",
          without: "12 तरह के व्यक्तित्व",
          with: "लग्न, चंद्र राशि और नक्षत्र को साथ में पढ़ा गया"
        },
        {
          category: "उपाय",
          without: "सामान्य शुभ रंग और अंक",
          with: "आपकी कुंडली से जुड़े कुछ आसान, व्यावहारिक सुझाव"
        }
      ]
    }
  };

  const t = content[lang];

  return (
    <section className="py-12 sm:py-20 px-3 sm:px-6 relative overflow-hidden bg-gradient-to-b from-[#0f1422] via-[#111827] to-[#0f1422] border-y border-amber-500/10">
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
        <div className="bg-[#0f0b2e]/90 rounded-2xl sm:rounded-3xl border border-slate-800/40 shadow-2xl p-2.5 sm:p-6 backdrop-blur-md">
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
          <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-slate-800/30 text-center">
            <button
              onClick={onCtaClick}
              className="w-full sm:w-auto px-8 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white font-extrabold uppercase tracking-wider text-xs sm:text-sm shadow-xl shadow-amber-500/25 transition-all inline-flex items-center justify-center gap-2 cursor-pointer border border-amber-300/30 hover:scale-[1.02] active:scale-[0.98]"
            >
             
              <span>{t.cta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
