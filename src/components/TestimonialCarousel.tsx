import React, { useState } from 'react';
import { Star, BadgeCheck, Loader2 } from 'lucide-react';

export interface TestimonialItem {
  id: string;
  name: string;
  rating: number;
  comment: string;
  location?: string;
  category?: string;
  verified?: boolean;
  createdAt?: string | null;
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

const PAGE_SIZE = 6;

function getInitials(name: string): string {
  if (!name || name === 'Anonymous' || name === 'अज्ञात') return '•';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return parts[0].slice(0, 2).toUpperCase();
}

function formatDate(iso: string | null | undefined, lang: 'en' | 'hi'): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Shows only real, order-verified customer reviews from the API.
 * No invented reviews, cities or badges: every detail shown comes from the review itself.
 */
export default function TestimonialCarousel({
  testimonials,
  lang,
  showFeedbackForm,
  setShowFeedbackForm,
  reviewGoalFilter,
  setReviewGoalFilter,
  isFetchingTestimonials = false,
}: TestimonialCarouselProps) {
  const [visible, setVisible] = useState(PAGE_SIZE);

  const filteredList = testimonials.filter((item) => {
    if (reviewGoalFilter === 'all') return true;
    const c = (item.comment || '').toLowerCase();
    if (reviewGoalFilter === 'career') return /career|job|work|business|promotion|money|wealth|नौकरी|करियर|व्यापार|प्रमोशन|धन/.test(c);
    if (reviewGoalFilter === 'relationship') return /marriag|wedding|spouse|partner|relation|match|love|milan|विवाह|शादी|जीवनसाथी|रिश्ता|मिलान/.test(c);
    if (reviewGoalFilter === 'yearly') return /year|forecast|dasha|future|predict|period|वर्ष|भविष्य|दशा|वार्षिक/.test(c);
    return true;
  });

  const count = testimonials.length;
  const average = count > 0 ? testimonials.reduce((s, t) => s + (Number(t.rating) || 0), 0) / count : 0;

  const openForm = () => {
    setShowFeedbackForm(true);
    setTimeout(() => document.getElementById('feedback-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  };

  const filters = [
    { id: 'all' as const, en: 'All', hi: 'सभी' },
    { id: 'career' as const, en: 'Career & money', hi: 'करियर एवं धन' },
    { id: 'relationship' as const, en: 'Marriage & love', hi: 'विवाह एवं प्रेम' },
    { id: 'yearly' as const, en: 'Year forecast', hi: 'वार्षिक भविष्यफल' },
  ];

  return (
    <div className="w-full">
      {!showFeedbackForm && (
        <div className="mb-6 flex flex-col items-center gap-4 px-2">
          {count > 0 && (
            <p className="text-sm text-slate-300">
              {lang === 'en'
                ? <>Rated <strong className="text-white">{average.toFixed(1)} / 5</strong> by {count} customer{count === 1 ? '' : 's'} who bought a report</>
                : <>{count} ग्राहकों द्वारा औसत रेटिंग <strong className="text-white">{average.toFixed(1)} / 5</strong></>}
            </p>
          )}
          {count > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {filters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => { setReviewGoalFilter(f.id); setVisible(PAGE_SIZE); }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    reviewGoalFilter === f.id
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-transparent text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {lang === 'en' ? f.en : f.hi}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={openForm}
            className="px-4 py-2 rounded-lg border border-slate-600 text-slate-200 text-sm font-semibold hover:border-amber-500 hover:text-white transition-colors cursor-pointer"
          >
            {lang === 'en' ? 'Bought a report? Write a review' : 'रिपोर्ट ली है? समीक्षा लिखें'}
          </button>
        </div>
      )}

      {isFetchingTestimonials ? (
        <div className="py-12 text-center text-slate-400 text-sm flex flex-col items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
          <span>{lang === 'en' ? 'Loading reviews…' : 'समीक्षाएं लोड हो रही हैं…'}</span>
        </div>
      ) : count === 0 ? (
        <div className="py-8 text-center text-slate-400 text-sm px-4 max-w-md mx-auto">
          {lang === 'en'
            ? 'Reviews from customers appear here. Only people with a real order ID can post one.'
            : 'ग्राहकों की समीक्षाएं यहां दिखती हैं। केवल असली ऑर्डर आईडी वाले लोग ही समीक्षा लिख सकते हैं।'}
        </div>
      ) : filteredList.length === 0 ? (
        <div className="py-8 text-center text-slate-400 text-sm">
          {lang === 'en' ? 'No reviews on this topic yet.' : 'इस विषय पर अभी कोई समीक्षा नहीं है।'}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto px-2">
            {filteredList.slice(0, visible).map((item) => {
              const date = formatDate(item.createdAt, lang);
              const displayName = item.name === 'Anonymous' ? (lang === 'en' ? 'Anonymous' : 'अज्ञात') : item.name;
              return (
                <figure key={item.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 flex flex-col">
                  <div className="flex items-center gap-0.5 mb-3" aria-label={`${item.rating} out of 5`}>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star key={i} className={`w-4 h-4 ${i < item.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}`} />
                    ))}
                  </div>
                  <blockquote className="text-sm leading-relaxed text-slate-200 flex-1">{item.comment}</blockquote>
                  <figcaption className="mt-4 pt-3 border-t border-slate-800 flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 text-xs font-semibold flex items-center justify-center shrink-0">
                      {getInitials(item.name)}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-white truncate">{displayName}</span>
                      <span className="flex items-center gap-1.5 text-xs text-slate-400">
                        {item.verified && (
                          <span className="inline-flex items-center gap-1 text-emerald-400">
                            <BadgeCheck className="w-3.5 h-3.5" />
                            {lang === 'en' ? 'Verified order' : 'सत्यापित ऑर्डर'}
                          </span>
                        )}
                        {item.verified && date && <span aria-hidden>·</span>}
                        {date && <span>{date}</span>}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
          {filteredList.length > visible && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 text-sm hover:border-slate-500 cursor-pointer"
              >
                {lang === 'en' ? 'Show more reviews' : 'और समीक्षाएं देखें'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
