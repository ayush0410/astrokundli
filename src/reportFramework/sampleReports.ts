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
import { getForecastYear } from '../lib/forecastYear';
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
    titleEn: `${getForecastYear()} Life Forecast`,
    titleHi: `${getForecastYear()} वार्षिक जीवन पूर्वानुमान`,
    subtitleEn: 'Quarter-by-quarter transit roadmap, dasha timeline, career & relationship transitions',
    subtitleHi: 'त्रैमासिक गोचर रोडमैप, दशा समय-चक्र, करियर और संबंध परिवर्तन',
    pagesCount: 12,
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
    subtitleEn: '36-Guna Ashtakoota Milan, Manglik balance, dual dasha synergy & 12-page holistic harmony',
    subtitleHi: '36-गुण अष्टकूट मिलान, मांगलिक संतुलन, द्वैत दशा तालमेल और 12-पृष्ठीय समग्र सामंजस्य',
    pagesCount: 12,
    planId: 'match'
  }
};

function injectSampleEnhancements(html: string, isHindi: boolean): string {
  const watermarkText = isHindi ? 'SAMPLE REPORT • नमूना' : 'SAMPLE REPORT';
  const enhancements = `
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=3.0, user-scalable=yes">
    <style id="sample-responsive-styles">
      html, body {
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        background-color: #1e1e24;
      }
      body.report-body {
        padding: 10px 0 !important;
        margin: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
      }
      .report-paper {
        position: relative !important;
        transform-origin: top center;
        transition: transform 0.15s ease-out;
      }
      .report-paper::after {
        content: "${watermarkText}";
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) rotate(-32deg);
        font-family: 'Cinzel', 'Noto Sans Devanagari', 'Plus Jakarta Sans', serif, sans-serif;
        font-size: 54pt;
        font-weight: 900;
        color: rgba(180, 83, 9, 0.055);
        letter-spacing: 0.16em;
        text-transform: uppercase;
        pointer-events: none;
        z-index: 9999;
        white-space: nowrap;
        user-select: none;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
    </style>
    <script>
      (function() {
        var currentManualZoom = 0; // 0 means auto-fit
        function applyScale() {
          var screenWidth = window.innerWidth;
          var paperWidth = 794; // approx A4 width in px (210mm)
          var papers = document.querySelectorAll('.report-paper');
          if (!papers.length) return;
          
          var scale = 1;
          if (currentManualZoom > 0) {
            scale = currentManualZoom;
          } else if (screenWidth < 820) {
            scale = Math.max(0.38, (screenWidth - 20) / paperWidth);
          }

          papers.forEach(function(p) {
            if (scale !== 1) {
              p.style.transform = 'scale(' + scale + ')';
              p.style.transformOrigin = 'top center';
              var fullH = p.offsetHeight || 1123;
              var diff = Math.round(fullH * (1 - scale));
              p.style.marginBottom = '-' + (diff - 16) + 'px';
            } else {
              p.style.transform = 'none';
              p.style.marginBottom = '20px';
            }
          });
        }

        window.addEventListener('resize', applyScale);
        window.addEventListener('DOMContentLoaded', applyScale);
        window.addEventListener('load', applyScale);
        setTimeout(applyScale, 50);
        setTimeout(applyScale, 200);
        setTimeout(applyScale, 600);

        window.addEventListener('message', function(ev) {
          if (ev.data && ev.data.type === 'SET_SAMPLE_ZOOM') {
            currentManualZoom = Number(ev.data.zoom) || 0;
            applyScale();
          }
        });
      })();
    </script>
  `;

  if (html.includes('</head>')) {
    return html.replace('</head>', `${enhancements}\n</head>`);
  }
  return `${enhancements}\n${html}`;
}

/**
 * Generate authoritative sample report HTML using the exact production report generator.
 *
 * @param planId 'basic' | 'yearly' | 'career' | 'marriage' | 'match'
 * @param isHindi boolean
 * @returns Complete print-ready HTML document string
 */
export function generateSampleReportHTML(planId: string, isHindi: boolean = false): string {
  const normalizedPlan = (planId || 'basic').toLowerCase().trim();
  let rawHtml: string;

  switch (normalizedPlan) {
    case 'basic':
      rawHtml = generateCompleteBasicReportHTML({
        name: DUMMY_PERSON_A.name,
        seekerName: DUMMY_PERSON_A.name,
        dob: DUMMY_PERSON_A.dob,
        tob: DUMMY_PERSON_A.tob,
        pob: DUMMY_PERSON_A.pob,
        birthPlace: DUMMY_PERSON_A.pob,
        isHindi,
        orderId: isHindi ? 'SAMPLE-BASIC-HI-1008' : 'SAMPLE-BASIC-EN-1008'
      });
      break;

    case 'yearly':
      rawHtml = generateCompleteYearlyForecastReportHTML({
        name: DUMMY_PERSON_A.name,
        seekerName: DUMMY_PERSON_A.name,
        dob: DUMMY_PERSON_A.dob,
        tob: DUMMY_PERSON_A.tob,
        pob: DUMMY_PERSON_A.pob,
        birthPlace: DUMMY_PERSON_A.pob,
        forecastYear: getForecastYear(),
        isHindi,
        orderId: isHindi ? `SAMPLE-YEARLY-HI-${getForecastYear()}` : `SAMPLE-YEARLY-EN-${getForecastYear()}`
      });
      break;

    case 'career':
      rawHtml = generateCompleteCareerReportHTML({
        name: DUMMY_PERSON_A.name,
        seekerName: DUMMY_PERSON_A.name,
        dob: DUMMY_PERSON_A.dob,
        tob: DUMMY_PERSON_A.tob,
        pob: DUMMY_PERSON_A.pob,
        birthPlace: DUMMY_PERSON_A.pob,
        isHindi,
        orderId: isHindi ? 'SAMPLE-CAREER-HI-1001' : 'SAMPLE-CAREER-EN-1001'
      });
      break;

    case 'marriage':
      rawHtml = generateCompleteRelationshipReportHTML({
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
      break;

    case 'match':
    case 'compatibility':
      rawHtml = generateCompleteCompatibilityReportHTML({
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
      break;

    default:
      rawHtml = generateCompleteBasicReportHTML({
        name: DUMMY_PERSON_A.name,
        seekerName: DUMMY_PERSON_A.name,
        dob: DUMMY_PERSON_A.dob,
        tob: DUMMY_PERSON_A.tob,
        pob: DUMMY_PERSON_A.pob,
        birthPlace: DUMMY_PERSON_A.pob,
        isHindi,
        orderId: isHindi ? 'SAMPLE-BASIC-HI-1008' : 'SAMPLE-BASIC-EN-1008'
      });
      break;
  }

  return injectSampleEnhancements(rawHtml, isHindi);
}
