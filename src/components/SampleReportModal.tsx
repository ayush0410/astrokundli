import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { X, Printer, Sparkles, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { 
  generateSampleReportHTML, 
  SAMPLE_REPORTS_METADATA, 
  SamplePlanId, 
  DUMMY_PERSON_A, 
  DUMMY_PERSON_B 
} from '../reportFramework/sampleReports';

interface SampleReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  samplePlanId: string;
  onSelectPlanId: (planId: string) => void;
  sampleLang: 'en' | 'hi';
  onSelectLang: (lang: 'en' | 'hi') => void;
  plans: any[];
}

export const SampleReportModal: React.FC<SampleReportModalProps> = ({
  isOpen,
  onClose,
  samplePlanId,
  onSelectPlanId,
  sampleLang,
  onSelectLang,
  plans,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  if (!isOpen) return null;

  const validPlanId: SamplePlanId = (['basic', 'yearly', 'career', 'marriage', 'match'].includes(samplePlanId))
    ? (samplePlanId as SamplePlanId)
    : 'career';

  const isHindi = sampleLang === 'hi';
  const sampleHtml = generateSampleReportHTML(validPlanId, isHindi);
  const currentMeta = SAMPLE_REPORTS_METADATA[validPlanId];

  const handlePrint = () => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.focus();
      iframeRef.current.contentWindow.print();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[150] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6"
    >
      <div className="bg-[#0b0826] rounded-3xl max-w-6xl w-full h-[92vh] max-h-[95vh] overflow-hidden flex flex-col shadow-2xl border border-amber-500/30 relative">
        {/* Modal Top Header */}
        <div className="px-5 py-4 bg-[#07041a] border-b border-amber-500/20 flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-slate-950 font-black shadow-md shrink-0">
              <Sparkles className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg md:text-xl font-serif font-bold text-white tracking-wide">
                  {isHindi ? "प्रामाणिक वैदिक सैंपल ब्लूप्रिंट" : "Authentic Vedic Production Sample"}
                </h2>
                <span className="bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full">
                  {currentMeta.pagesCount} {isHindi ? "पृष्ठ" : "Pages"}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 flex items-center gap-1.5 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                {validPlanId === 'match' ? (
                  <span>
                    {isHindi 
                      ? `डेमो कुंडली मिलान: ${DUMMY_PERSON_A.name} (${DUMMY_PERSON_A.pob}) एवं ${DUMMY_PERSON_B.name} (${DUMMY_PERSON_B.pob})`
                      : `Demo Matchmaking: ${DUMMY_PERSON_A.name} (${DUMMY_PERSON_A.pob}) & ${DUMMY_PERSON_B.name} (${DUMMY_PERSON_B.pob})`}
                  </span>
                ) : (
                  <span>
                    {isHindi 
                      ? `डेमो जातक विवरण: ${DUMMY_PERSON_A.name} (${DUMMY_PERSON_A.dob}, ${DUMMY_PERSON_A.tob}, ${DUMMY_PERSON_A.pob})`
                      : `Demo Seeker: ${DUMMY_PERSON_A.name} (${DUMMY_PERSON_A.dob}, ${DUMMY_PERSON_A.tob}, ${DUMMY_PERSON_A.pob})`}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end md:self-auto">
            {/* Language Switcher */}
            <div className="flex bg-slate-950/80 p-1 rounded-full border border-white/15 shadow-inner shrink-0">
              <button
                type="button"
                onClick={() => onSelectLang('en')}
                className={`px-3.5 py-1 rounded-full text-[11px] font-bold uppercase transition-all cursor-pointer ${
                  !isHindi
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md font-black'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onSelectLang('hi')}
                className={`px-3.5 py-1 rounded-full text-[11px] font-bold uppercase transition-all cursor-pointer ${
                  isHindi
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md font-black'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                हिन्दी
              </button>
            </div>

            {/* Print / Save PDF Button */}
            <button
              type="button"
              onClick={handlePrint}
              title={isHindi ? "रिपोर्ट प्रिंट / PDF डाउनलोड करें" : "Print or Save PDF"}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-bold transition-all border border-white/15 cursor-pointer shadow-sm active:scale-95"
            >
              <Printer className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">{isHindi ? "प्रिंट / PDF" : "Print PDF"}</span>
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 bg-white/10 hover:bg-rose-900/60 hover:border-rose-500/40 text-slate-300 hover:text-white rounded-full transition-all border border-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Plan Selector Tab Strip */}
        <div className="px-4 py-2.5 bg-[#0e0a30] border-b border-amber-500/15 flex items-center gap-2 overflow-x-auto scrollbar-thin shrink-0">
          {plans.map((p: any) => {
            const isActive = validPlanId === p.id;
            const meta = SAMPLE_REPORTS_METADATA[p.id as SamplePlanId];
            const pageCount = meta ? meta.pagesCount : (p.id === 'basic' ? 6 : 11);

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPlanId(p.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer border ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 border-amber-400 shadow-md scale-[1.02] font-black'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white hover:border-amber-500/30'
                }`}
              >
                <span>{p.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isActive ? 'bg-slate-950 text-amber-400 font-mono' : 'bg-white/10 text-slate-300'
                }`}>
                  {pageCount}P
                </span>
              </button>
            );
          })}
        </div>

        {/* Full Production HTML Document Viewport */}
        <div className="flex-1 w-full bg-[#333] overflow-hidden relative flex flex-col">
          <iframe
            ref={iframeRef}
            key={`${validPlanId}-${sampleLang}`}
            title="AstroKundli Production Sample Report"
            srcDoc={sampleHtml}
            className="w-full h-full border-0 bg-white"
            sandbox="allow-same-origin allow-scripts allow-modals allow-popups"
          />
        </div>

        {/* Modal Bottom Footer */}
        <div className="px-5 py-3 bg-[#07041a] border-t border-amber-500/20 flex flex-col sm:flex-row items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              {isHindi
                ? "यह नमूना वास्तविक प्रोडक्शन जनरेटर और 100% प्रामाणिक वैदिक एल्गोरिदम द्वारा निर्मित है।"
                : "Exact 1:1 production output rendered with high-precision Brihat Parashara Hora Shastra calculations."}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-full font-bold uppercase tracking-wider text-xs shadow-lg transition-all cursor-pointer shrink-0"
          >
            {isHindi ? "नमूना बंद करें" : "Close Sample"}
          </button>
        </div>
      </div>
    </motion.div>
  );
};
