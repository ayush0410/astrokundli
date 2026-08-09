/// <reference types="vite/client" />
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Map, 
  MapPin,
  Moon, 
  Sun, 
  Globe, 
  Zap, 
  ShieldCheck, 
  MessageSquare, 
  Mail,
  Phone,
  ArrowRight,
  ChevronDown,
  Star,
  Lock,
  Calendar,
  Loader2,
  Download,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Share2,
  X,
  ChevronRight,
  Compass,
  Menu,
  Headphones,
  Instagram,
  Facebook
} from 'lucide-react';
import Markdown from 'react-markdown';

import { jsPDF } from 'jspdf';
import * as Astronomy from 'astronomy-engine';
import Admin from './Admin';
import FreeZodiacCenter from './components/FreeZodiacCenter';
import FeatureCarousel from './components/FeatureCarousel';
import TestimonialCarousel from './components/TestimonialCarousel';
import PricingCarousel from './components/PricingCarousel';
import StickyMobileCta from './components/StickyMobileCta';
import LiveSocialProofToast from './components/LiveSocialProofToast';
import BeforeAfterComparison from './components/BeforeAfterComparison';
import EnhancedFaq from './components/EnhancedFaq';
import { sampleReports } from './data/sampleReports';
import { PremiumCompatibilityReport } from './components/PremiumCompatibilityReport';
import { calculateKundliMatch, calculateCompatibility } from './lib/zodiacCompatibility';
import vedicHeroBg from './assets/images/vedic_hero_bg_1783680263334.jpg';

const WhatsAppIcon = ({ className = "w-4 h-4 text-emerald-600" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984a9.96 9.96 0 001.333 4.993L2 22l5.233-1.237a9.96 9.96 0 004.779 1.221h.005c5.505 0 9.988-4.478 9.989-9.984 0-2.669-1.038-5.176-2.925-7.062A9.925 9.925 0 0012.012 2zm5.832 14.19c-.247.691-1.228 1.265-1.988 1.433-.521.115-1.202.207-3.488-.737-2.926-1.208-4.808-4.185-4.954-4.381-.146-.195-1.187-1.58-1.187-3.013 0-1.433.751-2.138 1.018-2.428.267-.291.583-.364.777-.364.194 0 .388.002.558.01.182.008.425-.069.664.505.247.594.849 2.073.923 2.223.074.15.123.325.025.52-.098.195-.147.316-.292.485-.146.17-.307.38-.438.51-.146.145-.298.303-.128.594.17.291.755 1.246 1.621 2.018 1.113.992 2.052 1.3 2.343 1.445.291.146.461.122.631-.073.17-.194.728-.849.922-1.14.195-.291.388-.243.655-.146.267.097 1.699.801 1.99 9.46.291.146.438.219.51.34.073.121.073.704-.174 1.395z"/>
  </svg>
);

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", 
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", 
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", 
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", 
  "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", 
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", 
  "Lakshadweep", "Puducherry"
];

const content: any = {
  en: {
    nav: { benefits: "Why Us", howItWorks: "How It Works", what: "What's Inside", pricing: "Reports", faq: "FAQ", buy: "Get Free Kundli", track: "Track Order", kundli: "Kundli", compatibility: "Compatibility", findPartner: "Find Partner", premiumReports: "Premium Reports" },
    hero: { tagline: "Instant AI Vedic Kundli", headline: "Your sun sign is just the headline. Here's your full story..", subheadline: "Within minutes you'll discover Why you think differently Why relationships repeat Your strongest life advantage Your biggest blind spot", cta: "Unlock My Destiny", getNow: "Get your free report now" },
    howItWorks: { title: "Flow of the Stars", steps: [ { title: "Fill Details", desc: "Name, Date, Time, and Place of birth. Select Hindi or English." }, { title: "AI Analysis", desc: "Our Vedic system & neural engine process your patterns instantly." }, { title: "Instant Delivery", desc: "Receive your PDF by Email within minutes." } ] },
    whatsInside: { title: "What's in your report?", items: [ "High-Precision Astronomical AI Hybrid", "Executive Summary of Your Destiny", "Career, Wealth & Health Deep Analysis", "Propitious Phases & Date Windows", "Specific Actions & Astro-Remedies" ], sampleCta: "View Sample Report", explorePremiumCta: "Explore Premium Kundlis" },
    benefits: { title: "Why AstroKundliAI?", items: [ { icon: <Compass className="w-6 h-6 text-amber-600" />, title: "Precision Astro-Hybrid", desc: "Highly precise mathematical calculations based on Vedic mathematical algorithms and advanced AI models." }, { icon: <Zap className="w-6 h-6 text-amber-600" />, title: "24/7 Fast Delivery", desc: "No waiting for human astrologers. Instant reports delivered within minutes." }, { icon: <Globe className="w-6 h-6 text-amber-600" />, title: "Hindi + English", desc: "Get perfect clarity in the language you are most comfortable with." }, { icon: <ShieldCheck className="w-6 h-6 text-amber-600" />, title: "Private & Secure", desc: "Your birth data is used only for generation and is never shared with third parties." } ] },
    pricing: { title: "Select Your Kundli", sub: "Choose from our complimentary starter service or dive into premium professional Vedic analyses.", plans: [ { id: 'basic', name: "Discover Yourself", price: "Free", originalPrice: "₹398", desc: "Concise overview of personality & life traits, delivered as a complimentary planetary overview.", features: ["Personality overview", "Life tendencies", "Instant PDF"], cta: "Unlock My Destiny" }, { id: 'yearly', name: "2026 Life Forecast", price: "₹499", originalPrice: "₹998", desc: "A deeper look at the broader year ahead.", badge: "Recommended", features: ["Year overview", "Month windows", "Propitious phases"], cta: "Get Full Forecast" }, { id: 'match', name: "Compatibility Analysis", price: "₹399", originalPrice: "₹798", desc: "Horoscope Matching & Compatibility Report.", popular: true, badge: "Most Popular", features: ["Astagoota compatibility", "Couple Gun Milan points", "Relationship harmony remedies"], cta: "Analyze Compatibility" }, { id: 'marriage', name: "Relationship & Marriage Blueprint", price: "₹299", originalPrice: "₹598", desc: "Relationship style, ideal partner & marriage timeline.", features: ["General compatibility", "Relationship style & partner traits", "Marriage timing & remedies"], cta: "Unlock Relationship & Marriage Blueprint" }, { id: 'career', name: "Career & Wealth Blueprint", price: "₹199", originalPrice: "₹398", desc: "Deep dive into strengths & professional timing.", features: ["Career strengths", "Suitable fields", "Rough timing"], cta: "Unlock Prosperity Path" } ] },
    form: { title: "Vedic astrology needs your exact birth time & place to calculate your real planetary positions - that's what makes this more accurate than a sun-sign horoscope.", fields: { name: "Name", dob: "Date of Birth", tob: "Time of Birth", birthPlace: "Birth Place", lang: "Language", type: "Report Type", email: "Email Address", phone: "Contact Number" }, submit: "Proceed to Payment", processing: "Processing...", selectState: "Select State", contactNote: "* Optional: Provide an email to receive your report directly.", langEnglish: "English", langHindi: "Hindi", agreement: { title: "I understand:", items: [ "Reports are generated with high-precision mathematical models and AI synthesis.", "No refund shall be processed after successful report generation.", "In case of report generation failure, refund shall be automatically processed." ] }, accuracyNote: "High-Precision Astro Calculations" },
    result: {
      queued: {
        title: "Success! ✨",
        successText: "Report will be sent on your email shortly",
        desc: "Please check your inbox (and spam folder) for the PDF attachment.",
        generateNew: "Generate Another Report",
        tryAgain: "Try Again"
      },
      generating: { title: "Aligning the Stars...", desc: "Our AI is analyzing planet positions and calculating your custom Vedic insights.", waitMsg: "Calculation in progress..." },
      error: { title: "Heavens are Hazy", desc: "An error occurred while calculating your chart. Please try again or reach out to support." },
      success: { title: "Ready!", desc1: "Personalized", desc2: "Generated", emailSentTo: "Sent to", whatsappSentTo: "Data for", support: "Contact Us:", downloadBtn: "Download PDF", preparingBtn: "Preparing...", whatsappBtn: "Share" }
    },
    alerts: { reportNotAvailable: "Report data is not available for download.", pdfFailed: "PDF generation failed.", shareNotSupported: "Sharing not supported.", contactRequired: "Please provide email or phone.", verifyFailed: "Payment Verification Failed!", verifyError: "Verification error.", paymentFailed: "Payment Failed: ", error: "Error: " },
    pdf: { page: "Page", of: "of", footer: "- AstroKundli - Peek Into Your Destiny", dateLabel: "DATE:" },
    common: { selectedPlan: "Selected:" },
    faq: { title: "Common Inquiries", items: [ { q: "How accurate is the AI?", a: "Our AI is trained on centuries of Vedic data, providing high-precision mathematical calculations 24/7." }, { q: "Will I really get it in minutes?", a: "Yes, our automated systems generate and deliver your report via email almost instantly." }, { q: "Is my privacy protected?", a: "We only use your data for generation. No public profiles or shared data." }, { q: "I entered an incorrect email ID. How do I get my report?", a: "Reach out to the support team with your order id and the correct email address. They will manually extract your report and resend it to your correct email ID." }, { q: "Payment successful but I did not receive my report. What do I do?", a: "Reach out to the support team with your order id. They will verify your order and extract the report manually to send to you." }, { q: "What payment methods are supported?", a: "We support multiple secure payment options, including popular cards, UPI platforms, and net banking gateways." } ] },
    contact: { title: "Contact Us", fields: { name: "Your Name", contact: "Contact Details", orderId: "Order ID (Optional)", type: "Request Type", message: "Your Message" }, types: ["Complaint", "Query", "Feedback"], submit: "Send Message", success: "Message sent successfully!", successSub: "We will get back to you shortly." }
  },
  hi: {
    nav: { benefits: "क्यों हम", howItWorks: "कैसे काम करता है", what: "रिपोर्ट में क्या है", pricing: "रिपोर्ट्स", faq: "प्रश्न", buy: "मुफ्त कुंडली", track: "ट्रैक रिपोर्ट", kundli: "कुंडली", compatibility: "अनुकूलता", findPartner: "जोड़ी खोजें", premiumReports: "प्रीमियम रिपोर्ट्स" },
    hero: { tagline: "त्वरित AI वैदिक कुंडली", headline: "आपकी सूर्य राशि तो सिर्फ एक हेडलाइन है। यहाँ आपकी पूरी कहानी है...", subheadline: "उच्च-सटीक गणनाओं के साथ व्यक्तिगत वैदिक अंतर्दृष्टि प्राप्त करें। अंग्रेजी और हिंदी में 24/7 उपलब्ध।", cta: "अपना भाग्य अनलॉक करें", getNow: "अभी अपनी मुफ्त रिपोर्ट लें" },
    howItWorks: { title: "सितारों का प्रवाह", steps: [ { title: "विवरण भरें", desc: "नाम, जन्म तिथि, समय और जन्म स्थान। हिंदी या अंग्रेजी चुनें।" }, { title: "AI विश्लेषण", desc: "हमारा वैदिक सिस्टम और न्यूरल इंजन आपके पैटर्न को तुरंत प्रोसेस करता है।" }, { title: "त्वरित डिलीवरी", desc: "मिनटों के भीतर ईमेल द्वारा अपनी पीडीएफ प्राप्त करें।" } ] },
    whatsInside: { title: "आपकी रिपोर्ट में क्या है?", items: [ "अत्यधिक सटीक खगोलीय गणना और वैदिक मॉडल", "आपके भाग्य का विस्तृत सारांश", "करियर, धन और स्वास्थ्य का गहरा विश्लेषण", "शुभ समय और विशिष्ट तिथियां", "ज्योतिषीय उपाय और समाधान" ], sampleCta: "नमूना रिपोर्ट देखें", explorePremiumCta: "प्रीमियम कुंडली देखें" },
    benefits: { title: "AstroKundliAI क्यों?", items: [ { icon: <Compass className="w-6 h-6 text-amber-600" />, title: "उच्च-सटीक वैदिक गणित", desc: "वैदिक गणितीय सिद्धांतों और उन्नत एआई एल्गोरिदम का उपयोग करके अत्यधिक सटीक गणना।" }, { icon: <Zap className="w-6 h-6 text-amber-600" />, title: "24/7 तेज़ डिलीवरी", desc: "मानव ज्योतिषी का इंतज़ार नहीं। मिनटों में अपनी रिपोर्ट प्राप्त करें।" }, { icon: <Globe className="w-6 h-6 text-amber-600" />, title: "हिंदी + अंग्रेजी", desc: "अपनी पसंदीदा भाषा में पूर्ण स्पष्टता प्राप्त करें।" }, { icon: <ShieldCheck className="w-6 h-6 text-amber-600" />, title: "सुरक्षित और निजी", desc: "आपका डेटा केवल रिपोर्ट बनाने के लिए उपयोग किया जाता है और किसी के साथ साझा नहीं किया जाता।" } ] },
    pricing: { title: "अपनी कुंडली चुनें", sub: "हमारे मुफ़्त प्लान से शुरुआत करें या गहरी व्यावसायिक विश्लेषण रिपोर्ट्स प्राप्त करें।", plans: [ { id: 'basic', name: "स्वयं को खोजें (Discover Yourself)", price: "मुफ्त", originalPrice: "₹398", desc: "व्यक्तित्व और जीवन का संक्षिप्त विवरण, हमारी ओर से उपहार स्वरूप त्वरित पीडीएफ।", features: ["व्यक्तित्व अवलोकन", "जीवन प्रवृत्तियां", "त्वरित PDF"], cta: "अपना भाग्य अनलॉक करें" }, { id: 'yearly', name: "2026 लाइफ फोरकास्ट", price: "₹499", originalPrice: "₹998", desc: "आने वाले वर्ष का विस्तृत विश्लेषण।", badge: "सर्वश्रेष्ठ विकल्प", features: ["वर्ष का अवलोकन", "महीने दर महीने", "शुभ तिथियां"], cta: "रिपोर्ट लें" }, { id: 'match', name: "अनुकूलता विश्लेषण", price: "₹399", originalPrice: "₹798", desc: "पारस्परिक कुंडली मिलान एवं गुण मिलान रिपोर्ट।", popular: true, badge: "सबसे लोकप्रिय", features: ["अष्टकूट अनुकूलता", "गुण मिलान स्कोर (36 में से)", "वैदिक शांति उपाय"], cta: "अनुकूलता का विश्लेषण करें" }, { id: 'marriage', name: "रिलेशनशिप एवं मैरिज ब्लूप्रिंट", price: "₹299", originalPrice: "₹598", desc: "संबंध शैली, जीवनसाथी लक्षण एवं विवाह समयरेखा।", features: ["सामान्य अनुकूलता", "संबंध शैली और जीवनसाथी लक्षण", "विवाह समयरेखा एवं उपाय"], cta: "रिलेशनशिप एवं मैरिज ब्लूप्रिंट अनलॉक करें" }, { id: 'career', name: "करियर और धन ब्लूप्रिंट", price: "₹199", originalPrice: "₹398", desc: "ताकत और व्यावसायिक समय का गहरा विश्लेषण।", features: ["करियर स्ट्रेंथ", "उपयुक्त क्षेत्र", "समय का अनुमान"], cta: "समृद्धि पथ अनलॉक करें" } ] },
    form: { title: "वैदिक ज्योतिष को आपकी वास्तविक ग्रहों की स्थिति की गणना करने के लिए आपके सटीक जन्म समय और स्थान की आवश्यकता होती है - यही इसे केवल सूर्य-राशि (सन-साइन) राशिफल से अधिक सटीक बनाता है।", fields: { name: "नाम", dob: "जन्म तिथि", tob: "जन्म समय", birthPlace: "जन्म स्थान", lang: "भाषा", type: "रिपोर्ट प्रकार", email: "ईमेल पता", phone: "संपर्क नंबर" }, submit: "भुगतान के लिए आगे बढ़ें", processing: "प्रक्रिया जारी है...", selectState: "राज्य चुनें", contactNote: "* वकल्पक: अपनी रपोर्ट सीधे प्राप्त करने के लिए ईमेल प्रदान करें।", langEnglish: "अंग्रेज़ी", langHindi: "हिंदी", agreement: { title: "मैं समझता/समझती हूँ:", items: [ "रिपोर्ट उच्च-सटीक वैदिक गणित और एआई संश्लेषण के साथ तैयार की जाती हैं।", "सफल रिपोर्ट जनरेशन के बाद कोई रिफंड प्रक्रिया नहीं की जाएगी।", "रिपोर्ट जनरेशन विफलता के मामले में, रिफंड स्वचालित रूप से प्रोसेस किया जाएगा।" ] }, accuracyNote: "अत्यधिक सटीक वैदिक गणना" },
    result: {
      queued: {
        title: "सफलता! ✨",
        successText: "रिपोर्ट शीघ्र ही आपके ईमेल पर भेज दी जाएगी",
        desc: "कृपया पीडीएफ अटैचमेंट के लिए अपना इनबॉक्स (और स्पैम) देखें।",
        generateNew: "एक और रिपोर्ट बनाएं",
        tryAgain: "फिर से प्रयास करें"
      },
      generating: { title: "सितारों का मिलान...", desc: "हमारा एआई ग्रहों की स्थिति का विश्लेषण कर रहा है और आपकी कुंडली की गणना कर रहा है।", waitMsg: "गणना प्रगति पर है..." },
      error: { title: "आकाश धुंधला है", desc: "चार्ट की गणना करते समय त्रुटि हुई। कृपया पुन: प्रयास करें या सहायता लें।" },
      success: { title: "तैयार!", desc1: "व्यक्तिगत", desc2: "जनरेट किया गया", emailSentTo: "भेजा गया", whatsappSentTo: "डेटा", support: "संपर्क:", downloadBtn: "डाउनलोड PDF", preparingBtn: "तैयार हो रहा है...", whatsappBtn: "साझा करें" }
    },
    alerts: { reportNotAvailable: "रिपोर्ट उपलब्ध नहीं है।", pdfFailed: "पीडीएफ विफल।", shareNotSupported: "शेयर समर्थित नहीं है।", contactRequired: "ईमेल या फोन दर्ज करें।", verifyFailed: "भुगतान सत्यापन विफल!", verifyError: "सत्यापन त्रुटि।", paymentFailed: "भुगतान विफल: ", error: "त्रुटि: " },
    pdf: { page: "पृष्ठ", of: "कुल", footer: "- AstroKundli - Peek Into Your Destiny", dateLabel: "दिनांक:" },
    common: { selectedPlan: "चयनित:" },
    faq: { title: "अक्सर पूछे जाने वाले प्रश्न", items: [ { q: "AI कितना सटीक है?", a: "हमारा AI सदियों के वैदिक डेटा पर प्रशिक्षित है, जो 24/7 उच्च-सटीक गणना प्रदान करता है। " }, { q: "क्या वाकई मिनटों में रिपोर्ट मिलेगी?", a: "हाँ, हमारी स्वचालित प्रणाली लगभग तुरंत रिपोर्ट वितरित करती है।" }, { q: "क्या मेरी गोपनीयता सुरक्षित है?", a: "हम केवल रिपोर्ट बनाने के लिए डेटा का उपयोग करते हैं।" }, { q: "मैंने गलत ईमेल आईडी दर्ज कर दी है। मुझे मेरी रिपोर्ट कैसे मिलेगी?", a: "अपनी ऑर्डर आईडी और सही ईमेल पते के साथ सहायता टीम से संपर्क करें। वे आपके लिए आपकी रिपोर्ट मैन्युअल रूप से निकालकर आपके सही ईमेल पते पर भेज देंगे।" }, { q: "भुगतान सफल रहा लेकिन मुझे अपनी रिपोर्ट नहीं मिली। मैं क्या करूँ?", a: "अपनी ऑर्डर आईडी के साथ सहायता टीम से संपर्क करें। वे आपके ऑर्डर की पुष्टि करेंगे और आपको भेजने के लिए मैन्युअल रूप से रिपोर्ट निकाल लेंगे।" }, { q: "भुगतान के कौन से तरीके उपलब्ध हैं?", a: "हम यूपीआई (UPI), डेबिट/क्रेडिट कार्ड और प्रमुख भारतीय नेट बैंकिंग सहित सुरक्षित भुगतान विधियों का समर्थन करते हैं।" } ] }
  }
};

const PlaceAutocomplete = ({ 
  value = '', 
  onChange, 
  onPlaceSelected, 
  placeholder = "Enter Birth City (e.g., Delhi, India)",
  dark = false
}: { 
  apiKey?: string, 
  value?: string, 
  onChange?: (val: string) => void, 
  onPlaceSelected: (place: any) => void, 
  placeholder?: string,
  dark?: boolean
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [suggestions, setSuggestions] = useState<Array<{ placeId: string; description: string; mainText: string; secondaryText: string }>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<any>(null);

  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    if (onChange) onChange(val);
    onPlaceSelected({ formatted_address: val });
    setSelectedIndex(-1);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    if (val.trim().length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    debounceTimer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/places/autocomplete?input=${encodeURIComponent(val.trim())}`);
        const data = await res.json();
        if (data && Array.isArray(data.predictions) && data.predictions.length > 0) {
          setSuggestions(data.predictions);
          setIsOpen(true);
        } else {
          setSuggestions([]);
          setIsOpen(false);
        }
      } catch (err) {
        console.warn("[PLACE-AUTOCOMPLETE] Search fetch notice:", err);
        setSuggestions([]);
        setIsOpen(false);
      } finally {
        setIsLoading(false);
      }
    }, 280);
  };

  const handleSelectSuggestion = (suggestion: { description: string }) => {
    setInputValue(suggestion.description);
    if (onChange) onChange(suggestion.description);
    onPlaceSelected({ formatted_address: suggestion.description });
    setIsOpen(false);
    setSuggestions([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        e.preventDefault();
        handleSelectSuggestion(suggestions[selectedIndex]);
      } else {
        setIsOpen(false);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="relative flex items-center">
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => {
            if (suggestions.length > 0 && inputValue.trim().length >= 2) {
              setIsOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={dark
            ? "w-full pl-10 pr-10 py-3 rounded-xl border border-amber-500/30 focus:border-amber-400 outline-none text-white placeholder-slate-400 font-medium bg-[#1a153b] transition-all"
            : "w-full pl-10 pr-10 py-3 rounded-xl border border-amber-600/15 focus:border-amber-600 outline-none text-slate-900 font-medium bg-white transition-all"}
        />
        <div className="absolute left-3.5 pointer-events-none text-amber-500/80 flex items-center">
          <MapPin className="w-4 h-4" />
        </div>
        {isLoading ? (
          <div className="absolute right-3.5 pointer-events-none text-amber-400 flex items-center">
            <Loader2 className="w-4 h-4 animate-spin" />
          </div>
        ) : inputValue ? (
          <button
            type="button"
            onClick={() => {
              setInputValue('');
              if (onChange) onChange('');
              onPlaceSelected({ formatted_address: '' });
              setSuggestions([]);
              setIsOpen(false);
            }}
            className="absolute right-3.5 text-slate-400 hover:text-amber-400 p-0.5 rounded-full transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        ) : null}
      </div>

      {/* Custom Autocomplete Dropdown */}
      <AnimatePresence>
        {isOpen && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className={dark
              ? "absolute z-50 left-0 right-0 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-amber-500/30 bg-[#161133] shadow-2xl divide-y divide-purple-900/30"
              : "absolute z-50 left-0 right-0 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-amber-600/20 bg-white shadow-2xl divide-y divide-slate-100"}
          >
            {suggestions.map((item, idx) => (
              <button
                key={item.placeId + '_' + idx}
                type="button"
                onClick={() => handleSelectSuggestion(item)}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`w-full text-left px-4 py-2.5 text-xs sm:text-sm flex items-center gap-2.5 transition-colors ${
                  idx === selectedIndex
                    ? dark ? "bg-amber-500/20 text-amber-200" : "bg-amber-50 text-amber-900 font-semibold"
                    : dark ? "text-slate-200 hover:bg-amber-500/10" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <MapPin className={`w-3.5 h-3.5 shrink-0 ${dark ? "text-amber-400" : "text-amber-600"}`} />
                <div className="flex flex-col truncate">
                  <span className="font-semibold truncate">{item.mainText}</span>
                  {item.secondaryText && (
                    <span className={`text-[10px] sm:text-xs truncate ${dark ? "text-slate-400" : "text-slate-500"}`}>
                      {item.secondaryText}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const VedicChart = ({ astroData }: { astroData: any[] | null }) => {
  if (!astroData || !Array.isArray(astroData)) return null;
  const houseCoordinates: { [key: number]: { x: number, y: number } } = {
    1: { x: 200, y: 160 }, 2: { x: 100, y: 80 }, 3: { x: 40, y: 140 }, 4: { x: 120, y: 200 },
    5: { x: 40, y: 260 }, 6: { x: 100, y: 320 }, 7: { x: 200, y: 280 }, 8: { x: 300, y: 320 },
    9: { x: 360, y: 260 }, 10: { x: 280, y: 200 }, 11: { x: 360, y: 140 }, 12: { x: 300, y: 80 }
  };
  const houseData: { [key: number]: any[] } = {};
  for (let i = 1; i <= 12; i++) houseData[i] = [];
  astroData.forEach(p => {
    const h = parseInt(p.House) || 1;
    if (h >= 1 && h <= 12) houseData[h].push(p);
  });
  const lagnaInfo = astroData.find(p => p.PlanetName === 'Lagna' || p.Planet === 'Lagna' || p.PlanetName === 'Ascendant');
  const signs = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
  let startSignIdx = 0;
  if (lagnaInfo) {
    const signName = lagnaInfo.SignName || lagnaInfo.Sign;
    startSignIdx = signs.findIndex(s => s.toLowerCase() === signName?.toLowerCase());
    if (startSignIdx === -1) startSignIdx = 0;
  }
  const getSignNumber = (houseNum: number) => ((startSignIdx + houseNum - 1) % 12) + 1;
  const getPlanetCode = (name: string) => {
    const codes: {[key: string]: string} = { 'Sun': 'Su', 'Moon': 'Mo', 'Mars': 'Ma', 'Mercury': 'Me', 'Jupiter': 'Ju', 'Venus': 'Ve', 'Saturn': 'Sa', 'Rahu': 'Ra', 'Ketu': 'Ke', 'Lagna': 'Asc' };
    return codes[name] || name.substring(0, 2);
  };
  return (
    <div className="w-[500px] h-[500px] mx-auto my-12 bg-white/40 backdrop-blur-md relative p-12 border border-white/50 shadow-[0_20px_50px_rgba(217,119,6,0.15)] rounded-[60px]" style={{ width: '500px', height: '500px' }}>
      <div className="absolute top-8 left-8">
        <Sparkles className="w-4 h-4 text-emerald-500/20" />
      </div>
      <div className="absolute bottom-8 right-8">
        <Moon className="w-4 h-4 text-amber-500/20" />
      </div>
      <div className="absolute top-1/2 -left-4 -translate-y-1/2">
        <Star className="w-3 h-3 text-amber-400/20 animate-pulse" />
      </div>
      <div className="absolute top-1/2 -right-4 -translate-y-1/2">
        <Star className="w-3 h-3 text-amber-400/20 animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
      <div className="absolute inset-4 border border-amber-600/10 rounded-[45px] pointer-events-none"></div>
      <svg width="400" height="400" viewBox="-10 -10 420 420" className="overflow-visible mx-auto relative z-10 transition-transform hover:scale-[1.01] duration-700">
        <rect x="0" y="0" width="400" height="400" fill="none" stroke="#d97706" strokeWidth="2" />
        <line x1="0" y1="0" x2="400" y2="400" stroke="#d97706" strokeWidth="1" />
        <line x1="400" y1="0" x2="0" y2="400" stroke="#d97706" strokeWidth="1" />
        <line x1="200" y1="0" x2="0" y2="200" stroke="#d97706" strokeWidth="1" />
        <line x1="0" y1="200" x2="200" y2="400" stroke="#d97706" strokeWidth="1" />
        <line x1="200" y1="400" x2="400" y2="200" stroke="#d97706" strokeWidth="1" />
        <line x1="400" y1="200" x2="200" y2="0" stroke="#d97706" strokeWidth="1" />
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(house => {
          const coords = houseCoordinates[house];
          const planets = houseData[house];
          return (
            <g key={house}>
              <text x={coords.x} y={coords.y - 12} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#d97706" opacity="0.6">{getSignNumber(house)}</text>
              <g transform={`translate(${coords.x}, ${coords.y + 12})`}>
                {planets.map((p, idx) => (
                  <text key={idx} x={(idx % 2 - 0.5) * 22} y={Math.floor(idx / 2) * 14} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#0F172A">{getPlanetCode(p.PlanetName || p.Planet)}</text>
                ))}
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const CelestialBackground = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px]">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 border border-amber-500/10 rounded-full"
        />
        <motion.div 
          animate={{ rotate: -360 }}
          transition={{ duration: 180, repeat: Infinity, ease: "linear" }}
          className="absolute inset-[10%] border border-amber-500/5 rounded-full"
        />
        <motion.div 
          animate={{ rotate: 90 }}
          transition={{ duration: 240, repeat: Infinity, ease: "linear" }}
          className="absolute inset-[25%] border border-amber-500/10 rounded-full border-dashed"
        />
        
        {/* Animated Stars */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-amber-400 rounded-full"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0.2, 1, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 2 + Math.random() * 3,
              repeat: Infinity,
              delay: Math.random() * 5,
            }}
          />
        ))}
      </div>
      
      {/* Decorative Orbs */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-amber-100/30 rounded-full blur-3xl" />
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-emerald-50/20 rounded-full blur-3xl" />
    </div>
  );
};

export default function App() {
  const [isAdminPath, setIsAdminPath] = useState(window.location.pathname === '/admin');

  useEffect(() => {
    const handleLocationChange = () => {
      setIsAdminPath(window.location.pathname === '/admin');
    };
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  if (isAdminPath) {
    return <Admin />;
  }

  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const [freeZodiacTab, setFreeZodiacTab] = useState<'comp' | 'match'>('comp');
  const [scrolled, setScrolled] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{ id?: string, name: string, price: string } | null>(null);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [isOrderInView, setIsOrderInView] = useState(false);

  useEffect(() => {
    const el = document.getElementById('order');
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsOrderInView(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [showOrderForm]);

  const isUserFillingFormInView = showOrderForm && isOrderInView;
  const [showContactForm, setShowContactForm] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showSampleModal, setShowSampleModal] = useState(false);
  const [samplePlanId, setSamplePlanId] = useState<string>('career');
  const [sampleLang, setSampleLang] = useState<'en' | 'hi'>('en');
  const [contactForm, setContactForm] = useState({ name: '', contact: '', message: '', orderId: '', type: 'Query' });
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [latestOrderId, setLatestOrderId] = useState<string | null>(null);
  const [isQueued, setIsQueued] = useState(false);
  const [showTrackModal, setShowTrackModal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [mobileServicesExpanded, setMobileServicesExpanded] = useState(false);
  const [trackOrderId, setTrackOrderId] = useState('');
  const [trackStatus, setTrackStatus] = useState<{ status: string, email?: string, orderId?: string, paymentId?: string, plan?: string, name?: string, phone?: string } | null>(null);
  const [isTrackLoading, setIsTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [paymentStep, setPaymentStep] = useState<'form' | 'processing' | 'result'>('form');

  // Support Chatbot states
  const [showSupportBot, setShowSupportBot] = useState(false);
  const [supportMessages, setSupportMessages] = useState<Array<{ id: number, role: 'assistant' | 'user', text: string }>>([
    { id: 1, role: 'assistant', text: "Pranam! I am AstroKundli's AI Support Assistant. ✨\n\nHow may I help you today? Ask me anything about the application's unique astronomical calculations, report details, or pricing. You can also type your Order ID (e.g. AK-XXXXXXXX) to check its status or request a manual email re-send." }
  ]);
  const [supportInput, setSupportInput] = useState('');
  const [isSupportLoading, setIsSupportLoading] = useState(false);
  const [supportOrderId, setSupportOrderId] = useState('');
  const [chatbotActiveOrder, setChatbotActiveOrder] = useState<any>(null);
  const [chatbotActionLoading, setChatbotActionLoading] = useState(false);
  const [chatbotFeedback, setChatbotFeedback] = useState<string | null>(null);
  const [isEditingChatbotEmail, setIsEditingChatbotEmail] = useState(false);
  const [newChatbotEmail, setNewChatbotEmail] = useState('');
  const [isWaitingForFurtherSupportInput, setIsWaitingForFurtherSupportInput] = useState(false);
  const supportScrollRef = useRef<HTMLDivElement>(null);
  const supportBotRef = useRef<HTMLDivElement>(null);

  // Testimonials and Feedback States
  const DEFAULT_TESTIMONIALS = [
    { 
      id: 'f0', 
      name: "Vikram & Neha", 
      rating: 5, 
      comment: "Did not expect this level of accuracy. The Match Making Blueprint gave us deep insights into our relationship dynamics. Married 8 years and 90% of it is spot on!" 
    },
    { 
      id: 'f_dhruv', 
      name: "Dhruv K.", 
      rating: 5, 
      comment: "I purchased the Career & Wealth Blueprint. The detailed timing for my career transitions and financial Mahadasha was spot-on. Highly recommended!" 
    },
    { 
      id: 'f1', 
      name: "Aarav Sharma", 
      rating: 5, 
      comment: "Incredible accuracy. The 2026 Cosmic Forecast report perfectly predicted key career transitions and timing. The Hindi PDF option is super helpful." 
    },
    { 
      id: 'f2', 
      name: "Priya Patel", 
      rating: 5, 
      comment: "I purchased the Career & Wealth Blueprint. The layout is beautiful, easy to download, and the insights on my core financial timing were spot-on!" 
    },
    { 
      id: 'f3', 
      name: "Riya & Dev", 
      rating: 5, 
      comment: "Ngl was kinda skeptical at first but the Match Making Blueprint blew my mind 😭 literally called out our exact communication vibe & red flags. 10/10 worth it!!" 
    },
    { 
      id: 'f4', 
      name: "Sneha T.", 
      rating: 5, 
      comment: "honestly tried the free Discover Yourself report for fun and it was so acurate i immediately brought the 2026 Cosmic Forecast. best decision ever frfr" 
    },
    { 
      id: 'f5', 
      name: "Ananya S.", 
      rating: 5, 
      comment: "bro the 2026 Cosmic Forecast is so spot on it's actually scary?? gave me exact timeline for my career moves. lowkey obsessed 💫" 
    },
    { 
      id: 'f6', 
      name: "Rahul Verma", 
      rating: 4, 
      comment: "Very detailed Kundli analysis. The integration of high-precision calculations with clear AI guidance is top tier." 
    },
    { 
      id: 'f7', 
      name: "Kabir M.", 
      rating: 5, 
      comment: "got the Career & Wealth Blueprint and fr it gave me so much clarity on my job change timing. absolute W app, report arrived instantly!" 
    }
  ];

  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [testimonials, setTestimonials] = useState<Array<{ id: string, name: string, rating: number, comment: string, category?: string }>>(DEFAULT_TESTIMONIALS);
  const [reviewGoalFilter, setReviewGoalFilter] = useState<'all' | 'career' | 'relationship' | 'yearly'>('all');
  const [visibleReviewCount, setVisibleReviewCount] = useState<number>(6);
  const [formStep, setFormStep] = useState<1 | 2 | 3>(1);
  const [validationError, setValidationError] = useState<string | null>(null);

  const triggerAlert = (msg: string) => {
    setValidationError(msg);
    setTimeout(() => {
      const banner = document.getElementById('validation-alert-banner');
      if (banner) {
        banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        document.getElementById('order')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };
  const [isFetchingTestimonials, setIsFetchingTestimonials] = useState(false);
  const [feedbackName, setFeedbackName] = useState('');
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [postAnonymously, setPostAnonymously] = useState(false);
  const [feedbackOrderId, setFeedbackOrderId] = useState('');
  const [showSuccessReview, setShowSuccessReview] = useState(false);
  const [openFaqs, setOpenFaqs] = useState<Record<number, boolean>>({});

  const fetchTestimonials = async () => {
    try {
      setIsFetchingTestimonials(true);
      const res = await fetch('/api/testimonials');
      if (res.ok) {
        const data = await res.json();
        // Client-side positive safety check (Rating >= 4)
        if (Array.isArray(data) && data.length > 0) {
          const positiveReviews = data.filter((item: any) => item.rating >= 4);
          if (positiveReviews.length > 0) {
            setTestimonials(positiveReviews);
          }
        }
      }
    } catch (err) {
      // Gracefully fall back to preloaded default testimonials
    } finally {
      setIsFetchingTestimonials(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const isReviewFlow = searchParams.get('review') === 'true' || searchParams.get('action') === 'review' || window.location.hash.includes('feedback') || window.location.hash.includes('review');
      const orderIdParam = searchParams.get('orderId') || searchParams.get('order_id');
      const nameParam = searchParams.get('name');
      
      if (orderIdParam) {
        const cleanId = orderIdParam.toUpperCase().trim();
        setFeedbackOrderId(cleanId);
        if (!nameParam) {
          fetch(`/api/report-status/${cleanId}`)
            .then(res => res.json())
            .then(data => {
              if (data && data.name) {
                setFeedbackName(data.name);
              }
            })
            .catch(() => {});
        }
      }
      if (nameParam) {
        setFeedbackName(nameParam.trim());
      }
      if (isReviewFlow || orderIdParam) {
        setShowFeedbackForm(true);
        setTimeout(() => {
          const feedbackSection = document.getElementById('feedback-form') || document.getElementById('testimonials');
          if (feedbackSection) {
            feedbackSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 800);
      }

      // Handle direct plan selection via URL query param e.g. ?plan=yearly or ?plan=career
      const planParam = searchParams.get('plan') || searchParams.get('selectPlan');
      if (planParam) {
        const normPlan = planParam.toLowerCase().trim();
        let targetPlanId = normPlan;
        if (normPlan === '2026' || normPlan === 'life-forecast' || normPlan === 'yearly') targetPlanId = 'yearly';
        if (normPlan === 'career-wealth' || normPlan === 'wealth' || normPlan === 'career') targetPlanId = 'career';
        if (normPlan === 'compatibility' || normPlan === 'match') targetPlanId = 'match';
        if (normPlan === 'relationship' || normPlan === 'marriage') targetPlanId = 'marriage';
        if (normPlan === 'free' || normPlan === 'discover' || normPlan === 'basic') targetPlanId = 'basic';

        const allPlans = content.en.pricing.plans;
        const foundPlan = allPlans.find((p: any) => p.id === targetPlanId);
        if (foundPlan) {
          setSelectedPlan(foundPlan);
          setShowOrderForm(true);
          const scrollToOrder = () => {
            const orderEl = document.getElementById('order') || document.getElementById('pricing');
            if (orderEl) {
              orderEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          };
          setTimeout(scrollToOrder, 300);
          setTimeout(scrollToOrder, 800);
        }
      }
    } catch (err) {
      console.warn("Error reading query params", err);
    }
  }, []);

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackOrderId.trim()) {
      setFeedbackError("Order ID is required to verify your purchase.");
      return;
    }
    const finalName = postAnonymously ? 'Anonymous' : feedbackName.trim();
    if (!postAnonymously && !finalName) {
      setFeedbackError("Please specify your name or select 'Post anonymously'.");
      return;
    }
    if (!feedbackComment.trim()) {
      setFeedbackError("Please fill out your review text.");
      return;
    }
    try {
      setIsSubmittingFeedback(true);
      setFeedbackError(null);
      setFeedbackSuccess(null);
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: finalName,
          rating: feedbackRating,
          comment: feedbackComment.trim(),
          orderId: feedbackOrderId.trim(),
          isAnonymous: postAnonymously
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedbackSuccess(lang === 'en' ? "Thank you! Your verified review has been successfully posted." : "धन्यवाद! आपकी सत्यापित समीक्षा सफलतापूर्वक सबमिट हो गई है।");
        setFeedbackName('');
        setFeedbackComment('');
        setFeedbackOrderId('');
        setFeedbackRating(5);
        setPostAnonymously(false);
        fetchTestimonials(); // Dynamic update
      } else {
        setFeedbackError(data.error || "Unable to submit feedback.");
      }
    } catch (err) {
      console.error("[SUBMIT-FEEDBACK-ERR]", err);
      setFeedbackError("Error submitting feedback. Please try again.");
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        showSupportBot &&
        supportBotRef.current &&
        !supportBotRef.current.contains(event.target as Node)
      ) {
        setShowSupportBot(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSupportBot]);

  const handleSendSupportMessage = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const textToSend = (customText || supportInput).trim();
    if (!textToSend) return;

    if (!customText) {
      setSupportInput('');
    }

    setShowQuickSuggestions(false);

    const newUserMsg = { id: Date.now(), role: 'user' as const, text: textToSend };
    const updatedMessages = [...supportMessages, newUserMsg];
    setSupportMessages(updatedMessages);
    setIsSupportLoading(true);

    // Intercept "Need further support" triggering
    if (textToSend.toLowerCase().includes("need further support") || textToSend.toLowerCase().includes("further support")) {
      setTimeout(() => {
        setSupportMessages(prev => [
          ...prev,
          {
            id: Date.now() + 1,
            role: 'assistant' as const,
            text: "I understand you need further support! 🙏 Please type the details of your request or issue below.\n\nOnce you hit send, I will immediately compile your basic details and submit a formal support ticket to our administration team (monikajhnjhnwl@gmail.com)."
          }
        ]);
        setIsWaitingForFurtherSupportInput(true);
        setIsSupportLoading(false);
      }, 500);
      return;
    }

    // Intercept if we are active and waiting for custom user support input to forward to admin
    if (isWaitingForFurtherSupportInput) {
      try {
        const triggerRes = await fetch('/api/contact-support', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: chatbotActiveOrder?.name || formData.name || 'Chatbot User',
            contact: chatbotActiveOrder?.email || formData.email || formData.phone || 'No contact details',
            message: `User inquiry via Need Help? support bot: "${textToSend}"`,
            orderId: chatbotActiveOrder?.orderId || supportOrderId || 'None matched',
            type: 'Query'
          })
        });

        if (triggerRes.ok) {
          setSupportMessages(prev => [
            ...prev,
            { id: Date.now() + 1, role: 'assistant' as const, text: "✨ **Support Ticket Sent!**\n\nPranam! I have generated a support email and sent it to our administration. We will review your message: \"" + textToSend + "\" and get back to you soon." }
          ]);
        } else {
          const errData = await triggerRes.json();
          setSupportMessages(prev => [
            ...prev,
            { id: Date.now() + 1, role: 'assistant' as const, text: `⚠️ **Failed to dispatch ticket:** ${errData.error || 'Server error'}. Please try again.` }
          ]);
        }
      } catch (err) {
        setSupportMessages(prev => [
          ...prev,
          { id: Date.now() + 1, role: 'assistant' as const, text: "I apologize, there was an issue transferring your ticket. Please retry." }
        ]);
      } finally {
        setIsSupportLoading(false);
        setIsWaitingForFurtherSupportInput(false);
      }
      return;
    }

    try {
      // Look for any order IDs in current message or previous messages to pass as context
      let detectedOrderId = '';
      const match = textToSend.match(/AK-[0-9A-F]{8}/i);
      if (match) {
        detectedOrderId = match[0].toUpperCase();
      } else {
        // Fallback to searching order history or state
        if (supportOrderId) {
          detectedOrderId = supportOrderId;
        } else if (latestOrderId) {
          detectedOrderId = latestOrderId;
        }
      }

      const response = await fetch('/api/support/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: updatedMessages.map(m => ({
            role: m.role,
            content: m.text,
          })),
          orderId: detectedOrderId,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setSupportMessages(prev => [
          ...prev,
          { id: Date.now() + 1, role: 'assistant' as const, text: data.text }
        ]);
        if (data.orderDetected) {
          setSupportOrderId(data.orderDetected);
        }
      } else {
        setSupportMessages(prev => [
          ...prev,
          { id: Date.now() + 1, role: 'assistant' as const, text: `I apologize, there was an issue connecting to the celestial network: ${data.error || 'Connection failed'}. Please try again shortly!` }
        ]);
      }
    } catch (err) {
      setSupportMessages(prev => [
        ...prev,
        { id: Date.now() + 1, role: 'assistant' as const, text: "I apologize, Pranam. I experienced a slight network alignment lag. Please try again." }
      ]);
    } finally {
      setIsSupportLoading(false);
    }
  };

  const handleChatbotEmailResend = async () => {
    if (!chatbotActiveOrder) return;
    setChatbotActionLoading(true);
    setChatbotFeedback(null);
    try {
      const triggerRes = await fetch(`/api/contact-support`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: chatbotActiveOrder.name || 'Chatbot User',
          contact: chatbotActiveOrder.email || 'N/A',
          message: `User is requesting a report email re-send for Order ID: ${chatbotActiveOrder.orderId}. Please verify and re-send.`,
          orderId: chatbotActiveOrder.orderId,
          type: 'Query'
        })
      });

      if (triggerRes.ok) {
        setChatbotFeedback("Support request sent to admin!");
        setSupportMessages(prev => [
          ...prev,
          { id: Date.now(), role: 'assistant', text: `✨ **Re-send Request Submitted!**\n\nI have successfully generated a support email and sent it to our team. We will review the order details and re-send the report manually to **${chatbotActiveOrder.email}**.` }
        ]);
      } else {
        const data = await triggerRes.json();
        setChatbotFeedback(`Failed to submit request: ${data.error || 'Server error'}`);
      }
    } catch (err) {
      setChatbotFeedback("Error submitting support request.");
    } finally {
      setChatbotActionLoading(false);
    }
  };

  const handleChatbotEmailUpdateAndResend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatbotActiveOrder || !newChatbotEmail.trim()) return;
    setChatbotActionLoading(true);
    setChatbotFeedback(null);
    try {
      const emailRes = await fetch(`/api/support/update-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: chatbotActiveOrder.orderId,
          email: newChatbotEmail.trim()
        })
      });

      if (!emailRes.ok) {
        const errData = await emailRes.json();
        throw new Error(errData.error || "Failed to update email address.");
      }

      // If update works, update the state
      const updatedOrder = { ...chatbotActiveOrder, email: newChatbotEmail.trim() };
      setChatbotActiveOrder(updatedOrder);
      setIsEditingChatbotEmail(false);

      // Now dispatch the email if completed
      if (updatedOrder.status === 'completed') {
        const dispatchRes = await fetch(`/api/dispatch-report`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: updatedOrder.email,
            name: updatedOrder.name,
            report: updatedOrder.reportText
          })
        });

        if (dispatchRes.ok) {
          setSupportMessages(prev => [
            ...prev,
            { id: Date.now(), role: 'assistant', text: `✨ **Database updated & report dispatched!**\n\nYour registered email address has been updated to **${updatedOrder.email}**, and the PDF report was sent there immediately!` }
          ]);
        } else {
          setSupportMessages(prev => [
            ...prev,
            { id: Date.now(), role: 'assistant', text: `✍️ **Email updated successfully in database!**\n\nAddress was updated to **${updatedOrder.email}** but we experienced an on-the-fly transport delay resending the PDF immediately. Please use the re-dispatch option.` }
          ]);
        }
      } else {
        setSupportMessages(prev => [
          ...prev,
          { id: Date.now(), role: 'assistant', text: `✍️ **Email coordinates updated!**\n\nRegistered email was corrected to **${updatedOrder.email}**. Note that your report status is currently **${updatedOrder.status}**, and we will auto-email the PDF to this new email as soon as computation completes.` }
        ]);
      }
    } catch (err: any) {
      setChatbotFeedback(err.message || "Failed to synchronize email change.");
    } finally {
      setChatbotActionLoading(false);
    }
  };

  useEffect(() => {
    if (supportScrollRef.current) {
      supportScrollRef.current.scrollTop = supportScrollRef.current.scrollHeight;
    }
  }, [supportMessages, isSupportLoading]);

  useEffect(() => {
    if (!showTrackModal) {
      setTrackOrderId('');
      setTrackStatus(null);
      setTrackError(null);
    }
  }, [showTrackModal]);

  const [mapsApiKey, setMapsApiKey] = useState<string | null>(null);
  const [agreementAccepted, setAgreementAccepted] = useState(false);
  const [waitMsgIndex, setWaitMsgIndex] = useState(0);
  const [astroData, setAstroData] = useState<any[] | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  const getZodiacFromDateLocal = (dobString: string): string => {
    if (!dobString) return 'Aries';
    const parts = dobString.split('-');
    if (parts.length < 3) return 'Aries';
    const month = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);
    if (isNaN(month) || isNaN(day)) return 'Aries';
    
    if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 'Aries';
    if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 'Taurus';
    if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 'Gemini';
    if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 'Cancer';
    if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 'Leo';
    if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 'Virgo';
    if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 'Libra';
    if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 'Scorpio';
    if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return 'Sagittarius';
    if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'Capricorn';
    if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 'Aquarius';
    if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return 'Pisces';
    return 'Aries';
  };

  const [formData, setFormData] = useState({
    name: '', gender: 'Male', email: '', phone: '', whatsappPhone: '', countryCode: '+91', deliveryMethod: 'email', dob: '', lang: lang === 'en' ? 'English' : 'Hindi', birthPlace: '',
    timeHour: '12', timeMinute: '00', timeAmPm: 'AM', unknownTime: false,
    relationshipStatus: '', marriageMonthYear: '', reportIntent: ''
  });
  
  // Update the default selected language in user details form to match the website language selection
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      lang: lang === 'en' ? 'English' : 'Hindi'
    }));
  }, [lang]);

  const formDataRef = useRef(formData);
  useEffect(() => { formDataRef.current = formData; }, [formData]);

  const [partnerDetails, setPartnerDetails] = useState({
    name: '', dob: '', birthPlace: '',
    timeHour: '12', timeMinute: '00', timeAmPm: 'AM', unknownTime: false
  });
  const partnerDetailsRef = useRef(partnerDetails);
  useEffect(() => { partnerDetailsRef.current = partnerDetails; }, [partnerDetails]);

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [showVoucherField, setShowVoucherField] = useState(false);
  const [showQuickSuggestions, setShowQuickSuggestions] = useState(true);

  const getFinalAmount = () => {
    if (!selectedPlan) return 0;
    let amountRupees = parseInt(selectedPlan.price.replace('₹', ''));
    if (appliedCoupon && amountRupees > appliedCoupon.discount) {
      amountRupees -= appliedCoupon.discount;
    }
    const isSpecialCase = 
      formData.name.trim().toLowerCase() === 'ayush mawandia' &&
      formData.dob === '1990-03-04' &&
      formData.birthPlace.toLowerCase().includes('dumka');

    if (isSpecialCase) {
      amountRupees = 2; // 2 INR
    }
    return amountRupees;
  };

  const handleValidateCoupon = async () => {
    if (!couponInput.trim()) {
      setCouponError("Please enter a coupon code.");
      return;
    }
    setCouponError(null);
    try {
      const res = await fetch('/api/validate-coupon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponInput.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAppliedCoupon({ code: data.code, discount: data.discount });
        setCouponError(null);
      } else {
        setAppliedCoupon(null);
        setCouponError(data.error || "Invalid coupon code.");
      }
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError("Error validating coupon. Please try again.");
    }
  };

  const t = content[lang];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.body.removeChild(script);
    };
  }, []);

  useEffect(() => {
    fetch('/api/config/maps').then(res => res.json()).then(data => {
      if (data.apiKey) {
        console.log("[MAPS] API Key received");
        setMapsApiKey(data.apiKey);
      }
    }).catch(err => console.error("[MAPS] Config error:", err));
  }, []);

  useEffect(() => {
    setFormData(prev => ({ ...prev, lang: lang === 'en' ? 'English' : 'Hindi' }));
  }, [lang]);

  useEffect(() => {
    console.log("[STATE] paymentStep:", paymentStep, "isGeneratingAI:", isGeneratingAI, "isQueued:", isQueued, "generationError:", !!generationError);
    if (paymentStep === 'result') {
      window.scrollTo(0, 0);
    }
    if (!isGeneratingAI && (isQueued || generationError)) {
       setTimeout(() => {
         const el = document.getElementById('result-final');
         if (el) el.scrollIntoView({ behavior: 'smooth' });
       }, 500);
    }
  }, [paymentStep, isGeneratingAI, isQueued, generationError]);

  const selectPlan = (plan: { id?: string, name: string, price: string }) => {
    setSelectedPlan(plan);
    setShowOrderForm(true);
    setTimeout(() => document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleServiceSelect = (planId: string) => {
    if (paymentStep !== 'form') {
      setPaymentStep('form');
    }
    const plan = t.pricing.plans.find((p: any) => p.id === planId);
    if (plan) {
      setSelectedPlan(plan);
      setShowOrderForm(true);
      setTimeout(() => {
        document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handleFreeReportClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const basicPlan = t.pricing.plans.find((p: any) => p.id === 'basic');
    if (basicPlan) {
      setSelectedPlan(basicPlan);
      setShowOrderForm(true);
      setTimeout(() => {
        document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handleExplorePremiumClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const yearlyPlan = t.pricing.plans.find((p: any) => p.id === 'yearly');
    if (yearlyPlan) {
      setSelectedPlan(yearlyPlan);
      setShowOrderForm(true);
    }
    document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetToHome = () => {
    setPaymentStep('form');
    setIsQueued(false);
    setGenerationError(null);
    setShowOrderForm(false);
    setAstroData(null);
    setShowSuccessReview(false);
    setFeedbackSuccess(null);
    setFeedbackError(null);
    setFormData({
      name: '', gender: 'Male', email: '', phone: '', whatsappPhone: '', countryCode: '+91', deliveryMethod: 'email', dob: '', lang: lang === 'en' ? 'English' : 'Hindi', birthPlace: '',
      timeHour: '12', timeMinute: '00', timeAmPm: 'AM', unknownTime: false,
      relationshipStatus: 'single', marriageMonthYear: '', reportIntent: ''
    });
    setFormStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const generateReceiptPDF = () => {
    const doc = new jsPDF();
    const margin = 25;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const amberColor = [180, 83, 9];
    const navyColor = [15, 23, 42];

    // Border
    doc.setDrawColor(amberColor[0], amberColor[1], amberColor[2]);
    doc.setLineWidth(1);
    doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

    // Header
    doc.setDrawColor(amberColor[0], amberColor[1], amberColor[2]);
    doc.setLineWidth(2);
    doc.circle(margin + 5, 25, 4);
    doc.setFillColor(amberColor[0], amberColor[1], amberColor[2]);
    doc.circle(margin + 5, 25, 1.5, 'F');

    doc.setFont("times", "bold");
    doc.setFontSize(18);
    doc.setTextColor(navyColor[0], navyColor[1], navyColor[2]);
    doc.text("ASTROKUNDLIAI", margin + 15, 27);

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(amberColor[0], amberColor[1], amberColor[2]);
    doc.text("ORDER CONFIRMATION RECEIPT", margin, 40);
    
    doc.setDrawColor(amberColor[0], amberColor[1], amberColor[2]);
    doc.setLineWidth(0.5);
    doc.line(margin, 43, margin + 60, 43);
    
    let y = 60;
    doc.setFontSize(14);
    doc.setTextColor(navyColor[0], navyColor[1], navyColor[2]);
    doc.setFont("helvetica", "bold");
    doc.text("ORDER INFORMATION", margin, y);
    y += 10;
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(60, 60, 60);
    
    const details = [
      ["Order ID:", latestOrderId || "N/A"],
      ["Date:", new Date().toLocaleDateString()],
      ["Client Name:", formData.name],
      ["Email:", formData.email],
      ["Report Plan:", (selectedPlan?.name || "N/A").replace('₹', 'INR ')],
      ["Report Language:", formData.lang],
      ["Total Paid:", (selectedPlan?.price || "N/A").replace('₹', 'INR ')]
    ];
    
    details.forEach(([label, value]) => {
      doc.setFont("helvetica", "bold");
      doc.text(label, margin, y);
      doc.setFont("helvetica", "normal");
      doc.text(String(value), margin + 60, y);
      y += 10;
    });
    
    y += 10;
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, y, pageWidth - margin, y);
    y += 15;
    
    doc.setFont("times", "italic");
    doc.setFontSize(11);
    doc.setTextColor(100, 100, 100);
    const note = lang === 'en' 
      ? "Your Vedic Kundli report is currently being processed by our Neural Engine. It will be delivered to your email within minutes. Please save this Order ID for your records."
      : "आपकी वैदिक कुंडली रिपोर्ट वर्तमान में हमारे न्यूरल इंजन द्वारा संसाधित की जा रही है। यह कुछ ही मिनटों में आपके ईमेल पर पहुंच जाएगी। कृपया इस ऑर्डर आईडी को अपने रिकॉर्ड के लिए सुरक्षित रखें।";
    
    const splitNote = doc.splitTextToSize(note, pageWidth - (margin * 2));
    doc.text(splitNote, margin, y);
    
    y += 40;
    doc.setFont("times", "bold");
    doc.setTextColor(navyColor[0], navyColor[1], navyColor[2]);
    doc.text("THANK YOU FOR TRUSTING ASTROKUNDLIAI", pageWidth / 2, y, { align: 'center' });
    
    doc.save(`AstroKundli_Receipt_${latestOrderId}.pdf`);
  };

  const generateStandardOrderId = () => {
    try {
      const bytes = new Uint8Array(4);
      crypto.getRandomValues(bytes);
      return 'AK-' + Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    } catch (e) {
      return 'AK-' + Math.random().toString(36).substring(2, 10).toUpperCase();
    }
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Step 1 Validations
    if (!formData.name.trim()) {
      triggerAlert(lang === 'en' ? "Please enter your full name to continue." : "कृपया आगे बढ़ने के लिए अपना नाम दर्ज करें।");
      setFormStep(1);
      return;
    }
    if (!formData.dob) {
      triggerAlert(lang === 'en' ? "Please select your date of birth." : "कृपया अपनी जन्म तिथि चुनें।");
      setFormStep(1);
      return;
    }
    const birthYr = parseInt(formData.dob.split('-')[0], 10);
    const currentYr = new Date().getFullYear();
    if (isNaN(birthYr) || birthYr < currentYr - 99 || birthYr > currentYr) {
      triggerAlert(lang === 'en' 
        ? `Please enter a valid date of birth (within the last 99 years, between ${currentYr - 99} and ${currentYr}).` 
        : `कृपया एक वैध जन्म तिथि दर्ज करें (पिछले 99 वर्षों के भीतर, ${currentYr - 99} और ${currentYr} के बीच)।`);
      setFormStep(1);
      return;
    }
    if (selectedPlan?.id === 'match') {
      if (!partnerDetails.name.trim()) {
        triggerAlert(lang === 'en' ? "Please enter partner's name." : "कृपया साथी का नाम दर्ज करें।");
        setFormStep(1);
        return;
      }
      if (!partnerDetails.dob) {
        triggerAlert(lang === 'en' ? "Please select partner's date of birth." : "कृपया साथी की जन्म तिथि चुनें।");
        setFormStep(1);
        return;
      }
      const pBirthYr = parseInt(partnerDetails.dob.split('-')[0], 10);
      if (isNaN(pBirthYr) || pBirthYr < currentYr - 99 || pBirthYr > currentYr) {
        triggerAlert(lang === 'en' 
          ? `Please enter a valid partner date of birth (within the last 99 years, between ${currentYr - 99} and ${currentYr}).` 
          : `कृपया एक वैध साथी की जन्म तिथि दर्ज करें (पिछले 99 वर्षों के भीतर, ${currentYr - 99} और ${currentYr} के बीच)।`);
        setFormStep(1);
        return;
      }
    }

    // Step 2 Validations
    if (!formData.birthPlace.trim()) {
      triggerAlert(lang === 'en' ? "Please enter or select your birth place." : "कृपया अपना जन्म स्थान चुनें।");
      setFormStep(2);
      return;
    }
    if (!formData.unknownTime && (!formData.timeHour || !formData.timeMinute)) {
      triggerAlert(lang === 'en' ? "Please enter your time of birth or check 'Exact Time Unknown'." : "कृपया अपना जन्म समय दर्ज करें या 'सटीक समय नहीं पता' चुनें।");
      setFormStep(2);
      return;
    }
    if (selectedPlan?.id === 'match') {
      if (!partnerDetails.birthPlace.trim()) {
        triggerAlert(lang === 'en' ? "Please enter or select partner's birth place." : "कृपया साथी का जन्म स्थान चुनें।");
        setFormStep(2);
        return;
      }
      if (!partnerDetails.unknownTime && (!partnerDetails.timeHour || !partnerDetails.timeMinute)) {
        triggerAlert(lang === 'en' ? "Please enter partner's time of birth or check 'Exact Time Unknown'." : "कृपया साथी का जन्म समय दर्ज करें या 'सटीक समय नहीं पता' चुनें।");
        setFormStep(2);
        return;
      }
    }

    // Step 3 Validations
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      triggerAlert(lang === 'en' ? "Please enter a valid email address to receive your report." : "कृपया अपनी रिपोर्ट प्राप्त करने के लिए वैध ईमेल दर्ज करें।");
      setFormStep(3);
      return;
    }

    const contactPhone = formData.phone || formData.whatsappPhone;
    if (contactPhone && contactPhone.trim().length > 0 && contactPhone.trim().length < 10) {
      triggerAlert(lang === 'en' ? "Please enter a valid 10-digit mobile number." : "कृपया 10 अंकों का वैध मोबाइल नंबर दर्ज करें।");
      setFormStep(3);
      return;
    }

    if (!agreementAccepted) {
      triggerAlert(lang === 'en' ? "Please accept the Terms & Conditions to proceed." : "कृपया आगे बढ़ने के लिए नियम और शर्तों को स्वीकार करें।");
      setFormStep(3);
      return;
    }

    setIsProcessing(true);
    setGenerationError(null);

    // Prepare billing & geo info
    const isFree = selectedPlan?.id === 'basic';
    const amount = getFinalAmount();

    if (isFree || amount === 0) {
      // Free plan directly calls generateAIReport
      try {
        const trackingId = generateStandardOrderId();
        await generateAIReport({
          id: `free_${Date.now()}`,
          amount: 0,
          trackingId,
          geoData: null
        });
      } catch (err: any) {
        setGenerationError(err.message || 'Failed to generate report');
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    try {
      // 1. Get Razorpay key info
      const keyRes = await fetch('/api/razorpay-key');
      const keyData = await keyRes.json();

      // 2. Create order on server
      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amount,
          currency: 'INR',
          name: formData.name,
          email: formData.email,
          phone: formData.phone || formData.whatsappPhone,
          whatsappPhone: formData.whatsappPhone || formData.phone,
          countryCode: formData.countryCode || '+91',
          deliveryMethod: formData.deliveryMethod || 'both',
          dob: formData.dob,
          tob: `${formData.timeHour}:${formData.timeMinute} ${formData.timeAmPm}`,
          birthPlace: formData.birthPlace,
          lang: formData.lang,
          plan: selectedPlan?.name,
          partnerName: partnerDetails.name || null,
          partnerDob: partnerDetails.dob || null,
          partnerTob: `${partnerDetails.timeHour}:${partnerDetails.timeMinute} ${partnerDetails.timeAmPm}`,
          partnerBirthPlace: partnerDetails.birthPlace || null,
          relationshipStatus: formData.relationshipStatus || null,
          marriageMonthYear: formData.marriageMonthYear || null,
          reportIntent: formData.reportIntent || null,
          couponCode: appliedCoupon?.code || null
        })
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.id) {
        throw new Error(orderData.error || "Failed to create payment order");
      }

      const standardOrderId = orderData.orderId || generateStandardOrderId();

      // If backend responded in test mode (e.g. missing Razorpay credentials), perform fallback test verification
      if (orderData.isTestMode) {
        setPaymentStep('processing');
        const testPaymentId = `pay_test_${Date.now()}`;
        const verifyRes = await fetch('/api/verify-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpay_order_id: orderData.id,
            razorpay_payment_id: testPaymentId,
            razorpay_signature: 'test_signature',
            isTestMode: true
          })
        });
        const verifyData = await verifyRes.json();
        if (verifyRes.ok && verifyData.success) {
          await generateAIReport({
            id: testPaymentId,
            amount: amount,
            trackingId: standardOrderId,
            geoData: null
          });
        } else {
          throw new Error("Payment verification failed");
        }
        return;
      }

      // 3. Open standard Razorpay checkout modal
      const options = {
        key: keyData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "ASTROKUNDLIAI",
        description: selectedPlan?.name,
        order_id: orderData.id,
        handler: async function (response: any) {
          try {
            setPaymentStep('processing');
            // Verify payment
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              })
            });
            const verifyData = await verifyRes.json();
            if (verifyRes.ok && verifyData.success) {
              await generateAIReport({
                id: response.razorpay_payment_id,
                amount: amount,
                trackingId: standardOrderId,
                geoData: null
              });
            } else {
              throw new Error("Payment verification failed");
            }
          } catch (verifyErr: any) {
            setGenerationError(verifyErr.message || "Payment verification error");
            setPaymentStep('form');
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone
        },
        theme: {
          color: "#d97706"
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      setGenerationError(err.message || "Failed to initialize payment");
      setIsProcessing(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingContact(true);
    setContactError(null);
    try {
      const res = await fetch('/api/contact-support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setContactSuccess(true);
      } else {
        setContactError(data.error || "Failed to submit query");
      }
    } catch (err) {
      setContactError("Error submitting query. Please try again.");
    } finally {
      setIsSubmittingContact(false);
    }
  };

  const generateAIReport = async (paymentCtx: { id: string, amount: number, trackingId?: string, geoData?: any } | null = null) => {
    console.info("[REPORT] Starting generation flow", paymentCtx);
    const currentData = formDataRef.current;
    
    // 1. Immediately show success screen (Queued state)
    setIsGeneratingAI(false);
    setIsQueued(true);
    setPaymentStep('result');
    setGenerationError(null);
    setIsProcessing(false);
    
    // Capture Order ID
    const finalOrderId = paymentCtx?.trackingId || latestOrderId || `AK-${Date.now()}`;
    if (!latestOrderId || latestOrderId !== finalOrderId) {
      setLatestOrderId(finalOrderId);
    }
    
    try {
      const birthTime = `${currentData.timeHour}:${currentData.timeMinute} ${currentData.timeAmPm}`;
      
      // 2. Queue Report (Status: Pending) - No calculations here, just send birth details
      console.info("[REPORT] Queueing for background processing...");
      
      const targetPhone = currentData.whatsappPhone || currentData.phone;
      const cc = currentData.countryCode || '+91';
      const processedPhone = targetPhone ? `${cc}${targetPhone}` : '';
      const partnerData = partnerDetailsRef.current;
      const isMatch = selectedPlan?.id === 'match';

      await fetch('/api/queue-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: finalOrderId,
          paymentId: paymentCtx?.id,
          amount: paymentCtx?.amount,
          name: currentData.name, 
          email: currentData.email, 
          phone: processedPhone,
          whatsappPhone: targetPhone,
          countryCode: cc,
          deliveryMethod: currentData.deliveryMethod || 'both',
          dob: currentData.dob, tob: birthTime, birthPlace: currentData.birthPlace, lang: currentData.lang,
          plan: selectedPlan?.name, status: 'pending', geoData: paymentCtx?.geoData,
          partnerName: isMatch ? partnerData.name : undefined,
          partnerDob: isMatch ? partnerData.dob : undefined,
          partnerTob: isMatch ? `${partnerData.timeHour}:${partnerData.timeMinute} ${partnerData.timeAmPm}` : undefined,
          partnerBirthPlace: isMatch ? partnerData.birthPlace : undefined,
          relationshipStatus: currentData.relationshipStatus || undefined,
          marriageMonthYear: currentData.marriageMonthYear || undefined,
          reportIntent: currentData.reportIntent || undefined,
          couponCode: appliedCoupon?.code || undefined,
        })
      });
      
      console.info("[REPORT] Queue request sent successfully.");

    } catch (e: any) {
      const errMsg = e.message || String(e) || "Celestial connection interrupted.";
      console.error("[REPORT] Initial Queue Failure:", errMsg);
      setGenerationError(errMsg);
      setIsGeneratingAI(false);
      setIsProcessing(false);
    }
  };

  const handleTrackReport = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!trackOrderId) return;
    
    setIsTrackLoading(true);
    setTrackError(null);
    setTrackStatus(null);
    
    try {
      const res = await fetch(`/api/report-status/${trackOrderId.trim().toUpperCase()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || data.error || "Failed to retrieve status");
      }
      setTrackStatus(data);
    } catch (err: any) {
      setTrackError(err.message || "Failed to retrieve status");
    } finally {
      setIsTrackLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#03010a] text-slate-100 font-sans relative">
      <header className={`fixed top-0 w-full z-50 transition-all ${scrolled ? 'bg-white/95 backdrop-blur-md py-3 shadow-sm border-b border-amber-100/30' : 'bg-transparent py-4 lg:py-6'}`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex justify-between items-center text-[16px]">
          <div className="flex items-center gap-2 sm:gap-3 cursor-pointer" onClick={() => window.location.href = '/'}>
            <div className="relative w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 flex items-center justify-center shrink-0">
              <div className="absolute inset-0 border border-amber-400/30 rounded-full"></div>
              <div className="absolute inset-1 border border-amber-400/50 rounded-full"></div>
              <Moon className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-amber-400 fill-amber-400/30 filter drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
              <Sparkles className="absolute -top-1 -right-1 w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-4 md:h-4 text-amber-300 fill-yellow-300 filter drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]" />
            </div>
            <div className="flex flex-col leading-tight min-w-0">
              <span className={`text-[18px] sm:text-[21px] md:text-[24px] font-serif font-black tracking-[0.03em] sm:tracking-[0.05em] transition-colors duration-300 truncate ${scrolled ? 'text-[#0F172A]' : 'text-white font-semibold drop-shadow-[0_2px_10px_rgba(255,255,255,0.15)]'}`}>ASTROKUNDLI</span>
              <span className={`text-[8px] sm:text-[9px] md:text-[10px] font-bold tracking-[0.1em] sm:tracking-[0.15em] uppercase transition-colors duration-300 truncate ${scrolled ? 'text-amber-700' : 'text-amber-400 drop-shadow-[0_1px_4px_rgba(245,158,11,0.5)]'}`}>Peek Into Your Destiny</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 md:gap-4">
            <nav className="hidden lg:flex items-center gap-7">
              <button 
                type="button" 
                onClick={() => {
                  document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`text-[12px] font-bold uppercase tracking-widest transition-colors cursor-pointer leading-tight ${scrolled ? 'text-[#0F172A] hover:text-[#bb4d00]' : 'text-white hover:text-amber-400'}`}
              >
                {t.nav.kundli}
              </button>

              <button 
                type="button" 
                onClick={() => {
                  setFreeZodiacTab('comp');
                  setTimeout(() => {
                    document.getElementById('free-features')?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
                className={`text-[12px] font-bold uppercase tracking-widest transition-colors cursor-pointer leading-tight ${scrolled ? 'text-[#0F172A] hover:text-[#bb4d00]' : 'text-white hover:text-amber-400'}`}
              >
                {t.nav.compatibility}
              </button>

              <button 
                type="button" 
                onClick={() => {
                  setFreeZodiacTab('match');
                  setTimeout(() => {
                    document.getElementById('free-features')?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
                className={`text-[12px] font-bold uppercase tracking-widest transition-colors cursor-pointer leading-tight ${scrolled ? 'text-[#0F172A] hover:text-[#bb4d00]' : 'text-white hover:text-amber-400'}`}
              >
                {t.nav.findPartner}
              </button>

              <a 
                href="#how-it-works" 
                className={`text-[12px] font-bold uppercase tracking-widest transition-colors leading-tight ${scrolled ? 'text-[#0F172A] hover:text-[#bb4d00]' : 'text-white hover:text-amber-400'}`}
              >
                {t.nav.howItWorks}
              </a>

              <button onClick={() => setLang(lang === 'en' ? 'hi' : 'en')} className={`text-[13px] font-bold uppercase transition-colors mx-1 ${scrolled ? 'text-amber-700 hover:text-amber-600' : 'text-amber-400 hover:text-amber-300'}`}>{lang === 'en' ? 'हिन्दी' : 'English'}</button>
              <button onClick={() => { setShowTrackModal(true); setTrackStatus(null); setTrackError(null); }} className={`px-4 py-2 rounded-full font-bold text-[13px] transition-all cursor-pointer ${scrolled ? 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/50' : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'}`}>{t.nav.track}</button>
            </nav>

            <div className="flex items-center gap-2 lg:hidden">
              <button 
                type="button"
                onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1 ${
                  scrolled 
                    ? 'bg-amber-600 text-white shadow-sm hover:bg-amber-700' 
                    : 'bg-amber-500/20 text-amber-300 border border-amber-400/40 hover:bg-amber-500/30'
                }`}
                title={lang === 'en' ? 'Switch to Hindi' : 'Switch to English'}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'हिन्दी' : 'EN'}</span>
              </button>
              <button 
                onClick={() => setShowMobileMenu(true)}
                className={`p-2 rounded-xl transition-colors cursor-pointer ${scrolled ? 'bg-amber-50 text-amber-900 border border-amber-200/50 hover:bg-amber-100 active:bg-amber-200/50' : 'bg-white/10 text-white border border-white/20 hover:bg-white/20 active:bg-white/30'}`}
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {showMobileMenu && (
          <div className="fixed inset-0 z-[9999]">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileMenu(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute top-0 right-0 h-screen w-[85%] max-w-sm bg-[#fffbeb] shadow-2xl flex flex-col shadow-amber-900/20 overflow-hidden"
            >
              <div className="p-5 border-b border-amber-200/50 bg-white shrink-0">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Moon className="w-6 h-6 text-amber-600" />
                    <span className="font-serif font-black text-lg tracking-tighter">ASTROKUNDLI</span>
                  </div>
                  <button onClick={() => setShowMobileMenu(false)} className="p-2 bg-white hover:bg-amber-100 rounded-xl border border-amber-200 transition-colors">
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>
              </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {/* Language Switch */}
                  <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-slate-400" />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 font-sans">Language</span>
                    </div>
                    <button 
                      onClick={() => { setLang(lang === 'en' ? 'hi' : 'en'); setShowMobileMenu(false); }}
                      className="bg-amber-600 px-4 py-1.5 rounded-lg text-xs font-black text-white shadow-sm active:scale-95 transition-transform"
                    >
                      {lang === 'en' ? 'हिन्दी' : 'English'}
                    </button>
                  </div>

                  <div className="py-2">
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 px-1">Navigation</p>
                    <div className="space-y-2.5">
                    <button 
                      type="button"
                      onClick={() => {
                        setShowMobileMenu(false);
                        document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full flex items-center justify-between bg-white p-4 py-3 rounded-xl border border-slate-200 shadow-sm group active:bg-amber-50 transition-colors text-left cursor-pointer"
                    >
                      <span className="text-base font-serif font-black text-slate-800">{t.nav.kundli}</span>
                      <ArrowRight className="w-4 h-4 text-amber-600" />
                    </button>

                    <button 
                      type="button"
                      onClick={() => {
                        setShowMobileMenu(false);
                        setFreeZodiacTab('comp');
                        setTimeout(() => {
                          document.getElementById('free-features')?.scrollIntoView({ behavior: 'smooth' });
                        }, 100);
                      }}
                      className="w-full flex items-center justify-between bg-white p-4 py-3 rounded-xl border border-slate-200 shadow-sm group active:bg-amber-50 transition-colors text-left cursor-pointer"
                    >
                      <span className="text-base font-serif font-black text-slate-800">{t.nav.compatibility}</span>
                      <ArrowRight className="w-4 h-4 text-amber-600" />
                    </button>

                    <button 
                      type="button"
                      onClick={() => {
                        setShowMobileMenu(false);
                        setFreeZodiacTab('match');
                        setTimeout(() => {
                          document.getElementById('free-features')?.scrollIntoView({ behavior: 'smooth' });
                        }, 100);
                      }}
                      className="w-full flex items-center justify-between bg-white p-4 py-3 rounded-xl border border-slate-200 shadow-sm group active:bg-amber-50 transition-colors text-left cursor-pointer"
                    >
                      <span className="text-base font-serif font-black text-slate-800">{t.nav.findPartner}</span>
                      <ArrowRight className="w-4 h-4 text-amber-600" />
                    </button>

                    <a 
                      href="#how-it-works" 
                      onClick={() => setShowMobileMenu(false)}
                      className="flex items-center justify-between bg-white p-4 py-3 rounded-xl border border-slate-200 shadow-sm group active:bg-amber-50 transition-colors"
                    >
                      <span className="text-base font-serif font-black text-slate-800">{t.nav.howItWorks}</span>
                      <ArrowRight className="w-4 h-4 text-amber-600" />
                    </a>

                    <button 
                      onClick={() => { setShowTrackModal(true); setTrackStatus(null); setTrackError(null); setShowMobileMenu(false); }}
                      className="w-full flex items-center justify-between bg-white p-4 py-3 rounded-xl border border-slate-200 shadow-sm group active:bg-amber-50 transition-colors text-left cursor-pointer"
                    >
                      <span className="text-base font-serif font-black text-slate-800">{t.nav.track.replace('\n', ' ')}</span>
                      <ArrowRight className="w-4 h-4 text-amber-600" />
                    </button>
                    </div>
                  </div>
                </div>

                <div className="p-6 border-t border-amber-200/50 bg-[#fffbeb] shrink-0">
                  <div className="text-center text-[9px] font-black text-slate-400 uppercase tracking-[0.4em]">
                    AstroKundliAI © 2026
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      {/* Hidden Chart for PDF generation */}
      <div style={{ position: 'absolute', left: '-9999px', top: '0', opacity: 0, pointerEvents: 'none' }}>
        <div ref={chartRef} style={{ width: '450px', height: '450px', backgroundColor: 'white' }}>
          {astroData && <VedicChart astroData={astroData} />}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {paymentStep === 'form' ? (
          <motion.div 
            key="form-step"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <section className="relative pt-[105px] sm:pt-[120px] lg:pt-[160px] pb-24 px-6 overflow-hidden bg-[#03010a]">
              {/* Beautiful background replicating the attached image */}
              <div className="absolute inset-0 z-0 select-none pointer-events-none overflow-hidden">
                <img 
                  src={vedicHeroBg} 
                  alt="Vedic Cosmic Universe" 
                  className="absolute inset-0 w-full h-full object-cover opacity-85"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#03010a] via-[#03010a]/50 to-[#03010a]/10 md:from-[#03010a] md:via-[#03010a]/65 md:to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#03010a] via-transparent to-[#03010a]"></div>
              </div>
              <div className="max-w-7xl mx-auto relative z-10">
                <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
                  <div className="flex flex-col items-start text-left mt-0 lg:mt-0">
                    <motion.div 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-4 mb-4"
                    >
                      <div className="h-[1px] w-8 bg-amber-500/50"></div>
                      <p className="text-amber-400 font-bold uppercase tracking-[0.4em] text-[10px] drop-shadow-md">
                        {lang === 'en' ? 'Discover Yourself' : 'स्वयं को खोजें'}
                      </p>
                    </motion.div>
                    
                    <motion.h1 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 }}
                      className="text-[35px] font-serif font-bold mb-3 text-white leading-[1.25] tracking-normal drop-shadow-lg"
                    >
                      {lang === 'en' ? (
                        <>
                          Understand your stars,<br />
                          <span className="text-amber-400">relationships & destiny.</span>
                        </>
                      ) : (
                        <>
                          अपने सितारों, रिश्तों<br />
                          <span className="text-amber-400">और भाग्य को समझें।</span>
                        </>
                      )}
                    </motion.h1>
                    
                    {/* Micro-Trust verified badge right under H1 */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 }}
                      className="mb-5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold shadow-sm"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                        <span>{lang === 'en' ? "Over 10,000+ Verified Kundlis Generated" : "10,000+ से अधिक सत्यापित कुंडलियां बनाई गईं"}</span>
                      </div>
                    </motion.div>
                    
                    <motion.div 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                      className="mb-3 text-slate-300 max-w-xl text-left w-full"
                    >
                      <p className="text-[14px] md:text-[15px] leading-relaxed font-sans tracking-wide text-slate-300">
                        {lang === 'en' 
                          ? "Generate your Vedic Kundli, compare zodiac compatibility, or discover your ideal zodiac partner—all in under a minute."
                          : "अपनी वैदिक कुंडली बनाएं, राशि अनुकूलता की तुलना करें, या अपने आदर्श साथी की खोज करें—सब कुछ एक मिनट से भी कम समय में।"
                        }
                      </p>
                    </motion.div>
                    
                    <FeatureCarousel
                      lang={lang}
                      onFreeKundliClick={handleFreeReportClick}
                      onCompareZodiacsClick={() => {
                        setFreeZodiacTab('comp');
                        setTimeout(() => {
                          document.getElementById('free-features')?.scrollIntoView({ behavior: 'smooth' });
                        }, 100);
                      }}
                      onFindPartnerClick={() => {
                        setFreeZodiacTab('match');
                        setTimeout(() => {
                          document.getElementById('free-features')?.scrollIntoView({ behavior: 'smooth' });
                        }, 100);
                      }}
                      onDiscoverMoreClick={() => {
                        document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                    />

                    {/* Highly requested trust badges aligning exactly with the layout */}
                    <div className="mt-[21px] pt-[16px] border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-6 w-full">
                      <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-2">
                        <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                          <ShieldCheck className="w-4 h-4 text-amber-400" />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-white uppercase tracking-wider">{lang === 'en' ? '100% Secure' : '100% सुरक्षित'}</p>
                          <p className="text-[10px] text-slate-400">{lang === 'en' ? '& Private' : 'और निजी'}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-2">
                        <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                          <Zap className="w-4 h-4 text-amber-400" />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-white uppercase tracking-wider">{lang === 'en' ? 'Instant' : 'त्वरित'}</p>
                          <p className="text-[10px] text-slate-400">{lang === 'en' ? 'AI Analysis' : 'AI विश्लेषण'}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-2">
                        <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                          <Compass className="w-4 h-4 text-amber-400" />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-white uppercase tracking-wider">{lang === 'en' ? 'Authentic' : 'प्रामाणिक'}</p>
                          <p className="text-[10px] text-slate-400">{lang === 'en' ? 'Vedic Astrology' : 'वैदिक ज्योतिष'}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-2">
                        <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                          <Globe className="w-4 h-4 text-amber-400" />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-white uppercase tracking-wider">{lang === 'en' ? 'Available in' : 'उपलब्ध है'}</p>
                          <p className="text-[10px] text-slate-400">{lang === 'en' ? 'English & Hindi' : 'अंग्रेजी और हिंदी में'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <motion.div 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="relative hidden lg:block"
                  >
                    <div className="relative w-full aspect-square max-w-[550px] mx-auto group">
                      {/* Subtle golden orbits floating over the background image to make it living */}
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
                        className="absolute -inset-4 rounded-full border border-amber-500/15 z-0 pointer-events-none"
                      />
                      <motion.div 
                        animate={{ rotate: -360 }}
                        transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
                        className="absolute -inset-12 rounded-full border border-amber-500/10 z-0 pointer-events-none border-dashed"
                      />

                      {/* Interactive glowing particles */}
                      {[...Array(6)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="absolute w-1.5 h-1.5 bg-amber-400 rounded-full blur-[1px] z-20"
                          style={{
                            top: `${30 + Math.random() * 40}%`,
                            left: `${30 + Math.random() * 40}%`,
                          }}
                          animate={{
                            scale: [1, 1.8, 1],
                            opacity: [0.1, 0.8, 0.1],
                            y: [0, -20, 0]
                          }}
                          transition={{
                            duration: 3 + Math.random() * 3,
                            repeat: Infinity,
                            delay: i * 0.5,
                          }}
                        />
                      ))}
                      <motion.div
                        animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.5, 0.2] }}
                        transition={{ duration: 5, repeat: Infinity }}
                        className="absolute top-1/4 right-1/4 z-30 text-amber-300/30 blur-[2px]"
                      >
                        <Sparkles className="w-24 h-24" />
                      </motion.div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </section>

            {/* Free Zodiac Compatibility & Find My Partner Section */}
            <FreeZodiacCenter 
              lang={lang}
              activeTab={freeZodiacTab}
              onCtaSelect={(planId) => {
                const targetId = planId || 'match';
                const matchPlan = t.pricing.plans.find((p: any) => p.id === targetId) || t.pricing.plans.find((p: any) => p.id === 'match');
                if (matchPlan) {
                  setSelectedPlan(matchPlan);
                }
                setShowOrderForm(true);
                setTimeout(() => {
                  document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
            />

            <section id="whats-inside" className="py-16 md:py-32 px-6 bg-[#0F172A] text-white">
              <div className="max-w-7xl mx-auto">
                <div className="grid md:grid-cols-2 gap-8 md:gap-20 items-center">
                  <div>
                    <p className="text-amber-500 font-bold uppercase tracking-[0.4em] text-[10px] mb-4 md:mb-6">Premium Insights</p>
                    <h2 className="text-3xl md:text-5xl font-serif font-bold mb-6 md:mb-8 leading-tight">{t.whatsInside.title}</h2>
                    <p className="text-slate-400 text-base md:text-lg mb-8 md:mb-12 leading-relaxed">
                      Every AstroKundli report is a masterwork of mathematical precision and ancient wisdom, processed by our Vedic Neural Engine.
                    </p>
                    {/* Desktop Buttons Container */}
                    <div className="hidden md:flex flex-col sm:flex-row sm:items-center gap-4 mt-8 flex-wrap">
                      <button 
                        onClick={handleFreeReportClick}
                        className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white px-8 py-4 rounded-full font-extrabold uppercase tracking-widest text-xs hover:from-amber-600 hover:to-orange-600 transition-all active:scale-[1.02] hover:scale-105 shadow-[0_10px_30px_rgba(245,158,11,0.35)] cursor-pointer"
                      >
                        {t.hero.getNow} <Sparkles className="w-4 h-4 text-amber-200" />
                      </button>
                      <button 
                        onClick={handleExplorePremiumClick}
                        className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-amber-600 to-rose-600 text-white px-8 py-4 rounded-full font-extrabold uppercase tracking-widest text-xs hover:from-amber-700 hover:to-rose-700 transition-all active:scale-[1.02] hover:scale-105 shadow-[0_10px_30px_rgba(220,38,38,0.25)] cursor-pointer"
                      >
                        {t.whatsInside.explorePremiumCta || "Explore Premium Kundlis"} <Sparkles className="w-4 h-4 text-amber-200" />
                      </button>
                      <button 
                        onClick={() => setShowSampleModal(true)}
                        className="inline-flex items-center justify-center gap-2 bg-white text-[#0F172A] px-8 py-4 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-amber-50 transition-all active:scale-95 border border-amber-600/10 hover:scale-105"
                      >
                        {t.whatsInside.sampleCta || "View Sample Report"} <ArrowRight className="w-4 h-4 text-slate-850" />
                      </button>
                    </div>
                  </div>
                  <div className="grid gap-4 md:gap-6">
                    {t.whatsInside.items.map((item: any, i: number) => (
                      <div 
                        key={i} 
                        className="bg-white/5 border border-white/10 rounded-3xl hover:bg-white/10 transition-all duration-500 px-6 py-4.5 md:px-8 md:py-5"
                      >
                        <div className="flex gap-4">
                          <CheckCircle2 className="w-6 h-6 text-amber-500 shrink-0" />
                          <div>
                            <h4 className="text-base md:text-lg font-bold mb-1 md:mb-2">{typeof item === 'string' ? item : item.title}</h4>
                            {item.desc && <p className="text-xs md:text-sm text-slate-400 leading-relaxed">{item.desc}</p>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mobile Buttons Container at the end */}
                <div className="flex md:hidden flex-col gap-3 mt-8 w-full">
                  <button 
                    onClick={handleFreeReportClick}
                    className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white px-8 py-4 rounded-full font-extrabold uppercase tracking-widest text-xs hover:from-amber-600 hover:to-orange-600 transition-all shadow-[0_10px_30px_rgba(245,158,11,0.35)] cursor-pointer text-center w-full"
                  >
                    {t.hero.getNow} <Sparkles className="w-4 h-4 text-amber-200" />
                  </button>
                  <button 
                    onClick={handleExplorePremiumClick}
                    className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-amber-600 to-rose-600 text-white px-8 py-4 rounded-full font-extrabold uppercase tracking-widest text-xs hover:from-amber-700 hover:to-rose-700 transition-all shadow-[0_10px_30px_rgba(220,38,38,0.25)] cursor-pointer text-center w-full"
                  >
                    {t.whatsInside.explorePremiumCta || "Explore Premium Kundlis"} <Sparkles className="w-4 h-4 text-amber-200" />
                  </button>
                  <button 
                    onClick={() => setShowSampleModal(true)}
                    className="inline-flex items-center justify-center gap-2 bg-white text-[#0F172A] px-8 py-4.5 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-amber-50 transition-all border border-amber-600/10 text-center w-full"
                  >
                    {t.whatsInside.sampleCta || "View Sample Report"} <ArrowRight className="w-4 h-4 text-slate-850" />
                  </button>
                </div>
              </div>
            </section>

            <section id="benefits" className="py-16 md:py-24 px-4 sm:px-6 bg-gradient-to-b from-[#0F172A] to-[#03010a] relative overflow-hidden border-t border-white/5">
              <div className="max-w-7xl mx-auto text-center mb-10 md:mb-14">
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white drop-shadow-md">{t.benefits.title}</h2>
              </div>
              <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-12 md:mb-16">
                {t.benefits.items.map((item: any, i: number) => (
                  <div key={i} className="group p-6 sm:p-8 lg:p-9 bg-white border border-amber-600/5 rounded-[28px] sm:rounded-[36px] hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 flex flex-col items-start text-left">
                    <div className="mb-5 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-50 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">{item.icon}</div>
                    <h3 className="text-xl sm:text-2xl font-serif font-bold mb-3 text-[#0F172A]">{item.title}</h3>
                    <p className="text-slate-500 leading-relaxed text-sm sm:text-base">{item.desc}</p>
                  </div>
                ))}
              </div>
              <div className="text-center">
                <button 
                  onClick={handleFreeReportClick}
                  className="inline-flex items-center gap-2.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white px-8 sm:px-10 py-4 sm:py-5 rounded-full font-extrabold uppercase tracking-widest text-xs hover:from-amber-600 hover:to-orange-600 transition-all shadow-[0_10px_30px_rgba(245,158,11,0.35)] hover:scale-105 active:scale-95 cursor-pointer border border-amber-400/20"
                >
                  {t.hero.getNow} <Sparkles className="w-4 h-4 text-amber-200" />
                </button>
              </div>
            </section>

            <section id="how-it-works" className="py-16 md:py-24 px-4 sm:px-6 max-w-7xl mx-auto border-t border-white/5">
              <div className="text-center mb-12 md:mb-16">
                <span className="text-amber-500 font-bold uppercase tracking-[0.4em] text-[10px] mb-3 block">
                  {lang === 'en' ? "Simple 3-Step Process" : "सरल 3-चरण प्रक्रिया"}
                </span>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white drop-shadow-md">{t.howItWorks.title}</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-10 relative mb-12 md:mb-16">
                {t.howItWorks.steps.map((step: any, i: number) => (
                  <div key={i} className="relative group text-center bg-white/5 border border-white/10 rounded-[28px] sm:rounded-[32px] p-6 sm:p-8 hover:bg-white/10 transition-all duration-300 flex flex-col items-center">
                    <div className="mb-6 relative inline-block">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 flex items-center justify-center text-slate-950 font-serif font-black text-2xl shrink-0 shadow-lg group-hover:scale-105 transition-transform duration-300 mx-auto relative z-10">
                        {i + 1}
                      </div>
                      <div className="absolute inset-0 bg-amber-500 rounded-2xl blur-lg opacity-20 group-hover:opacity-40 transition-opacity"></div>
                    </div>
                    
                    <h3 className="text-xl sm:text-2xl font-serif font-bold mb-3 text-white">{step.title}</h3>
                    <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
                      {step.desc}
                    </p>

                    {i < t.howItWorks.steps.length - 1 && (
                      <div className="hidden lg:block absolute top-1/2 -right-6 -translate-y-1/2 z-20 pointer-events-none">
                        <ChevronRight className="w-8 h-8 text-amber-500/40" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="text-center">
                <button 
                  onClick={handleFreeReportClick}
                  className="inline-flex items-center gap-2.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white px-8 sm:px-10 py-4 sm:py-5 rounded-full font-extrabold uppercase tracking-widest text-xs hover:from-amber-600 hover:to-orange-600 transition-all shadow-[0_10px_30px_rgba(245,158,11,0.35)] hover:scale-105 active:scale-95 cursor-pointer border border-amber-400/20"
                >
                  {t.hero.getNow} <Sparkles className="w-4 h-4 text-amber-200" />
                </button>
              </div>
            </section>

            {/* Choose Kundli / Pricing Carousel Section */}
            <section id="pricing" className="py-24 px-6 bg-[#03010a] relative overflow-hidden border-t border-white/10 scroll-mt-20">
              <div className="max-w-7xl mx-auto text-center mb-6 relative z-10">
                <span className="text-amber-500 font-bold uppercase tracking-[0.4em] text-[10px] mb-3 block">
                  {lang === 'en' ? "Celestial Reports & Blueprints" : "अपनी वैदिक कुंडली चुनें"}
                </span>
                <h2 className="text-3xl md:text-5xl font-serif font-black text-white mb-4">
                  {t.pricing.title}
                </h2>
                <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
                  {t.pricing.sub}
                </p>
              </div>

              <PricingCarousel
                lang={lang}
                plans={t.pricing.plans}
                selectedPlan={selectedPlan}
                onSelectPlan={(plan) => {
                  setSelectedPlan(plan);
                  setShowOrderForm(true);
                  setTimeout(() => {
                    document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
                onViewSample={(planId) => {
                  setSamplePlanId(planId);
                  setShowSampleModal(true);
                }}
              />
            </section>

            {showOrderForm && (
              <section id="order" className="py-20 px-6 max-w-2xl mx-auto scroll-mt-24">
                <div className="text-center mb-6 flex flex-col items-center">
                  <span className="text-amber-600 font-bold uppercase tracking-[0.4em] text-[10px] mb-3">
                    {lang === 'en' ? "Celestial Blueprint" : "दैवीय मार्गदर्शन"}
                  </span>
                  
                  <h2 className="text-3xl md:text-4xl font-serif font-black tracking-tight text-[#0F172A] mb-4">
                    {lang === 'en' ? "Unlock Your Cosmic Analysis" : "खगोलीय विश्लेषण अनलॉक करें"}
                  </h2>
                  
                  {/* Premium gold star divider */}
                  <div className="flex items-center gap-3 w-32 justify-center mb-1">
                    <div className="h-[1px] bg-gradient-to-r from-transparent to-amber-500/50 flex-1" />
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <div className="h-[1px] bg-gradient-to-l from-transparent to-amber-500/50 flex-1" />
                  </div>
                </div>
                <div className="bg-white p-6 sm:p-10 rounded-[36px] sm:rounded-[48px] shadow-xl border border-amber-600/10 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-110 transition-transform duration-1000"></div>

                  {/* Selected Plan Bar - Premium compact style matching form inputs */}
                  <div className="mb-5 px-4 py-3 md:px-5 md:py-3.5 rounded-xl bg-[#0a071d] border border-purple-900/40 shadow-sm relative z-10 flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-amber-500 shrink-0">
                        {lang === 'en' ? "SELECTED PLAN:" : "चयनित योजना:"}
                      </span>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-xs sm:text-sm font-serif font-bold text-white">
                          {selectedPlan ? selectedPlan.name : (lang === 'en' ? "Discover Yourself" : "स्वयं को खोजें")}
                        </h3>
                        {selectedPlan && selectedPlan.id !== 'basic' && selectedPlan.price && selectedPlan.price !== 'Free' && selectedPlan.price !== '₹0' && selectedPlan.price !== 'मुफ्त' && (
                          <span className="text-xs sm:text-sm font-black text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-md border border-amber-500/25">
                            {selectedPlan.price}
                          </span>
                        )}
                      </div>
                    </div>

                    {(!selectedPlan || selectedPlan.id === 'basic' || selectedPlan.price === 'Free' || selectedPlan.price === '₹0' || selectedPlan.price === 'मुफ्त') && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const pricingEl = document.getElementById('pricing');
                          if (pricingEl) {
                            pricingEl.scrollIntoView({ behavior: 'smooth' });
                          } else {
                            window.scrollTo({ top: 800, behavior: 'smooth' });
                          }
                        }}
                        className="text-xs font-bold text-amber-400 hover:text-amber-300 underline decoration-amber-500 decoration-dotted underline-offset-4 flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                        <span>{lang === 'en' ? "Explore Premium Kundlis" : "प्रीमियम कुंडलियां देखें"} →</span>
                      </button>
                    )}
                  </div>

                  {/* 3-Step Progress Header */}
                  <div className="mb-6 border-b border-amber-200/50 pb-4">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                      <span className={formStep >= 1 ? "text-amber-800 flex items-center gap-1 font-extrabold" : "text-slate-600 flex items-center gap-1 font-semibold"}>
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${formStep === 1 ? 'bg-amber-600 text-white shadow-xs' : formStep > 1 ? 'bg-emerald-600 text-white' : 'bg-slate-500 text-slate-100'}`}>
                          {formStep > 1 ? '✓' : '1'}
                        </span>
                        {lang === 'en' ? "Name & DOB" : "नाम एवं जन्म तिथि"}
                      </span>
                      <span className="text-slate-300">→</span>
                      <span className={formStep >= 2 ? "text-amber-800 flex items-center gap-1 font-extrabold" : "text-slate-600 flex items-center gap-1 font-semibold"}>
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${formStep === 2 ? 'bg-amber-600 text-white shadow-xs' : formStep > 2 ? 'bg-emerald-600 text-white' : 'bg-slate-500 text-slate-100'}`}>
                          {formStep > 2 ? '✓' : '2'}
                        </span>
                        {lang === 'en' ? "Place & Time" : "स्थान एवं समय"}
                      </span>
                      <span className="text-slate-300">→</span>
                      <span className={formStep >= 3 ? "text-amber-800 flex items-center gap-1 font-extrabold" : "text-slate-600 flex items-center gap-1 font-semibold"}>
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${formStep === 3 ? 'bg-amber-600 text-white shadow-xs' : 'bg-slate-500 text-slate-100'}`}>
                          3
                        </span>
                        {lang === 'en' ? "Delivery & Tier" : "डिलीवरी एवं प्लान"}
                      </span>
                    </div>
                    {/* Progress track */}
                    <div className="w-full bg-slate-200/80 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-amber-500 to-orange-500 h-full transition-all duration-300 rounded-full"
                        style={{ width: formStep === 1 ? '33%' : formStep === 2 ? '66%' : '100%' }}
                      />
                    </div>
                  </div>

                  {validationError && (
                    <motion.div
                      id="validation-alert-banner"
                      initial={{ opacity: 0, y: -8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="mb-6 p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-950 shadow-md flex items-start gap-3 relative z-30"
                    >
                      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      <div className="flex-1 text-xs sm:text-sm font-bold leading-snug">
                        {validationError}
                      </div>
                      <button
                        type="button"
                        onClick={() => setValidationError(null)}
                        className="text-rose-400 hover:text-rose-800 p-1 cursor-pointer transition-colors rounded-lg hover:bg-rose-100"
                        aria-label="Close error"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </motion.div>
                  )}

                  <form className="space-y-6" onSubmit={handlePayment}>
                    {/* STEP 1: Name & DOB */}
                    {formStep === 1 && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-5"
                      >
                        {selectedPlan?.id === 'match' ? (
                          <>
                            {/* Your Details */}
                            <div className="bg-[#0a071d] p-4 sm:p-5 rounded-2xl border border-purple-900/50 space-y-4 shadow-md relative overflow-hidden">
                              <div className="text-xs font-serif font-bold text-amber-300 border-b border-purple-800/40 pb-2 flex items-center gap-2">
                                <span className="p-1 rounded-md bg-amber-500/10 text-amber-400">👤</span>
                                <span className="tracking-wide text-amber-200">{lang === 'en' ? "Your Details" : "आपकी जानकारी"}</span>
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5 text-amber-200/90">
                                  {lang === 'en' ? "Your Name" : "आपका नाम"}
                                </label>
                                <input
                                  required
                                  type="text"
                                  placeholder={lang === 'en' ? "e.g. Rahul Sharma" : "जैसे: राहुल शर्मा"}
                                  className="w-full px-4 py-3 bg-[#161133] text-white placeholder-slate-400 rounded-xl border border-purple-800/60 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none font-medium transition-colors text-sm"
                                  value={formData.name}
                                  onChange={e => setFormData(prev => ({...prev, name: e.target.value}))}
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5 text-amber-200/90">
                                  {lang === 'en' ? "Your Date of Birth" : "आपकी जन्म तिथि"}
                                </label>
                                <input 
                                  required 
                                  type="date" 
                                  min={`${new Date().getFullYear() - 99}-01-01`}
                                  max={new Date().toISOString().split('T')[0]}
                                  className="w-full px-4 py-3 bg-[#161133] text-white rounded-xl border border-purple-800/60 focus:border-amber-500 outline-none font-medium transition-colors text-sm [color-scheme:dark]" 
                                  value={formData.dob} 
                                  onChange={e => setFormData(prev => ({...prev, dob: e.target.value}))} 
                                />
                              </div>
                            </div>

                            {/* Your Partner's Details */}
                            <div className="bg-[#0a071d] p-4 sm:p-5 rounded-2xl border border-purple-900/50 space-y-4 shadow-md relative overflow-hidden">
                              <div className="text-xs font-serif font-bold text-amber-300 border-b border-purple-800/40 pb-2 flex items-center gap-2">
                                <span className="p-1 rounded-md bg-amber-500/10 text-amber-400">💞</span>
                                <span className="tracking-wide text-amber-200">{lang === 'en' ? "Your Partner's Details" : "आपके साथी की जानकारी"}</span>
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5 text-amber-200/90">
                                  {lang === 'en' ? "Your Partner's Name" : "आपके साथी का नाम"}
                                </label>
                                <input 
                                  required 
                                  type="text" 
                                  placeholder={lang === 'en' ? "e.g. Priya Patel" : "जैसे: प्रिया पटेल"}
                                  className="w-full px-4 py-3 bg-[#161133] text-white placeholder-slate-400 rounded-xl border border-purple-800/60 focus:border-amber-500 outline-none font-medium transition-colors text-sm" 
                                  value={partnerDetails.name} 
                                  onChange={e => setPartnerDetails(prev => ({...prev, name: e.target.value}))} 
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5 text-amber-200/90">
                                  {lang === 'en' ? "Your Partner's Date of Birth" : "आपके साथी की जन्म तिथि"}
                                </label>
                                <input 
                                  required 
                                  type="date" 
                                  min={`${new Date().getFullYear() - 99}-01-01`}
                                  max={new Date().toISOString().split('T')[0]}
                                  className="w-full px-4 py-3 bg-[#161133] text-white rounded-xl border border-purple-800/60 outline-none font-medium transition-colors text-sm [color-scheme:dark]" 
                                  value={partnerDetails.dob} 
                                  onChange={e => setPartnerDetails(prev => ({...prev, dob: e.target.value}))} 
                                />
                              </div>
                            </div>
                          </>
                        ) : (
                          <>
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-600">{t.form.fields.name}</label>
                              <input
                                required
                                type="text"
                                placeholder={lang === 'en' ? "e.g. Rahul Sharma" : "जैसे: राहुल शर्मा"}
                                className="w-full px-4 py-3 rounded-xl border border-amber-600/15 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 outline-none text-slate-900 font-medium"
                                value={formData.name}
                                onChange={e => setFormData(prev => ({...prev, name: e.target.value}))}
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-600">{t.form.fields.dob}</label>
                              <input 
                                required 
                                type="date" 
                                min={`${new Date().getFullYear() - 99}-01-01`}
                                max={new Date().toISOString().split('T')[0]}
                                className="w-full px-4 py-3 rounded-xl border border-amber-600/15 focus:border-amber-600 outline-none text-slate-900 font-medium" 
                                value={formData.dob} 
                                onChange={e => setFormData(prev => ({...prev, dob: e.target.value}))} 
                              />
                            </div>
                          </>
                        )}

                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              setValidationError(null);
                              if (!formData.name.trim()) {
                                triggerAlert(lang === 'en' ? "Please enter your full name to continue." : "कृपया आगे बढ़ने के लिए अपना नाम दर्ज करें।");
                                return;
                              }
                              if (!formData.dob) {
                                triggerAlert(lang === 'en' ? "Please select your date of birth." : "कृपया अपनी जन्म तिथि चुनें।");
                                return;
                              }
                              const birthYr = parseInt(formData.dob.split('-')[0], 10);
                              const currentYr = new Date().getFullYear();
                              if (isNaN(birthYr) || birthYr < currentYr - 99 || birthYr > currentYr) {
                                triggerAlert(lang === 'en' 
                                  ? `Please enter a valid date of birth (within the last 99 years, between ${currentYr - 99} and ${currentYr}).` 
                                  : `कृपया एक वैध जन्म तिथि दर्ज करें (पिछले 99 वर्षों के भीतर, ${currentYr - 99} और ${currentYr} के बीच)।`);
                                return;
                              }
                              if (selectedPlan?.id === 'match') {
                                if (!partnerDetails.name.trim()) {
                                  triggerAlert(lang === 'en' ? "Please enter partner's name." : "कृपया साथी का नाम दर्ज करें।");
                                  return;
                                }
                                if (!partnerDetails.dob) {
                                  triggerAlert(lang === 'en' ? "Please select partner's date of birth." : "कृपया साथी की जन्म तिथि चुनें।");
                                  return;
                                }
                                const pBirthYr = parseInt(partnerDetails.dob.split('-')[0], 10);
                                if (isNaN(pBirthYr) || pBirthYr < currentYr - 99 || pBirthYr > currentYr) {
                                  triggerAlert(lang === 'en' 
                                    ? `Please enter a valid partner date of birth (within the last 99 years, between ${currentYr - 99} and ${currentYr}).` 
                                    : `कृपया एक वैध साथी की जन्म तिथि दर्ज करें (पिछले 99 वर्षों के भीतर, ${currentYr - 99} और ${currentYr} के बीच)।`);
                                  return;
                                }
                              }
                              setFormStep(2);
                            }}
                            className="w-full py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-700 text-white font-extrabold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
                          >
                            <span>{lang === 'en' ? "Continue" : "आगे बढ़ें"}</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                          {selectedPlan?.id !== 'basic' && (
                            <p className="text-[11px] sm:text-xs text-slate-500 text-center font-medium mt-2 flex items-center justify-center gap-1">
                              <span>🎟️</span>
                              <span>{lang === 'en' ? "Got a voucher? Use it in checkout page" : "वाउचर कोड है? चेकआउट पेज पर इसका उपयोग करें"}</span>
                            </p>
                          )}
                        </div>
                      </motion.div>
                    )}

                    {/* STEP 2: Place of Birth & Time of Birth */}
                    {formStep === 2 && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-5"
                      >
                        {selectedPlan?.id === 'match' ? (
                          <>
                            {/* Your Birth Time & Place */}
                            <div className="bg-[#0a071d] p-4 sm:p-5 rounded-2xl border border-purple-900/50 space-y-4 shadow-md relative overflow-hidden">
                              <div className="text-xs font-serif font-bold text-amber-300 border-b border-purple-800/40 pb-2 flex items-center gap-2">
                                <span className="p-1 rounded-md bg-amber-500/10 text-amber-400">📍</span>
                                <span className="tracking-wide text-amber-200">{lang === 'en' ? "Your Birth Time & Place" : "आपका जन्म समय एवं स्थान"}</span>
                              </div>

                              {/* Time of Birth */}
                              <div>
                                <div className="flex items-center justify-between mb-2">
                                  <label className="block text-[10px] font-bold uppercase tracking-widest text-amber-200/90">{t.form.fields.tob}</label>
                                  <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300 cursor-pointer select-none">
                                    <input
                                      type="checkbox"
                                      checked={formData.unknownTime || false}
                                      onChange={(e) => {
                                        const checked = e.target.checked;
                                        setFormData(prev => ({
                                          ...prev,
                                          unknownTime: checked,
                                          timeHour: checked ? '12' : prev.timeHour,
                                          timeMinute: checked ? '00' : prev.timeMinute,
                                          timeAmPm: checked ? 'PM' : prev.timeAmPm
                                        }));
                                      }}
                                      className="w-3.5 h-3.5 text-amber-500 border-amber-400/40 bg-[#161133] rounded focus:ring-amber-500 cursor-pointer"
                                    />
                                    <span>{lang === 'en' ? "Exact Time Unknown" : "सटीक समय नहीं पता"}</span>
                                  </label>
                                </div>
                                <div className={`flex gap-1.5 transition-opacity ${formData.unknownTime ? 'opacity-50 pointer-events-none' : ''}`}>
                                  <input 
                                    required={!formData.unknownTime}
                                    type="number"
                                    min="1"
                                    max="12"
                                    disabled={formData.unknownTime}
                                    className="w-1/3 px-3 py-3 bg-[#161133] text-white rounded-xl border border-purple-800/60 outline-none font-medium text-sm" 
                                    value={formData.timeHour} 
                                    onChange={e => {
                                      const val = parseInt(e.target.value);
                                      if (val >= 1 && val <= 12) setFormData(prev => ({...prev, timeHour: e.target.value}));
                                      else if (e.target.value === '') setFormData(prev => ({...prev, timeHour: ''}));
                                    }} 
                                    placeholder="HH" 
                                  />
                                  <input 
                                    required={!formData.unknownTime}
                                    type="number"
                                    min="0"
                                    max="59"
                                    disabled={formData.unknownTime}
                                    className="w-1/3 px-3 py-3 bg-[#161133] text-white rounded-xl border border-purple-800/60 outline-none font-medium text-sm" 
                                    value={formData.timeMinute} 
                                    onChange={e => {
                                      const val = parseInt(e.target.value);
                                      if (val >= 0 && val <= 59) setFormData(prev => ({...prev, timeMinute: e.target.value.padStart(2, '0').slice(-2)}));
                                      else if (e.target.value === '') setFormData(prev => ({...prev, timeMinute: ''}));
                                    }} 
                                    placeholder="MM" 
                                  />
                                  <select disabled={formData.unknownTime} className="w-1/3 px-2 py-3 bg-[#161133] text-white rounded-xl border border-purple-800/60 outline-none font-medium text-sm cursor-pointer" value={formData.timeAmPm} onChange={e => setFormData(prev => ({...prev, timeAmPm: e.target.value}))}>
                                    <option className="bg-[#0a071d] text-white">AM</option>
                                    <option className="bg-[#0a071d] text-white">PM</option>
                                  </select>
                                </div>
                                {formData.unknownTime && (
                                  <p className="text-[10px] text-amber-300 font-semibold mt-1.5 flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                    <span>{lang === 'en' ? "Standard 12:00 PM noon baseline will be used" : "दोपहर 12:00 बजे का मानक समय उपयोग होगा"}</span>
                                  </p>
                                )}
                              </div>

                              {/* Place of Birth */}
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5 text-amber-200/90">{t.form.fields.birthPlace}</label>
                                <PlaceAutocomplete
                                  apiKey={mapsApiKey || ''}
                                  value={formData.birthPlace}
                                  dark={true}
                                  onChange={(val) => setFormData(prev => ({...prev, birthPlace: val}))}
                                  onPlaceSelected={(place) => setFormData(prev => ({...prev, birthPlace: place.formatted_address || ''}))}
                                />
                              </div>
                            </div>

                            {/* Your Partner's Birth Time & Place */}
                            <div className="bg-[#0a071d] p-4 sm:p-5 rounded-2xl border border-purple-900/50 space-y-4 shadow-md relative overflow-hidden">
                              <div className="text-xs font-serif font-bold text-amber-300 border-b border-purple-800/40 pb-2 flex items-center gap-2">
                                <span className="p-1 rounded-md bg-amber-500/10 text-amber-400">💞</span>
                                <span className="tracking-wide text-amber-200">{lang === 'en' ? "Your Partner's Birth Time & Place" : "आपके साथी का जन्म समय एवं स्थान"}</span>
                              </div>

                              {/* Partner Time of Birth */}
                              <div>
                                <div className="flex items-center justify-between mb-2">
                                  <label className="block text-[10px] font-bold uppercase tracking-widest text-amber-200/90">
                                    {lang === 'en' ? "Your Partner's Time of Birth" : "आपके साथी का जन्म समय"}
                                  </label>
                                  <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300 cursor-pointer select-none">
                                    <input
                                      type="checkbox"
                                      checked={partnerDetails.unknownTime || false}
                                      onChange={(e) => {
                                        const checked = e.target.checked;
                                        setPartnerDetails(prev => ({
                                          ...prev,
                                          unknownTime: checked,
                                          timeHour: checked ? '12' : prev.timeHour,
                                          timeMinute: checked ? '00' : prev.timeMinute,
                                          timeAmPm: checked ? 'PM' : prev.timeAmPm
                                        }));
                                      }}
                                      className="w-3.5 h-3.5 text-amber-500 border-amber-400/40 bg-[#161133] rounded focus:ring-amber-500 cursor-pointer"
                                    />
                                    <span>{lang === 'en' ? "Exact Time Unknown" : "सटीक समय नहीं पता"}</span>
                                  </label>
                                </div>
                                <div className={`flex gap-1.5 transition-opacity ${partnerDetails.unknownTime ? 'opacity-50 pointer-events-none' : ''}`}>
                                  <input 
                                    required={!partnerDetails.unknownTime}
                                    type="number"
                                    min="1"
                                    max="12"
                                    disabled={partnerDetails.unknownTime}
                                    className="w-1/3 px-3 py-3 bg-[#161133] text-white rounded-xl border border-purple-800/60 outline-none font-medium text-sm" 
                                    value={partnerDetails.timeHour} 
                                    onChange={e => {
                                      const val = parseInt(e.target.value);
                                      if (val >= 1 && val <= 12) setPartnerDetails(prev => ({...prev, timeHour: e.target.value}));
                                      else if (e.target.value === '') setPartnerDetails(prev => ({...prev, timeHour: ''}));
                                    }} 
                                    placeholder="HH" 
                                  />
                                  <input 
                                    required={!partnerDetails.unknownTime}
                                    type="number"
                                    min="0"
                                    max="59"
                                    disabled={partnerDetails.unknownTime}
                                    className="w-1/3 px-3 py-3 bg-[#161133] text-white rounded-xl border border-purple-800/60 outline-none font-medium text-sm" 
                                    value={partnerDetails.timeMinute} 
                                    onChange={e => {
                                      const val = parseInt(e.target.value);
                                      if (val >= 0 && val <= 59) setPartnerDetails(prev => ({...prev, timeMinute: e.target.value.padStart(2, '0').slice(-2)}));
                                      else if (e.target.value === '') setPartnerDetails(prev => ({...prev, timeMinute: ''}));
                                    }} 
                                    placeholder="MM" 
                                  />
                                  <select disabled={partnerDetails.unknownTime} className="w-1/3 px-2 py-3 bg-[#161133] text-white rounded-xl border border-purple-800/60 outline-none font-medium text-sm cursor-pointer" value={partnerDetails.timeAmPm} onChange={e => setPartnerDetails(prev => ({...prev, timeAmPm: e.target.value}))}>
                                    <option className="bg-[#0a071d] text-white">AM</option>
                                    <option className="bg-[#0a071d] text-white">PM</option>
                                  </select>
                                </div>
                              </div>

                              {/* Partner Place of Birth */}
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5 text-amber-200/90">
                                  {lang === 'en' ? "Your Partner's Birth Place" : "आपके साथी का जन्म स्थान"}
                                </label>
                                <PlaceAutocomplete
                                  apiKey={mapsApiKey || ''}
                                  value={partnerDetails.birthPlace}
                                  dark={true}
                                  onChange={(val) => setPartnerDetails(prev => ({...prev, birthPlace: val}))}
                                  onPlaceSelected={(place) => setPartnerDetails(prev => ({...prev, birthPlace: place.formatted_address || ''}))}
                                />
                              </div>
                            </div>
                          </>
                        ) : (
                          <>
                            {/* Time of Birth */}
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-600">{t.form.fields.tob}</label>
                                <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    checked={formData.unknownTime || false}
                                    onChange={(e) => {
                                      const checked = e.target.checked;
                                      setFormData(prev => ({
                                        ...prev,
                                        unknownTime: checked,
                                        timeHour: checked ? '12' : prev.timeHour,
                                        timeMinute: checked ? '00' : prev.timeMinute,
                                        timeAmPm: checked ? 'PM' : prev.timeAmPm
                                      }));
                                    }}
                                    className="w-3.5 h-3.5 text-amber-600 border-amber-300 rounded focus:ring-amber-500 cursor-pointer"
                                  />
                                  <span>{lang === 'en' ? "Exact Time Unknown" : "सटीक समय नहीं पता"}</span>
                                </label>
                              </div>
                              <div className={`flex gap-1 transition-opacity ${formData.unknownTime ? 'opacity-50 pointer-events-none' : ''}`}>
                                <input 
                                  required={!formData.unknownTime}
                                  type="number"
                                  min="1"
                                  max="12"
                                  disabled={formData.unknownTime}
                                  className="w-1/3 px-2 py-3 rounded-xl border border-amber-600/10 outline-none" 
                                  value={formData.timeHour} 
                                  onChange={e => {
                                    const val = parseInt(e.target.value);
                                    if (val >= 1 && val <= 12) setFormData(prev => ({...prev, timeHour: e.target.value}));
                                    else if (e.target.value === '') setFormData(prev => ({...prev, timeHour: ''}));
                                  }} 
                                  placeholder="HH" 
                                />
                                <input 
                                  required={!formData.unknownTime}
                                  type="number"
                                  min="0"
                                  max="59"
                                  disabled={formData.unknownTime}
                                  className="w-1/3 px-2 py-3 rounded-xl border border-amber-600/10 outline-none" 
                                  value={formData.timeMinute} 
                                  onChange={e => {
                                    const val = parseInt(e.target.value);
                                    if (val >= 0 && val <= 59) setFormData(prev => ({...prev, timeMinute: e.target.value.padStart(2, '0').slice(-2)}));
                                    else if (e.target.value === '') setFormData(prev => ({...prev, timeMinute: ''}));
                                  }} 
                                  placeholder="MM" 
                                />
                                <select disabled={formData.unknownTime} className="w-1/3 px-2 py-3 rounded-xl border border-amber-600/10 outline-none bg-white" value={formData.timeAmPm} onChange={e => setFormData(prev => ({...prev, timeAmPm: e.target.value}))}>
                                  <option>AM</option><option>PM</option>
                                </select>
                              </div>
                              {formData.unknownTime && (
                                <p className="text-[10px] text-amber-800 font-semibold mt-1.5 flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3 text-amber-600 shrink-0" />
                                  <span>{lang === 'en' ? "Standard 12:00 PM noon baseline will be used" : "दोपहर 12:00 बजे का मानक समय उपयोग होगा"}</span>
                                </p>
                              )}
                            </div>

                            {/* Place of Birth */}
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5 text-slate-600">{t.form.fields.birthPlace}</label>
                              <PlaceAutocomplete
                                apiKey={mapsApiKey || ''}
                                value={formData.birthPlace}
                                onChange={(val) => setFormData(prev => ({...prev, birthPlace: val}))}
                                onPlaceSelected={(place) => setFormData(prev => ({...prev, birthPlace: place.formatted_address || ''}))}
                              />
                            </div>

                            {/* Relationship & Marriage Blueprint specific fields in Step 2 */}
                            {selectedPlan?.id === 'marriage' && (
                              <div className="bg-gradient-to-b from-[#120c2e] to-[#0a071d] p-5 sm:p-6 rounded-2xl border border-amber-500/30 space-y-5 shadow-xl relative overflow-hidden mt-5">
                                <div className="text-xs font-serif font-bold text-amber-300 border-b border-amber-500/20 pb-2.5 flex items-center gap-2">
                                  <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">💍</span>
                                  <span className="tracking-wide text-amber-200 font-medium text-sm">
                                    {lang === 'en' ? "Relationship & Marriage Details" : "रिश्ते एवं विवाह संबंधी जानकारी"}
                                  </span>
                                </div>

                                {/* Relationship Status Dropdown */}
                                <div>
                                  <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-amber-200/90">
                                    {lang === 'en' ? "Current Relationship Status" : "वर्तमान रिश्ते की स्थिति"} <span className="text-rose-400">*</span>
                                  </label>
                                  <div className="relative">
                                    <select
                                      required
                                      className="w-full px-4 py-3.5 rounded-2xl border border-amber-500/30 focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 outline-none text-amber-100 font-medium text-sm bg-[#161133] cursor-pointer appearance-none transition-all pr-10 shadow-lg hover:border-amber-400/50"
                                      value={formData.relationshipStatus}
                                      onChange={e => {
                                        const newStatus = e.target.value;
                                        setFormData(prev => ({
                                          ...prev,
                                          relationshipStatus: newStatus,
                                          marriageMonthYear: newStatus === 'married' ? prev.marriageMonthYear : '',
                                          reportIntent: ''
                                        }));
                                      }}
                                    >
                                      <option value="" className="bg-[#120d2d] text-slate-400 font-sans">{lang === 'en' ? "-- Select Relationship Status --" : "-- रिश्ते की स्थिति चुनें --"}</option>
                                      <option value="single" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Single" : "अविवाहित (Single)"}</option>
                                      <option value="in_relationship" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "In a Relationship" : "रिश्ते में (In a Relationship)"}</option>
                                      <option value="married" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Married" : "विवाहित (Married)"}</option>
                                      <option value="separated_divorced" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Separated / Divorced" : "अलग / तलाकशुदा (Separated / Divorced)"}</option>
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-amber-400">
                                      <ChevronDown className="w-4 h-4" />
                                    </div>
                                  </div>
                                </div>

                                {/* Conditional Marriage Month & Year field */}
                                {formData.relationshipStatus === 'married' && (
                                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-amber-200/90">
                                      {lang === 'en' ? "Marriage Month & Year" : "विवाह का महीना एवं वर्ष"} <span className="text-rose-400">*</span>
                                    </label>
                                    <input
                                      type="month"
                                      required
                                      className="w-full px-4 py-3.5 rounded-2xl border border-amber-500/30 focus:border-amber-400 outline-none text-amber-100 font-medium text-sm bg-[#161133] [color-scheme:dark] shadow-lg"
                                      value={formData.marriageMonthYear}
                                      onChange={e => setFormData(prev => ({ ...prev, marriageMonthYear: e.target.value }))}
                                    />
                                  </motion.div>
                                )}

                                {/* Optional Report Intent dropdown, shown AFTER relationshipStatus is selected */}
                                {Boolean(formData.relationshipStatus) && (
                                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5 text-amber-200/90">
                                      {lang === 'en' ? "What would you like this report to focus on? (Optional)" : "आप इस रिपोर्ट में किस बात पर ध्यान देना चाहते हैं? (वैकल्पिक)"}
                                    </label>
                                    <p className="text-[11px] text-amber-300/70 mb-2">
                                      {lang === 'en' ? "Leave blank if you'd like a balanced report." : "संतुलित रिपोर्ट के लिए इसे खाली छोड़ दें।"}
                                    </p>
                                    <div className="relative">
                                      <select
                                        className="w-full px-4 py-3.5 rounded-2xl border border-amber-500/30 focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 outline-none text-amber-100 font-medium text-sm bg-[#161133] cursor-pointer appearance-none transition-all pr-10 shadow-lg hover:border-amber-400/50"
                                        value={formData.reportIntent}
                                        onChange={e => setFormData(prev => ({ ...prev, reportIntent: e.target.value }))}
                                      >
                                        <option value="" className="bg-[#120d2d] text-slate-400 font-sans">{lang === 'en' ? "-- Balanced Report (Default) --" : "-- संतुलित रिपोर्ट (डिफ़ॉल्ट) --"}</option>
                                        {formData.relationshipStatus === 'single' && (
                                          <>
                                            <option value="Finding the Right Partner" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Finding the Right Partner" : "उपयुक्त जीवनसाथी की खोज"}</option>
                                            <option value="Understanding My Relationship Patterns" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Understanding My Relationship Patterns" : "अपने रिश्ते के पैटर्न को समझना"}</option>
                                            <option value="Marriage Timing" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Marriage Timing" : "विवाह का समय"}</option>
                                            <option value="General Relationship Guidance" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "General Relationship Guidance" : "सामान्य संबंध मार्गदर्शन"}</option>
                                          </>
                                        )}
                                        {formData.relationshipStatus === 'in_relationship' && (
                                          <>
                                            <option value="Understanding My Relationship" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Understanding My Relationship" : "अपने रिश्ते को समझना"}</option>
                                            <option value="Strengthening My Relationship" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Strengthening My Relationship" : "रिश्ते को मजबूत बनाना"}</option>
                                            <option value="Marriage Readiness" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Marriage Readiness" : "विवाह की तत्परता"}</option>
                                            <option value="Long-Term Compatibility" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Long-Term Compatibility" : "दीर्घकालिक अनुकूलता"}</option>
                                            <option value="General Relationship Guidance" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "General Relationship Guidance" : "सामान्य संबंध मार्गदर्शन"}</option>
                                          </>
                                        )}
                                        {formData.relationshipStatus === 'married' && (
                                          <>
                                            <option value="Strengthening My Marriage" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Strengthening My Marriage" : "वैवाहिक जीवन को मजबूत बनाना"}</option>
                                            <option value="Improving Communication" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Improving Communication" : "संवाद एवं समझ में सुधार"}</option>
                                            <option value="Family Harmony" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Family Harmony" : "पारिवारिक सामंजस्य"}</option>
                                            <option value="Long-Term Relationship Growth" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Long-Term Relationship Growth" : "दीर्घकालिक संबंध वृद्धि"}</option>
                                            <option value="General Relationship Guidance" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "General Relationship Guidance" : "सामान्य संबंध मार्गदर्शन"}</option>
                                          </>
                                        )}
                                        {formData.relationshipStatus === 'separated_divorced' && (
                                          <>
                                            <option value="Healing & Moving Forward" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Healing & Moving Forward" : "मानसिक स्वास्थ्य एवं आगे बढ़ना"}</option>
                                            <option value="Exploring a New Relationship" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Exploring a New Relationship" : "नए रिश्ते की संभावना"}</option>
                                            <option value="Remarriage Possibilities" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Remarriage Possibilities" : "पुनर्विवाह की संभावना"}</option>
                                            <option value="Understanding Past Relationship Patterns" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "Understanding Past Relationship Patterns" : "अतीत के पैटर्न को समझना"}</option>
                                            <option value="General Relationship Guidance" className="bg-[#120d2d] text-amber-100 font-sans">{lang === 'en' ? "General Relationship Guidance" : "सामान्य संबंध मार्गदर्शन"}</option>
                                          </>
                                        )}
                                      </select>
                                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-amber-400">
                                        <ChevronDown className="w-4 h-4" />
                                      </div>
                                    </div>
                                  </motion.div>
                                )}
                              </div>
                            )}
                          </>
                        )}

                        <div className="pt-2">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setValidationError(null);
                                setFormStep(1);
                              }}
                              className="px-5 py-3.5 bg-[#0a071d] hover:bg-[#150f38] text-white hover:text-amber-200 font-extrabold rounded-xl border border-purple-800/60 shadow-md transition-all cursor-pointer text-xs sm:text-sm shrink-0 flex items-center justify-center gap-1"
                            >
                              ← {lang === 'en' ? "Back" : "पीछे"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setValidationError(null);
                                if (!formData.birthPlace.trim()) {
                                  triggerAlert(lang === 'en' ? "Please enter or select your birth place." : "कृपया अपना जन्म स्थान चुनें।");
                                  return;
                                }
                                if (!formData.unknownTime && (!formData.timeHour || !formData.timeMinute)) {
                                  triggerAlert(lang === 'en' ? "Please enter your time of birth or check 'Exact Time Unknown'." : "कृपया अपना जन्म समय दर्ज करें या 'सटीक समय नहीं पता' पर टिक करें।");
                                  return;
                                }
                                if (selectedPlan?.id === 'marriage') {
                                  if (!formData.relationshipStatus) {
                                    triggerAlert(lang === 'en' ? "Please select your current relationship status." : "कृपया अपनी वर्तमान रिश्ते की स्थिति चुनें।");
                                    return;
                                  }
                                  if (formData.relationshipStatus === 'married' && !formData.marriageMonthYear) {
                                    triggerAlert(lang === 'en' ? "Please select your marriage month and year." : "कृपया विवाह का महीना और वर्ष चुनें।");
                                    return;
                                  }
                                }
                                if (selectedPlan?.id === 'match') {
                                  if (!partnerDetails.birthPlace.trim()) {
                                    triggerAlert(lang === 'en' ? "Please enter or select partner's birth place." : "कृपया साथी का जन्म स्थान चुनें।");
                                    return;
                                  }
                                  if (!partnerDetails.unknownTime && (!partnerDetails.timeHour || !partnerDetails.timeMinute)) {
                                    triggerAlert(lang === 'en' ? "Please enter partner's time of birth or check 'Exact Time Unknown'." : "कृपया साथी का जन्म समय दर्ज करें या 'सटीक समय नहीं पता' पर टिक करें।");
                                    return;
                                  }
                                }
                                setFormStep(3);
                              }}
                              className="flex-1 py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-700 text-white font-extrabold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer text-xs sm:text-sm"
                            >
                              <span>{lang === 'en' ? "Continue" : "आगे बढ़ें"}</span>
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </div>
                          {selectedPlan?.id !== 'basic' && (
                            <p className="text-[11px] sm:text-xs text-slate-500 text-center font-medium mt-2 flex items-center justify-center gap-1">
                              <span>🎟️</span>
                              <span>{lang === 'en' ? "Got a voucher? Use it in checkout page" : "वाउचर कोड है? चेकआउट पेज पर इसका उपयोग करें"}</span>
                            </p>
                          )}
                        </div>
                      </motion.div>
                    )}

                    {/* STEP 3: Language & Report Tier Selection (Value stack & checkout) */}
                    {formStep === 3 && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-5"
                      >
                        {/* Value Stack summary banner */}
                        <div className="bg-gradient-to-r from-amber-950/20 via-amber-900/10 to-amber-950/20 p-4 rounded-xl border border-amber-500/30">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-amber-950 uppercase tracking-wider flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                              {selectedPlan ? selectedPlan.name : (lang === 'en' ? 'Vedic Kundli Report' : 'वैदिक कुंडली रिपोर्ट')}
                            </span>
                            <span className="text-base font-black text-amber-800">{selectedPlan?.price || 'Free'}</span>
                          </div>
                          <ul className="text-[11px] text-slate-700 space-y-1 font-medium">
                            <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> {lang === 'en' ? 'Comprehensive PDF Report' : 'विस्तृत PDF रिपोर्ट'}</li>
                            <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> {lang === 'en' ? 'Authentic Astro Math & Period Breakdown' : 'सटीक वैदिक गणित एवं ग्रह दशा विश्लेषण'}</li>
                            <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> {lang === 'en' ? 'Delivered directly to your Email within minutes' : 'कुछ ही मिनटों में सीधे आपके ईमेल पर प्राप्त'}</li>
                          </ul>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          {/* Email Field */}
                          <div className="col-span-2 md:col-span-1">
                            <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5 text-slate-600 flex items-center gap-1">
                              <Mail className="w-3 h-3 text-amber-600" />
                              <span>{t.form.fields.email} *</span>
                            </label>
                            <input 
                              required 
                              type="email" 
                              placeholder="email@example.com" 
                              className="w-full px-4 py-3 rounded-xl border border-amber-600/10 outline-none font-medium text-slate-800" 
                              value={formData.email} 
                              onChange={e => setFormData(prev => ({...prev, email: e.target.value}))} 
                            />
                          </div>

                          {/* Mobile Phone Field */}
                          <div className="col-span-2 md:col-span-1">
                            <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5 text-slate-600 flex items-center gap-1.5">
                              <Phone className="w-3.5 h-3.5 text-amber-600" />
                              <span>{lang === 'en' ? 'Mobile Number (Optional)' : 'मोबाइल नंबर (वैकल्पिक)'}</span>
                            </label>
                            <div className="flex gap-1.5">
                              <select 
                                value={formData.countryCode} 
                                onChange={e => setFormData(prev => ({...prev, countryCode: e.target.value}))}
                                className="px-2 py-3 rounded-xl border border-amber-600/10 outline-none text-xs font-bold bg-amber-50/40 text-slate-700 cursor-pointer"
                              >
                                <option value="+91">🇮🇳 +91</option>
                                <option value="+1">🇺🇸 +1</option>
                                <option value="+44">🇬🇧 +44</option>
                                <option value="+971">🇦🇪 +971</option>
                                <option value="+61">🇦🇺 +61</option>
                                <option value="+65">🇸🇬 +65</option>
                                <option value="+966">🇸🇦 +966</option>
                                <option value="+977">🇳🇵 +977</option>
                              </select>
                              <input 
                                type="tel" 
                                maxLength={10}
                                pattern="[0-9]{10}" 
                                placeholder="10 digit mobile" 
                                className="w-full px-4 py-3 rounded-xl border border-amber-600/10 outline-none font-bold text-slate-800" 
                                value={formData.phone || formData.whatsappPhone} 
                                onChange={e => {
                                  const val = e.target.value.replace(/\D/g, '');
                                  setFormData(prev => ({...prev, whatsappPhone: val, phone: val}));
                                }} 
                              />
                            </div>
                          </div>

                          <div className="col-span-2 md:col-span-1">
                            <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5 text-slate-600">
                              {lang === 'en' ? 'Report Language' : 'रिपोर्ट की भाषा'}
                            </label>
                            <div className="flex gap-3">
                              <button
                                type="button"
                                onClick={() => setFormData(prev => ({...prev, lang: 'English'}))}
                                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-0 transition-all cursor-pointer font-extrabold text-sm shadow-xs ${
                                  formData.lang === 'English'
                                    ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white shadow-md shadow-amber-500/20'
                                    : 'bg-amber-50/80 text-slate-700 hover:bg-amber-100/80'
                                }`}
                              >
                                <span>English</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setFormData(prev => ({...prev, lang: 'Hindi'}))}
                                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-0 transition-all cursor-pointer font-extrabold text-sm shadow-xs ${
                                  formData.lang === 'Hindi'
                                    ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white shadow-md shadow-amber-500/20'
                                    : 'bg-amber-50/80 text-slate-700 hover:bg-amber-100/80'
                                }`}
                              >
                                <span>हिन्दी</span>
                              </button>
                            </div>
                          </div>
                        </div>

                        {selectedPlan?.id !== 'basic' && (
                          !showVoucherField && !appliedCoupon ? (
                            <div className="text-left italic">
                              <button
                                type="button"
                                onClick={() => setShowVoucherField(true)}
                                className="text-xs font-bold text-amber-500 hover:text-amber-400 underline decoration-dotted transition-colors inline-flex items-center gap-1 cursor-pointer"
                              >
                                🎟️ {lang === 'en' ? "Got a voucher? Use it here" : "वाउचर कोड है? यहाँ उपयोग करें"}
                              </button>
                            </div>
                          ) : (
                            <div className="bg-amber-50/40 p-3 rounded-xl border border-amber-200/50 space-y-2 max-w-sm">
                              <div className="flex justify-between items-center">
                                <label className="block text-[10px] font-bold uppercase tracking-widest opacity-60">Voucher / Promo Code</label>
                                {!appliedCoupon && (
                                  <button
                                    type="button"
                                    onClick={() => setShowVoucherField(false)}
                                    className="text-[10px] text-slate-400 hover:text-slate-600 font-bold uppercase tracking-wider"
                                  >
                                    Cancel
                                  </button>
                                )}
                              </div>

                              {!appliedCoupon ? (
                                <div className="flex gap-2">
                                  <input 
                                    type="text" 
                                    placeholder="Enter Voucher Code" 
                                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-amber-200 bg-white font-mono text-xs outline-none uppercase placeholder:normal-case focus:border-amber-600 focus:ring-1 focus:ring-amber-500/20"
                                    value={couponInput}
                                    onChange={e => {
                                      setCouponInput(e.target.value);
                                      setCouponError(null);
                                    }}
                                  />
                                  <button
                                    type="button"
                                    onClick={handleValidateCoupon}
                                    className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 active:scale-95 cursor-pointer"
                                  >
                                    Apply
                                  </button>
                                </div>
                              ) : null}

                              {couponError && (
                                <p className="text-xs text-rose-600 font-bold">{couponError}</p>
                              )}
                              {appliedCoupon && (
                                <p className="text-xs text-emerald-700 font-bold flex items-center gap-1.5 bg-emerald-50 py-1.5 px-3 rounded-lg border border-emerald-200/70">
                                  <span>✨ Congrats, voucher of ₹{appliedCoupon.discount} has been applied!</span>
                                </p>
                              )}
                            </div>
                          )
                        )}

                        <div className="flex flex-col gap-2.5">
                          <label className="flex items-center gap-2 text-xs opacity-70 cursor-pointer">
                            <input type="checkbox" checked={agreementAccepted} onChange={e => setAgreementAccepted(e.target.checked)} className="accent-amber-600" />
                            <span>I accept the <button type="button" onClick={() => setShowTermsModal(true)} className="underline font-bold hover:text-amber-600">Terms & Conditions</button></span>
                          </label>
                        </div>

                        <div className="flex flex-col gap-3">
                          <button 
                            disabled={isProcessing || !agreementAccepted} 
                            className={`w-full py-4.5 rounded-2xl font-extrabold uppercase tracking-[0.2em] text-sm transition-all duration-300 hover:scale-[1.03] active:scale-95 border cursor-pointer select-none disabled:opacity-50 disabled:pointer-events-none ${
                              selectedPlan?.id === 'basic' || getFinalAmount() === 0
                                ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-600 hover:via-teal-600 hover:to-emerald-700 text-white border-emerald-400/20 shadow-[0_4px_25px_rgba(16,185,129,0.45)] hover:shadow-[0_4px_30px_rgba(16,185,129,0.65)]' 
                                : 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-700 text-white border-amber-400/20 shadow-[0_4px_25px_rgba(245,158,11,0.45)] hover:shadow-[0_4px_30px_rgba(245,158,11,0.65)]'
                            }`}
                          >
                            {isProcessing ? (
                              <Loader2 className="w-5 h-5 animate-spin mx-auto text-white" />
                            ) : (
                              (selectedPlan?.id === 'basic' || getFinalAmount() === 0) ? (
                                lang === 'en' ? "Get My Free Report" : "मेरी मुफ्त रिपोर्ट अभी प्राप्त करें"
                              ) : (
                                lang === 'en' ? `Proceed to Pay ₹${getFinalAmount()}` : `₹${getFinalAmount()} का भुगतान करें`
                              )
                            )}
                          </button>

                          <div className="text-center">
                            <button
                              type="button"
                              onClick={() => setFormStep(2)}
                              className="px-5 py-2.5 bg-[#0a071d] hover:bg-[#150f38] text-white hover:text-amber-200 font-extrabold rounded-xl border border-purple-800/60 text-xs inline-flex items-center gap-1 cursor-pointer transition-all shadow-md"
                            >
                              ← {lang === 'en' ? "Back to Birth Details" : "जन्म विवरण बदलें"}
                            </button>
                          </div>

                          {/* Phase 1 CRO Micro Trust Seals */}
                          <div className="mt-3 pt-3 border-t border-slate-200/60 grid grid-cols-3 gap-2 text-center text-slate-500">
                            <div className="flex flex-col items-center justify-center gap-1">
                              <Lock className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-[10px] font-bold text-slate-700">256-Bit SSL</span>
                              <span className="text-[9px] text-slate-400">100% Secure</span>
                            </div>
                            <div className="flex flex-col items-center justify-center gap-1 border-x border-slate-200/60">
                              <Zap className="w-3.5 h-3.5 text-amber-600" />
                              <span className="text-[10px] font-bold text-slate-700">Instant PDF</span>
                              <span className="text-[9px] text-slate-400">Sent via Email</span>
                            </div>
                            <div className="flex flex-col items-center justify-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                              <span className="text-[10px] font-bold text-slate-700">
                                {lang === 'en' ? 'High Accuracy' : 'उच्च सटीकता'}
                              </span>
                              <span className="text-[9px] text-slate-400">
                                {lang === 'en' ? 'Authentic Math' : 'सटीक वैदिक गणित'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </form>
                </div>
              </section>
            )}

            {/* Phase 2 CRO - Before vs After Vedic Guidance Comparison */}
            <BeforeAfterComparison
              lang={lang}
              onCtaClick={() => {
                if (!showOrderForm) setShowOrderForm(true);
                setTimeout(() => {
                  const el = document.getElementById('order') || document.getElementById('pricing');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
            />

            {/* Customer Testimonials & Feedback Section */}
            <section id="testimonials" className="py-24 px-6 bg-slate-50 border-t border-slate-200/50">
              <div className="max-w-6xl mx-auto">
                <div className="text-center mb-16 select-none">
                  <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-amber-600 block mb-3">
                    {lang === 'en' ? "VOICES OF THE UNIVERSE" : "ब्रह्मांड की आवाजें"}
                  </span>
                  <h2 className="text-3xl md:text-4xl font-serif font-black text-slate-900 mb-4">
                    {lang === 'en' ? "Stories from Our Users" : "हमारे उपयोगकर्ताओं की कहानियां"}
                  </h2>
                  <p className="text-slate-500 max-w-lg mx-auto text-sm">
                    {lang === 'en' 
                      ? "Real predictions and celestial feedback from verified seekers who transformed their paths."
                      : "अपनी जीवन यात्रा में सकारात्मक बदलाव महसूस करने वाले जातकों के वास्तविक और सत्यापित अनुभव।"}
                  </p>
                </div>

                {/* Animated Testimonial Carousel */}
                {!showFeedbackForm && (
                  <div className="mb-8">
                    <TestimonialCarousel 
                      testimonials={testimonials}
                      lang={lang}
                      showFeedbackForm={showFeedbackForm}
                      setShowFeedbackForm={setShowFeedbackForm}
                      reviewGoalFilter={reviewGoalFilter}
                      setReviewGoalFilter={setReviewGoalFilter}
                      isFetchingTestimonials={isFetchingTestimonials}
                    />
                  </div>
                )}

                {/* Grid layout for feedback submission form */}
                <div className="grid lg:grid-cols-12 gap-12 items-start">
                  
                  {/* Submit Feedback Form - Full width centered when open */}
                  {showFeedbackForm && (
                    <motion.div 
                      id="feedback-form"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="lg:col-span-12 max-w-2xl mx-auto w-full bg-white p-8 rounded-3xl border border-amber-500/10 shadow-sm relative overflow-hidden group shadow-xl"
                    >
                      <button 
                        onClick={() => setShowFeedbackForm(false)}
                        className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 hover:bg-slate-50 p-1.5 rounded-full z-[12] transition-colors cursor-pointer"
                        title={lang === 'en' ? "Close" : "बंद करें"}
                        type="button"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50 rounded-full -mr-12 -mt-12 opacity-40 select-none"></div>
                      <h3 className="text-lg font-serif font-bold text-slate-900 mb-2">
                        {lang === 'en' ? "Share Your Feedback" : "अपना फीडबैक साझा करें"}
                      </h3>
                      <p className="text-slate-500 text-xs mb-6 leading-relaxed">
                        {lang === 'en'
                          ? "Did the stars guide you true? Share your thoughts."
                          : "क्या सितारों ने आपका सही मार्गदर्शन किया? अपने विचार हमारे साथ साझा करें।"}
                      </p>

                    <form onSubmit={handleSubmitFeedback} className="space-y-4">
                      {feedbackSuccess && (
                        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl leading-relaxed">
                          {feedbackSuccess}
                        </div>
                      )}
                      
                      {feedbackError && (
                        <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-xl font-bold">
                          {feedbackError}
                        </div>
                      )}

                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                          {lang === 'en' ? "Your Name" : "आपका नाम"}
                        </label>
                        <input 
                          type="text" 
                          required={!postAnonymously}
                          disabled={postAnonymously}
                          value={postAnonymously ? "" : feedbackName}
                          onChange={(e) => setFeedbackName(e.target.value)}
                          placeholder={postAnonymously ? (lang === 'en' ? "Anonymous" : "अज्ञात") : (lang === 'en' ? "Enter your name" : "अपना नाम दर्ज करें")}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-1 focus:ring-amber-500/20 focus:border-amber-600 outline-none disabled:bg-slate-50 disabled:text-slate-400 transition-all duration-250"
                        />
                      </div>

                      {/* Anonymous Posting Checkbox */}
                      <div className="flex items-center gap-2 select-none">
                        <input 
                          type="checkbox" 
                          id="postAnonymously"
                          checked={postAnonymously}
                          onChange={(e) => setPostAnonymously(e.target.checked)}
                          className="w-4 h-4 text-amber-600 border-slate-300 rounded focus:ring-amber-500 cursor-pointer"
                        />
                        <label htmlFor="postAnonymously" className="text-xs text-slate-600 cursor-pointer">
                          {lang === 'en' ? "Post anonymously" : "गुमनाम रूप से पोस्ट करें (Anonymous)"}
                        </label>
                      </div>

                      {/* Order ID Input Field */}
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                          {lang === 'en' ? "Order ID" : "ऑर्डर आईडी"}
                        </label>
                        <input 
                          type="text" 
                          required
                          value={feedbackOrderId}
                          onChange={(e) => setFeedbackOrderId(e.target.value)}
                          placeholder={lang === 'en' ? "e.g., AK-8F2D1A6B" : "उदाहरण: AK-8F2D1A6B"}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:ring-1 focus:ring-amber-500/20 focus:border-amber-600 outline-none uppercase transition-all duration-250"
                        />
                        <span className="text-[10px] text-amber-700/60 mt-1 block">
                          {lang === 'en' 
                            ? "* Only customers who generated a report can submit reviews." 
                            : "* केवल रिपोर्ट बनाने वाले जातक ही समीक्षा सबमिट कर सकते हैं।"}
                        </span>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 select-none">
                          {lang === 'en' ? "Your Rating" : "आपकी रेटिंग"}
                        </label>
                        <div className="flex gap-2 p-1 select-none">
                          {[1, 2, 3, 4, 5].map((starVal) => (
                            <button
                              key={starVal}
                              type="button"
                              onClick={() => setFeedbackRating(starVal)}
                              className="focus:outline-none cursor-pointer transform hover:scale-110 transition-transform"
                            >
                              <Star 
                                  className={`w-6 h-6 Star-button ${starVal <= feedbackRating ? 'text-orange-500 fill-orange-500' : 'text-slate-200'}`} 
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                          {lang === 'en' ? "Your Review" : "आपकी समीक्षा"}
                        </label>
                        <textarea 
                          rows={3}
                          required
                          value={feedbackComment}
                          onChange={(e) => setFeedbackComment(e.target.value)}
                          placeholder={lang === 'en' ? "Mention how our Vedic predictions guided your life journey..." : "लिखें कि हमारे पूर्वानुमानों से आपको क्या मदद मिली..."}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-1 focus:ring-amber-500/20 focus:border-amber-600 outline-none resize-none animate-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmittingFeedback}
                        className="w-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all disabled:opacity-50 active:scale-95 cursor-pointer flex items-center justify-center gap-2 border border-amber-400/20 shadow-md shadow-amber-500/10"
                      >
                        {isSubmittingFeedback ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          lang === 'en' ? "Submit Review" : "समीक्षा सबमिट करें"
                        )}
                      </button>
                    </form>
                  </motion.div>)}

                </div>
              </div>
            </section>

            {/* Phase 2 CRO - Enhanced FAQ with Categories & Search */}
            <EnhancedFaq lang={lang} />
          </motion.div>
        ) : (
          <motion.div 
            key="result-step"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pt-48 pb-32 px-6 max-w-4xl mx-auto min-h-[70vh] flex flex-col items-center justify-center w-full"
          >
            <AnimatePresence mode="wait">
              {isGeneratingAI ? (
                <motion.div key="generating" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="text-center">
                  <div className="relative w-24 h-24 mx-auto mb-12">
                     <div className="absolute inset-0 rounded-full border-4 border-amber-500/20 border-t-amber-500 animate-spin"></div>
                     <Moon className="absolute inset-0 m-auto w-8 h-8 text-amber-400" />
                  </div>
                  <h2 className="text-4xl font-serif font-bold mb-4 text-white drop-shadow-md">{t.result.generating.title}</h2>
                  <p className="text-lg text-slate-300 italic max-w-lg mx-auto">{t.result.generating.desc}</p>
                  <div className="mt-12 bg-white/5 px-6 py-3 rounded-full border border-white/10 shadow-lg inline-flex items-center gap-3 backdrop-blur-md">
                    <span className="flex h-2 w-2 rounded-full bg-amber-500 animate-pulse"></span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">{t.result.generating.waitMsg}</span>
                  </div>
                </motion.div>
              ) : (isQueued || generationError) ? (
                <motion.div key="result-final" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full">
                  {isQueued ? (
                    <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center w-full max-w-2xl mx-auto">
                      <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-10 border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                        <CheckCircle2 className="w-12 h-12 text-emerald-400" />
                      </div>
                      
                      <h2 className="text-4xl md:text-5xl font-serif font-bold mb-8 text-white drop-shadow-md">{t.result.queued.title}</h2>
                      
                      <div className="bg-[#0c082e]/70 p-6 md:p-8 rounded-[32px] border border-emerald-500/20 mb-10 backdrop-blur-md shadow-[0_0_30px_rgba(16,185,129,0.12)]">
                        <p className="text-emerald-400 font-bold text-lg mb-4">
                          {lang === 'hi'
                            ? `आपकी रिपोर्ट कुछ ही मिनटों में सीधे आपके पंजीकृत ईमेल पते (${formData.email}) पर भेज दी जाएगी!`
                            : `Your report will be sent directly to your registered email address (${formData.email}) within minutes!`}
                        </p>
                        
                        <p className="text-amber-300 text-[13px] font-bold bg-amber-500/10 border border-amber-500/20 py-3 px-6 rounded-2xl inline-block mb-4">
                          {lang === 'en' ? "Order ID: " : "ऑर्डर आईडी: "} <span className="font-mono text-amber-200 ml-1">{latestOrderId}</span>
                        </p>
                        
                        <p className="text-slate-300 text-sm italic mb-2">{t.result.queued.desc}</p>
                        
                        <div className="mt-6 pt-4 border-t border-emerald-500/20 flex justify-center">
                          <button 
                            onClick={() => { setShowTrackModal(true); setTrackOrderId(latestOrderId || ''); setTrackStatus(null); setTrackError(null); }}
                            className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 hover:text-emerald-300 underline underline-offset-4"
                          >
                            {lang === 'en' ? "Track real-time status" : "लाइव स्टेटस ट्रैक करें"}
                          </button>
                        </div>

                        <p className="text-slate-400 text-[11px] mt-4">
                          {lang === 'en' 
                            ? "Please note your Order ID for reference in case of any report delivery issues." 
                            : "कृपया रिपोर्ट वितरण में किसी भी समस्या के मामले में संदर्भ के लिए अपनी ऑर्डर आईडी नोट करें।"}
                        </p>
                      </div>

                      <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                        <button 
                          onClick={resetToHome}
                          className="inline-flex items-center gap-3 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-700 text-white px-10 py-5 rounded-full font-bold uppercase tracking-widest text-[11px] transition-all shadow-xl hover:translate-y-[-2px] active:translate-y-[0px] w-full md:w-auto border border-amber-400/20"
                        >
                          <Sparkles className="w-4 h-4" />
                          {t.result.queued.generateNew}
                        </button>
                        
                        <button 
                          onClick={generateReceiptPDF}
                          className="inline-flex items-center gap-3 bg-white/10 border-2 border-white/20 text-white px-10 py-5 rounded-full font-bold uppercase tracking-widest text-[11px] hover:bg-white/20 transition-all shadow-sm w-full md:w-auto"
                        >
                          <Download className="w-4 h-4" />
                          {lang === 'en' ? "Download Confirmation" : "पुष्टिकरण डाउनलोड करें"}
                        </button>
                      </div>

                      {!showSuccessReview ? (
                        <div className="mt-8 flex justify-center">
                          <button 
                            onClick={() => {
                              setFeedbackOrderId(latestOrderId || '');
                              setShowSuccessReview(true);
                              setFeedbackSuccess(null);
                              setFeedbackError(null);
                            }}
                            className="inline-flex items-center gap-2 px-6 py-4 bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-white rounded-full shadow-lg hover:shadow-amber-500/20 transition-all font-bold tracking-wider text-[11px] uppercase cursor-pointer hover:scale-105 active:scale-95"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-amber-200 animate-pulse" />
                            {lang === 'en' ? "Loved us? Leave a review" : "पसंद आया? समीक्षा लिखें"}
                          </button>
                        </div>
                      ) : (
                        <motion.div 
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-8 text-left bg-[#0c082e]/90 p-6 md:p-8 rounded-[32px] border border-amber-500/20 shadow-2xl max-w-xl mx-auto w-full relative backdrop-blur-md"
                        >
                          <button 
                            onClick={() => setShowSuccessReview(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-white hover:bg-white/10 p-1.5 rounded-full z-10 transition-colors cursor-pointer"
                            title={lang === 'en' ? "Close" : "बंद करें"}
                            type="button"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          
                          <h3 className="text-lg font-serif font-bold text-white mb-2">
                            {lang === 'en' ? "Share Your Feedback" : "अपना फीडबैक साझा करें"}
                          </h3>
                          <p className="text-slate-400 text-xs mb-6 leading-relaxed">
                            {lang === 'en'
                              ? "Did the stars guide you true? Share your thoughts."
                              : "क्या सितारों ने आपका सही मार्गदर्शन किया? अपने विचार हमारे साथ साझा करें।"}
                          </p>

                          <form onSubmit={handleSubmitFeedback} className="space-y-4">
                            {feedbackSuccess && (
                              <div className="p-4 bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs rounded-xl leading-relaxed">
                                {feedbackSuccess}
                              </div>
                            )}
                            
                            {feedbackError && (
                              <div className="p-3 bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs rounded-xl font-bold">
                                {feedbackError}
                              </div>
                            )}

                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                                {lang === 'en' ? "Your Name" : "आपका नाम"}
                              </label>
                              <input 
                                type="text" 
                                required={!postAnonymously}
                                disabled={postAnonymously}
                                value={postAnonymously ? "" : feedbackName}
                                onChange={(e) => setFeedbackName(e.target.value)}
                                placeholder={postAnonymously ? (lang === 'en' ? "Anonymous" : "अज्ञात") : (lang === 'en' ? "Enter your name" : "अपना नाम दर्ज करें")}
                                className="w-full px-4 py-2.5 rounded-xl bg-[#0f0c2d]/80 border border-amber-500/20 text-white text-sm focus:ring-1 focus:ring-amber-500/35 focus:border-amber-500 outline-none disabled:opacity-40 transition-all"
                              />
                            </div>

                            <div className="flex items-center gap-2 select-none">
                              <input 
                                type="checkbox" 
                                id="postAnonymouslySuccess"
                                checked={postAnonymously}
                                onChange={(e) => setPostAnonymously(e.target.checked)}
                                className="w-4 h-4 text-amber-500 border-amber-500/30 rounded focus:ring-amber-500 cursor-pointer bg-[#0f0c2d]/80"
                              />
                              <label htmlFor="postAnonymouslySuccess" className="text-xs text-slate-300 cursor-pointer">
                                {lang === 'en' ? "Post anonymously" : "गुमनाम रूप से पोस्ट करें (Anonymous)"}
                              </label>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                                {lang === 'en' ? "Order ID" : "ऑर्डर आईडी"}
                              </label>
                              <input 
                                type="text" 
                                required
                                value={feedbackOrderId}
                                onChange={(e) => setFeedbackOrderId(e.target.value)}
                                placeholder={lang === 'en' ? "e.g., AK-8F2D1A6B" : "उदाहरण: AK-8F2D1A6B"}
                                className="w-full px-4 py-2.5 rounded-xl bg-[#0f0c2d]/80 border border-amber-500/20 text-white text-sm font-mono focus:ring-1 focus:ring-amber-500/35 focus:border-amber-500 outline-none uppercase transition-all"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 select-none">
                                {lang === 'en' ? "Your Rating" : "आपकी रेटिंग"}
                              </label>
                              <div className="flex gap-2 p-1 select-none">
                                {[1, 2, 3, 4, 5].map((starVal) => (
                                  <button
                                    key={starVal}
                                    type="button"
                                    onClick={() => setFeedbackRating(starVal)}
                                    className="focus:outline-none cursor-pointer transform hover:scale-110 transition-transform"
                                  >
                                    <Star 
                                        className={`w-6 h-6 ${starVal <= feedbackRating ? 'text-amber-500 fill-amber-500' : 'text-slate-700'}`} 
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                                {lang === 'en' ? "Your Review" : "आपकी समीक्षा"}
                              </label>
                              <textarea 
                                rows={3}
                                required
                                value={feedbackComment}
                                onChange={(e) => setFeedbackComment(e.target.value)}
                                placeholder={lang === 'en' ? "Mention how our Vedic predictions guided your life journey..." : "लिखें कि हमारे पूर्वानुमानों से आपको क्या मदद मिली..."}
                                className="w-full px-4 py-2.5 rounded-xl bg-[#0f0c2d]/80 border border-amber-500/20 text-white text-sm focus:ring-1 focus:ring-amber-500/35 focus:border-amber-500 outline-none resize-none transition-all"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={isSubmittingFeedback}
                              className="w-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all disabled:opacity-50 active:scale-95 cursor-pointer flex items-center justify-center gap-2 border border-amber-400/20 shadow-md shadow-amber-500/10"
                            >
                              {isSubmittingFeedback ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                lang === 'en' ? "Submit Review" : "समीक्षा सबमिट करें"
                              )}
                            </button>
                          </form>
                        </motion.div>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
                      <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-rose-500/30 shadow-[0_0_20px_rgba(244,63,94,0.3)]">
                        <AlertCircle className="w-10 h-10 text-rose-400" />
                      </div>
                      <h2 className="text-3xl font-serif font-bold mb-4 text-white">{t.result.error.title}</h2>
                      <p className="text-slate-400 mb-12 max-w-md mx-auto">{generationError}</p>
                      <div className="flex gap-4 justify-center">
                         <button 
                          onClick={() => { setPaymentStep('form'); setIsProcessing(false); setGenerationError(null); }} 
                          className="px-8 py-4 bg-rose-600 hover:bg-rose-700 text-white rounded-full font-bold uppercase tracking-widest text-[10px] transition-all shadow-lg cursor-pointer"
                         >
                           {t.result.queued.tryAgain}
                         </button>
                         <button 
                          onClick={resetToHome} 
                          className="px-8 py-4 bg-white/10 text-white hover:bg-white/20 border border-white/10 rounded-full font-bold uppercase tracking-widest text-[10px] transition-all cursor-pointer"
                         >
                           Home
                         </button>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              ) : (
                <motion.div key="fallback" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 flex flex-col items-center">
                  <div className="w-16 h-16 border-2 border-amber-600/20 border-t-amber-600 rounded-full animate-spin mb-6" />
                  <h3 className="text-xl font-serif font-bold text-slate-800 mb-2">Finalizing your Cosmic Map...</h3>
                  <p className="text-xs text-slate-400 italic mb-8">This usually takes just a few seconds.</p>
                  <button 
                    onClick={resetToHome}
                    className="text-[10px] font-bold uppercase tracking-widest text-amber-600 underline opacity-50 hover:opacity-100 transition-all"
                  >
                    Return to Start
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="py-20 bg-slate-900 text-white px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start gap-2">
            <div className="text-xl font-serif font-bold tracking-widest cursor-pointer" onClick={() => window.location.href = '/'}>ASTROKUNDLI</div>
            <div className="text-[10px] opacity-30">© 2026 AstroKundliAI. All Rights Reserved.</div>
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-6 mt-1 md:mt-0">
            <div className="flex flex-wrap justify-center gap-6 text-[10px] font-bold uppercase tracking-widest opacity-50">
               <button type="button" className="hover:text-amber-400 transition-colors cursor-pointer text-[16px]" onClick={() => setShowContactForm(true)}>Contact Us</button>
               <button type="button" className="hover:text-amber-400 transition-colors cursor-pointer text-[16px]" onClick={() => setShowPrivacyModal(true)}>Privacy Policy</button>
               <button type="button" className="hover:text-amber-400 transition-colors cursor-pointer text-[16px]" onClick={() => setShowTermsModal(true)}>Terms of Service</button>
            </div>
            <div className="w-px h-3 bg-white/20 hidden sm:inline opacity-30" />
            <div className="flex gap-4 items-center opacity-60">
              <a 
                href="https://www.instagram.com/astrokundli.ai?igsh=MTQzY25kMzk2cmN5bg==" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:text-amber-400 transition-all cursor-pointer p-1"
                aria-label="Instagram"
              >
                <Instagram className="w-[28px] h-[28px]" />
              </a>
              <a 
                href="https://www.facebook.com/share/18zb6tqrCV/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:text-amber-400 transition-all cursor-pointer p-1"
                aria-label="Facebook"
              >
                <Facebook className="w-[28px] h-[28px]" />
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Track Report Modal */}
      <AnimatePresence>
        {showTrackModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTrackModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[32px] overflow-hidden shadow-2xl"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                      <Map className="w-5 h-5 text-amber-600" />
                    </div>
                    <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-900 to-amber-700">Track Your Report</h3>
                  </div>
                  <button onClick={() => setShowTrackModal(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                    <X className="w-6 h-6 text-slate-400" />
                  </button>
                </div>

                <form onSubmit={handleTrackReport} className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 opacity-50">Order ID</label>
                    <div className="relative">
                      <input 
                        required
                        type="text" 
                        placeholder="e.g. AK-A1B2"
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all placeholder:text-slate-400"
                        value={trackOrderId}
                        onChange={e => setTrackOrderId(e.target.value.toUpperCase())}
                      />
                      <button 
                        type="submit"
                        disabled={isTrackLoading}
                        className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2.5 bg-amber-600 text-white rounded-xl font-bold text-sm hover:bg-amber-700 transition-all disabled:opacity-50"
                      >
                        {isTrackLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Track'}
                      </button>
                    </div>
                  </div>
                </form>

                <div className="mt-8 min-h-[120px] flex items-center justify-center border-t border-slate-100 pt-8">
                  <AnimatePresence mode="wait">
                    {trackError && (
                      <motion.div 
                        key="error"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center p-4 bg-red-50 rounded-2xl w-full border border-red-100"
                      >
                        <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
                        <p className="text-red-900 font-medium">{trackError}</p>
                        <p className="text-red-600 text-sm mt-1">Please double check your Order ID or contact support.</p>
                      </motion.div>
                    )}

                    {trackStatus && (
                      <motion.div 
                        key="status"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="w-full"
                      >
                        {trackStatus.status === 'completed' ? (
                          <div className="text-center p-6 bg-emerald-50 rounded-[28px] border border-emerald-100">
                            <div className="w-12 h-12 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/20">
                              <CheckCircle2 className="w-7 h-7" />
                            </div>
                            <h4 className="text-emerald-900 font-bold text-lg mb-2 italic">Report Delivered ✨</h4>
                            <p className="text-emerald-800/80 leading-relaxed text-sm">
                              Your report has been successfully sent to your email address <span className="font-bold underline text-emerald-900">{trackStatus.email}</span>.
                            </p>
                            <div className="mt-4 p-3 bg-white/50 rounded-xl text-xs text-emerald-700 italic border border-emerald-100/50">
                              If you have not received it, please check your inbox and spam folder.
                            </div>
                            <div className="mt-6 pt-6 border-t border-emerald-100/50 text-sm text-slate-500">
                              For further support, please{' '}
                              <button
                                type="button"
                                onClick={() => { 
                                  setContactForm({ 
                                    name: (trackStatus as any).name || '', 
                                    contact: (trackStatus as any).email || (trackStatus as any).phone || '', 
                                    message: `Query regarding delivered Order: ${trackStatus.orderId}`, 
                                    orderId: trackStatus.orderId || '', 
                                    type: 'Query' 
                                  });
                                  setShowTrackModal(false); 
                                  setShowContactForm(true); 
                                }}
                                className="text-amber-600 font-bold hover:underline"
                              >
                                contact us here
                              </button>
                            </div>
                          </div>
                        ) : (trackStatus.status === 'refunded' || trackStatus.status === 'failed') ? (() => {
                          const isFreePlan = trackStatus.paymentId?.startsWith('free_') || 
                                             (trackStatus as any).plan?.toLowerCase().includes('basic') || 
                                             (trackStatus as any).plan?.includes('बेसिक');
                          return (
                            <div className="text-center p-6 bg-rose-50 rounded-[28px] border border-rose-100">
                              <div className="w-12 h-12 bg-rose-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-rose-500/20">
                                {trackStatus.status === 'refunded' ? <Zap className="w-7 h-7" /> : <AlertTriangle className="w-7 h-7" />}
                              </div>
                              <h4 className="text-rose-900 font-bold text-lg mb-2 italic">
                                {isFreePlan ? (
                                  lang === 'en' ? 'Analysis Interrupted' : 'विश्लेषण बाधित'
                                ) : (
                                  trackStatus.status === 'refunded' 
                                    ? 'Report Refunded' 
                                    : (!(trackStatus as any).paymentId 
                                      ? 'Transaction Incomplete' 
                                      : 'Analysis Failed')
                                )}
                              </h4>
                              <p className="text-rose-800/80 leading-relaxed text-sm">
                                {isFreePlan ? (
                                  lang === 'en'
                                    ? "The cosmic synthesis faced an unexpected system interruption. We warmly invite you to try generating your free report again."
                                    : "दिव्य गणनाओं में एक अप्रत्याशित सिस्टम बाधा आई। हम आपसे पुनः प्रयास करने का अनुरोध करते हैं।"
                                ) : (
                                  trackStatus.status === 'refunded' 
                                    ? "It seems there was an issue while processing your report. Your refund has been processed."
                                    : (!(trackStatus as any).paymentId
                                      ? "The checkout transaction was incomplete, abandoned, or the payment didn't succeed. No report is queued."
                                      : "The cosmic synthesis faced an unexpected interruption. We have initiated a full refund for your order.")
                                )}
                              </p>
                              <div className="mt-4 p-3 bg-white/50 rounded-xl text-xs text-rose-700 italic border border-rose-100/50">
                                {isFreePlan ? (
                                  lang === 'en'
                                    ? "No payment was involved for this free plan. Feel free to try again later."
                                    : "चूंकि यह एक मुफ्त योजना थी, इसलिए कोई शुल्क नहीं लिया गया। आप किसी भी समय पुनः प्रयास कर सकते हैं।"
                                ) : (
                                  !(trackStatus as any).paymentId 
                                    ? "If your account was debited, it will be auto-released within 2-3 days, or you can try placing an order again."
                                    : "Refund typically takes 2-3 days to reflect in your account."
                                )}
                              </div>
                              <div className="mt-6 pt-6 border-t border-rose-100/50 text-sm text-slate-500">
                                For further support, please{' '}
                                <button
                                  type="button"
                                  onClick={() => { 
                                    setContactForm({ 
                                      name: (trackStatus as any).name || '', 
                                      contact: (trackStatus as any).email || (trackStatus as any).phone || '', 
                                      message: `Issue with Order: ${trackStatus.orderId}. Status: ${trackStatus.status}`, 
                                      orderId: trackStatus.orderId || '', 
                                      type: 'Complaint' 
                                    });
                                    setShowTrackModal(false); 
                                    setShowContactForm(true); 
                                  }}
                                  className="text-amber-600 font-bold hover:underline"
                                >
                                  contact us here
                                </button>
                              </div>
                            </div>
                          );
                        })() : (
                          (() => {
                            const created = new Date((trackStatus as any).createdAt || Date.now()).getTime();
                            const diffMins = (Date.now() - created) / 60000;
                            const isStale = diffMins > 30; // 30 mins for "Complexity"
                            const isVeryStale = diffMins > 120; // 2 hours = stalled

                            if (isVeryStale) {
                              return (
                                <div className="text-center p-6 bg-rose-50 rounded-[28px] border border-rose-100">
                                  <div className="w-12 h-12 bg-rose-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                                    <AlertTriangle className="w-7 h-7" />
                                  </div>
                                  <h4 className="text-rose-900 font-bold text-lg mb-2 italic">Action Required</h4>
                                  <p className="text-rose-800/80 leading-relaxed text-sm">
                                    Your order appears to be stalled. Please contact support immediately for a manual resolution or refund.
                                  </p>
                                  <div className="mt-6 pt-6 border-t border-rose-100/50 text-sm">
                                    <button
                                      type="button"
                                      onClick={() => { 
                                        setContactForm({ 
                                          name: (trackStatus as any).name || '', 
                                          contact: (trackStatus as any).email || (trackStatus as any).phone || '', 
                                          message: `Order ${trackStatus.orderId} has been in processing for over 2 hours.`, 
                                          orderId: trackStatus.orderId || '', 
                                          type: 'Complaint' 
                                        });
                                        setShowTrackModal(false); 
                                        setShowContactForm(true); 
                                      }}
                                      className="text-amber-600 font-bold hover:underline"
                                    >
                                      Contact Support Now
                                    </button>
                                  </div>
                                </div>
                              );
                            }

                            return (
                              <div className="text-center p-6 rounded-[28px] border bg-amber-50 border-amber-100">
                                <div className="w-12 h-12 bg-amber-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                                  <Loader2 className="w-7 h-7" />
                                </div>
                                <h4 className="text-amber-900 font-bold text-lg mb-2 italic">
                                  {trackStatus.status === 'pending' 
                                    ? (lang === 'hi' ? 'विश्लेषण कतार में है' : 'Queued for Analysis') 
                                    : (lang === 'hi' ? 'रिपोर्ट जनरेशन प्रगति पर है' : 'Report Generation In Progress')}
                                </h4>
                                <p className="text-amber-800/80 leading-relaxed text-sm">
                                  {trackStatus.status === 'pending' 
                                    ? (lang === 'hi'
                                        ? `आपके विवरण कतार में हैं। जल्द ही गणना शुरू हो जाएगी और रिपोर्ट आपके ईमेल (${trackStatus.email}) पर भेज दी जाएगी।`
                                        : `Your details are in queue. Calculation will begin shortly and the report will be sent to your email (${trackStatus.email}).`)
                                    : (lang === 'hi'
                                        ? `आपकी रिपोर्ट तैयार की जा रही है और जल्द ही आपके ईमेल (${trackStatus.email}) पर भेज दी जाएगी।`
                                        : `Your report is currently being generated and will be delivered to your email address (${trackStatus.email}) soon.`)}
                                </p>
                                {isStale && (
                                  <div className="mt-6 pt-6 border-t border-amber-200/50 text-sm text-slate-600">
                                    If you don't receive it soon, please{' '}
                                    <button
                                      type="button"
                                      onClick={() => { 
                                        setContactForm({ 
                                          name: (trackStatus as any).name || '', 
                                          contact: (trackStatus as any).email || (trackStatus as any).phone || '', 
                                          message: `Order ${trackStatus.orderId} status query.`, 
                                          orderId: trackStatus.orderId || '', 
                                          type: 'Query' 
                                        });
                                        setShowTrackModal(false); 
                                        setShowContactForm(true); 
                                      }}
                                      className="text-amber-700 font-bold hover:underline"
                                    >
                                      Contact Us
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })()
                        )}
                      </motion.div>
                    )}

                    {!trackStatus && !trackError && !isTrackLoading && (
                      <div className="text-center text-slate-400">
                        <Compass className="w-12 h-12 mx-auto mb-3 opacity-20" />
                        <p className="text-sm">Enter your Order ID above to see your cosmic synthesis status.</p>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

            {/* Support Request Modal */}
      {showContactForm && (
        <div className="fixed inset-0 z-[110] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-white p-12 rounded-3xl max-w-lg w-full relative">
            <button className="absolute top-6 right-6 opacity-30 hover:opacity-100" onClick={() => setShowContactForm(false)}><X /></button>
            <h2 className="text-3xl font-serif font-bold mb-8 text-center">{t.contact.title}</h2>
            {contactSuccess ? (
              <div className="text-center py-12">
                <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-6" />
                <p className="font-bold text-lg">{t.contact.success}</p>
                <p className="text-sm opacity-60 mb-8">{t.contact.successSub}</p>
                <button 
                  onClick={() => setShowContactForm(false)}
                  className="px-8 py-2 bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded-full font-bold uppercase tracking-widest text-[10px] transition-all"
                >
                  Close
                </button>
              </div>
            ) : (
              <form className="space-y-4" onSubmit={handleContactSubmit}>
                {contactError && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-bold flex items-center justify-between">
                    <span>{contactError}</span>
                    <button type="button" onClick={() => setContactError(null)} className="text-red-400 hover:text-red-700">✕</button>
                  </div>
                )}
                <div>
                  <label className="text-[10px] font-bold uppercase opacity-50 mb-1 block">{t.contact.fields.name}</label>
                  <input required placeholder="Full Name" className="w-full p-4 rounded-xl border border-slate-200 focus:border-amber-600 outline-none" value={contactForm.name} onChange={e => setContactForm({...contactForm, name: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase opacity-50 mb-1 block">{t.contact.fields.contact}</label>
                    <input required placeholder="Email / Phone" className="w-full p-4 rounded-xl border border-slate-200 focus:border-amber-600 outline-none" value={contactForm.contact} onChange={e => setContactForm({...contactForm, contact: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase opacity-50 mb-1 block">{t.contact.fields.type}</label>
                    <select className="w-full p-4 rounded-xl border border-slate-200 focus:border-amber-600 outline-none bg-white text-sm" value={contactForm.type} onChange={e => setContactForm({...contactForm, type: e.target.value})}>
                      {t.contact.types.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase opacity-50 mb-1 block">{t.contact.fields.orderId}</label>
                  <input placeholder="Order ID (e.g. AK-12345)" className="w-full p-4 rounded-xl border border-slate-200 focus:border-amber-600 outline-none" value={contactForm.orderId} onChange={e => setContactForm({...contactForm, orderId: e.target.value})} />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase opacity-50 mb-1 block">{t.contact.fields.message}</label>
                  <textarea required placeholder="How can we help you?" rows={3} className="w-full p-4 rounded-xl border border-slate-200 focus:border-amber-600 outline-none" value={contactForm.message} onChange={e => setContactForm({...contactForm, message: e.target.value})} />
                </div>
                <div className="flex gap-4">
                  <button disabled={isSubmittingContact} type="submit" className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white py-4 rounded-xl font-bold uppercase tracking-widest shadow-lg disabled:opacity-50 transition-all text-xs border border-amber-400/20 shadow-md shadow-amber-500/10">
                    {isSubmittingContact ? <Loader2 className="animate-spin mx-auto w-5 h-5" /> : t.contact.submit}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowContactForm(false)}
                    className="px-6 py-4 bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/20 text-white rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all"
                  >
                    Close
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Privacy Policy Modal */}
      <AnimatePresence>
        {showPrivacyModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-6">
            <div className="bg-white p-12 rounded-3xl max-w-2xl w-full relative max-h-[80vh] overflow-y-auto font-sans">
              <button className="absolute top-6 right-6 opacity-30 hover:opacity-100" onClick={() => setShowPrivacyModal(false)}><X /></button>
              <h2 className="text-3xl font-serif font-bold mb-8">Privacy Policy</h2>
              <div className="space-y-6 text-slate-600 leading-relaxed text-sm">
                <p>At AstroKundliAI, we respect your privacy. This policy outlines how we handle your personal information.</p>
                <div>
                  <h3 className="font-bold text-slate-900 mb-2">1. Information Collection</h3>
                  <p>We collect birth details (Name, Date, Time, Place) solely for generating your Vedic ASTROLOGY report. Your contact information (Email/Phone) is used for report delivery and order updates.</p>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 mb-2">2. Data Usage</h3>
                  <p>Your birth data is processed by our AI algorithms and is not shared with third parties for marketing purposes. Reports are private and accessible only via the links provided to you.</p>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 mb-2">3. Data Retention</h3>
                  <p>We retain report data for a limited period to ensure you can re-download it. You can request deletion of your data at any time via our support form.</p>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 mb-2">4. Security</h3>
                  <p>We implement industry-standard encryption to protect your data during transmission and storage. Payments are handled securely via Razorpay.</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Terms of Service Modal */}
      <AnimatePresence>
        {showTermsModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-6">
            <div className="bg-white p-12 rounded-3xl max-w-2xl w-full relative max-h-[80vh] overflow-y-auto font-sans">
              <button className="absolute top-6 right-6 opacity-30 hover:opacity-100" onClick={() => setShowTermsModal(false)}><X /></button>
              <h2 className="text-3xl font-serif font-bold mb-8">Terms of Service</h2>
              <div className="space-y-6 text-slate-600 leading-relaxed text-sm">
                <p>Welcome to AstroKundliAI. By using our service, you agree to these terms.</p>
                <div>
                  <h3 className="font-bold text-slate-900 mb-2">1. Nature of Service</h3>
                  <p>AstroKundliAI provides automated astronomical calculations and Vedic analyses generated through advanced computational logic and high-precision engines. These reports are provided for informational and analytical purposes, representing a technological interpretation of traditional Vedic principles.</p>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 mb-2">2. Refund Policy</h3>
                  <p>Due to the digital nature of our products, no refunds are provided once a report has been successfully generated. If a generation fails due to a system error, a refund will be initiated automatically.</p>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 mb-2">3. Accuracy Disclaimer</h3>
                  <p>While we use high-precision astronomical data and AI analysis, individual interpretations can vary. We do not guarantee specific outcomes in life based on report suggestions.</p>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 mb-2">4. User Responsibility</h3>
                  <p>You are responsible for providing accurate birth details. Incorrect details will lead to inaccurate reports, for which we bear no responsibility.</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sample Report Modal */}
      <AnimatePresence>
        {showSampleModal && (() => {
          const activeSample = sampleReports[samplePlanId] || sampleReports['career'];
          
          const userSignLocal = getZodiacFromDateLocal(formData.dob);
          const partnerSignLocal = getZodiacFromDateLocal(partnerDetails.dob);
          const hasCustomMatchDetails = !!(formData.dob && partnerDetails.dob);
          
          const compatibilityData = (samplePlanId === 'match')
            ? (hasCustomMatchDetails ? calculateKundliMatch(userSignLocal, partnerSignLocal) : activeSample.compatibility)
            : null;
            
          const isCustomMatch = samplePlanId === 'match' && hasCustomMatchDetails;

          return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[150] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
              <div className="bg-[#0b0826] p-4 md:p-12 rounded-3xl max-w-4xl w-full relative max-h-[95vh] overflow-hidden flex flex-col shadow-2xl border border-amber-500/20">
                <button className="absolute top-6 right-6 z-10 text-slate-400 hover:text-white transition-colors cursor-pointer" onClick={() => setShowSampleModal(false)}><X /></button>
                
                <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4 px-4 pt-4 shrink-0">
                  <div className="text-center md:text-left">
                    <h2 className="text-2xl font-serif font-bold text-white tracking-wide">{sampleLang === 'en' ? "Sample Vedic Blueprints" : "वैदिक सैंपल ब्लूप्रिंट"}</h2>
                    <p className="text-xs uppercase tracking-widest font-bold text-amber-500/80 mt-1">
                      {sampleLang === 'en' ? "Preview premium astrology reports" : "प्रीमियम ज्योतिषीय रिपोर्ट का पूर्वावलोकन"}
                    </p>
                  </div>
                  <div className="flex bg-slate-950/60 p-1 rounded-full border border-white/10 shadow-inner shrink-0">
                    <button 
                      onClick={() => setSampleLang('en')} 
                      className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase transition-all cursor-pointer ${
                        sampleLang === 'en' 
                          ? 'bg-amber-600 text-white shadow-md shadow-amber-900/20 font-black' 
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      English
                    </button>
                    <button 
                      onClick={() => setSampleLang('hi')} 
                      className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase transition-all cursor-pointer ${
                        sampleLang === 'hi' 
                          ? 'bg-amber-600 text-white shadow-md shadow-amber-900/20 font-black' 
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      हिन्दी
                    </button>
                  </div>
                </div>

                {/* Plan Selection Tabs */}
                <div className="flex overflow-x-auto gap-2 pb-3 mb-6 scrollbar-thin px-4 border-b border-white/10 shrink-0">
                  {t.pricing.plans.map((p: any) => {
                    const isActive = samplePlanId === p.id;
                    return (
                      <button
                        key={p.id}
                        onClick={() => setSamplePlanId(p.id)}
                        className={`px-4 py-2 rounded-full text-[10px] font-extrabold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border ${
                          isActive
                            ? 'bg-gradient-to-r from-amber-500 to-amber-700 text-slate-950 border-transparent shadow-lg shadow-amber-500/10 scale-105 font-black'
                            : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {p.name}
                      </button>
                    );
                  })}
                </div>
                
                <div className="flex-1 overflow-y-auto px-2 md:px-4 pb-8">
                  <style>{`
                    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght=0,300;0,400;0,600;0,700;1,400;1,600&family=EB+Garamond:ital,wght=0,400;0,500;0,700;1,400&family=Tiro+Devanagari+Hindi:ital@0;1&display=swap');
                    .serif-eb { font-family: 'EB Garamond', 'Tiro Devanagari Hindi', 'Times New Roman', serif; }
                    .serif-cormorant { font-family: 'Cormorant Garamond', 'Tiro Devanagari Hindi', serif; }
                    
                    .sample-report-paper {
                      background-color: #ffffff !important;
                      background-image: none !important;
                      color: #1a0f00 !important;
                      border: 2px solid #b45309 !important;
                      border-radius: 16px !important;
                      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.25) !important;
                      backdrop-filter: none !important;
                    }
                    
                    .sample-report-paper * {
                      text-shadow: none !important;
                    }
                    
                    .sample-report-paper .bg-\[\#fffbf2\] {
                      background-color: #fffaf0 !important;
                      background-image: none !important;
                      border: 1px solid rgba(217, 119, 6, 0.25) !important;
                    }
                    
                    .sample-report-paper .bg-\[\#fffdf9\] {
                      background-color: #fffdf9 !important;
                      background-image: none !important;
                      border: 1px solid rgba(180, 83, 9, 0.15) !important;
                    }
                    
                    .sample-report-paper .bg-white\/85 {
                      background-color: #ffffff !important;
                      background-image: none !important;
                      border: 1px solid rgba(180, 83, 9, 0.12) !important;
                    }
                    
                    .sample-report-paper .text-\[\#1a0f00\] {
                      color: #1a0f00 !important;
                    }
                    
                    .sample-report-paper .text-\[\#92400e\] {
                      color: #92400e !important;
                    }
                    
                    .sample-report-paper .text-\[\#3b1f00\] {
                      color: #3b1f00 !important;
                    }
                    
                    .sample-report-paper .text-slate-600 {
                      color: #334155 !important;
                    }
                    
                    .sample-report-paper .text-slate-500 {
                      color: #475569 !important;
                    }
                    
                    .sample-report-paper .text-slate-400 {
                      color: #64748b !important;
                    }

                    .sample-report-paper circle.text-white\/5 {
                      stroke: rgba(217, 119, 6, 0.1) !important;
                    }
                    
                    .sample-report-paper .bg-\[\#fef3c7\] {
                      background-color: #fef3c7 !important;
                      background-image: none !important;
                    }
                    
                    .sample-report-paper .bg-\[\#d97706\] {
                      background-color: #d97706 !important;
                      background-image: none !important;
                    }
                  `}</style>

                  <PremiumCompatibilityReport 
                    lang={sampleLang}
                    activeSample={activeSample}
                    compatibilityData={samplePlanId === 'match' ? compatibilityData : null}
                    formData={formData}
                    partnerDetails={samplePlanId === 'match' ? partnerDetails : {}}
                    isCustomMatch={samplePlanId === 'match' ? isCustomMatch : false}
                  />
                </div>
                
                <div className="mt-4 flex justify-center shrink-0">
                  <button 
                    onClick={() => setShowSampleModal(false)} 
                    className="px-12 py-3 bg-amber-600 text-white rounded-full font-bold uppercase tracking-widest shadow-xl hover:bg-amber-700 transition-all text-xs cursor-pointer"
                  >
                    {sampleLang === 'en' ? "Close Sample" : "नमूना बंद करें"}
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Floating Chat Support Widget */}
      <AnimatePresence>
        {scrolled && !isUserFillingFormInView && !isQueued && paymentStep !== 'result' && (
          <motion.div
            ref={supportBotRef}
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.3 }}
            className="fixed bottom-[84px] sm:bottom-6 right-4 sm:right-6 z-[50] flex flex-col items-end pointer-events-auto"
          >
            {/* Floating Toggle Button - Small Icon on Mobile, Pill on Desktop */}
            {!showSupportBot && (
              <button
                onClick={() => setShowSupportBot(true)}
                title={lang === 'en' ? "Need Help?" : "सहायता चाहिए?"}
                className="relative flex items-center justify-center gap-2 p-3 sm:px-4 sm:py-2.5 bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-white rounded-full shadow-2xl hover:shadow-amber-500/20 shadow-amber-950/60 border border-amber-400/40 transition-all font-bold tracking-wider text-xs uppercase cursor-pointer group active:scale-95 animate-fade-in"
              >
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <Headphones className="w-4 h-4 text-amber-200" />
                <span className="hidden sm:inline">
                  {lang === 'en' ? "Need Help?" : "सहायता चाहिए?"}
                </span>
              </button>
            )}

            <AnimatePresence>
              {showSupportBot && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 20, scale: 0.95 }}
                  className="w-[calc(100vw-32px)] sm:w-[380px] h-[480px] sm:h-[550px] max-h-[75vh] bg-[#0c082e]/95 backdrop-blur-md rounded-3xl shadow-2xl border border-amber-500/20 flex flex-col overflow-hidden transform origin-bottom-right mt-2"
                >
                  {/* Chat Header */}
                  <div className="bg-[#08051e] border-b border-white/5 px-5 py-4 flex items-center justify-between text-white shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shrink-0" />
                      <h3 className="font-serif font-bold text-sm tracking-wide text-amber-400">
                        How can we help you today?
                      </h3>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button 
                        type="button"
                        onClick={() => {
                          setSupportMessages([{ id: Date.now(), role: 'assistant', text: "Namaste! I am AstroKundli Support AI. How can I assist you with your report or order today?" }]);
                          setSupportOrderId('');
                          setChatbotActiveOrder(null);
                        }}
                        className="text-[10px] font-mono uppercase tracking-widest text-amber-500 font-bold cursor-pointer mr-2 hover:text-amber-400 transition-colors"
                      >
                        Reset
                      </button>
                      <button 
                        type="button"
                        onClick={() => setShowSupportBot(false)}
                        className="p-1.5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-all transform active:scale-95 cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Chat Content Panel */}
                  <div className="flex-1 overflow-y-auto bg-transparent flex flex-col p-4 relative">
                    {/* Chat Bubble List */}
                    <div ref={supportScrollRef} className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-none">
                      {supportMessages.map((msg) => (
                        <div
                           key={msg.id}
                           className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl p-3.5 shadow-sm text-xs leading-relaxed ${
                              msg.role === 'user'
                                ? 'bg-indigo-600/30 border border-indigo-500/20 text-white font-medium rounded-tr-none shadow-[0_0_15px_rgba(99,102,241,0.1)]'
                                : 'bg-amber-500/10 border border-amber-500/20 text-white rounded-tl-none font-medium shadow-[0_0_15px_rgba(245,158,11,0.05)]'
                            }`}
                          >
                            {msg.role === 'assistant' ? (
                              <div className="markdown-body select-text">
                                <Markdown>{msg.text}</Markdown>
                              </div>
                            ) : (
                              <div className="whitespace-pre-wrap">{msg.text}</div>
                            )}
                          </div>
                        </div>
                      ))}

                      {isSupportLoading && (
                        <div className="flex justify-start">
                          <div className="bg-amber-500/5 border border-amber-500/15 max-w-[85%] rounded-2xl rounded-tl-none p-3.5 text-xs text-slate-300 italic flex items-center gap-2">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                            <span>Consulting celestial archives...</span>
                          </div>
                        </div>
                      )}
                    </div>



                    {/* Quick suggestion tags selection / recovery */}
                    {showQuickSuggestions ? (
                      <div className="mt-2 py-1 flex flex-wrap gap-1.5 text-[10px] bg-[#0c082e]/80 p-2 rounded-xl border border-amber-500/10 shadow-sm max-h-[85px] overflow-y-auto shrink-0 scrollbar-none">
                        <button
                          type="button"
                          onClick={() => handleSendSupportMessage(undefined, "Where is my report PDF / I didn't receive an email?")}
                          className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 border border-amber-500/20 rounded-full font-bold transition-all text-left cursor-pointer"
                        >
                          📬 Missing Email PDF?
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSendSupportMessage(undefined, "How do I check my order status and track details?")}
                          className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 border border-amber-500/20 rounded-full font-bold transition-all text-[10px] text-left cursor-pointer"
                        >
                          🔍 Check my Order Status
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSendSupportMessage(undefined, "What is the refund policy if something goes wrong?")}
                          className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 border border-amber-500/20 rounded-full font-bold transition-all text-[10px] text-left cursor-pointer"
                        >
                          💸 Refund Policy
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSendSupportMessage(undefined, "How accurate is the report / calculation data?")}
                          className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 border border-amber-500/20 rounded-full font-bold transition-all text-[10px] text-left cursor-pointer"
                        >
                          🎯 How accurate is this?
                        </button>
                      </div>
                    ) : (
                      <div className="mt-2 py-2 px-3 bg-amber-500/10 rounded-xl border border-amber-500/20 text-[11px] flex justify-between items-center transition-all shrink-0">
                        <span className="font-bold text-amber-200">Need assistance topics?</span>
                        <button
                          type="button"
                          onClick={() => setShowQuickSuggestions(true)}
                          className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-black text-[10px] uppercase cursor-pointer transition-all active:scale-95"
                        >
                          Yes, Show Topics
                        </button>
                      </div>
                    )}

                    {/* Chat Input */}
                    <form onSubmit={handleSendSupportMessage} className="mt-3 flex gap-2 shrink-0">
                      <input
                        type="text"
                        value={supportInput}
                        onChange={(e) => setSupportInput(e.target.value)}
                        placeholder="Type your query (e.g. status of AK-[id])..."
                        className="flex-1 bg-[#0f0c2d]/90 border border-amber-500/20 text-white px-3 py-2.5 rounded-xl text-xs font-semibold focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20"
                        disabled={isSupportLoading}
                      />
                      <button
                        type="submit"
                        disabled={isSupportLoading || !supportInput.trim()}
                        className="bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white px-4 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer"
                      >
                        Send
                      </button>
                    </form>
                  </div>

                  {/* Bot Footer message */}
                  <div className="px-4 py-2.5 bg-[#08051e] border-t border-white/5 flex items-center justify-end gap-3.5 text-[10px] text-slate-400 shrink-0">
                    <span className="font-medium text-slate-300">
                      Need more help?
                    </span>
                    <span 
                      onClick={() => {
                        setShowContactForm(true);
                        setShowSupportBot(false);
                      }}
                      className="hover:text-amber-400 text-amber-500 font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Headphones className="w-3.5 h-3.5" />
                      Contact us
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phase 1 CRO Components */}
      {!isUserFillingFormInView && !isQueued && paymentStep !== 'result' && (
        <StickyMobileCta
          lang={lang}
          selectedPlanName={selectedPlan?.name}
          price={selectedPlan?.price}
          onCtaClick={() => {
            const el = document.getElementById('pricing');
            if (el) {
              el.scrollIntoView({ behavior: 'smooth' });
            }
          }}
        />
      )}

      {!isUserFillingFormInView && !isQueued && paymentStep !== 'result' && (
        <LiveSocialProofToast lang={lang} />
      )}

    </div>
  );
}
