import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { X, Sparkles, ShieldCheck, CheckCircle2, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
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
  const [zoomMode, setZoomMode] = useState<'fit' | '100' | '125'>('fit');

  if (!isOpen) return null;

  const validPlanId: SamplePlanId = (['basic', 'yearly', 'career', 'marriage', 'match'].includes(samplePlanId))
    ? (samplePlanId as SamplePlanId)
    : 'career';

  const isHindi = sampleLang === 'hi';
  const sampleHtml = generateSampleReportHTML(validPlanId, isHindi);

  const applyZoom = (mode: 'fit' | '100' | '125') => {
    setZoomMode(mode);
    const zoomVal = mode === 'fit' ? 0 : mode === '100' ? 1.0 : 1.25;
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage({ type: 'SET_SAMPLE_ZOOM', zoom: zoomVal }, '*');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[150] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-0 sm:p-4 md:p-6"
    >
      <div className="bg-[#0f1422] rounded-none sm:rounded-3xl max-w-6xl w-full h-[100dvh] sm:h-[92vh] max-h-none sm:max-h-[95vh] overflow-hidden flex flex-col shadow-2xl border-0 sm:border sm:border-amber-500/30 relative">
        {/* Modal Top Header */}
        <div className="px-3.5 sm:px-5 py-2.5 sm:py-3.5 bg-[#07041a] border-b border-amber-500/20 flex items-center justify-between gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-slate-950 font-black shadow-md shrink-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-slate-950" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg md:text-xl font-serif font-bold text-white tracking-wide truncate">
                {isHindi ? "सैंपल रिपोर्ट" : "Sample Report"}
              </h2>
              <p className="text-[10px] sm:text-[11px] text-slate-300 flex items-center gap-1 mt-0.5 truncate">
                <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400 shrink-0" />
                {validPlanId === 'match' ? (
                  <span className="truncate">
                    {isHindi 
                      ? `${DUMMY_PERSON_A.name} एवं ${DUMMY_PERSON_B.name}`
                      : `${DUMMY_PERSON_A.name} & ${DUMMY_PERSON_B.name}`}
                  </span>
                ) : (
                  <span className="truncate">
                    {`${DUMMY_PERSON_A.name} (${DUMMY_PERSON_A.pob})`}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Zoom Controls (Fit / 100% / 125%) */}
            <div className="hidden xs:flex items-center bg-slate-950/80 p-0.5 rounded-full border border-white/15 shadow-inner">
              <button
                type="button"
                onClick={() => applyZoom('fit')}
                title={isHindi ? "स्क्रीन अनुसार फ़िट करें" : "Fit to Screen"}
                className={`px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  zoomMode === 'fit'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Maximize2 className="w-3 h-3" />
                <span>{isHindi ? "फ़िट" : "Fit"}</span>
              </button>
              <button
                type="button"
                onClick={() => applyZoom('100')}
                title="100% Zoom"
                className={`px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer ${
                  zoomMode === '100'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                100%
              </button>
              <button
                type="button"
                onClick={() => applyZoom('125')}
                title="125% Zoom"
                className={`px-2 py-1 rounded-full text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer ${
                  zoomMode === '125'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                125%
              </button>
            </div>

            {/* Language Switcher */}
            <div className="flex bg-slate-950/80 p-0.5 sm:p-1 rounded-full border border-white/15 shadow-inner">
              <button
                type="button"
                onClick={() => onSelectLang('en')}
                className={`px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold uppercase transition-all cursor-pointer ${
                  !isHindi
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md font-black'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onSelectLang('hi')}
                className={`px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold uppercase transition-all cursor-pointer ${
                  isHindi
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md font-black'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                हिन्दी
              </button>
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 bg-white/10 hover:bg-rose-900/60 hover:border-rose-500/40 text-slate-300 hover:text-white rounded-full transition-all border border-white/10 cursor-pointer"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Plan Selector Tab Strip & Mobile Zoom Bar */}
        <div className="px-3 sm:px-4 py-2 bg-[#0e0a30] border-b border-amber-500/15 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-thin flex-1 py-0.5">
            {plans.map((p: any) => {
              const isActive = validPlanId === p.id;

              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectPlanId(p.id)}
                  className={`flex items-center gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap cursor-pointer border ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 border-amber-400 shadow-md scale-[1.02] font-black'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white hover:border-amber-500/30'
                  }`}
                >
                  <span>{p.name}</span>
                </button>
              );
            })}
          </div>

          {/* Quick Mobile Zoom Toggle (Visible on very small mobile screens) */}
          <div className="flex xs:hidden items-center bg-slate-950/90 rounded-full border border-white/15 p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => applyZoom(zoomMode === 'fit' ? '100' : 'fit')}
              className="px-2 py-0.5 rounded-full text-[10px] font-bold text-amber-400 bg-amber-500/10 cursor-pointer"
            >
              {zoomMode === 'fit' ? (isHindi ? "ज़ूम" : "Zoom") : (isHindi ? "फ़िट" : "Fit")}
            </button>
          </div>
        </div>

        {/* Full Production HTML Document Viewport */}
        <div className="flex-1 w-full bg-[#1e1e24] overflow-hidden relative flex flex-col">
          <iframe
            ref={iframeRef}
            key={`${validPlanId}-${sampleLang}`}
            title={isHindi ? "सैंपल रिपोर्ट" : "Sample Report"}
            srcDoc={sampleHtml}
            className="w-full h-full border-0 bg-[#1e1e24]"
            sandbox="allow-same-origin allow-scripts allow-modals allow-popups"
          />
        </div>

        {/* Modal Bottom Footer */}
        <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 bg-[#07041a] border-t border-amber-500/20 flex flex-row items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-slate-400 min-w-0">
            <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />
            <span className="truncate">
              {isHindi
                ? "100% प्रामाणिक वैदिक एल्गोरिदम द्वारा निर्मित।"
                : "Exact 1:1 production output rendered with Brihat Parashara Hora Shastra."}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 sm:px-6 py-1.5 sm:py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-full font-bold uppercase tracking-wider text-[10px] sm:text-xs shadow-lg transition-all cursor-pointer shrink-0"
          >
            {isHindi ? "बंद करें" : "Close"}
          </button>
        </div>
      </div>
    </motion.div>
  );
};
