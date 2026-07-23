export interface GunaParam {
  label: string;
  labelHi: string;
  value: number; // e.g. 3
  max: number; // e.g. 5
  percent: number; // e.g. 80
  descEn: string;
  descHi: string;
}

export interface SampleReport {
  titleEn: string;
  titleHi: string;
  typeEn: string;
  typeHi: string;
  introEn: string;
  introHi: string;
  sectionsEn: {
    heading: string;
    subheading?: string;
    paragraphs: string[];
  }[];
  sectionsHi: {
    heading: string;
    subheading?: string;
    paragraphs: string[];
  }[];
  // Specifically for compatibility kundli
  compatibility?: {
    overallScore: number;
    matchClassEn: string;
    matchClassHi: string;
    gunaScore: string;
    gunaScoreMax: string;
    params: GunaParam[];
  };
}

export const sampleReports: Record<string, SampleReport> = {
  basic: {
    titleEn: "Vedic Discover Yourself Report (Free Sample)",
    titleHi: "वैदिक स्वयं को खोजें रिपोर्ट (मुफ़्त नमूना)",
    typeEn: "Personality Overview",
    typeHi: "व्यक्तित्व अवलोकन",
    introEn: "Pranaam User, this is your free personality blueprint based on your planetary placements at birth. It offers a brief glimpse into your cosmic design.",
    introHi: "प्रणाम, यह आपके जन्म के समय ग्रहों की स्थिति के आधार पर आपका मुफ़्त व्यक्तित्व खाका है। यह आपके ब्रह्मांडीय स्वरूप की एक संक्षिप्त झलक प्रदान करता है।",
    sectionsEn: [
      {
        heading: "1. YOUR ASCENDANT: THE LIFE PATH",
        paragraphs: [
          "You are born with a Sagittarius (Dhanu) Ascendant, ruled by the benevolent Jupiter. Sagittarius is a dual fire sign, which represents wisdom, expansive vision, optimism, and an inherent thirst for knowledge.",
          "Your life is driven by a search for meaning. You are not satisfied with superficial answers; you seek a higher purpose in everything you do. This placement gives you a natural teaching ability and an inspirational charisma."
        ]
      },
      {
        heading: "2. THE ROBUST MOON: EMOTIONAL ANCHOR",
        paragraphs: [
          "Your Moon is positioned in Taurus (Vrishabha), which is the sign of its exaltation (highest strength). This is an incredibly powerful placement that gives you supreme mental resilience and emotional stability.",
          "While others panic during crises, your exalted Moon keeps you grounded, practical, and focused on solutions. You have a deep appreciation for beauty, nature, and material comforts. Your birth Nakshatra is Rohini, ruled by Prajapati (the Creator), blessing you with creative talents and magnetic charm."
        ]
      },
      {
        heading: "3. STRENGTHS & VULNERABILITIES GRID",
        paragraphs: [
          "Strengths: Unshakeable emotional calm, deep optimistic outlook, natural leadership, and high creative intelligence.",
          "Vulnerabilities: A tendency to take unnecessary financial risks due to over-optimism, occasional stubbornness in opinions, and difficulty finishing routine administrative tasks."
        ]
      },
      {
        heading: "4. THE COSMIC GOLDEN RULE FOR SUCCESS",
        paragraphs: [
          "Your ultimate success lies in aligning your professional efforts with a sense of higher learning or counsel. Do not chase money alone; chase purpose, and prosperity will naturally follow your footsteps. Meditate daily on your breath to balance your fire and earth energies."
        ]
      }
    ],
    sectionsHi: [
      {
        heading: "1. आपका लग्न: जीवन पथ",
        paragraphs: [
          "आपका जन्म धनु लग्न में हुआ है, जिसके स्वामी परोपकारी बृहस्पति हैं। धनु एक द्विस्वभाव अग्नि तत्व राशि है, जो ज्ञान, व्यापक दृष्टिकोण, आशावाद और सीखने की जन्मजात प्यास का प्रतिनिधित्व करती है।",
          "आपका जीवन अर्थ की खोज से प्रेरित है। आप सतही उत्तरों से संतुष्ट नहीं होते; आप जो कुछ भी करते हैं उसमें एक उच्च उद्देश्य की खोज करते हैं। यह स्थान आपको एक स्वाभाविक शिक्षण क्षमता और प्रेरणादायक आभा प्रदान करता है।"
        ]
      },
      {
        heading: "2. मजबूत चंद्रमा: भावनात्मक संबल",
        paragraphs: [
          "आपका चंद्रमा वृषभ राशि में स्थित है, जो इसके उच्च (अत्यधिक बलवान) होने की स्थिति है। यह एक अविश्वसनीय रूप से शक्तिशाली योग है जो आपको अत्यधिक मानसिक शक्ति और भावनात्मक स्थिरता प्रदान करता है।",
          "जब अन्य लोग संकट के समय घबरा जाते हैं, तो आपका उच्च का चंद्रमा आपको व्यावहारिक और समाधानों पर केंद्रित रखता है। आपके भीतर सौंदर्य, प्रकृति और भौतिक सुख-सुविधाओं के प्रति गहरा लगाव है। आपका जन्म नक्षत्र रोहिणी है, जिसके स्वामी प्रजापति (सृष्टिकर्ता) हैं, जो आपको रचनात्मक प्रतिभा और चुंबकीय आकर्षण का आशीर्वाद देते हैं।"
        ]
      },
      {
        heading: "3. ताकत और कमजोरियां",
        paragraphs: [
          "ताकत: अडिग भावनात्मक शांति, गहरा आशावादी दृष्टिकोण, स्वाभाविक नेतृत्व और उच्च रचनात्मक बुद्धिमत्ता।",
          "कमजोरियां: अत्यधिक आशावाद के कारण अनावश्यक वित्तीय जोखिम लेने की प्रवृत्ति, विचारों में कभी-कभी हठ, और दैनिक प्रशासनिक कार्यों को पूरा करने में कठिनाई।"
        ]
      },
      {
        heading: "4. सफलता का ब्रह्मांडीय स्वर्ण नियम",
        paragraphs: [
          "आपकी अंतिम सफलता अपने व्यावसायिक प्रयासों को उच्च शिक्षा या परामर्श के साथ संरेखित करने में निहित है। केवल धन के पीछे न भागें; उद्देश्य का पीछा करें, और समृद्धि स्वाभाविक रूप से आपके कदमों का अनुसरण करेगी। अपनी अग्नि और पृथ्वी ऊर्जा को संतुलित करने के लिए प्रतिदिन सांसों पर ध्यान लगाएं।"
        ]
      }
    ]
  },
  career: {
    titleEn: "Vedic Career & Wealth Blueprint (Premium Sample)",
    titleHi: "वैदिक करियर और धन ब्लूप्रिंट (प्रीमियम नमूना)",
    typeEn: "Career & Wealth Blueprint",
    typeHi: "करियर और धन ब्लूप्रिंट",
    introEn: "Pranaam User, this is a premium deep-dive analysis of your professional trajectory, wealth alignments, and timing of success based on your Vedic charts.",
    introHi: "प्रणाम, यह आपके वैदिक चार्ट के आधार पर आपके व्यावसायिक पथ, धन संरेखण और सफलता के सही समय का एक प्रीमियम गहन विश्लेषण है।",
    sectionsEn: [
      {
        heading: "1. EXECUTIVE SUMMARY: THE COSMIC PROFESSIONAL BLUEPRINT",
        paragraphs: [
          "Your birth chart shows a highly prominent 'High-Octane Professional Alignment'. You are born under the Sagittarius (Dhanu) Ascendant, with an Exalted Moon (emotional power and customer resonance) and an Exalted Mars in the 2nd house of accumulated wealth and executive authority.",
          "This indicates a destiny centered on leadership, decision-making, and financial success. You are built for strategic heights, not standard routine roles."
        ]
      },
      {
        heading: "2. THE CAREER ZENITH ANALYSIS",
        subheading: "THE 10TH HOUSE (KARMA BHAVA): THE VOCATION",
        paragraphs: [
          "Your 10th house falls in Virgo, ruled by Mercury. Mercury is placed in your 3rd house (Aquarius) alongside the Sun. This highlights that your professional peak is reached through technical precision, communications, strategic negotiations, or high-tech entrepreneurship.",
          "Mars is exalted in Capricorn in your 2nd house of wealth. This creates a powerful 'Dhana Yoga' (Wealth Alignment). You possess a commanding presence and have the 'Midas Touch' in managing resources or spearheading administrative changes."
        ]
      },
      {
        heading: "3. CURRENT DASHA & TIMING OF PEAK SUCCESS",
        paragraphs: [
          "You are currently undergoing the Jupiter Mahadasha (The Great Period of Jupiter). Jupiter is placed in your 7th house (Gemini), aspecting your Lagna. This is a period of massive expansion through professional partnerships, public image, and legal ventures.",
          "The period between 2026 and 2031 represents your 'Golden Window' where leadership roles or significant growth of your own business/consultancy will yield generational abundance."
        ]
      },
      {
        heading: "4. STRATEGIC PREDICTIONS",
        paragraphs: [
          "1. Mid-2026 Shift: A significant pivot into a highly lucrative industry or executive promotion is indicated, driven by a search for creative and decision-making freedom.",
          "2. Financial Peak: Exalted Mars and Venus in the house of speech and assets predict substantial wealth accumulation through real estate, assets, and premium advisory incentives.",
          "3. Global Connections: With the 10th lord in the 3rd house (travel and media) and Jupiter in the 7th, your success involves dealing with foreign clients or global enterprises."
        ]
      },
      {
        heading: "5. POTENTIAL CHALLENGES (THE SHADOW SIDE)",
        paragraphs: [
          "Communication Rigidity: With Mars exalted in the house of speech, you can sometimes be blunt, demanding, or overly critical. This can create secret friction in professional circles.",
          "Restlessness: Your Rohini Moon seeks constant sensory and material growth, which can occasionally lead to premature burnout. Balance ambition with daily silence."
        ]
      },
      {
        heading: "6. REMEDIAL MEASURES FOR PROFESSIONAL ACCELERATION",
        paragraphs: [
          "Primary Gemstone: Wear a high-quality Yellow Sapphire (Pukhraj) of approximately 5-7 carats in a gold ring on the index finger of your right hand on a Thursday morning.",
          "Astro-Ritual: Offer water to the Sun (Arghya) every morning to strengthen your connection to career luck (Dharma-Karma alignment).",
          "Mars Propitiation: On Tuesdays, donate red lentils or honey to balance the fiery energy of your exalted Mars, converting it into constructive leadership rather than conflict."
        ]
      }
    ],
    sectionsHi: [
      {
        heading: "1. मुख्य सारांश: व्यावसायिक ब्रह्मांडीय खाका",
        paragraphs: [
          "आपकी जन्म कुंडली एक अत्यंत विशिष्ट 'उच्च-तीव्रता वाले व्यावसायिक संरेखण' को दर्शाती है। आपका जन्म धनु लग्न में हुआ है, जिसमें वृषभ राशि में उच्च का चंद्रमा (भावनात्मक शक्ति और जनता से जुड़ाव) और संचित धन व प्रशासनिक अधिकार के द्वितीय भाव में मकर राशि का उच्च का मंगल स्थित है।",
          "यह नेतृत्व, निर्णय लेने की क्षमता और वित्तीय समृद्धि पर केंद्रित एक महान भाग्य को दर्शाता है। आप ऊंचे पदों के लिए बने हैं, न कि सामान्य कार्यों के लिए।"
        ]
      },
      {
        heading: "2. करियर और धन शिखर विश्लेषण",
        subheading: "दशम भाव (कर्म भाव): आजीविका",
        paragraphs: [
          "आपका दशम भाव कन्या राशि में है, जिसके स्वामी बुध हैं। बुध आपके तृतीय भाव (कुंभ राशि) में सूर्य के साथ विराजमान हैं। यह दर्शाता है कि आपका करियर संचार, तकनीकी कौशल, रणनीतिक बातचीत या उद्यमशीलता के माध्यम से शिखर पर पहुंचेगा।",
          "मंगल का मकर राशि में द्वितीय भाव में उच्च होना एक शक्तिशाली 'धन योग' बनाता है। आपके पास वित्तीय प्रबंधन, प्रशासनिक सुधार या किसी टीम का नेतृत्व करने में पारस पत्थर जैसी प्रतिभा है।"
        ]
      },
      {
        heading: "3. वर्तमान दशा और सफलता का सर्वोत्तम समय",
        paragraphs: [
          "आप वर्तमान में बृहस्पति की महादशा से गुजर रहे हैं। बृहस्पति आपके सप्तम भाव (मिथुन) में होकर लग्न को देख रहे हैं। यह साझेदारी, सार्वजनिक छवि और व्यावसायिक उपक्रमों के माध्यम से एक बड़े विस्तार का समय है।",
          "वर्ष 2026 से 2031 के बीच का समय आपकी 'सुनहरी खिड़की' है, जिसमें आपकी कंपनी का विस्तार या आपके परामर्श कार्य में असाधारण ऊंचाइयां और प्रचुरता सुनिश्चित होगी।"
        ]
      },
      {
        heading: "4. रणनीतिक भविष्यवाणियां",
        paragraphs: [
          "1. 2026 के मध्य में बदलाव: एक महत्वपूर्ण व्यावसायिक संवर्धन या अधिक आकर्षक उद्योग में बदलाव का संकेत है, जो निर्णय लेने की स्वतंत्रता से प्रेरित होगा।",
          "2. वित्तीय शिखर: द्वितीय भाव में उच्च के मंगल और शुक्र की स्थिति के कारण, संपत्ति, अचल संपत्ति और प्रीमियम सलाहकारी प्रोत्साहन के माध्यम से भारी धन संचय की भविष्यवाणी है।",
          "3. वैश्विक संबंध: तृतीय भाव में दशमेश और सप्तम भाव में बृहस्पति के होने से आपकी सफलता अंतरराष्ट्रीय ग्राहकों या वैश्विक उद्यमों के साथ काम करने से जुड़ी है।"
        ]
      },
      {
        heading: "5. संभावित चुनौतियाँ (नकारात्मक पक्ष)",
        paragraphs: [
          "वाणी में कठोरता: वाणी के भाव में उच्च का मंगल होने से आप कभी-कभी बातचीत में बहुत सीधे और आक्रामक हो सकते हैं। इससे व्यावसायिक हलकों में गुप्त शत्रु पैदा हो सकते हैं।",
          "बेचैनी: आपका रोहिणी चंद्रमा निरंतर भौतिक और रचनात्मक वृद्धि चाहता है, जिससे कभी-कभी मानसिक थकान हो सकती है। अपनी महत्वाकांक्षा के साथ मौन का संतुलन बनाएं।"
        ]
      },
      {
        heading: "6. व्यावसायिक सफलता के अचूक उपाय",
        paragraphs: [
          "मुख्य रत्न: गुरुवार की सुबह अपने दाहिने हाथ की तर्जनी उंगली में सोने की अंगूठी में लगभग 5-7 कैरेट का उच्च गुणवत्ता वाला पुखराज (Yellow Sapphire) धारण करें।",
          "दैनिक अनुष्ठान: प्रतिदिन सुबह सूर्य देव को जल (अर्घ्य) अर्पित करें। यह आपकी किस्मत और करियर के स्वामी के संबंध को मजबूत करता है।",
          "मंगल दान: मंगलवार के दिन लाल मसूर की दाल या शहद का दान करें। यह आपके उच्च के मंगल की तीव्र ऊर्जा को संतुलित कर इसे संघर्ष के बजाय रचनात्मक नेतृत्व में बदलता है।"
        ]
      }
    ]
  },
  marriage: {
    titleEn: "Vedic Relationship Blueprint (Premium Sample)",
    titleHi: "वैदिक रिलेशनशिप ब्लूप्रिंट (प्रीमियम नमूना)",
    typeEn: "Relationship Blueprint",
    typeHi: "रिलेशनशिप ब्लूप्रिंट",
    introEn: "Pranaam User, this report delivers a profound analysis of your relationship house, partner characteristics, communication style, and celestial advice for romantic harmony.",
    introHi: "प्रणाम, यह रिपोर्ट आपके विवाह भाव, जीवनसाथी के स्वभाव, संचार शैली और प्रेम संबंधों में मधुरता के लिए दिव्य उपायों का गहरा विश्लेषण प्रदान करती है।",
    sectionsEn: [
      {
        heading: "1. YOUR RELATIONSHIP STYLE: THE SEVENTH HOUSE ANALYSIS",
        paragraphs: [
          "In your birth chart, the 7th house (Kalatra Bhava) of marriage and partnerships falls in Gemini (Mithuna), ruled by Mercury. This suggests you seek an intellectually stimulating partner who values deep conversations, curiosity, and freedom.",
          "Your ideal relationship is built on mental connection. You need a partner who is also your best friend, someone with whom you can share ideas, laugh, and travel. A silent or stagnant relationship is highly challenging for your spirit."
        ]
      },
      {
        heading: "2. THE INFLUENCE OF VENUS (SHUKRA) - THE PLANET OF LOVE",
        paragraphs: [
          "Venus, the cosmic significator of love and harmony, is placed in your 5th house (Aries), aspected by Jupiter. This placement infuses your romance with playfulness, passion, and intense creative sparks.",
          "You love grand gestures and are extremely loyal and protective of your partner. However, Venus in Aries can make you slightly impatient in love. You want quick emotional resolution and can get restless if things are left ambiguous."
        ]
      },
      {
        heading: "3. UNION TIMING AND MARITAL FORECAST FOR 2026",
        paragraphs: [
          "With Jupiter transiting through your 7th house during 2026, the year brings major alignments of marital blessing and relationship resolution. If single, a major long-term union is predicted. If committed, misunderstandings will dissolve, replacing friction with profound mutual support."
        ]
      },
      {
        heading: "4. POTENTIAL RELATIONSHIP SHADOWS",
        paragraphs: [
          "Over-Analysis: With Mercury ruling your 7th house, you might over-analyze your partner's words or minor shifts in behavior, creating unnecessary mental anxiety.",
          "Fiery Disagreements: The combination of Mars influencing your Venus can cause sudden, intense debates. Practice emotional pausing during disagreements."
        ]
      },
      {
        heading: "5. RELATIONSHIP HARMONIZATION REMEDIES",
        paragraphs: [
          "Wear a Silver Ring with a high-clarity Opal or White Sapphire on your ring finger on a Friday morning to strengthen Venus's protective aura.",
          "Chant the 'Om Klim Krishnaya Namah' mantra 108 times on Fridays to attract and sustain romantic harmony and emotional sweetness.",
          "Perform joint charity on Fridays (like offering white sweets or milk to those in need) to establish shared positive karma."
        ]
      }
    ],
    sectionsHi: [
      {
        heading: "1. आपकी संबंध शैली: सप्तम भाव (विवाह भाव) का विश्लेषण",
        paragraphs: [
          "आपकी कुंडली में विवाह और साझेदारी का सप्तम भाव मिथुन राशि में आता है, जिसके स्वामी बुध हैं। यह दर्शाता है कि आप एक ऐसे जीवनसाथी की तलाश करते हैं जो बौद्धिक रूप से समृद्ध हो, गहरी बातचीत, जिज्ञासा और स्वतंत्रता को महत्व देता हो।",
          "आपका आदर्श संबंध मानसिक जुड़ाव पर आधारित होता है। आपको एक ऐसे साथी की आवश्यकता है जो आपका सबसे अच्छा दोस्त भी हो, जिसके साथ आप विचार साझा कर सकें, हंस सकें और घूम सकें। मौन या नीरस संबंध आपके स्वभाव के विपरीत है।"
        ]
      },
      {
        heading: "2. प्रेम के कारक शुक्र (Shukra) का प्रभाव",
        paragraphs: [
          "प्रेम और सद्भाव के ब्रह्मांडीय कारक शुक्र आपकी कुंडली के पंचम भाव (मेष राशि) में स्थित हैं, जिन पर बृहस्पति की दृष्टि है। यह स्थिति आपके प्रेम संबंधों को चंचलता, उत्साह और तीव्र रचनात्मकता से भर देती है।",
          "आप बड़े और प्यारे इशारों को पसंद करते हैं और अपने साथी के प्रति बेहद वफादार व सुरक्षात्मक रहते हैं। हालांकि, मेष राशि में शुक्र आपको प्यार में थोड़ा अधीर बना सकता है। आप त्वरित समाधान चाहते हैं और यदि बातें अस्पष्ट छोड़ दी जाएं तो बेचैन हो जाते हैं।"
        ]
      },
      {
        heading: "3. विवाह योग और 2026 संबंध भविष्यफल",
        paragraphs: [
          "2026 के दौरान आपके सप्तम भाव से बृहस्पति के गोचर के साथ, यह वर्ष विवाह के शुभ योग और प्रेम संबंधों में सुधार लाता है। यदि आप अविवाहित हैं, तो एक स्थायी संबंध बनने की प्रबल संभावना है। यदि आप पहले से ही प्रतिबद्ध हैं, तो गलतफहमियां दूर होंगी और आपसी सहयोग बढ़ेगा।"
        ]
      },
      {
        heading: "4. संबंधों में संभावित चुनौतियां",
        paragraphs: [
          "अति-विश्लेषण: आपके सप्तम भाव पर बुध का शासन होने के कारण, आप अपने साथी के शब्दों या व्यवहार में मामूली बदलावों का बहुत अधिक विश्लेषण कर सकते हैं, जिससे अनावश्यक मानसिक तनाव पैदा हो सकता है।",
          "तीव्र बहस: शुक्र पर मंगल का प्रभाव होने से कभी-कभी अचानक गरमागरम बहस हो सकती है। असहमतियों के दौरान शांत रहने और कुछ पल रुकने का अभ्यास करें।"
        ]
      },
      {
        heading: "5. मधुर संबंधों के लिए वैदिक उपाय",
        paragraphs: [
          "शुक्र के सुरक्षात्मक प्रभाव को मजबूत करने के लिए शुक्रवार की सुबह अनामिका उंगली में उच्च स्पष्टता वाला ओपल (Opal) या सफेद पुखराज (White Sapphire) चांदी की अंगूठी में धारण करें।",
          "प्रेम संबंधों में मधुरता और भावनात्मक गहराई बनाए रखने के लिए शुक्रवार को 'ॐ क्लीं कृष्णाय नमः' मंत्र का 108 बार जाप करें।",
          "सकारात्मक कर्म स्थापित करने के लिए शुक्रवार के दिन जरूरतमंदों को सफेद रंग की मिठाई या दूध का दान करें।"
        ]
      }
    ]
  },
  yearly: {
    titleEn: "Vedic 2026 Life Forecast (Premium Sample)",
    titleHi: "वैदिक 2026 लाइफ फोरकास्ट (प्रीमियम नमूना)",
    typeEn: "2026 Life Forecast",
    typeHi: "2026 लाइफ फोरकास्ट",
    introEn: "Pranaam User, this is a comprehensive, multi-dimensional forecast for the year 2026, analyzing your major transit shifts, quarterly milestones, and career-wealth-health trends.",
    introHi: "प्रणाम, यह वर्ष 2026 के लिए एक व्यापक, बहुआयामी भविष्यफल है, जो आपके प्रमुख गोचर परिवर्तनों, त्रैमासिक मील के पत्थरों और करियर-धन-स्वास्थ्य के रुझानों का विश्लेषण करता है।",
    sectionsEn: [
      {
        heading: "1. EXECUTIVE SUMMARY: THE OVERVIEW OF 2026",
        paragraphs: [
          "The year 2026 is a milestone year of consolidation, expansion, and structural changes. With Saturn transitioning into Pisces (Meena) and Jupiter entering Cancer (Karka) during the mid-year, the planetary winds are shifting in your favor.",
          "This is the year you break free from past limitations. Any stagnation experienced during 2024-2025 will give way to rapid acceleration, especially in your financial assets and social network."
        ]
      },
      {
        heading: "2. QUARTERLY MILESTONES: THE 2026 TIMELINE",
        paragraphs: [
          "Quarter 1 (Jan - Mar): Focus on inner learning, administrative preparation, and purging old projects. Avoid speculative short-term investments.",
          "Quarter 2 (Apr - Jun): Jupiter's transit triggers massive professional opportunities. A new designation or contract is highly likely. Communication is your superpower here.",
          "Quarter 3 (Jul - Sep): Mars transit in your 11th house of gains triggers major cash inflows. Real estate or long-delayed payments will settle in your favor.",
          "Quarter 4 (Oct - Dec): Spiritual alignment, foreign travel, and satisfying relationship milestones. A highly peaceful ending to an outstanding year."
        ]
      },
      {
        heading: "3. JUPITER & SATURN TRANSIT IMPACT",
        paragraphs: [
          "Jupiter's Transit: Jupiter enters Cancer, your 8th house, bringing immense spiritual depth, sudden inheritance or unearned wealth, and highly accurate intuitive insights.",
          "Saturn's Transit: Saturn continues its journey through Pisces, demanding structured discipline in your home environment and emotional boundaries. It ensures that your success is built on a solid foundation of real effort."
        ]
      },
      {
        heading: "4. CAREER, WEALTH & HEALTH ANALYSIS",
        paragraphs: [
          "Career & Wealth: High growth. You will expand your network and acquire multiple streams of income. October is particularly highly propitious.",
          "Health & Vigor: Average to Good. Be mindful of digestion and back posture during June-July due to Rahu's subtle influence. Daily walking is advised."
        ]
      },
      {
        heading: "5. YEARLY ASTRO-PRESERVATIONS & REMEDIES",
        paragraphs: [
          "Chant the 'Om Namo Bhagavate Vasudevaya' mantra 108 times daily to invoke peace and protective light.",
          "On Saturdays, light a mustard oil lamp (Diya) under a Peepal tree to appease Saturn and smoothen administrative progress.",
          "Every Thursday, feed green grass or yellow grams to cows or birds to maximize the expansive energy of Jupiter's transit."
        ]
      }
    ],
    sectionsHi: [
      {
        heading: "1. मुख्य सारांश: 2026 का विहंगम सिंहावलोकन",
        paragraphs: [
          "वर्ष 2026 आपके जीवन में सुदृढ़ीकरण, विस्तार और संरचनात्मक परिवर्तनों का एक महत्वपूर्ण वर्ष है। मध्य वर्ष के दौरान मीन राशि में शनि के गोचर और कर्क राशि में बृहस्पति के प्रवेश के साथ, ब्रह्मांडीय हवाएं आपके पक्ष में बहने लगेंगी।",
          "यह वह वर्ष है जब आप पुरानी सीमाओं से मुक्त होंगे। 2024-2025 के दौरान जो भी स्थिरता या रुकावट महसूस हुई थी, वह समाप्त होगी और आपके वित्तीय संसाधनों व सामाजिक दायरे में तेजी से वृद्धि होगी।"
        ]
      },
      {
        heading: "2. त्रैमासिक मील के पत्थर: 2026 की समयरेखा",
        paragraphs: [
          "प्रथम तिमाही (जनवरी - मार्च): आंतरिक शिक्षण, प्रशासनिक तैयारी और पुराने अधूरे कार्यों को पूरा करने पर ध्यान दें। अल्पकालिक सट्टेबाजी से बचें।",
          "द्वितीय तिमाही (अप्रैल - जून): बृहस्पति का गोचर विशाल व्यावसायिक अवसर पैदा करता है। एक नया पद या अनुबंध प्राप्त होने की प्रबल संभावना है।",
          "तृतीय तिमाही (जुलाई - सितंबर): लाभ भाव में मंगल का गोचर बड़े धन प्रवाह को ट्रिगर करता है। लंबे समय से रुका हुआ पैसा आपके पक्ष में आएगा।",
          "चतुर्थ तिमाही (अक्टूबर - दिसंबर): आध्यात्मिक संरेखण, विदेश यात्रा और संबंधों में मधुरता। एक उत्कृष्ट वर्ष का सुखद अंत।"
        ]
      },
      {
        heading: "3. बृहस्पति और शनि गोचर का गहरा प्रभाव",
        paragraphs: [
          "बृहस्पति गोचर: बृहस्पति कर्क राशि में प्रवेश करेंगे, जिससे आपके जीवन में आध्यात्मिक गहराई, अचानक धन लाभ और अत्यधिक सटीक अंतर्ज्ञान की प्राप्ति होगी।",
          "शनि गोचर: शनि मीन राशि में अपनी यात्रा जारी रखेंगे, जो आपके गृह वातावरण और भावनात्मक सीमाओं में अनुशासित आचरण की मांग करते हैं। यह सुनिश्चित करता है कि आपकी सफलता वास्तविक प्रयास की ठोस नींव पर बनी हो।"
        ]
      },
      {
        heading: "4. करियर, धन और स्वास्थ्य का रुझान",
        paragraphs: [
          "करियर और धन: उच्च विकास। आप अपने नेटवर्क का विस्तार करेंगे और आय के कई नए स्रोत अर्जित करेंगे। अक्टूबर का महीना विशेष रूप से शुभ है।",
          "स्वास्थ्य: सामान्य से बेहतर। राहु के सूक्ष्म प्रभाव के कारण जून-जुलाई के दौरान पाचन क्रिया और पीठ के आसन का ध्यान रखें। प्रतिदिन सुबह टहलने की सलाह दी जाती है।"
        ]
      },
      {
        heading: "5. वर्ष 2026 के लिए ज्योतिषीय उपाय",
        paragraphs: [
          "शांति और सुरक्षात्मक प्रकाश के लिए प्रतिदिन 108 बार 'ॐ नमो भगवते वासुदेवाय' मंत्र का जाप करें।",
          "शनिवार के दिन पीपल के पेड़ के नीचे सरसों के तेल का दीपक जलाएं ताकि शनि देव प्रसन्न हों और प्रशासनिक बाधाएं दूर हों।",
          "बृहस्पति के शुभ गोचर के लाभों को अधिकतम करने के लिए हर गुरुवार को गायों या पक्षियों को भीगा हुआ चना और गुड़ खिलाएं।"
        ]
      }
    ]
  },
  match: {
    titleEn: "Vedic Compatibility Kundli Report (Premium Sample)",
    titleHi: "वैदिक अनुकूलता कुंडली रिपोर्ट (प्रीमियम नमूना)",
    typeEn: "Compatibility Analysis (Matchmaking)",
    typeHi: "अनुकूलता विश्लेषण (कुंडली मिलान)",
    introEn: "Pranaam Users, this is an advanced Vedic Astakoota Kundli matching report. It analyzes your birth details across 36 parameters (Gunas) for a lasting and harmonious union.",
    introHi: "प्रणाम, यह एक उन्नत वैदिक अष्टकूट कुंडली मिलान रिपोर्ट है। यह एक स्थायी और सामंजस्यपूर्ण विवाह के लिए 36 पैमानों (गुणों) के आधार पर आपके जन्म विवरणों का गहराई से विश्लेषण करती है।",
    sectionsEn: [
      {
        heading: "1. VEDIC UNION SUMMARY: THE ASTAKOOTA VERDICT",
        paragraphs: [
          "In Vedic astrology, relationship longevity and soul sync are evaluated using the Astakoota system, which scores compatibility out of 36 Gunas.",
          "Your combined birth details reveal a score of 29.5 out of 36 Gunas. This is considered an 'Uttam' (Outstanding) alignment for marriage. It indicates exceptional emotional harmony, mutual support, and spiritual synergy. However, a specific Nadi Dosha is identified, requiring standard remedial care."
        ]
      },
      {
        heading: "2. ASTROLOGICAL PARAMETERS EXPLANATION",
        paragraphs: [
          "Mental & Ego Harmony (Varna/Vashya): Excellent. You both share a deep psychological understanding. There is no ego friction; instead, you naturally respect each other's boundaries.",
          "Emotional & Subconscious Union (Yoni/Bhakoot/Maitri): Outstanding. Your emotional wavelengths are perfectly attuned. You laugh together, share deep confidences, and enjoy a vibrant friendship.",
          "Genetic & Vitality Sync (Nadi/Gana): Challenging. While your Gana is perfectly aligned, the Nadi scores 0 due to shared Adi Nadi, indicating a Nadi Dosha. This can sometimes cause mild health or child-planning delays if not addressed with Vedic remedies. Do not worry; simple remedies neutralize this entirely."
        ]
      },
      {
        heading: "3. CRITICAL REMEDIES FOR NADI DOSHA NEUTRALIZATION",
        paragraphs: [
          "Perform a simple Nadi Dosha Nivaran Puja at a Shiva temple. Worshiping Lord Shiva together dissolved any genetic or physiological friction.",
          "Donate gold, a cow, or grains on a shared auspicious day (like a full moon day) to balance the bio-energies of your bodies.",
          "Chant the Maha Mrityunjaya Mantra 108 times daily to invite unshakeable health, longevity, and peaceful vigor into your union."
        ]
      }
    ],
    sectionsHi: [
      {
        heading: "1. वैदिक मिलान सारांश: अष्टकूट निर्णय",
        paragraphs: [
          "वैदिक ज्योतिष में, संबंधों की दीर्घायु और आपसी तालमेल का मूल्यांकन अष्टकूट प्रणाली का उपयोग करके किया जाता है, जो 36 गुणों में से अनुकूलता स्कोर प्रदान करती है।",
          "आपकी कुंडली का मिलान 36 में से 29.5 गुण दर्शाता है। इसे विवाह के लिए एक 'उत्तम' संरेखण माना जाता है। यह असाधारण भावनात्मक सामंजस्य, आपसी सहयोग और आध्यात्मिक तालमेल को दर्शाता है। हालांकि, एक विशिष्ट नाड़ी दोष की पहचान की गई है, जिसके लिए सामान्य उपचारात्मक देखभाल की आवश्यकता है।"
        ]
      },
      {
        heading: "2. ज्योतिषीय पैमानों का विस्तृत विवरण",
        paragraphs: [
          "मानसिक और अहंकार सामंजस्य (वर्ण/वश्य): उत्कृष्ट। आप दोनों के बीच गहरी मनोवैज्ञानिक समझ है। कोई अहंकार टकराव नहीं है; इसके बजाय, आप स्वाभाविक रूप से एक-दूसरे की सीमाओं का सम्मान करते हैं।",
          "भावनात्मक और अवचेतन मिलन (योनि/भकूट/मैत्री): असाधारण। आपकी भावनात्मक तरंगें पूरी तरह से मेल खाती हैं। आप साथ हंसते हैं, गहरे राज साझा करते हैं, और एक जीवंत दोस्ती का आनंद लेते हैं।",
          "जैविक और जीवन शक्ति संरेखण (नाड़ी/गण): चुनौतीपूर्ण। हालांकि आपका गण पूरी तरह से अनुकूल है, लेकिन समान आदि नाड़ी होने के कारण नाड़ी स्कोर 0 है, जो एक नाड़ी दोष का संकेत देता है। यदि वैदिक उपायों से इसका समाधान नहीं किया गया, तो यह कभी-कभी स्वास्थ्य या संतान योजना में देरी का कारण बन सकता है। चिंता न करें; सरल उपाय इसे पूरी तरह से समाप्त कर देते हैं।"
        ]
      },
      {
        heading: "3. नाड़ी दोष शांति के अचूक वैदिक उपाय",
        paragraphs: [
          "किसी शिव मंदिर में एक साधारण नाड़ी दोष निवारण पूजा करें। भगवान शिव की एक साथ पूजा करने से शरीरिक व जैविक बाधाएं समाप्त हो जाती हैं।",
          "दोनों मिलकर किसी शुभ दिन (जैसे पूर्णिमा) पर स्वर्ण, गाय या अनाज का दान करें ताकि शरीर की जैविक ऊर्जा संतुलित हो सके।",
          "अपने वैवाहिक जीवन में अटूट स्वास्थ्य, दीर्घायु और शांतिपूर्ण जीवन शक्ति का आह्वान करने के लिए प्रतिदिन 108 बार महामृत्युंजय मंत्र का जाप करें।"
        ]
      }
    ],
    compatibility: {
      overallScore: 82,
      matchClassEn: "HIGH HARMONY",
      matchClassHi: "अति अनुकूल",
      gunaScore: "29.5",
      gunaScoreMax: "36",
      params: [
        {
          label: "Mental Match (Varna)",
          labelHi: "मानसिक मिलान (वर्ण)",
          value: 1,
          max: 1,
          percent: 100,
          descEn: "Calculates intellectual synchronization and mental outlook.",
          descHi: "बौद्धिक संरेखण और मानसिक दृष्टिकोण की गणना करता है।"
        },
        {
          label: "Attraction (Vashya)",
          labelHi: "आपसी आकर्षण (वश्य)",
          value: 2,
          max: 2,
          percent: 100,
          descEn: "Measures mutual attraction and dominance balances.",
          descHi: "पारस्परिक आकर्षण और वर्चस्व संतुलन को मापता है।"
        },
        {
          label: "Destiny (Tara)",
          labelHi: "भाग्य संरेखण (तारा)",
          value: 1.5,
          max: 3,
          percent: 50,
          descEn: "Determines health, lifespan, and collective fortune.",
          descHi: "स्वास्थ्य, जीवनकाल और सामूहिक भाग्य का निर्धारण करता है।"
        },
        {
          label: "Physical Sync (Yoni)",
          labelHi: "शारीरिक अनुकूलता (योनि)",
          value: 3,
          max: 4,
          percent: 75,
          descEn: "Analyzes subconscious intimacy, passion, and biology.",
          descHi: "अवचेतन अंतरंगता, जुनून और जीवविज्ञान का विश्लेषण करता है।"
        },
        {
          label: "Friendship (Maitri)",
          labelHi: "मैत्री भाव (ग्रह मैत्री)",
          value: 4,
          max: 5,
          percent: 80,
          descEn: "Evaluates friendship, conversation, and mutual humor.",
          descHi: "दोस्ती, बातचीत और आपसी हास्य का मूल्यांकन करता है।"
        },
        {
          label: "Temperament (Gana)",
          labelHi: "स्वभाव सामंजस्य (गण)",
          value: 6,
          max: 6,
          percent: 100,
          descEn: "Tracks psychological temperament and ego levels.",
          descHi: "मनोवैज्ञानिक स्वभाव और अहंकार के स्तर को ट्रैक करता है।"
        },
        {
          label: "Emotional Sync (Bhakoot)",
          labelHi: "भावनात्मक तालमेल (भकूट)",
          value: 7,
          max: 7,
          percent: 100,
          descEn: "Determines emotional resonance, love, and growth.",
          descHi: "भावनात्मक अनुनाद, प्रेम और समृद्धि का निर्धारण करता है।"
        },
        {
          label: "Genetics / Health (Nadi)",
          labelHi: "अनुवांशिकी व स्वास्थ्य (नाड़ी)",
          value: 0,
          max: 8,
          percent: 0,
          descEn: "Ensures physiological harmony, hereditary genetics, and vigor.",
          descHi: "शारीरिक सद्भाव, वंशानुगत अनुवांशिकी और जीवन शक्ति सुनिश्चित करता है।"
        }
      ]
    }
  }
};
