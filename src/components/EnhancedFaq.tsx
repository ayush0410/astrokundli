import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, Sparkles, HelpCircle, ShieldCheck, Search } from 'lucide-react';

interface EnhancedFaqProps {
  lang: 'en' | 'hi';
}

export default function EnhancedFaq({ lang }: EnhancedFaqProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | 'accuracy' | 'delivery' | 'privacy'>('all');
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'all', nameEn: 'All Questions', nameHi: 'सभी प्रश्न' },
    { id: 'accuracy', nameEn: 'Accuracy & Calculations', nameHi: 'सटीकता एवं गणना' },
    { id: 'delivery', nameEn: 'Delivery & PDF', nameHi: 'डिलीवरी एवं PDF' },
    { id: 'privacy', nameEn: 'Privacy & Refund Guarantee', nameHi: 'गोपनीयता एवं रिफंड' },
  ];

  const faqs = [
    {
      category: 'accuracy',
      qEn: 'Why should I use AstroKundli AI instead of a general AI tool?',
      qHi: 'मुझे सामान्य AI टूल के बजाय AstroKundli AI का उपयोग क्यों करना चाहिए?',
      aEn: "General AI tools can answer astrology questions, but you still need to provide the right context, know what to ask, and make sense of the response. AstroKundli AI is designed specifically around Vedic astrology: your birth details are used to calculate your chart first, and the resulting astrological factors are then organized into a structured, personalized report. You don't need to know astrology or formulate detailed prompts.",
      aHi: 'सामान्य AI टूल ज्योतिष संबंधी सवालों के जवाब दे सकते हैं, लेकिन आपको सही संदर्भ प्रदान करना होता है, यह जानना होता है कि क्या पूछना है, और उत्तर को समझना होता है। AstroKundli AI को विशेष रूप से वैदिक ज्योतिष के आधार पर तैयार किया गया है: पहले आपके जन्म विवरण से आपकी कुंडली की गणना की जाती है, और फिर प्राप्त ज्योतिषीय कारकों को एक संरचित, व्यक्तिगत रिपोर्ट में व्यवस्थित किया जाता है। आपको ज्योतिष जानने या विस्तृत प्रॉम्प्ट बनाने की आवश्यकता नहीं है।'
    },
    {
      category: 'accuracy',
      qEn: 'How are the Vedic Kundli calculations performed?',
      qHi: 'वैदिक कुंडली की गणनाएं कैसे की जाती हैं?',
      aEn: 'Our reports utilize high-precision planetary ephemeris algorithms combined with classical Brihat Parashara Hora Shastra principles. Calculations account for exact latitude, longitude, and timezone down to the second, calculating your Ascendant, houses, Nakshatras, and Vimshottari Dashas before AI interpretation.',
      aHi: 'हमारी रिपोर्ट्स उच्च-सटीक प्लेनेटरी एफामेरिस एल्गोरिदम और शास्त्रीय बृहत् पराशर होरा शास्त्र के सिद्धांतों का उपयोग करती हैं। गणनाएं सेकंड तक सटीक अक्षांश, देशांतर और समय क्षेत्र पर आधारित होती हैं, जिससे AI व्याख्या से पहले आपके लग्न, भाव, नक्षत्र और विंशोत्तरी दशा की सटीक गणना की जाती है।'
    },
    {
      category: 'delivery',
      qEn: 'How and when will I receive my PDF report?',
      qHi: 'मुझे मेरी PDF रिपोर्ट कैसे और कब मिलेगी?',
      aEn: 'Your report is delivered directly to your registered email address within minutes of order placement. You will receive a clean, fully-formatted PDF report right in your email inbox.',
      aHi: 'आपकी रिपोर्ट ऑर्डर देने के कुछ ही मिनटों के भीतर सीधे आपके पंजीकृत ईमेल पते पर भेजी जाती है। आपको अपने ईमेल इनबॉक्स में पूरी तरह से फॉर्मेट की गई PDF रिपोर्ट प्राप्त होगी।'
    },
    {
      category: 'accuracy',
      qEn: 'What if I do not know my exact time of birth?',
      qHi: 'यदि मुझे अपना सटीक जन्म समय नहीं पता तो क्या करें?',
      aEn: 'If you do not know your exact birth minute, simply select the "Exact Time Unknown" checkbox during order entry. Our system automatically applies a standard 12:00 PM noon birth chart baseline for reliable Lagna estimation.',
      aHi: 'यदि आपको अपना सटीक जन्म समय नहीं पता है, तो बस विवरण भरते समय "सटीक समय नहीं पता" वाले बॉक्स को टिक करें। हमारा सिस्टम सटीक लग्न अनुमान के लिए स्वचालित रूप से 12:00 बजे दोपहर के मानक चार्ट का उपयोग करता है।'
    },
    {
      category: 'privacy',
      qEn: 'Is my personal birth data kept private and confidential?',
      qHi: 'क्या मेरा व्यक्तिगत विवरण निजी और सुरक्षित रहता है?',
      aEn: '100% Yes. We strictly respect your privacy and do not sell, share, or monetize your personal details. All birth information is encrypted via 256-bit SSL protocols and used solely for generating your report.',
      aHi: '100% हाँ। हम आपकी गोपनीयता का सम्मान करते हैं और आपके विवरण को साझा या बेचते नहीं हैं। सभी जानकारी 256-बिट SSL प्रोटोकॉल से एन्क्रिप्टेड रहती है और केवल आपकी रिपोर्ट बनाने के लिए उपयोग की जाती है।'
    },
    {
      category: 'privacy',
      qEn: 'What is your refund policy if report generation fails?',
      qHi: 'यदि रिपोर्ट जनरेट नहीं हो पाती है तो आपकी रिफंड नीति क्या है?',
      aEn: 'If our system encounters a technical error and fails to deliver your report, an automated 100% refund is initiated immediately to your original payment mode. Depending on your bank, it usually reflects in your account within 2 to 5 business days.',
      aHi: 'यदि हमारी प्रणाली में कोई तकनीकी समस्या आती है और रिपोर्ट वितरित नहीं हो पाती है, तो आपके मूल भुगतान माध्यम में तुरंत 100% रिफंड की प्रक्रिया शुरू कर दी जाती है। आपके बैंक के अनुसार यह आमतौर पर 2 से 5 कार्यदिवसों में आपके खाते में दिख जाता है।'
    },
    {
      category: 'delivery',
      qEn: 'Can I choose between Hindi and English language reports?',
      qHi: 'क्या मैं हिंदी और अंग्रेजी भाषा में रिपोर्ट प्राप्त कर सकता/सकती हूँ?',
      aEn: 'Yes! Before generating your report, you can select your preferred language (English or Hindi). All text, chart analysis, and planetary remedies will be formatted in your chosen language.',
      aHi: 'हाँ! रिपोर्ट तैयार करने से पहले आप अपनी पसंदीदा भाषा (अंग्रेजी या हिंदी) चुन सकते हैं। सभी विवरण, चार्ट विश्लेषण और उपाय आपकी चुनी गई भाषा में प्राप्त होंगे।'
    }
  ];

  const filteredFaqs = faqs.filter(faq => {
    const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
    const qText = lang === 'en' ? faq.qEn : faq.qHi;
    const aText = lang === 'en' ? faq.aEn : faq.aHi;
    const matchesSearch = !searchQuery || qText.toLowerCase().includes(searchQuery.toLowerCase()) || aText.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="faq" className="py-20 px-4 sm:px-6 relative bg-[#09061e] border-t border-amber-500/10">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 font-extrabold text-[11px] uppercase tracking-widest mb-3">
            <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
            {lang === 'en' ? "Got Questions?" : "सामान्य प्रश्न"}
          </span>
          <h2 className="text-2xl sm:text-4xl font-serif font-bold text-white mb-3">
            {lang === 'en' ? "Frequently Asked Questions" : "अक्सर पूछे जाने वाले सवाल"}
          </h2>
          <p className="text-slate-300 text-sm">
            {lang === 'en' ? "Everything you need to know about our authentic Vedic Kundli reports." : "हमारी वैदिक कुंडली रिपोर्ट्स के बारे में आपके सभी प्रश्नों के उत्तर।"}
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative mb-8 max-w-lg mx-auto">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lang === 'en' ? "Search questions (e.g. accuracy, refund, PDF)..." : "सवाल खोजें (जैसे सटीकता, रिफंड, PDF)..."}
            className="w-full pl-11 pr-4 py-3 bg-[#120d38] border border-amber-500/20 rounded-2xl text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500/50 transition-colors"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                activeCategory === cat.id
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-[#120d38] text-slate-300 border-white/10 hover:border-amber-500/30'
              }`}
            >
              {lang === 'en' ? cat.nameEn : cat.nameHi}
            </button>
          ))}
        </div>

        {/* Accordion List */}
        <div className="space-y-3">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={idx}
                  className="bg-[#100c36] border border-amber-500/20 rounded-2xl overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left font-serif font-bold text-sm sm:text-base text-white flex items-center justify-between gap-4 cursor-pointer hover:text-amber-300 transition-colors"
                  >
                    <span>{lang === 'en' ? faq.qEn : faq.qHi}</span>
                    <ChevronDown className={`w-4 h-4 text-amber-400 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pt-1 text-slate-300 text-xs sm:text-sm leading-relaxed border-t border-amber-500/10">
                          {lang === 'en' ? faq.aEn : faq.aHi}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8 text-slate-400 text-xs">
              {lang === 'en' ? "No questions match your search." : "आपकी खोज से मेल खाता कोई प्रश्न नहीं मिला।"}
            </div>
          )}
        </div>

        {/* Trust Seal Banner Below FAQ */}
        <div className="mt-12 p-6 rounded-3xl bg-gradient-to-r from-amber-950/30 via-amber-900/20 to-amber-950/30 border border-amber-500/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                {lang === 'en' ? "Trusted by 10,000+ Users Across India & Worldwide" : "भारत एवं विश्वभर में 10,000+ उपयोगकर्ताओं द्वारा विश्वसनीय"}
              </h4>
              <p className="text-[11px] text-slate-300 mt-0.5">
                {lang === 'en' ? "Authentic, Encrypted & Verified Vedic Astrology Reports" : "प्रामाणिक, एन्क्रिप्टेड एवं सत्यापित वैदिक ज्योतिष रिपोर्ट"}
              </p>
            </div>
          </div>
          <a
            href="#pricing"
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs uppercase tracking-wider whitespace-nowrap transition-transform active:scale-95"
          >
            {lang === 'en' ? "Choose My Report" : "अपनी रिपोर्ट चुनें"}
          </a>
        </div>
      </div>
    </section>
  );
}
