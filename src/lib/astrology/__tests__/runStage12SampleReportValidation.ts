/**
 * STAGE 12 — Sample Report Synchronization & Production Parity Audit
 *
 * Validates that all 10 sample reports (5 families x 2 languages) are:
 * 1. Generated strictly using the production report generators (Single Source of Truth)
 * 2. Driven purely by calculated AstrologyFactSheet data for Rahul Sharma & Shelly Agarwal
 * 3. 100% free of old personal test identities (Ayush Mawandia, Monika Mawandia)
 * 4. 100% compliant with safety guidelines (no fatalistic guarantees, no fake percentages, no stars)
 * 5. Full print-ready HTML/SVG document structure with valid page budgets
 */

import assert from 'assert';
import {
  DUMMY_PERSON_A,
  DUMMY_PERSON_B,
  generateSampleReportHTML,
  SAMPLE_REPORTS_METADATA,
  SamplePlanId
} from '../../../reportFramework/sampleReports';
import { calculateAstrologyFactSheetSafe } from '../index';

console.log('===============================================================');
console.log('STAGE 12: SAMPLE REPORT SYNCHRONIZATION AUDIT');
console.log('===============================================================\n');

let totalTests = 0;
let passedTests = 0;

function check(desc: string, condition: boolean, failDetail?: string) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${desc}`);
  } else {
    console.error(`  ✗ FAIL: ${desc} ${failDetail ? `(${failDetail})` : ''}`);
    throw new Error(`Assertion failed: ${desc}`);
  }
}

// -------------------------------------------------------------
// 1. DUMMY DATA INTEGRITY & PRIVACY AUDIT
// -------------------------------------------------------------
console.log('--- 1. DUMMY DATA INTEGRITY & PRIVACY AUDIT ---');

check("Dummy Person A name is strictly 'Rahul Sharma'", DUMMY_PERSON_A.name === 'Rahul Sharma');
check("Dummy Person A DOB is '1990-03-04'", DUMMY_PERSON_A.dob === '1990-03-04');
check("Dummy Person A TOB is '03:10'", DUMMY_PERSON_A.tob === '03:10');
check("Dummy Person A POB is 'Bangalore, Karnataka, India'", DUMMY_PERSON_A.pob === 'Bangalore, Karnataka, India');

check("Dummy Person B name is strictly 'Shelly Agarwal'", DUMMY_PERSON_B.name === 'Shelly Agarwal');
check("Dummy Person B DOB is '1989-06-10'", DUMMY_PERSON_B.dob === '1989-06-10');
check("Dummy Person B TOB is '10:00'", DUMMY_PERSON_B.tob === '10:00');
check("Dummy Person B POB is 'Mumbai, Maharashtra, India'", DUMMY_PERSON_B.pob === 'Mumbai, Maharashtra, India');

// Compute astrological facts for verification
const resultA = calculateAstrologyFactSheetSafe({
  name: DUMMY_PERSON_A.name,
  dob: DUMMY_PERSON_A.dob,
  tob: DUMMY_PERSON_A.tob,
  pob: DUMMY_PERSON_A.pob
});

const resultB = calculateAstrologyFactSheetSafe({
  name: DUMMY_PERSON_B.name,
  dob: DUMMY_PERSON_B.dob,
  tob: DUMMY_PERSON_B.tob,
  pob: DUMMY_PERSON_B.pob
});

check("Astronomical FactSheet calculated for Rahul Sharma (Person A)", resultA.success === true && !!resultA.factSheet);
check("Astronomical FactSheet calculated for Shelly Agarwal (Person B)", resultB.success === true && !!resultB.factSheet);

const factSheetA = resultA.success ? resultA.factSheet : null!;
const factSheetB = resultB.success ? resultB.factSheet : null!;

// -------------------------------------------------------------
// 2. GENERATION OF ALL 10 SAMPLE REPORTS
// -------------------------------------------------------------
console.log('\n--- 2. GENERATION OF ALL 10 SAMPLE OUTPUTS ---');

const plans: SamplePlanId[] = ['basic', 'yearly', 'career', 'marriage', 'match'];

interface GeneratedSample {
  planId: SamplePlanId;
  lang: 'en' | 'hi';
  isHindi: boolean;
  name: string;
  html: string;
  expectedPages: number;
}

const generatedSamples: GeneratedSample[] = [];

for (const plan of plans) {
  const meta = SAMPLE_REPORTS_METADATA[plan];
  
  // English
  const htmlEn = generateSampleReportHTML(plan, false);
  check(`Generated Sample: ${meta.titleEn} (English)`, htmlEn.length > 500 && htmlEn.includes('<!DOCTYPE html>'));
  generatedSamples.push({
    planId: plan,
    lang: 'en',
    isHindi: false,
    name: `${plan.toUpperCase()} (EN)`,
    html: htmlEn,
    expectedPages: meta.pagesCount
  });

  // Hindi
  const htmlHi = generateSampleReportHTML(plan, true);
  check(`Generated Sample: ${meta.titleHi} (Hindi)`, htmlHi.length > 500 && htmlHi.includes('<!DOCTYPE html>'));
  generatedSamples.push({
    planId: plan,
    lang: 'hi',
    isHindi: true,
    name: `${plan.toUpperCase()} (HI)`,
    html: htmlHi,
    expectedPages: meta.pagesCount
  });
}

// -------------------------------------------------------------
// 3. ZERO PRIVACY LEAKAGE AUDIT (AYUSH / MONIKA BAN)
// -------------------------------------------------------------
console.log('\n--- 3. ZERO PRIVACY LEAKAGE AUDIT ---');

const FORBIDDEN_PERSONAL_IDENTITIES = [
  'Ayush Mawandia',
  'Monika Mawandia',
  'Ayush',
  'Monika'
];

for (const sample of generatedSamples) {
  for (const forbidden of FORBIDDEN_PERSONAL_IDENTITIES) {
    check(
      `Sample ${sample.name} strictly contains zero references to '${forbidden}'`,
      !sample.html.includes(forbidden)
    );
  }
}

// -------------------------------------------------------------
// 4. PERSON IDENTITY & METADATA VERIFICATION
// -------------------------------------------------------------
console.log('\n--- 4. PERSON IDENTITY & METADATA VERIFICATION ---');

for (const sample of generatedSamples) {
  // Rahul Sharma must be in all reports
  check(`Sample ${sample.name} includes Seeker Name 'Rahul Sharma'`, sample.html.includes('Rahul Sharma'));
  check(`Sample ${sample.name} includes DOB '1990-03-04' or '1990'`, sample.html.includes('1990-03-04') || sample.html.includes('1990'));
  check(`Sample ${sample.name} includes POB 'Bangalore'`, sample.html.includes('Bangalore'));

  if (sample.planId === 'match') {
    // Partner Shelly Agarwal must be in compatibility report
    check(`Sample ${sample.name} includes Partner Name 'Shelly Agarwal'`, sample.html.includes('Shelly Agarwal'));
    check(`Sample ${sample.name} includes Partner DOB '1989-06-10' or '1989'`, sample.html.includes('1989-06-10') || sample.html.includes('1989'));
    check(`Sample ${sample.name} includes Partner POB 'Mumbai'`, sample.html.includes('Mumbai'));
  }
}

// -------------------------------------------------------------
// 5. PRODUCTION ARCHITECTURE & PAGE BUDGET INTEGRITY
// -------------------------------------------------------------
console.log('\n--- 5. PRODUCTION ARCHITECTURE & PAGE BUDGET INTEGRITY ---');

for (const sample of generatedSamples) {
  // Check for clean HTML closing
  check(`Sample ${sample.name} has valid HTML closing tag`, sample.html.trim().endsWith('</html>'));
  check(`Sample ${sample.name} includes CSS design system styles`, sample.html.includes('<style>') && sample.html.includes('report-paper'));
  
  // Check for no NaN or undefined or [object Object]
  check(`Sample ${sample.name} has zero NaN tokens`, !sample.html.includes('NaN'));
  check(`Sample ${sample.name} has zero undefined tokens`, !sample.html.includes('undefined'));
  check(`Sample ${sample.name} has zero [object Object] tokens`, !sample.html.includes('[object Object]'));

  // Validate SVGs (matching opening and closing tags)
  const openSvgCount = (sample.html.match(/<svg/g) || []).length;
  const closeSvgCount = (sample.html.match(/<\/svg>/g) || []).length;
  check(
    `Sample ${sample.name} has balanced SVG tags (${openSvgCount} opening, ${closeSvgCount} closing)`,
    openSvgCount > 0 && openSvgCount === closeSvgCount
  );

  // Check for page breaks and page containers
  const pagePaperCount = (sample.html.match(/class="[^"]*report-paper[^"]*"/g) || []).length;
  check(
    `Sample ${sample.name} page container count matches expected (${pagePaperCount} vs expected ${sample.expectedPages})`,
    pagePaperCount === sample.expectedPages,
    `Found ${pagePaperCount}, expected ${sample.expectedPages}`
  );
}

// -------------------------------------------------------------
// 6. ASTROLOGICAL FIDELITY & DYNAMIC ENGINE CHECKS
// -------------------------------------------------------------
console.log('\n--- 6. ASTROLOGICAL FIDELITY & DYNAMIC ENGINE CHECKS ---');

// Check that Rahul Sharma's actual computed ascendant and moon sign appear in Basic
const basicEn = generatedSamples.find(s => s.planId === 'basic' && !s.isHindi)!.html;
const basicHi = generatedSamples.find(s => s.planId === 'basic' && s.isHindi)!.html;

check("Basic (EN) contains calculated Ascendant sign ('Sagittarius')", basicEn.includes(factSheetA.ascendant.sign));
check("Basic (EN) contains calculated Moon sign ('Taurus')", basicEn.includes(factSheetA.moonProfile.sign));
check("Basic (EN) contains calculated Nakshatra ('Rohini')", basicEn.includes(factSheetA.moonProfile.nakshatra));

check("Basic (HI) contains calculated Hindi Ascendant ('धनु')", basicHi.includes('धनु'));
check("Basic (HI) contains calculated Hindi Moon sign ('वृषभ')", basicHi.includes('वृषभ'));
check("Basic (HI) contains calculated Hindi Nakshatra ('रोहिणी')", basicHi.includes('रोहिणी'));

// Compatibility 11-page structure verification
const matchEn = generatedSamples.find(s => s.planId === 'match' && !s.isHindi)!.html;
const matchHi = generatedSamples.find(s => s.planId === 'match' && s.isHindi)!.html;

const expectedCompatibilityPageHeadersEn = [
  'Comparative Planetary Positions',
  'Vedic Ashtakoota Gun Milan',
  'Emotional Harmony & Lunar Dynamics',
  'Communication & Intellectual Alignment',
  'Affection, Romance & Value Alignment',
  'Energy Dynamics & Constructive Conflict Resolution',
  'Family Harmony & Financial Teamwork',
  'Long-Term Partnership & Shared Evolution'
];

for (const header of expectedCompatibilityPageHeadersEn) {
  check(
    `Compatibility (EN) contains 11-Page Architecture section: "${header}"`,
    matchEn.includes(header)
  );
}

// -------------------------------------------------------------
// 7. SAFETY & ZERO FALSE-PRECISION SCAN
// -------------------------------------------------------------
console.log('\n--- 7. SAFETY & ZERO FALSE-PRECISION SCAN ---');

const FORBIDDEN_SAFETY_PHRASES = [
  'guaranteed marriage',
  'guaranteed divorce',
  'guaranteed separation',
  'unavoidable separation',
  'destined to break up',
  'destined breakup',
  'guaranteed cheating',
  'will cheat',
  'marriage is doomed',
  'fatalistic',
  '% Compatibility',
  '% Marriage Success',
  '★'
];

for (const sample of generatedSamples) {
  for (const phrase of FORBIDDEN_SAFETY_PHRASES) {
    check(
      `Sample ${sample.name} is clean of forbidden phrase: "${phrase}"`,
      !sample.html.includes(phrase)
    );
  }
}

// -------------------------------------------------------------
// 8. DETERMINISM & PURITY BENCHMARK
// -------------------------------------------------------------
console.log('\n--- 8. DETERMINISM & PURITY BENCHMARK ---');

for (const plan of plans) {
  const run1 = generateSampleReportHTML(plan, false);
  const run2 = generateSampleReportHTML(plan, false);
  check(`Sample ${plan.toUpperCase()} generation is 100% deterministic across multiple runs`, run1 === run2);
}

console.log('\n===============================================================');
console.log(`STAGE 12 VALIDATION SUMMARY: ${passedTests}/${totalTests} TESTS PASSED`);
console.log('===============================================================\n');

if (passedTests === totalTests) {
  console.log('STAGE 12 STATUS: PASS\n');
} else {
  console.error('STAGE 12 STATUS: FAIL\n');
  process.exit(1);
}
