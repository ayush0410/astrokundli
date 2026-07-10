/// <reference types="vite/client" />
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Map, 
  Moon, 
  Sun, 
  Globe, 
  Zap, 
  ShieldCheck, 
  MessageSquare, 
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
import PricingCarousel from './components/PricingCarousel';
import vedicHeroBg from './assets/images/vedic_hero_bg_1783680263334.jpg';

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
    hero: { tagline: "Instant AI Vedic Kundli", headline: "Your sun sign is just the headline. Here's your full story..", subheadline: "In the next 60 seconds you'll discover Why you think differently Why relationships repeat Your strongest life advantage Your biggest blind spot", cta: "Unlock My Destiny", getNow: "Get your free report now" },
    howItWorks: { title: "Flow of the Stars", steps: [ { title: "Fill Details", desc: "Name, Date, Time, and Place of birth. Select Hindi or English." }, { title: "AI Analysis", desc: "Our Vedic system & neural engine process your patterns instantly." }, { title: "Instant Delivery", desc: "Receive your PDF by Email within minutes." } ] },
    whatsInside: { title: "What's in your report?", items: [ "High-Precision Astronomical AI Hybrid", "Executive Summary of Your Destiny", "Career, Wealth & Health Deep Analysis", "Propitious Phases & Date Windows", "Specific Actions & Astro-Remedies" ], sampleCta: "View Sample Report", explorePremiumCta: "Explore Premium Kundlis" },
    benefits: { title: "Why AstroKundliAI?", items: [ { icon: <Compass className="w-6 h-6 text-amber-600" />, title: "Precision Astro-Hybrid", desc: "Highly precise mathematical calculations based on Vedic mathematical algorithms and advanced AI models." }, { icon: <Zap className="w-6 h-6 text-amber-600" />, title: "24/7 Fast Delivery", desc: "No waiting for human astrologers. Instant reports delivered within minutes." }, { icon: <Globe className="w-6 h-6 text-amber-600" />, title: "Hindi + English", desc: "Get perfect clarity in the language you are most comfortable with." }, { icon: <ShieldCheck className="w-6 h-6 text-amber-600" />, title: "Private & Secure", desc: "Your birth data is used only for generation and is never shared with third parties." } ] },
    pricing: { title: "Select Your Kundli", sub: "Choose from our complimentary starter service or dive into premium professional Vedic analyses.", plans: [ { id: 'yearly', name: "2026 Life Forecast", price: "₹499", originalPrice: "₹998", desc: "A deeper look at the broader year ahead.", badge: "Recommended", features: ["Year overview", "Month windows", "Propitious phases"], cta: "Get Full Forecast" }, { id: 'match', name: "Compatibility Analysis", price: "₹399", originalPrice: "₹798", desc: "Horoscope Matching & Compatibility Report.", popular: true, badge: "Most Popular", features: ["Astagoota compatibility", "Couple Gun Milan points", "Relationship harmony remedies"], cta: "Analyze Compatibility" }, { id: 'marriage', name: "Relationship Blueprint", price: "₹299", originalPrice: "₹598", desc: "Relationship style & compatibility insights.", features: ["General compatibility", "Relationship style", "Caution points"], cta: "Unlock Relationship Blueprint" }, { id: 'career', name: "Career & Wealth Blueprint", price: "₹199", originalPrice: "₹398", desc: "Deep dive into strengths & professional timing.", features: ["Career strengths", "Suitable fields", "Rough timing"], cta: "Unlock Prosperity Path" }, { id: 'basic', name: "Discover Yourself", price: "Free", originalPrice: "₹398", desc: "Concise overview of personality & life traits, delivered as a complimentary planetary overview.", features: ["Personality overview", "Life tendencies", "Instant PDF"], cta: "Unlock My Destiny" } ] },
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
    pricing: { title: "अपनी कुंडली चुनें", sub: "हमारे मुफ़्त प्लान से शुरुआत करें या गहरी व्यावसायिक विश्लेषण रिपोर्ट्स प्राप्त करें।", plans: [ { id: 'yearly', name: "2026 लाइफ फोरकास्ट", price: "₹499", originalPrice: "₹998", desc: "आने वाले वर्ष का विस्तृत विश्लेषण।", badge: "सर्वश्रेष्ठ विकल्प", features: ["वर्ष का अवलोकन", "महीने दर महीने", "शुभ तिथियां"], cta: "रिपोर्ट लें" }, { id: 'match', name: "अनुकूलता विश्लेषण", price: "₹399", originalPrice: "₹798", desc: "पारस्परिक कुंडली मिलान एवं गुण मिलान रिपोर्ट।", popular: true, badge: "सबसे लोकप्रिय", features: ["अष्टकूट अनुकूलता", "गुण मिलान स्कोर (36 में से)", "वैदिक शांति उपाय"], cta: "अनुकूलता का विश्लेषण करें" }, { id: 'marriage', name: "रिलेशनशिप ब्लूप्रिंट", price: "₹299", originalPrice: "₹598", desc: "संबंध शैली और अनुकूलता अंतर्दृष्टि।", features: ["सामान्य अनुकूलता", "संबंध शैली", "सावधानी बिंदु"], cta: "संबंध ब्लूप्रिंट अनलॉक करें" }, { id: 'career', name: "करियर और धन ब्लूप्रिंट", price: "₹199", originalPrice: "₹398", desc: "ताकत और व्यावसायिक समय का गहरा विश्लेषण।", features: ["करियर स्ट्रेंथ", "उपयुक्त क्षेत्र", "समय का अनुमान"], cta: "समृद्धि पथ अनलॉक करें" }, { id: 'basic', name: "स्वयं को खोजें (Discover Yourself)", price: "मुफ्त", originalPrice: "₹398", desc: "व्यक्तित्व और जीवन का संक्षिप्त विवरण, हमारी ओर से उपहार स्वरूप त्वरित पीडीएफ।", features: ["व्यक्तित्व अवलोकन", "जीवन प्रवृत्तियां", "त्वरित PDF"], cta: "अपना भाग्य अनलॉक करें" } ] },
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

let mapsLoadingPromise: Promise<void> | null = null;

const PlaceAutocomplete = ({ apiKey, onPlaceSelected }: { apiKey: string, onPlaceSelected: (place: any) => void }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  useEffect(() => {
    if (!apiKey || !containerRef.current) return;

    const init = async () => {
      try {
        if (!mapsLoadingPromise) {
          mapsLoadingPromise = new Promise((resolve, reject) => {
            // Check if already loaded by another component or turn
            if ((window as any).google?.maps?.importLibrary) {
              resolve();
              return;
            }
            
            // Check for existing script tag to prevent duplication warning
            const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
            if (existingScript) {
              if ((window as any).google?.maps?.importLibrary) {
                resolve();
                return;
              }
              const onLoad = () => resolve();
              const onError = () => reject(new Error("Failed to load Maps script"));
              existingScript.addEventListener('load', onLoad);
              existingScript.addEventListener('error', onError);
              return;
            }

            const script = document.createElement('script');
            script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&v=weekly`; // weekly is stable
            script.async = true;
            script.defer = true;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error("Failed to load Maps"));
            document.head.appendChild(script);
          });
        }

        await mapsLoadingPromise;
        if (!isMounted.current) return;

        const { Autocomplete } = await (window as any).google.maps.importLibrary("places");
        
        if (containerRef.current && containerRef.current.children.length === 0) {
          const input = document.createElement('input');
          input.type = 'text';
          input.placeholder = "Enter Birth City";
          input.className = "w-full px-4 py-3 rounded-xl border border-amber-600/10 focus:border-amber-600 outline-none";
          containerRef.current.appendChild(input);

          const autocomplete = new Autocomplete(input, {
             types: ['(cities)'],
             fields: ['formatted_address', 'geometry', 'name']
          });
          
          autocomplete.addListener('place_changed', () => {
            const place = autocomplete.getPlace();
            if (place) {
              onPlaceSelected({ 
                formatted_address: place.formatted_address || place.name || "" 
              });
            }
          });
        }
      } catch (err) {
        console.error("Maps load error:", err);
      }
    };

    init();
  }, [apiKey, onPlaceSelected]);

  return (
    <div ref={containerRef} className="place-autocomplete-container min-h-[46px]" />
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
  const [showContactForm, setShowContactForm] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showSampleModal, setShowSampleModal] = useState(false);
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
  const isTestMode = false;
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
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [testimonials, setTestimonials] = useState<Array<{ id: string, name: string, rating: number, comment: string }>>([]);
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
        const positiveReviews = data.filter((item: any) => item.rating >= 4);
        setTestimonials(positiveReviews);
      }
    } catch (err) {
      console.error("[FETCH-TESTIMONIALS-ERR]", err);
    } finally {
      setIsFetchingTestimonials(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const isReviewFlow = searchParams.get('review') === 'true';
      const orderIdParam = searchParams.get('orderId');
      if (orderIdParam) {
        setFeedbackOrderId(orderIdParam.toUpperCase().trim());
        setShowFeedbackForm(true);
      }
      if (isReviewFlow) {
        setShowFeedbackForm(true);
        setTimeout(() => {
          const feedbackSection = document.getElementById('feedback-form') || document.getElementById('testimonials');
          if (feedbackSection) {
            feedbackSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 1200);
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

  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', dob: '', lang: lang === 'en' ? 'English' : 'Hindi', birthPlace: '',
    timeHour: '12', timeMinute: '00', timeAmPm: 'AM'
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
    timeHour: '12', timeMinute: '00', timeAmPm: 'AM'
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
      name: '', email: '', phone: '', dob: '', lang: lang === 'en' ? 'English' : 'Hindi', birthPlace: '',
      timeHour: '12', timeMinute: '00', timeAmPm: 'AM'
    });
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

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreementAccepted) return;
    setIsProcessing(true);
    setGenerationError(null);

    // Prepare billing & geo info
    const isFree = selectedPlan?.id === 'basic';
    const amount = getFinalAmount();

    if (isFree || amount === 0) {
      // Free plan directly calls generateAIReport
      try {
        const trackingId = 'free_' + Date.now();
        await generateAIReport({
          id: 'free_' + Date.now(),
          amount: 0,
          trackingId,
          geoData: null
        });
      } catch (err: any) {
        setGenerationError(err.message || "Failed to generate free report");
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    try {
      // 1. Get Razorpay key
      const keyRes = await fetch('/api/razorpay-key');
      const keyData = await keyRes.json();
      if (!keyRes.ok || !keyData.keyId) {
        throw new Error("Could not retrieve payment credentials");
      }

      // 2. Create Razorpay order on our server
      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amount,
          currency: 'INR',
          receipt: 'receipt_' + Date.now(),
          notes: {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            dob: formData.dob,
            lang: formData.lang,
            birthPlace: formData.birthPlace,
            timeHour: formData.timeHour,
            timeMinute: formData.timeMinute,
            timeAmPm: formData.timeAmPm,
            planId: selectedPlan?.id,
            planName: selectedPlan?.name
          }
        })
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.id) {
        throw new Error(orderData.error || "Failed to create payment order");
      }

      // 3. Open Razorpay checkout options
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
                trackingId: response.razorpay_order_id,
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
        alert(data.error || "Failed to submit query");
      }
    } catch (err) {
      alert("Error submitting query. Please try again.");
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
      
      const processedPhone = `+91${currentData.phone}`;
      const partnerData = partnerDetailsRef.current;
      const isMatch = selectedPlan?.id === 'match';

      await fetch('/api/queue-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: finalOrderId,
          paymentId: paymentCtx?.id,
          amount: paymentCtx?.amount,
          name: currentData.name, email: currentData.email, phone: processedPhone,
          dob: currentData.dob, tob: birthTime, birthPlace: currentData.birthPlace, lang: currentData.lang,
          plan: selectedPlan?.name, status: 'pending', geoData: paymentCtx?.geoData,
          partnerName: isMatch ? partnerData.name : undefined,
          partnerDob: isMatch ? partnerData.dob : undefined,
          partnerTob: isMatch ? `${partnerData.timeHour}:${partnerData.timeMinute} ${partnerData.timeAmPm}` : undefined,
          partnerBirthPlace: isMatch ? partnerData.birthPlace : undefined,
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
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.location.href = '/'}>
            <div className="relative w-10 h-10 md:w-12 md:h-12 flex items-center justify-center">
              <div className="absolute inset-0 border border-amber-400/30 rounded-full"></div>
              <div className="absolute inset-1 border border-amber-400/50 rounded-full"></div>
              <Moon className="w-5 h-5 md:w-6 md:h-6 text-amber-400 fill-amber-400/30 filter drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
              <Sparkles className="absolute -top-1 -right-1 w-3 h-3 md:w-4 md:h-4 text-amber-300 fill-yellow-300 filter drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className={`text-[24px] font-serif font-black tracking-[0.05em] transition-colors duration-300 ${scrolled ? 'text-[#0F172A]' : 'text-white font-semibold drop-shadow-[0_2px_10px_rgba(255,255,255,0.15)]'}`}>ASTROKUNDLI</span>
              <span className={`text-[8px] md:text-[10px] font-bold tracking-[0.15em] uppercase transition-colors duration-300 ${scrolled ? 'text-amber-700' : 'text-amber-400 drop-shadow-[0_1px_4px_rgba(245,158,11,0.5)]'}`}>Peek Into Your Destiny</span>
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

            <button 
              onClick={() => setShowMobileMenu(true)}
              className={`lg:hidden p-2 rounded-xl transition-colors cursor-pointer ${scrolled ? 'bg-amber-50 text-amber-900 border border-amber-200/50 hover:bg-amber-100 active:bg-amber-200/50' : 'bg-white/10 text-white border border-white/20 hover:bg-white/20 active:bg-white/30'}`}
            >
              <Menu className="w-6 h-6" />
            </button>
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
                      className="text-[35px] font-serif font-bold mb-6 text-white leading-[1.25] tracking-normal drop-shadow-lg"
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

            <section id="benefits" className="py-24 px-6 bg-gradient-to-b from-[#0F172A] to-[#03010a] relative overflow-hidden border-t border-white/5">
              <div className="max-w-7xl mx-auto text-center mb-12">
                <h2 className="text-4xl md:text-5xl font-serif font-bold text-white drop-shadow-md">{t.benefits.title}</h2>
              </div>
              <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8 mb-16">
                {t.benefits.items.map((item: any, i: number) => (
                  <div key={i} className="group p-10 bg-white border border-amber-600/5 rounded-[40px] hover:shadow-2xl transition-all duration-500 hover:-translate-y-1">
                    <div className="mb-6 w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center group-hover:scale-110 transition-transform">{item.icon}</div>
                    <h3 className="text-2xl font-serif font-bold mb-4 text-[#0F172A]">{item.title}</h3>
                    <p className="text-slate-500 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
              <div className="text-center">
                <button 
                  onClick={handleFreeReportClick}
                  className="inline-flex items-center gap-2.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white px-10 py-5 rounded-full font-extrabold uppercase tracking-widest text-xs hover:from-amber-600 hover:to-orange-600 transition-all shadow-[0_10px_30px_rgba(245,158,11,0.35)] hover:scale-105 active:scale-95 cursor-pointer border border-amber-400/20"
                >
                  {t.hero.getNow} <Sparkles className="w-4 h-4 text-amber-200" />
                </button>
              </div>
            </section>

            <section id="how-it-works" className="py-24 px-6 max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-serif font-bold text-[#0F172A]">{t.howItWorks.title}</h2>
              </div>
              
              <div className="grid md:grid-cols-3 gap-12 relative mb-20">
                {t.howItWorks.steps.map((step: any, i: number) => (
                  <div key={i} className="relative group text-center">
                    <div className="mb-8 relative inline-block">
                      <div className="w-20 h-20 rounded-3xl bg-[#0F172A] flex items-center justify-center text-white font-serif font-bold text-3xl shrink-0 shadow-2xl group-hover:scale-105 transition-transform duration-500 mx-auto relative z-10">
                        {i + 1}
                      </div>
                      <div className="absolute inset-0 bg-amber-500 rounded-3xl blur-xl opacity-0 group-hover:opacity-20 transition-opacity"></div>
                    </div>
                    
                    <h3 className="text-2xl font-serif font-bold mb-4 text-slate-800">{step.title}</h3>
                    <p className="text-slate-500 leading-relaxed text-lg px-4">
                      {step.desc}
                    </p>

                    {i < t.howItWorks.steps.length - 1 && (
                      <div className="hidden md:block absolute top-10 -right-6 z-0">
                        <ChevronRight className="w-10 h-10 text-amber-600/10" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="text-center">
                <button 
                  onClick={handleFreeReportClick}
                  className="inline-flex items-center gap-2.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white px-10 py-5 rounded-full font-extrabold uppercase tracking-widest text-xs hover:from-amber-600 hover:to-orange-600 transition-all shadow-[0_10px_30px_rgba(245,158,11,0.35)] hover:scale-105 active:scale-95 cursor-pointer border border-amber-400/20"
                >
                  {t.hero.getNow} <Sparkles className="w-4 h-4 text-amber-200" />
                </button>
              </div>
            </section>

            <FreeZodiacCenter 
              lang={lang} 
              onCtaSelect={() => handleServiceSelect('match')} 
              activeTab={freeZodiacTab}
            />

            <section id="pricing" className="py-24 px-6 bg-[#fffcf5]">
              <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                  <h2 className="text-4xl md:text-5xl font-serif font-bold text-[#0F172A] mb-4">Choose Your Analysis</h2>
                  <p className="text-slate-500 max-w-2xl mx-auto italic text-lg leading-relaxed">{t.pricing.sub}</p>
                </div>

                {(() => {
                  const basicPlan = t.pricing.plans.find((p: any) => p.id === 'basic');
                  const otherPlans = t.pricing.plans.filter((p: any) => p.id !== 'basic');
                  const orderedPlans = basicPlan ? [basicPlan, ...otherPlans] : otherPlans;
                  
                  return (
                    <PricingCarousel
                      lang={lang}
                      plans={orderedPlans}
                      selectedPlan={selectedPlan}
                      onSelectPlan={(plan) => selectPlan(plan)}
                    />
                  );
                })()}
              </div>
            </section>

            <section id="faq" className="py-24 px-6 max-w-4xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="text-4xl md:text-5xl font-serif font-bold text-[#0F172A]">{t.faq.title}</h2>
              </div>
              <div className="space-y-4">
                {t.faq.items.map((item: any, i: number) => {
                  const isOpen = !!openFaqs[i];
                  return (
                    <div key={i} className="bg-white rounded-3xl border border-slate-100 overflow-hidden hover:border-amber-200 transition-colors">
                      <button 
                        type="button"
                        onClick={() => setOpenFaqs(prev => ({ ...prev, [i]: !prev[i] }))}
                        className="w-full px-8 py-5 text-left flex justify-between items-center group cursor-pointer outline-none"
                      >
                        <span className="text-lg font-bold text-slate-800 group-hover:text-amber-700 transition-colors">{item.q}</span>
                        <ChevronDown className={`w-5 h-5 text-slate-400 group-hover:text-amber-600 transition-transform duration-300 ${isOpen ? 'rotate-180 text-amber-600' : ''}`} />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: "easeInOut" }}
                            className="overflow-hidden"
                          >
                            <div className="px-8 pb-8 text-slate-500 leading-relaxed pt-0 text-sm md:text-base select-text">
                              {item.a}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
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
                <div className="bg-white p-12 rounded-[50px] shadow-2xl border border-amber-600/5 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-110 transition-transform duration-1000"></div>
                  
                  <div className="flex justify-start items-center mb-8 relative z-10 text-left w-full">
                    <h2 className="text-xs md:text-sm font-sans font-medium text-slate-500 border-l-2 border-amber-500/80 pl-3.5 leading-relaxed max-w-lg text-left">
                      {lang === 'en' ? "Your birth details unlock your authentic celestial planetary chart" : "आपके जन्म का विवरण आपकी वास्तविक दिव्य कुंडली का रहस्य खोलता है"}
                    </h2>
                  </div>
                  {selectedPlan && selectedPlan.id !== 'basic' && (
                    <div className="bg-amber-50 p-4 rounded-xl mb-8 flex justify-between items-center border border-amber-200">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-amber-800 block">Selected Plan</span>
                        <span className="font-bold">{selectedPlan.name}</span>
                      </div>
                      <div className="text-amber-600 font-bold">{selectedPlan.price}</div>
                    </div>
                  )}
                  <form className="space-y-6" onSubmit={handlePayment}>
                    {selectedPlan?.id === 'match' && (
                      <div className="text-sm font-serif font-bold text-amber-900 border-b border-amber-200/50 pb-2 mb-4">
                        👤 Partner 1 (Your Birth Details)
                      </div>
                    )}
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-600">{t.form.fields.name}</label>
                      <input required type="text" className="w-full px-4 py-3 rounded-xl border border-amber-600/10 focus:border-amber-600 outline-none" value={formData.name} onChange={e => setFormData(prev => ({...prev, name: e.target.value}))} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2 md:col-span-1">
                        <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-600">{t.form.fields.dob}</label>
                        <input 
                          required 
                          type="date" 
                          min="1900-01-01"
                          max={new Date().toISOString().split('T')[0]}
                          className="w-full px-4 py-3 rounded-xl border border-amber-600/10 outline-none" 
                          value={formData.dob} 
                          onChange={e => setFormData(prev => ({...prev, dob: e.target.value}))} 
                        />
                      </div>
                      <div className="col-span-2 md:col-span-1">
                        <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-600">{t.form.fields.tob}</label>
                        <div className="flex gap-1">
                          <input 
                            required 
                            type="number"
                            min="1"
                            max="12"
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
                            required 
                            type="number"
                            min="0"
                            max="59"
                            className="w-1/3 px-2 py-3 rounded-xl border border-amber-600/10 outline-none" 
                            value={formData.timeMinute} 
                            onChange={e => {
                              const val = parseInt(e.target.value);
                              if (val >= 0 && val <= 59) setFormData(prev => ({...prev, timeMinute: e.target.value.padStart(2, '0').slice(-2)}));
                              else if (e.target.value === '') setFormData(prev => ({...prev, timeMinute: ''}));
                            }} 
                            placeholder="MM" 
                          />
                          <select className="w-1/3 px-2 py-3 rounded-xl border border-amber-600/10 outline-none bg-white" value={formData.timeAmPm} onChange={e => setFormData(prev => ({...prev, timeAmPm: e.target.value}))}>
                            <option>AM</option><option>PM</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-600">{t.form.fields.birthPlace}</label>
                      <PlaceAutocomplete
                        apiKey={mapsApiKey || ''}
                        onPlaceSelected={(place) => setFormData(prev => ({...prev, birthPlace: place.formatted_address || ''}))}
                      />
                    </div>

                    {selectedPlan?.id === 'match' && (
                      <div className="bg-amber-50/40 p-6 rounded-2xl border border-amber-200/40 space-y-4 my-6">
                        <div className="text-sm font-serif font-bold text-amber-900 border-b border-amber-200/55 pb-2 flex items-center gap-2">
                          💞 Partner 2 (Second Person's Details)
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-600">Partner Name</label>
                          <input required type="text" className="w-full px-4 py-3 bg-white rounded-xl border border-amber-600/10 focus:border-amber-600 outline-none" value={partnerDetails.name} onChange={e => setPartnerDetails(prev => ({...prev, name: e.target.value}))} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="col-span-2 md:col-span-1">
                            <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-600">Partner Date of Birth</label>
                            <input 
                              required 
                              type="date" 
                              min="1900-01-01"
                              max={new Date().toISOString().split('T')[0]}
                              className="w-full px-4 py-3 bg-white rounded-xl border border-amber-600/10 outline-none" 
                              value={partnerDetails.dob} 
                              onChange={e => setPartnerDetails(prev => ({...prev, dob: e.target.value}))} 
                            />
                          </div>
                          <div className="col-span-2 md:col-span-1">
                            <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-600">Partner Time of Birth</label>
                            <div className="flex gap-1">
                              <input 
                                required 
                                type="number"
                                min="1"
                                max="12"
                                className="w-1/3 px-2 py-3 bg-white rounded-xl border border-amber-600/10 outline-none" 
                                value={partnerDetails.timeHour} 
                                onChange={e => {
                                  const val = parseInt(e.target.value);
                                  if (val >= 1 && val <= 12) setPartnerDetails(prev => ({...prev, timeHour: e.target.value}));
                                  else if (e.target.value === '') setPartnerDetails(prev => ({...prev, timeHour: ''}));
                                }} 
                                placeholder="HH" 
                              />
                              <input 
                                required 
                                type="number"
                                min="0"
                                max="59"
                                className="w-1/3 px-2 py-3 bg-white rounded-xl border border-amber-600/10 outline-none" 
                                value={partnerDetails.timeMinute} 
                                onChange={e => {
                                  const val = parseInt(e.target.value);
                                  if (val >= 0 && val <= 59) setPartnerDetails(prev => ({...prev, timeMinute: e.target.value.padStart(2, '0').slice(-2)}));
                                  else if (e.target.value === '') setPartnerDetails(prev => ({...prev, timeMinute: ''}));
                                }} 
                                placeholder="MM" 
                              />
                              <select className="w-1/3 px-2 py-3 bg-white rounded-xl border border-amber-600/10 outline-none" value={partnerDetails.timeAmPm} onChange={e => setPartnerDetails(prev => ({...prev, timeAmPm: e.target.value}))}>
                                <option>AM</option><option>PM</option>
                              </select>
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-600">Partner Birth Place</label>
                          <PlaceAutocomplete
                            apiKey={mapsApiKey || ''}
                            onPlaceSelected={(place) => setPartnerDetails(prev => ({...prev, birthPlace: place.formatted_address || ''}))}
                          />
                        </div>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                      <div className={selectedPlan?.id === 'basic' ? "col-span-2" : "col-span-2 md:col-span-1"}>
                        <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-600">{t.form.fields.email}</label>
                        <input required type="email" placeholder="email@example.com" className="w-full px-4 py-3 rounded-xl border border-amber-600/10 outline-none" value={formData.email} onChange={e => setFormData(prev => ({...prev, email: e.target.value}))} />
                      </div>
                      {selectedPlan?.id !== 'basic' && (
                        <div className="col-span-2 md:col-span-1">
                          <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-600">{t.form.fields.phone}</label>
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">+91</span>
                            <input 
                              required 
                              type="tel" 
                              maxLength={10}
                              pattern="[0-9]{10}" 
                              placeholder="10 digit mobile" 
                              className="w-full pl-12 pr-4 py-3 rounded-xl border border-amber-600/10 outline-none" 
                              value={formData.phone} 
                              onChange={e => setFormData(prev => ({...prev, phone: e.target.value.replace(/\D/g, '')}))} 
                            />
                          </div>
                        </div>
                      )}
                      <div className="col-span-2 md:col-span-1">
                        <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-600">Report Language</label>
                        <div className="flex gap-4">
                          <label className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-amber-600/20 cursor-pointer transition-all hover:bg-amber-50 hover:border-amber-500 has-[:checked]:bg-gradient-to-r has-[:checked]:from-amber-500 has-[:checked]:to-orange-500 has-[:checked]:text-white has-[:checked]:border-transparent text-slate-700 bg-amber-50/20 shadow-sm font-bold">
                            <input type="radio" name="reportLang" value="English" checked={formData.lang === 'English'} onChange={() => setFormData(prev => ({...prev, lang: 'English'}))} className="hidden" />
                            <span className="text-sm">English</span>
                          </label>
                          <label className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-amber-600/20 cursor-pointer transition-all hover:bg-amber-50 hover:border-amber-500 has-[:checked]:bg-gradient-to-r has-[:checked]:from-amber-500 has-[:checked]:to-orange-500 has-[:checked]:text-white has-[:checked]:border-transparent text-slate-700 bg-amber-50/20 shadow-sm font-bold">
                            <input type="radio" name="reportLang" value="Hindi" checked={formData.lang === 'Hindi'} onChange={() => setFormData(prev => ({...prev, lang: 'Hindi'}))} className="hidden" />
                            <span className="text-sm">हिन्दी</span>
                          </label>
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
                            🎟️ Got a voucher?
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

                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 text-xs opacity-70 cursor-pointer">
                        <input type="checkbox" checked={agreementAccepted} onChange={e => setAgreementAccepted(e.target.checked)} className="accent-amber-600" />
                        <span>I accept the <button type="button" onClick={() => setShowTermsModal(true)} className="underline font-bold hover:text-amber-600">Terms & Conditions</button></span>
                      </label>
                    </div>
                    <div className="flex flex-col gap-3">
                      <button 
                        disabled={isProcessing || !agreementAccepted} 
                        className={`w-full py-4.5 rounded-2xl font-extrabold uppercase tracking-[0.2em] text-sm transition-all duration-300 hover:scale-[1.03] active:scale-95 border cursor-pointer select-none disabled:opacity-50 disabled:pointer-events-none ${
                          selectedPlan?.id === 'basic' 
                            ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-600 hover:via-teal-600 hover:to-emerald-700 text-white border-emerald-400/20 shadow-[0_4px_25px_rgba(16,185,129,0.45)] hover:shadow-[0_4px_30px_rgba(16,185,129,0.65)]' 
                            : 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-700 text-white border-amber-400/20 shadow-[0_4px_25px_rgba(245,158,11,0.45)] hover:shadow-[0_4px_30px_rgba(245,158,11,0.65)]'
                        }`}
                      >
                        {isProcessing ? (
                          <Loader2 className="w-5 h-5 animate-spin mx-auto text-white" />
                        ) : (
                          selectedPlan?.id === 'basic' ? (
                            lang === 'en' ? "Get Your Free Report" : "अपनी मुफ्त रिपोर्ट अभी प्राप्त करें"
                          ) : (
                            lang === 'en' ? `Proceed to Pay ₹${getFinalAmount()}` : `₹${getFinalAmount()} का भुगतान करें`
                          )
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </section>
            )}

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
                  {!showFeedbackForm && (
                    <button 
                      onClick={() => {
                        setShowFeedbackForm(true);
                        setTimeout(() => {
                          document.getElementById('feedback-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }, 100);
                      }}
                      className="mt-6 px-5 py-3.5 bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-white rounded-full shadow-2xl hover:shadow-amber-500/20 shadow-amber-900/40 border border-amber-500/30 transition-all font-bold tracking-wider text-xs uppercase cursor-pointer hover:scale-105 active:scale-95 inline-flex items-center gap-2"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-200 animate-pulse" />
                      {lang === 'en' ? "Loved us? Leave a review" : "पसंद आया? समीक्षा लिखें"}
                    </button>
                  )}
                </div>

                {/* Grid layout for reviews and feedback submission form */}
                <div className="grid lg:grid-cols-12 gap-12 items-start">
                  
                  {/* Reviews Grid List */}
                  <div className={`order-2 lg:order-1 ${showFeedbackForm ? "lg:col-span-7" : "lg:col-span-12"}`}>
                    {isFetchingTestimonials ? (
                      <div className="py-12 text-center text-slate-400 text-sm flex flex-col items-center gap-3">
                        <Loader2 className="w-6 h-6 animate-spin text-amber-600" />
                        <span>{lang === 'en' ? "Aligning cosmic feedback..." : "अनुभव संरेखित किए जा रहे हैं..."}</span>
                      </div>
                    ) : testimonials.length === 0 ? (
                      <div className="py-8 text-center text-slate-400 text-sm italic">
                        {lang === 'en' ? "No verified testimonials found. Be the first to share your journey!" : "कोई सत्यापित अनुभव उपलब्ध नहीं है। अपना अनुभव साझा करने वाले पहले व्यक्ति बनें!"}
                      </div>
                    ) : (
                      <div className={`grid md:grid-cols-2 ${showFeedbackForm ? 'lg:grid-cols-2' : 'lg:grid-cols-3'} gap-6`}>
                        {testimonials.map((item) => (
                          <motion.div 
                            key={item.id}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group hover:border-amber-200 transition-all duration-300"
                          >
                            <div className="flex items-center gap-1.5 mb-4 select-none">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`w-4 h-4 ${i < item.rating ? 'text-orange-500 fill-orange-500' : 'text-slate-200'}`} 
                                />
                              ))}
                            </div>
                            <p className="text-slate-600 text-xs leading-relaxed mb-4 italic select-text">
                              "{item.comment}"
                            </p>
                            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                              <span className="font-serif font-bold text-xs text-slate-800">
                                {item.name === 'Anonymous' ? (lang === 'en' ? 'Anonymous' : 'अज्ञात') : item.name}
                              </span>
                              <span className="text-[9px] font-black tracking-wider text-emerald-600 uppercase bg-emerald-50 px-2 py-0.5 rounded-full select-none">
                                {lang === 'en' ? "Verified Seeker" : "सत्यापित साधक"}
                              </span>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Submit Feedback Form (5 columns) */}
                  {showFeedbackForm && (
                    <motion.div 
                      id="feedback-form"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="order-1 lg:order-2 lg:col-span-5 bg-white p-8 rounded-3xl border border-amber-500/10 shadow-sm relative overflow-hidden group"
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
                          {t.result.queued.successText} {formData.email}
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
                              Your report has been successfully sent to your email id <span className="font-bold underline text-emerald-900">{trackStatus.email}</span>. 
                            </p>
                            <div className="mt-4 p-3 bg-white/50 rounded-xl text-xs text-emerald-700 italic border border-emerald-100/50">
                              If you have not received it, please check your spam folder.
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
                                      ? "आपके विवरण कतार में हैं। जल्द ही गणना शुरू हो जाएगी और रिपोर्ट ईमेल पर भेज दी जाएगी।"
                                      : "Your details are in queue. Calculation will begin shortly and the report will be sent to your email.")
                                    : (lang === 'hi'
                                      ? "आपकी रिपोर्ट तैयार की जा रही है और जल्द ही आपके ईमेल पर भेज दी जाएगी।"
                                      : "Your report is currently being generated and will be delivered to your email address soon.")}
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
        {showSampleModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[150] bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-white p-4 md:p-12 rounded-3xl max-w-4xl w-full relative max-h-[95vh] overflow-hidden flex flex-col">
              <button className="absolute top-6 right-6 z-10 opacity-30 hover:opacity-100" onClick={() => setShowSampleModal(false)}><X /></button>
              
              <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 px-4 pt-4">
                <div className="text-center md:text-left">
                  <h2 className="text-2xl font-serif font-bold">Sample Vedic Blueprint</h2>
                  <p className="text-xs opacity-50 uppercase tracking-widest font-bold">Preview your 2026 report</p>
                </div>
                <div className="flex bg-slate-100 p-1 rounded-full border border-slate-200">
                  <button 
                    onClick={() => setSampleLang('en')} 
                    className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase transition-all ${sampleLang === 'en' ? 'bg-white shadow-sm text-amber-600' : 'text-slate-400'}`}
                  >
                    English
                  </button>
                  <button 
                    onClick={() => setSampleLang('hi')} 
                    className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase transition-all ${sampleLang === 'hi' ? 'bg-white shadow-sm text-amber-600' : 'text-slate-400'}`}
                  >
                    हिन्दी
                  </button>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto px-2 md:px-4 pb-8">
                <style>{`
                  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,400;1,600&family=EB+Garamond:ital,wght@0,400;0,500;0,700;1,400&family=Tiro+Devanagari+Hindi:ital@0;1&display=swap');
                  .serif-eb { font-family: 'EB Garamond', 'Tiro Devanagari Hindi', 'Times New Roman', serif; }
                  .serif-cormorant { font-family: 'Cormorant Garamond', 'Tiro Devanagari Hindi', serif; }
                `}</style>

                {sampleLang === 'en' ? (
                  <div className="font-serif text-[#1a0f00] leading-relaxed text-[14.5px] max-w-3xl mx-auto border-[1.5px] border-[#b45309] p-6 md:p-10 relative bg-white">
                    <div className="absolute top-4 left-4 w-1.5 h-1.5 bg-[#b45309] rounded-full"></div>
                    
                    <div className="serif-cormorant text-[#92400e] text-2xl font-bold uppercase tracking-[1.5px] leading-snug mt-2 mb-2 text-center border-b border-[#b45309]/30 pb-4">
                       Vedic Career Zenith Report
                    </div>
                    
                    <div className="serif-cormorant italic text-[17px] text-[#3b1f00] mb-[22px] tracking-[0.3px]">
                       Pranaam User,
                    </div>
                    
                    <div className="border border-[#d97706] bg-[#fffbf2] p-[18px] px-[22px] mb-[28px] grid grid-cols-1 sm:grid-cols-2 gap-y-[14px] gap-x-[28px]">
                       <div className="flex flex-col">
                         <span className="serif-eb uppercase text-[9.5px] tracking-[1px] text-[#92400e] mb-[1px]">Name</span>
                         <span className="serif-cormorant font-semibold text-[14px] text-[#1a0f00]">User</span>
                       </div>
                       <div className="flex flex-col">
                         <span className="serif-eb uppercase text-[9.5px] tracking-[1px] text-[#92400e] mb-[1px]">Date of Birth</span>
                         <span className="serif-cormorant font-semibold text-[14px] text-[#1a0f00]">1990-03-04</span>
                       </div>
                       <div className="flex flex-col">
                         <span className="serif-eb uppercase text-[9.5px] tracking-[1px] text-[#92400e] mb-[1px]">Time of Birth</span>
                         <span className="serif-cormorant font-semibold text-[14px] text-[#1a0f00]">3:30 AM</span>
                       </div>
                       <div className="flex flex-col">
                         <span className="serif-eb uppercase text-[9.5px] tracking-[1px] text-[#92400e] mb-[1px]">Place of Birth</span>
                         <span className="serif-cormorant font-semibold text-[14px] text-[#1a0f00]">XXX, India</span>
                       </div>
                       <div className="flex flex-col sm:col-span-2">
                         <span className="serif-eb uppercase text-[9.5px] tracking-[1px] text-[#92400e] mb-[1px]">Kundli Type</span>
                         <span className="serif-cormorant font-semibold text-[14px] text-[#1a0f00]">Career Zenith</span>
                       </div>
                    </div>

                    <div className="serif-cormorant font-bold text-[17px] text-[#92400e] mt-[32px] mb-[4px] uppercase tracking-[1px]">
                      1. EXECUTIVE SUMMARY: THE COSMIC BLUEPRINT
                    </div>
                    <div className="h-[1px] bg-[#1a0f00] opacity-25 w-full mb-[14px]"></div>
                    
                    <div className="serif-eb space-y-[13px] mb-6 text-justify">
                      <p>Your birth chart has been analyzed based on the provided data. You are born under the Sagittarius (Dhanu) Ascendant, ruled by Jupiter. Your Moon is placed in Taurus (Vrishabha), meaning your birth Nakshatra is Rohini, the star of growth and creation.</p>
                      <p>Your chart is characterized by a "High-Octane Professional Alignment." You possess two of the most powerful placements for material success: an Exalted Moon (mental stability and luxury) and an Exalted Mars (raw executive power and drive).</p>
                    </div>

                    <div className="serif-cormorant font-bold text-[17px] text-[#92400e] mt-[32px] mb-[4px] uppercase tracking-[1px]">
                      2. THE CAREER ZENITH ANALYSIS
                    </div>
                    <div className="h-[1px] bg-[#1a0f00] opacity-25 w-full mb-[14px]"></div>

                    <div className="serif-eb font-bold text-[15px] text-[#92400e] mb-1">
                      THE 10TH HOUSE (KARMA BHAVA): THE VOCATION
                    </div>
                    <div className="serif-eb space-y-[13px] mb-6 text-justify">
                      <p>Your 10th house falls in Virgo, ruled by Mercury. Mercury is placed in your 3rd house (Aquarius) alongside the Sun.</p>
                      <p><strong>Analysis:</strong> This indicates that your "Career Zenith" is reached through communication, networking, technical skills, or entrepreneurship. You are not meant for a static 9-to-5 job; you are meant for a role that involves strategic planning, negotiation, and high-level intellectual output.</p>
                    </div>

                    <div className="serif-eb font-bold text-[15px] text-[#92400e] mb-1">
                      THE POWERHOUSE: EXALTED MARS IN THE 2ND HOUSE
                    </div>
                    <div className="serif-eb space-y-[13px] mb-6 text-justify">
                      <p>Mars is exalted in Capricorn in your 2nd house of wealth and speech.</p>
                      <p><strong>The Zenith Factor:</strong> This is a Dhana Yoga (Wealth Alignment). It suggests you have the "Midas Touch" in financial management or administrative leadership. You possess a commanding presence. When you speak, people in the professional hierarchy listen.</p>
                    </div>

                    <div className="serif-eb font-bold text-[15px] text-[#92400e] mb-1">
                      THE SATURN-LAGNA INFLUENCE
                    </div>
                    <div className="serif-eb space-y-[13px] mb-6 text-justify text-justify">
                      <p>Saturn is placed in your 1st house (Ascendant).</p>
                      <p><strong>The Zenith Factor:</strong> This indicates that your rise to the top will be steady rather than overnight. Saturn demands discipline. Your "Career Zenith" is designed to be permanent, not a flash in the pan. You will likely see your greatest heights after the age of 32, with a massive peak starting now (age 34-36).</p>
                    </div>

                    <div className="serif-cormorant font-bold text-[17px] text-[#92400e] mt-[32px] mb-[4px] uppercase tracking-[1px]">
                      3. CURRENT DASHA & TIMING OF PEAK SUCCESS
                    </div>
                    <div className="h-[1px] bg-[#1a0f00] opacity-25 w-full mb-[14px]"></div>
                    <div className="serif-eb space-y-[13px] mb-6 text-justify">
                      <p>You are currently undergoing the Jupiter Mahadasha (The Great Period of Jupiter).</p>
                      <p><strong>Jupiter’s Placement:</strong> Jupiter is in your 7th house (Gemini), aspecting your Lagna. This is a period of massive expansion through partnerships, public image, and legal ventures.</p>
                      <p><strong>The Zenith Window:</strong> The period between 2026 and 2031 is your "Golden Window." This is when the seeds you planted in your 20s will bear fruit. You are moving toward a leadership role or a significant expansion of your own business/consultancy.</p>
                    </div>

                    <div className="serif-cormorant font-bold text-[17px] text-[#92400e] mt-[32px] mb-[4px] uppercase tracking-[1px]">
                      4. STRATEGIC PREDICTIONS
                    </div>
                    <div className="h-[1px] bg-[#1a0f00] opacity-25 w-full mb-[14px]"></div>
                    <div className="serif-eb space-y-[13px] mb-6 text-justify text-justify">
                      <p>1. <strong>Mid-2026 Shift:</strong> You will likely experience a significant change in your professional designation or a pivot into a more lucrative industry. This shift will be driven by a desire for more "creative freedom."</p>
                      <p>2. <strong>Financial Peak:</strong> Due to the exalted Mars and Venus placement in the 2nd house, substantial wealth accumulation is predicted through assets, real estate, or high-level corporate incentives.</p>
                      <p>3. <strong>The Global Connection:</strong> With the 10th lord in the 3rd house (short travels/communication) and Jupiter in the 7th (others/foreigners), your career zenith involves dealing with international clients or working for a global entity.</p>
                    </div>

                    <div className="serif-cormorant font-bold text-[17px] text-[#92400e] mt-[32px] mb-[4px] uppercase tracking-[1px]">
                      5. POTENTIAL CHALLENGES (THE SHADOW SIDE)
                    </div>
                    <div className="h-[1px] bg-[#1a0f00] opacity-25 w-full mb-[14px]"></div>
                    <div className="serif-eb space-y-[13px] mb-6 text-justify">
                      <p><strong>Communication Rigidity:</strong> With Mars exalted in the house of speech, you can sometimes be too blunt or aggressive in professional meetings. This can create secret enemies.</p>
                      <p><strong>Restlessness:</strong> Your Rohini Moon seeks constant growth, leading to burnout.</p>
                    </div>

                    <div className="serif-cormorant font-bold text-[17px] text-[#92400e] mt-[32px] mb-[4px] uppercase tracking-[1px]">
                      6. REMEDIAL MEASURES FOR PROFESSIONAL ACCELERATION
                    </div>
                    <div className="h-[1px] bg-[#1a0f00] opacity-25 w-full mb-[14px]"></div>
                    <div className="serif-eb space-y-[13px] mb-6 text-justify">
                      <p>To ensure your path to the "Zenith" is unobstructed, the following Vedic prescriptions are recommended:</p>
                      <p><strong>Primary Gemstone:</strong> Wear a high-quality Yellow Sapphire (Pukhraj) of approximately 5-7 carats in a gold ring on the index finger of your right hand on a Thursday morning. This strengthens your Lagna Lord, Jupiter.</p>
                      <p><strong>Astro-Ritual:</strong> Offer water to the Sun (Arghya) every morning. This strengthens your 9th Lord (Fortune) and 10th Lord (Career) connection.</p>
                      <p><strong>Mars Propitiation:</strong> On Tuesdays, donate red lentils or honey to a temple or a community kitchen. This balances the "Ugra" (fierce) energy of your exalted Mars, turning it into constructive leadership rather than conflict.</p>
                      <p><strong>Mantra:</strong> Chant the "Om Brim Brihaspataye Namah" 108 times on Thursdays to maximize the benefits of your current Jupiter Mahadasha.</p>
                    </div>

                    <div className="serif-cormorant font-bold text-[17px] text-[#92400e] mt-[32px] mb-[4px] uppercase tracking-[1px]">
                      FINAL VEDIC ANALYSIS VERDICT
                    </div>
                    <div className="h-[1px] bg-[#1a0f00] opacity-25 w-full mb-[14px]"></div>
                    <div className="serif-eb space-y-[13px] mb-6 text-justify">
                      <p>User, your chart shows the signature of a "Builder of Empires." Whether you are building a corporate career or your own enterprise, your Career Zenith is marked by authority, financial abundance, and intellectual dominance.</p>
                      <p><strong>Focus Area for 2026:</strong> Strengthening professional partnerships. Do not walk alone; the Zenith is reached through the leverage of others.</p>
                    </div>
                    
                    <div className="mt-[44px] border-t border-[#d97706] pt-[18px] serif-cormorant italic text-[16px] text-[#3b1f00]">
                      <p>Peace & Happiness,<br /><strong className="not-italic font-bold text-[#92400e] tracking-[0.5px]">AstroKundli AI</strong></p>
                    </div>
                  </div>
                ) : (
                  <div className="font-serif text-[#1a0f00] leading-relaxed text-[15px] max-w-3xl mx-auto border-[1.5px] border-[#b45309] p-6 md:p-10 relative bg-white" style={{ direction: 'ltr' }}>
                    <div className="absolute top-4 left-4 w-1.5 h-1.5 bg-[#b45309] rounded-full"></div>
                    
                    <div className="serif-cormorant text-[#92400e] text-2xl font-bold uppercase tracking-[1.5px] leading-snug mt-2 mb-2 text-center border-b border-[#b45309]/30 pb-4">
                       वैदिक करियर शिखर रिपोर्ट
                    </div>
                    
                    <div className="serif-cormorant italic text-[17px] text-[#3b1f00] mb-[22px] tracking-[0.3px]">
                       प्रणाम,
                    </div>
                    
                    <div className="border border-[#d97706] bg-[#fffbf2] p-[18px] px-[22px] mb-[28px] grid grid-cols-1 sm:grid-cols-2 gap-y-[14px] gap-x-[28px]">
                       <div className="flex flex-col">
                         <span className="serif-eb uppercase text-[9.5px] tracking-[1px] text-[#92400e] mb-[1px]">नाम</span>
                         <span className="serif-cormorant font-semibold text-[14px] text-[#1a0f00]">User</span>
                       </div>
                       <div className="flex flex-col">
                         <span className="serif-eb uppercase text-[9.5px] tracking-[1px] text-[#92400e] mb-[1px]">जन्म तिथि</span>
                         <span className="serif-cormorant font-semibold text-[14px] text-[#1a0f00]">1990-03-04</span>
                       </div>
                       <div className="flex flex-col">
                         <span className="serif-eb uppercase text-[9.5px] tracking-[1px] text-[#92400e] mb-[1px]">जन्म समय</span>
                         <span className="serif-cormorant font-semibold text-[14px] text-[#1a0f00]">प्रातः 3:30</span>
                       </div>
                       <div className="flex flex-col">
                         <span className="serif-eb uppercase text-[9.5px] tracking-[1px] text-[#92400e] mb-[1px]">जन्म स्थान</span>
                         <span className="serif-cormorant font-semibold text-[14px] text-[#1a0f00]">XXX, भारत</span>
                       </div>
                       <div className="flex flex-col sm:col-span-2">
                         <span className="serif-eb uppercase text-[9.5px] tracking-[1px] text-[#92400e] mb-[1px]">कुंडली प्रकार</span>
                         <span className="serif-cormorant font-semibold text-[#14px] text-[#1a0f00]">करियर शिखर</span>
                       </div>
                    </div>

                    <div className="serif-cormorant font-bold text-[17px] text-[#92400e] mt-[32px] mb-[4px] uppercase tracking-[1px]">
                      1. मुख्य सारांश: ब्रह्मांडीय खाका
                    </div>
                    <div className="h-[1px] bg-[#1a0f00] opacity-25 w-full mb-[14px]"></div>
                    
                    <div className="serif-eb space-y-[13px] mb-6 text-justify">
                      <p>प्रदान किए गए विवरणों के आधार पर आपकी जन्म कुंडली का विश्लेषण किया गया है। आपका जन्म धनु लग्न में हुआ है, जिसके स्वामी बृहस्पति हैं। आपका चंद्रमा वृषभ राशि में स्थित है, जिसका अर्थ है कि आपका जन्म नक्षत्र रोहिणी है, जो विकास और सृजन का तारा माना जाता है।</p>
                      <p>आपके चार्ट की विशेषता एक "उच्च-तीव्रता वाले व्यावसायिक संरेखण" से है। आपके पास भौतिक सफलता के लिए दो सबसे शक्तिशाली सुयोग हैं: उच्च का चंद्रमा (मानसिक स्थिरता और विलासिता) और उच्च का मंगल (प्रशासनिक शक्ति और प्रेरणा)।</p>
                    </div>

                    <div className="serif-cormorant font-bold text-[17px] text-[#92400e] mt-[32px] mb-[4px] uppercase tracking-[1px]">
                      2. करियर शिखर विश्लेषण
                    </div>
                    <div className="h-[1px] bg-[#1a0f00] opacity-25 w-full mb-[14px]"></div>

                    <div className="serif-eb font-bold text-[15px] text-[#92400e] mb-1">
                      दशम भाव (कर्म भाव): आजीविका
                    </div>
                    <div className="serif-eb space-y-[13px] mb-6 text-justify">
                      <p>आपका दशम भाव कन्या राशि में है, जिसके स्वामी बुध हैं। बुध आपके तृतीय भाव (कुंभ राशि) में सूर्य के साथ विराजमान हैं।</p>
                      <p><strong>विश्लेषण:</strong> यह दर्शाता है कि आपका करियर शिखर संचार, नेटवर्किंग, तकनीकी कौशल या उद्यमशीलता के माध्यम से प्राप्त होगा। आप एक गतिहीन नौ-से-पांच की नौकरी के लिए नहीं बने हैं; आप एक ऐसी भूमिका के लिए बने हैं जिसमें रणनीतिक योजना, बातचीत और उच्च-स्तरीय बौद्धिक परिणाम शामिल हों।</p>
                    </div>

                    <div className="serif-eb font-bold text-[15px] text-[#92400e] mb-1">
                      शक्तिशाली केंद्र: द्वितीय भाव में उच्च का मंगल
                    </div>
                    <div className="serif-eb space-y-[13px] mb-6 text-justify">
                      <p>मंगल आपकी कुंडली के वाणी और धन के द्वितीय भाव में मकर राशि में उच्च के हैं।</p>
                      <p><strong>शिखर कारक:</strong> यह एक धन योग है। यह संकेत देता है कि आपके पास वित्तीय प्रबंधन या प्रशासनिक नेतृत्व में "पारस पत्थर" जैसी प्रतिभा है। आपका व्यक्तित्व बेहद प्रभावशाली है। जब आप बोलते हैं, तो पेशेवर स्तर पर लोग आपकी बात ध्यान से सुनते हैं।</p>
                    </div>

                    <div className="serif-eb font-bold text-[15px] text-[#92400e] mb-1">
                      शनि-लग्न का प्रभाव
                    </div>
                    <div className="serif-eb space-y-[13px] mb-6 text-justify">
                      <p>शनि आपके प्रथम भाव (लग्न) में स्थित हैं।</p>
                      <p><strong>शिखर कारक:</strong> यह दर्शाता है कि शिखर तक आपका उदय रात-रात में होने के बजाय स्थिर और क्रमिक होगा। शनि अनुशासन की मांग करते हैं। आपका करियर शिखर स्थायी रहने के लिए बना है, कोई अल्पकालिक बुलबुला नहीं। आप 32 वर्ष की आयु के बाद अपने जीवन की सबसे बड़ी ऊंचाइयों को देखेंगे, जिसका एक विशाल शिखर अभी (34-36 वर्ष की आयु में) शुरू हो रहा है।</p>
                    </div>

                    <div className="serif-cormorant font-bold text-[17px] text-[#92400e] mt-[32px] mb-[4px] uppercase tracking-[1px]">
                      3. वर्तमान दशा और शिखर सफलता का समय
                    </div>
                    <div className="h-[1px] bg-[#1a0f00] opacity-25 w-full mb-[14px]"></div>
                    <div className="serif-eb space-y-[13px] mb-6 text-justify">
                      <p>आप वर्तमान में बृहस्पति की महादशा (बृहस्पति की शुभ अवधि) से गुजर रहे हैं।</p>
                      <p><strong>बृहस्पति की स्थिति:</strong> बृहस्पति आपके सप्तम भाव (मिथुन) में हैं, जो आपके लग्न को देख रहे हैं। यह साझेदारी, सार्वजनिक छवि और कानूनी उपक्रमों के माध्यम से बड़े विस्तार की अवधि है।</p>
                      <p><strong>शिखर अंतराल:</strong> 2026 से 2031 की अवधि आपकी "सुनहरी खिड़की" है। यही वह समय है जब आपके द्वारा अपनी युवावस्था में बोए गए बीज फल देंगे। आप एक नेतृत्व भूमिका या अपने स्वयं के व्यवसाय/परामर्श के महत्वपूर्ण विस्तार की ओर बढ़ रहे हैं।</p>
                    </div>

                    <div className="serif-cormorant font-bold text-[17px] text-[#92400e] mt-[32px] mb-[4px] uppercase tracking-[1px]">
                      4. रणनीतिक भविष्यवाणियां
                    </div>
                    <div className="h-[1px] bg-[#1a0f00] opacity-25 w-full mb-[14px]"></div>
                    <div className="serif-eb space-y-[13px] mb-6 text-justify">
                      <p>1. <strong>2026 के मध्य का बदलाव:</strong> आप अपने पेशेवर पदनाम में एक महत्वपूर्ण बदलाव या अधिक आकर्षक उद्योग में बदलाव का अनुभव कर सकते हैं। यह बदलाव "रचनात्मक स्वतंत्रता" की इच्छा से प्रेरित होगा।</p>
                      <p>2. <strong>वित्तीय शिखर:</strong> द्वितीय भाव में उच्च के मंगल और शुक्र की स्थिति के कारण, संपत्ति, अचल संपत्ति या उच्च-स्तरीय कॉर्पोरेट प्रोत्साहन के माध्यम से पर्याप्त धन संचय की भविष्यवाणी की गई है।</p>
                      <p>3. <strong>वैश्विक संबंध:</strong> तृतीय भाव में दशमेश (लघु यात्रा/संचार) और सप्तम भाव में बृहस्पति (विदेशी संबंध) के साथ, आपका करियर शिखर अंतरराष्ट्रीय ग्राहकों से निपटने या वैश्विक इकाई के साथ काम करने से जुड़ा है।</p>
                    </div>

                    <div className="serif-cormorant font-bold text-[17px] text-[#92400e] mt-[32px] mb-[4px] uppercase tracking-[1px]">
                      5. संभावित चुनौतियाँ (छाया पक्ष)
                    </div>
                    <div className="h-[1px] bg-[#1a0f00] opacity-25 w-full mb-[14px]"></div>
                    <div className="serif-eb space-y-[13px] mb-6 text-justify">
                      <p><strong>वाणी में कठोरता:</strong> वाणी के भाव में मंगल के उच्च होने से, आप कभी-कभी पेशेवर बैठकों में बहुत सीधे या आक्रामक हो सकते हैं। इससे गुप्त शत्रु पैदा हो सकते हैं।</p>
                      <p><strong>बेचैनी:</strong> आपका रोहिणी चंद्रमा निरंतर विकास की तलाश में रहता है, जिससे मानसिक रूप से थकान हो सकती है।</p>
                    </div>

                    <div className="serif-cormorant font-bold text-[17px] text-[#92400e] mt-[32px] mb-[4px] uppercase tracking-[1px]">
                      6. व्यावसायिक गति बढ़ाने के वैदिक उपाय
                    </div>
                    <div className="h-[1px] bg-[#1a0f00] opacity-25 w-full mb-[14px]"></div>
                    <div className="serif-eb space-y-[13px] mb-6 text-justify">
                      <p>यह सुनिश्चित करने के लिए कि आपके करियर शिखर का मार्ग निष्कंटक रहे, निम्नलिखित वैदिक उपायों की सलाह दी जाती है:</p>
                      <p><strong>मुख्य रत्न:</strong> गुरुवार की सुबह अपने दाहिने हाथ की तर्जनी उंगली में सोने की अंगूठी में लगभग 5-7 कैरेट का उच्च गुणवत्ता वाला पुखराज धारण करें। यह आपके लग्नेश बृहस्पति को बल देता है।</p>
                      <p><strong>आदित्य अनुष्ठान:</strong> प्रतिदिन सुबह सूर्य को जल (अर्घ्य) अर्पित करें। यह आपकी किस्मत (नवमेश) और करियर (दशमेश) के संबंध को दृढ़ करता है।</p>
                      <p><strong>मंगल की शांति:</strong> मंगलवार के दिन किसी मंदिर या सामुदायिक रसोई में लाल मसूर की दाल या शहद का दान करें। यह आपके उच्च के मंगल की उष्ण ऊर्जा को संतुलित करता है और इसे संघर्ष के बजाय रचनात्मक नेतृत्व में बदलता है।</p>
                      <p><strong>मंत्र जप:</strong> अपनी वर्तमान बृहस्पति महादशा के लाभों को अधिकतम करने के लिए गुरुवार को 108 बार "ॐ बृं बृहस्पतये नमः" मंत्र का जाप करें।</p>
                    </div>

                    <div className="serif-cormorant font-bold text-[17px] text-[#92400e] mt-[32px] mb-[4px] uppercase tracking-[1px]">
                      अंतिम वैदिक विश्लेषण
                    </div>
                    <div className="h-[1px] bg-[#1a0f00] opacity-25 w-full mb-[14px]"></div>
                    <div className="serif-eb space-y-[13px] mb-6 text-justify">
                      <p>User, आपका चार्ट एक "साम्राज्य निर्माता" के हस्ताक्षर दिखाता है। चाहे आप एक कॉर्पोरेट करियर का निर्माण कर रहे हों या अपना खुद का उद्यम, आपका करियर शिखर अधिकार, वित्तीय प्रचुरता और बौद्धिक प्रभुत्व द्वारा चिन्हित है।</p>
                      <p><strong>फोकस क्षेत्र:</strong> व्यावसायिक साझेदारियों को मजबूत करना। अकेले न चलें; शिखर दूसरों के सहयोग और जुड़ाव से प्राप्त होता है।</p>
                    </div>
                    
                    <div className="mt-[44px] border-t border-[#d97706] pt-[18px] serif-cormorant italic text-[16px] text-[#3b1f00]">
                      <p>शांति एवं प्रसन्नता,<br /><strong className="not-italic font-bold text-[#92400e] tracking-[0.5px]">एस्ट्रोकुंडली एआई</strong></p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="mt-4 flex justify-center shrink-0">
                <button 
                  onClick={() => setShowSampleModal(false)} 
                  className="px-12 py-3 bg-amber-600 text-white rounded-full font-bold uppercase tracking-widest shadow-xl hover:bg-amber-700 transition-all text-xs cursor-pointer"
                >
                  Close Sample
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Chat Support Widget */}
      <AnimatePresence>
        {scrolled && (
          <motion.div
            ref={supportBotRef}
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.3 }}
            className="fixed bottom-6 right-6 z-[100] flex flex-col items-end"
          >
            {/* Floating Toggle Button */}
            {!showSupportBot && (
              <button
                onClick={() => setShowSupportBot(true)}
                className="flex items-center gap-2 px-5 py-3.5 bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-white rounded-full shadow-2xl hover:shadow-amber-500/20 shadow-amber-900/40 border border-amber-500/30 transition-all font-bold tracking-wider text-xs uppercase cursor-pointer animate-fade-in"
              >
                <span className="relative flex h-2 w-2 mr-1">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span>Need Help?</span>
              </button>
            )}

            <AnimatePresence>
              {showSupportBot && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 20, scale: 0.95 }}
                  className="w-[330px] sm:w-[380px] h-[550px] bg-[#0c082e]/95 backdrop-blur-md rounded-3xl shadow-2xl border border-amber-500/20 flex flex-col overflow-hidden transform origin-bottom-right mt-2"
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

    </div>
  );
}
