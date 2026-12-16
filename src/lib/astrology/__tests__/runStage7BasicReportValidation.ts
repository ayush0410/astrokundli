/**
 * AstroKundli AI — Stage 7 Basic Kundli Report Validation Test Suite
 * Validates deterministic generation, AstrologyFactSheet integrity, safety, bilingual output, and absence of seed scoring.
 */

import { calculateVedicChart, calculateAstrologyFactSheetSafe } from '../engine';
import { AYUSH_MAWANDIA_CASE } from './fixtures';
import { generateCompleteBasicReportHTML } from '../../../reportFramework/generators/generateBasicReport';
import { deriveBasicProfile } from '../../../reportFramework/generators/basicProfile';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition: boolean, testName: string, details?: any) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${testName}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${testName}`);
    if (details) {
      console.error('    Details:', JSON.stringify(details, null, 2));
    }
  }
}

async function runStage7BasicReportValidation() {
  console.log('===============================================================');
  console.log('ASTROKUNDLI AI: STAGE 7 BASIC KUNDLI REPORT VALIDATION');
  console.log('===============================================================\n');

  // 1. FactSheet Ground-Truth Verification
  console.log('--- TEST GROUP 1: Canonical Case FactSheet Sourcing ---');
  const factSheet = calculateVedicChart(AYUSH_MAWANDIA_CASE.input, new Date('2026-06-01T00:00:00Z'));
  
  assert(
    factSheet.ascendant.sign === 'Sagittarius',
    `Ascendant is Sagittarius (${factSheet.ascendant.sign} ${factSheet.ascendant.degreeInSign.toFixed(2)}°)`
  );
  assert(
    factSheet.moonProfile.sign === 'Taurus',
    `Moon sign is Taurus (${factSheet.moonProfile.sign} ${factSheet.moonProfile.degreeInSign.toFixed(2)}°)`
  );
  assert(
    factSheet.moonProfile.nakshatra === 'Rohini' && factSheet.moonProfile.pada === 3,
    `Moon nakshatra is Rohini Pada 3 (${factSheet.moonProfile.nakshatra} Pada ${factSheet.moonProfile.pada})`
  );

  const sunPlacement = factSheet.planets.Sun;
  assert(
    sunPlacement?.sign === 'Aquarius',
    `Sun sign is Aquarius (${sunPlacement?.sign} ${sunPlacement?.degreeInSign.toFixed(2)}°)`
  );

  // 2. Deterministic Profile Derivation
  console.log('\n--- TEST GROUP 2: Deterministic Basic Profile Derivation ---');
  const profileEn = deriveBasicProfile({
    name: "Ayush Mawandia",
    dob: "1990-03-04",
    tob: "03:10",
    pob: "Dumka, Jharkhand, India",
    isHindi: false,
    orderId: "AK-CANONICAL-TEST",
    // Pinned so the expected Jupiter–Mercury period does not expire with the calendar.
    asOfDate: new Date("2026-06-15T00:00:00Z")
  });

  const profileHi = deriveBasicProfile({
    name: "Ayush Mawandia",
    dob: "1990-03-04",
    tob: "03:10",
    pob: "Dumka, Jharkhand, India",
    isHindi: true,
    orderId: "AK-CANONICAL-TEST",
    // Pinned so the expected Jupiter–Mercury period does not expire with the calendar.
    asOfDate: new Date("2026-06-15T00:00:00Z")
  });

  assert(profileEn.lagnaSignName === 'Sagittarius', `English Lagna sign is Sagittarius (got: ${profileEn.lagnaSignName})`);
  assert(profileHi.lagnaSignName === 'धनु', `Hindi Lagna sign is धनु (got: ${profileHi.lagnaSignName})`);
  assert(profileEn.moonSignName === 'Taurus', `English Moon sign is Taurus (got: ${profileEn.moonSignName})`);
  assert(profileHi.moonSignName === 'वृषभ', `Hindi Moon sign is वृषभ (got: ${profileHi.moonSignName})`);
  assert(profileEn.currentDasha.activeMahadasha === 'Jupiter', `Active Mahadasha is Jupiter (got: ${profileEn.currentDasha.activeMahadasha})`);
  assert(profileEn.currentDasha.activeAntardasha === 'Mercury', `Active Antardasha is Mercury (got: ${profileEn.currentDasha.activeAntardasha})`);
  assert(profileEn.housesOverview.length === 12, `12 houses present in overview (got: ${profileEn.housesOverview.length})`);
  assert(profileEn.planetsDisplayData.length === 9, `All 9 Grahas present in display data (got: ${profileEn.planetsDisplayData.length})`);

  // 3. HTML Generation & Safety Audit (English)
  console.log('\n--- TEST GROUP 3: English Basic Report HTML Generation & Safety ---');
  const htmlEn = generateCompleteBasicReportHTML({
    seekerName: "Ayush Mawandia",
    dob: "1990-03-04",
    tob: "03:10",
    pob: "Dumka, Jharkhand, India",
    orderId: "AK-CANONICAL-TEST-EN",
    asOfDate: new Date("2026-06-15T00:00:00Z"),
    isHindi: false
  });

  assert(htmlEn.length > 5000, `English report generated (${htmlEn.length} bytes)`);
  assert(htmlEn.includes('Discover Yourself — Free Kundli'), `Contains proper English title`);
  assert(htmlEn.includes('Sagittarius'), `Contains Sagittarius Lagna`);
  assert(htmlEn.includes('Taurus'), `Contains Taurus Moon`);
  assert(htmlEn.includes('Rohini'), `Contains Rohini Nakshatra`);
  assert(htmlEn.includes('Jupiter–Mercury') || htmlEn.includes('Jupiter-Mercury'), `Contains active Jupiter-Mercury period`);
  assert(!htmlEn.includes('% Strength'), `Prohibits arbitrary '% Strength' score`);
  assert(!htmlEn.includes('% Harmonious Alignment'), `Prohibits arbitrary '% Harmonious Alignment' score`);
  assert(!htmlEn.includes('★★★★☆'), `Prohibits arbitrary star ratings`);
  assert(!htmlEn.includes('03:05'), `Contains no stale 03:05 birth time references`);
  assert(htmlEn.includes('03:10'), `Contains verified 03:10 birth time`);

  // 4. HTML Generation & Safety Audit (Hindi)
  console.log('\n--- TEST GROUP 4: Hindi Basic Report HTML Generation & Safety ---');
  const htmlHi = generateCompleteBasicReportHTML({
    seekerName: "आयुष मवान्डिया",
    dob: "1990-03-04",
    tob: "03:10",
    pob: "Dumka, Jharkhand, India",
    orderId: "AK-CANONICAL-TEST-HI",
    asOfDate: new Date("2026-06-15T00:00:00Z"),
    isHindi: true
  });

  assert(htmlHi.length > 5000, `Hindi report generated (${htmlHi.length} bytes)`);
  assert(htmlHi.includes('स्वयं को खोजें — बेसिक कुंडली'), `Contains proper Hindi title`);
  assert(htmlHi.includes('धनु'), `Contains धनु Lagna`);
  assert(htmlHi.includes('वृषभ'), `Contains वृषभ Moon`);
  assert(htmlHi.includes('रोहिणी'), `Contains रोहिणी Nakshatra`);
  assert(htmlHi.includes('Jupiter–Mercury') || htmlHi.includes('Jupiter-Mercury') || htmlHi.includes('बृहस्पति'), `Contains active Dasha period`);
  assert(!htmlHi.includes('% Strength'), `Prohibits arbitrary '% Strength' in Hindi report`);
  assert(!htmlHi.includes('% Harmonious Alignment'), `Prohibits arbitrary '% Harmonious Alignment' in Hindi report`);
  assert(!htmlHi.includes('★★★★☆'), `Prohibits arbitrary star ratings in Hindi report`);
  assert(!htmlHi.includes('03:05'), `Contains no stale 03:05 birth time in Hindi report`);
  assert(htmlHi.includes('03:10'), `Contains verified 03:10 birth time in Hindi report`);

  // 5. Upgrade Catalogue Integrity
  console.log('\n--- TEST GROUP 5: Upsell / Catalogue Links Integrity ---');
  assert(htmlEn.includes('https://astrokundliai.com/?plan=yearly#order'), `Contains 2026 Life Forecast link`);
  assert(htmlEn.includes('https://astrokundliai.com/?plan=career#order'), `Contains Career & Wealth Blueprint link`);
  assert(htmlEn.includes('https://astrokundliai.com/?plan=marriage#order'), `Contains Relationship Blueprint link`);
  assert(htmlEn.includes('https://astrokundliai.com/?plan=match#order'), `Contains Compatibility Analysis link`);

  // 6. Multi-Chart Dynamic Regression Suite
  console.log('\n--- TEST GROUP 6: Multi-Chart Dynamic Regression Suite ---');
  const testCharts = [
    {
      name: "Chart Alpha (Delhi 1985)",
      input: { name: "Priya Sharma", dob: "1985-11-12", tob: "07:30", pob: "New Delhi, India" }
    },
    {
      name: "Chart Beta (Mumbai 2000)",
      input: { name: "Rohan Varma", dob: "2000-01-15", tob: "14:45", pob: "Mumbai, Maharashtra, India" }
    },
    {
      name: "Chart Gamma (London 1995)",
      input: { name: "James Smith", dob: "1995-07-22", tob: "21:15", pob: "London, UK" }
    },
    {
      name: "Chart Delta (Kolkata 1978)",
      input: { name: "Ananya Sen", dob: "1978-04-18", tob: "05:00", pob: "Kolkata, West Bengal, India" }
    }
  ];

  const targetDate = new Date('2026-06-01T00:00:00Z');

  for (const tc of testCharts) {
    const calc = calculateAstrologyFactSheetSafe(tc.input, targetDate);
    assert(calc.success, `${tc.name}: FactSheet calculated successfully`);
    if (!calc.success) continue;
    const chartFs = calc.factSheet;

    const pEn = deriveBasicProfile({ ...tc.input, isHindi: false }, targetDate);
    const pHi = deriveBasicProfile({ ...tc.input, isHindi: true }, targetDate);

    assert(
      pEn.lagnaSignName === chartFs.ascendant.sign,
      `${tc.name}: English Lagna matches FactSheet (${pEn.lagnaSignName} == ${chartFs.ascendant.sign})`
    );
    assert(
      pEn.moonSignName === chartFs.moonProfile.sign,
      `${tc.name}: English Moon matches FactSheet (${pEn.moonSignName} == ${chartFs.moonProfile.sign})`
    );
    assert(
      pEn.currentDasha.activeMahadasha === chartFs.currentDasha.activeMahadasha,
      `${tc.name}: Active Mahadasha matches FactSheet (${pEn.currentDasha.activeMahadasha})`
    );
    assert(
      pEn.currentDasha.activeAntardasha === chartFs.currentDasha.activeAntardasha,
      `${tc.name}: Active Antardasha matches FactSheet (${pEn.currentDasha.activeAntardasha})`
    );

    // Test HTML generation for dynamic chart
    const dynHtmlEn = generateCompleteBasicReportHTML({ ...tc.input, isHindi: false });
    const dynHtmlHi = generateCompleteBasicReportHTML({ ...tc.input, isHindi: true });

    assert(dynHtmlEn.includes(chartFs.ascendant.sign), `${tc.name}: English HTML includes computed Lagna`);
    assert(dynHtmlEn.includes(chartFs.moonProfile.sign), `${tc.name}: English HTML includes computed Moon`);
    assert(!dynHtmlEn.includes('% Strength'), `${tc.name}: English HTML has no arbitrary % Strength`);
    assert(!dynHtmlHi.includes('% Strength'), `${tc.name}: Hindi HTML has no arbitrary % Strength`);
    assert(dynHtmlEn.length > 5000, `${tc.name}: Valid English HTML size (${dynHtmlEn.length} bytes)`);
    assert(dynHtmlHi.length > 5000, `${tc.name}: Valid Hindi HTML size (${dynHtmlHi.length} bytes)`);
  }

  console.log('\n===============================================================');
  console.log(`STAGE 7 VALIDATION SUMMARY: ${passedTests}/${totalTests} TESTS PASSED`);
  console.log('===============================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runStage7BasicReportValidation().catch(err => {
  console.error('Test suite failed with unhandled exception:', err);
  process.exit(1);
});
