/**
 * Business and people details shown on the site.
 *
 * Fill these in with REAL details. Anything left empty is simply not shown;
 * never put placeholder or invented names, addresses or numbers here.
 * Visible business details and a named, real person behind the method are
 * among the strongest trust signals for an astrology service in India.
 */
export const siteConfig = {
  /** Registered business name, e.g. "XYZ Technologies Pvt. Ltd." */
  legalName: '',
  /** City / registered address line shown in the footer. */
  address: '',
  /** Support email customers can write to. */
  supportEmail: '',
  /** Support phone or WhatsApp number, with country code, e.g. "+91 98xxxxxxxx". */
  supportPhone: '',
  /** GSTIN, if registered. */
  gstin: '',
  /**
   * A real astrologer who reviews the interpretation rules. Leave empty if there
   * is none; do not invent one.
   */
  astrologer: {
    name: '',
    /** One line, e.g. "Jyotish Acharya, 15 years of practice in Jaipur". */
    credentials: '',
    /** Optional path to a real photo in /public, e.g. "/team/astrologer.jpg". */
    photo: '',
  },
};

/** Factual description of how charts are calculated (keep in sync with src/lib/astrology). */
export const methodNote = {
  en: 'Planet positions are calculated with the astronomy-engine ephemeris, converted to sidereal using Lahiri Ayanamsa, with whole-sign houses and Vimshottari Dasha. The written interpretation is produced with AI from these calculated factors, following classical Parashari rules.',
  hi: 'ग्रहों की स्थिति astronomy-engine एफ़ेमेरिस से गणना कर लाहिड़ी अयनांश द्वारा निरयन में बदली जाती है, भाव पूर्ण-राशि पद्धति से और दशा विंशोत्तरी से। लिखित व्याख्या इन्हीं गणनाओं से, शास्त्रीय पाराशरी नियमों के अनुसार, AI की मदद से तैयार होती है।',
};
