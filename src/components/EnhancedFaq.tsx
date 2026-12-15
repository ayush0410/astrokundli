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
      qEn: 'Why use AstroKundli instead of asking a chatbot?',
      qHi: 'चैटबॉट से पूछने के बजाय AstroKundli क्यों?',
      aEn: "A chatbot can talk about astrology, but it does not calculate your chart, and you have to know what to ask. AstroKundli first calculates your planets, houses and Dasha periods from your birth details, then writes them up in a fixed structure for the area you chose, so you get the same depth whether or not you know astrology.",
      aHi: "चैटबॉट ज्योतिष की बात कर सकता है, लेकिन वह आपकी कुंडली की गणना नहीं करता और आपको पता होना चाहिए कि क्या पूछना है। AstroKundli पहले आपके जन्म विवरण से ग्रह, भाव और दशा की गणना करता है, फिर उन्हें आपके चुने हुए विषय के लिए एक तय ढांचे में लिखता है।"
    },
    {
      category: 'accuracy',
      qEn: 'How are the Vedic Kundli calculations performed?',
      qHi: 'वैदिक कुंडली की गणनाएं कैसे की जाती हैं?',
      aEn: "Planet positions are calculated from your exact date, time and place using the astronomy-engine ephemeris, converted to sidereal with Lahiri Ayanamsa. Houses are whole-sign and timing uses Vimshottari Dasha. Monthly guidance uses the real positions of the planets in each month. The written interpretation is then produced with AI from these calculated factors.",
      aHi: "ग्रहों की स्थिति आपकी सही तारीख़, समय और स्थान से astronomy-engine एफ़ेमेरिस द्वारा गणना कर लाहिड़ी अयनांश से निरयन में बदली जाती है। भाव पूर्ण-राशि पद्धति से और समय विंशोत्तरी दशा से निकाला जाता है। मासिक मार्गदर्शन हर महीने ग्रहों की असली स्थिति पर आधारित है। फिर इन गणनाओं से लिखित व्याख्या AI की मदद से बनती है।"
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
      aEn: "Tick \"Exact Time Unknown\" and we use 12:00 noon. Your Moon sign, Nakshatra and monthly transit guidance usually stay reliable, but your Ascendant and anything based on houses may be off. If you find your birth time later, contact us with your order ID.",
      aHi: "\"सटीक समय नहीं पता\" चुनें, तब हम दोपहर 12:00 बजे का समय लेते हैं। आपकी चंद्र राशि, नक्षत्र और मासिक गोचर आमतौर पर सही रहते हैं, लेकिन लग्न और भावों पर आधारित बातें बदल सकती हैं। बाद में जन्म समय मिल जाए तो ऑर्डर आईडी के साथ हमसे संपर्क करें।"
    },
    {
      category: 'privacy',
      qEn: 'Is my personal birth data kept private and confidential?',
      qHi: 'क्या मेरा व्यक्तिगत विवरण निजी और सुरक्षित रहता है?',
      aEn: "Yes. Your details are used only to make your report and are never sold or shared for marketing. Data is sent over HTTPS. To write the interpretation, your name and chart details are sent to Google's Gemini API, and payments are handled by Razorpay.",
      aHi: "हाँ। आपका विवरण केवल आपकी रिपोर्ट बनाने के लिए उपयोग होता है, कभी बेचा या मार्केटिंग के लिए साझा नहीं किया जाता। डेटा HTTPS से भेजा जाता है। व्याख्या लिखने के लिए आपका नाम और कुंडली विवरण Google की Gemini API को भेजे जाते हैं, और भुगतान Razorpay संभालता है।"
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
                {lang === 'en' ? "Still have a question?" : "अभी भी कोई सवाल है?"}
              </h4>
              <p className="text-[11px] text-slate-300 mt-0.5">
                {lang === 'en' ? "Start with the free Kundli and see the format before you pay for anything." : "पहले मुफ़्त कुंडली लें और कुछ भी ख़रीदने से पहले रिपोर्ट का प्रारूप देखें।"}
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
