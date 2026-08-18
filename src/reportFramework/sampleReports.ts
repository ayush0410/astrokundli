/**
 * Production Sample Report Generator System (Stage 12)
 *
 * CRITICAL ARCHITECTURE RULE:
 * Production report generators are the SINGLE SOURCE OF TRUTH.
 * Sample reports NEVER use separate sample templates or hardcoded astrology facts.
 * They pass deterministic dummy customer data directly into production generators.
 *
 * PRIVACY & DEMO IDENTITIES ONLY:
 * Person A: Rahul Sharma (1990-03-04 03:10 IST, Bangalore, Karnataka, India)
 * Person B: Shelly Agarwal (1989-06-10 10:00 IST, Mumbai, Maharashtra, India)
 */

import { generateCompleteBasicReportHTML } from './generators/generateBasicReport';
import { generateCompleteYearlyForecastReportHTML } from './generators/generateYearlyForecastReport';
import { generateCompleteCareerReportHTML } from './generators/generateCareerReport';
import { generateCompleteRelationshipReportHTML } from './generators/generateRelationshipReport';
import { generateCompleteCompatibilityReportHTML } from './generators/generateCompatibilityReport';

export const DUMMY_PERSON_A = {
  name: 'Rahul Sharma',
  dob: '1990-03-04',
  tob: '03:10',
  pob: 'Bangalore, Karnataka, India',
  gender: 'Male'
} as const;

export const DUMMY_PERSON_B = {
  name: 'Shelly Agarwal',
  dob: '1989-06-10',
  tob: '10:00',
  pob: 'Mumbai, Maharashtra, India',
  gender: 'Female'
} as const;

export type SamplePlanId = 'basic' | 'yearly' | 'career' | 'marriage' | 'match';

export interface SampleReportMetadata {
  id: SamplePlanId;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  pagesCount: number;
  planId: string;
}

export const SAMPLE_REPORTS_METADATA: Record<SamplePlanId, SampleReportMetadata> = {
  basic: {
    id: 'basic',
    titleEn: 'Discover Yourself — Basic Kundli Report',
    titleHi: 'स्वयं को खोजें — बेसिक वैदिक कुंडली',
    subtitleEn: 'Fundamental Vedic planetary placements, ascendant, moon sign, nakshatra & core traits',
    subtitleHi: 'मौलिक वैदिक ग्रह स्थिति, लग्न, चंद्र राशि, नक्षत्र एवं मुख्य विशेषताएं',
    pagesCount: 6,
    planId: 'basic'
  },
  yearly: {
    id: 'yearly',
    titleEn: '2026 Yearly Life Forecast Blueprint',
    titleHi: '2026 वार्षिक जीवन पूर्वानुमान ब्लूप्रिंट',
    subtitleEn: 'Quarter-by-quarter transit roadmap, dasha timeline, career & relationship transitions',
    subtitleHi: 'त्रैमासिक गोचर रोडमैप, दशा समय-चक्र, करियर और संबंध परिवर्तन',
    pagesCount: 11,
    planId: 'yearly'
  },
  career: {
    id: 'career',
    titleEn: 'Career & Wealth Blueprint',
    titleHi: 'करियर एवं धन सफलता ब्लूप्रिंट',
    subtitleEn: '10th house karmasthana, wealth yoga matrix, leadership potential & growth windows',
    subtitleHi: 'दशम भाव कर्मस्थान, धन योग मैट्रिक्स, नेतृत्व क्षमता और विकास काल',
    pagesCount: 11,
    planId: 'career'
  },
  marriage: {
    id: 'marriage',
    titleEn: 'Relationship & Marriage Blueprint',
    titleHi: 'वैवाहिक एवं संबंध परामर्श ब्लूप्रिंट',
    subtitleEn: '7th house vivaha bhava, Venus & Mars dynamics, partner archetypes & auspicious timing',
    subtitleHi: 'सप्तम भाव विवाह भाव, शुक्र व मंगल गतिकी, जीवनसाथी स्वरूप और शुभ मुहूर्त',
    pagesCount: 11,
    planId: 'marriage'
  },
  match: {
    id: 'match',
    titleEn: 'Vedic Compatibility & Matchmaking Blueprint',
    titleHi: 'वैदिक कुंडली मिलान एवं अनुकूलता ब्लूप्रिंट',
    subtitleEn: '36-Guna Ashtakoota Milan, Manglik balance, dual dasha synergy & 11-page holistic harmony',
    subtitleHi: '36-गुण अष्टकूट मिलान, मांगलिक संतुलन, द्वैत दशा तालमेल और 11-पृष्ठीय समग्र सामंजस्य',
    pagesCount: 11,
    planId: 'match'
  }
};

/**
 * Generate authoritative sample report HTML using the exact production report generator.
 *
 * @param planId 'basic' | 'yearly' | 'career' | 'marriage' | 'match'
 * @param isHindi boolean
 * @returns Complete print-ready HTML document string
 */
export function generateSampleReportHTML(planId: string, isHindi: boolean = false): string {
  const normalizedPlan = (planId || 'basic').toLowerCase().trim();

  switch (normalizedPlan) {
    case 'basic':
      return generateCompleteBasicReportHTML({
        name: DUMMY_PERSON_A.name,
        seekerName: DUMMY_PERSON_A.name,
        dob: DUMMY_PERSON_A.dob,
        tob: DUMMY_PERSON_A.tob,
        pob: DUMMY_PERSON_A.pob,
        birthPlace: DUMMY_PERSON_A.pob,
        isHindi,
        orderId: isHindi ? 'SAMPLE-BASIC-HI-1008' : 'SAMPLE-BASIC-EN-1008'
      });

    case 'yearly':
      return generateCompleteYearlyForecastReportHTML({
        name: DUMMY_PERSON_A.name,
        seekerName: DUMMY_PERSON_A.name,
        dob: DUMMY_PERSON_A.dob,
        tob: DUMMY_PERSON_A.tob,
        pob: DUMMY_PERSON_A.pob,
        birthPlace: DUMMY_PERSON_A.pob,
        forecastYear: 2026,
        isHindi,
        orderId: isHindi ? 'SAMPLE-YEARLY-HI-2026' : 'SAMPLE-YEARLY-EN-2026'
      });

    case 'career':
      return generateCompleteCareerReportHTML({
        name: DUMMY_PERSON_A.name,
        seekerName: DUMMY_PERSON_A.name,
        dob: DUMMY_PERSON_A.dob,
        tob: DUMMY_PERSON_A.tob,
        pob: DUMMY_PERSON_A.pob,
        birthPlace: DUMMY_PERSON_A.pob,
        isHindi,
        orderId: isHindi ? 'SAMPLE-CAREER-HI-1001' : 'SAMPLE-CAREER-EN-1001'
      });

    case 'marriage':
      return generateCompleteRelationshipReportHTML({
        name: DUMMY_PERSON_A.name,
        seekerName: DUMMY_PERSON_A.name,
        dob: DUMMY_PERSON_A.dob,
        tob: DUMMY_PERSON_A.tob,
        pob: DUMMY_PERSON_A.pob,
        birthPlace: DUMMY_PERSON_A.pob,
        relationshipStatus: 'single',
        isHindi,
        orderId: isHindi ? 'SAMPLE-MARRIAGE-HI-1001' : 'SAMPLE-MARRIAGE-EN-1001'
      });

    case 'match':
    case 'compatibility':
      return generateCompleteCompatibilityReportHTML({
        name: DUMMY_PERSON_A.name,
        seekerName: DUMMY_PERSON_A.name,
        dob: DUMMY_PERSON_A.dob,
        tob: DUMMY_PERSON_A.tob,
        pob: DUMMY_PERSON_A.pob,
        birthPlace: DUMMY_PERSON_A.pob,
        partnerName: DUMMY_PERSON_B.name,
        partnerDob: DUMMY_PERSON_B.dob,
        partnerTob: DUMMY_PERSON_B.tob,
        partnerBirthPlace: DUMMY_PERSON_B.pob,
        isHindi,
        orderId: isHindi ? 'SAMPLE-MATCH-HI-1001' : 'SAMPLE-MATCH-EN-1001'
      });

    default:
      return generateCompleteBasicReportHTML({
        name: DUMMY_PERSON_A.name,
        seekerName: DUMMY_PERSON_A.name,
        dob: DUMMY_PERSON_A.dob,
        tob: DUMMY_PERSON_A.tob,
        pob: DUMMY_PERSON_A.pob,
        birthPlace: DUMMY_PERSON_A.pob,
        isHindi,
        orderId: isHindi ? 'SAMPLE-BASIC-HI-1008' : 'SAMPLE-BASIC-EN-1008'
      });
  }
}
