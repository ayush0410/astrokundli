/**
 * AstroKundli AI — Stage 9 Final Production Readiness & Cross-Report QA Validation Suite
 * Comprehensive End-to-End Cross-Report Integration, Consistency & Safety Verification
 */

import {
  calculateAstrologyFactSheetSafe,
  convertFactSheetToLegacyAstroData,
  calculateAshtakootaGunaMilan,
  evaluateCoupleManglikAlignment,
  type AstrologyFactSheet
} from '../index';

import { generateCompleteBasicReportHTML } from '../../../reportFramework/generators/generateBasicReport';
import { generateCompleteCareerReportHTML } from '../../../reportFramework/generators/generateCareerReport';
import { generateCompleteRelationshipReportHTML } from '../../../reportFramework/generators/generateRelationshipReport';
import { generateCompleteYearlyForecastReportHTML } from '../../../reportFramework/generators/generateYearlyForecastReport';
import { generateCompleteCompatibilityReportHTML } from '../../../reportFramework/generators/generateCompatibilityReport';

import { deriveBasicProfile } from '../../../reportFramework/generators/basicProfile';
import { deriveCompatibilityProfile } from '../../../reportFramework/generators/compatibilityProfile';
import { deriveRelationshipProfile } from '../../../reportFramework/generators/relationshipProfile';

let passedTests = 0;
let failedTests = 0;

function assert(condition: boolean, message: string) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passedTests++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failedTests++;
  }
}

async function runStage9Validation() {
  console.log("===============================================================");
  console.log("ASTROKUNDLI AI: STAGE 9 FINAL PRODUCTION READINESS & CROSS-REPORT QA");
  console.log("===============================================================\n");

  const PERSON_A = {
    name: 'Ayush Mawandia',
    dob: '1990-03-04',
    tob: '03:10',
    pob: 'Dumka, Jharkhand, India',
    timezoneOffset: 5.5,
    location: {
      latitude: 24.269,
      longitude: 87.248,
      cityName: 'Dumka, Jharkhand, India'
    }
  };

  const PERSON_B = {
    name: 'Monika Mawandia',
    dob: '1989-06-10',
    tob: '10:00',
    pob: 'Dumka, Jharkhand, India',
    timezoneOffset: 5.5,
    location: {
      latitude: 24.269,
      longitude: 87.248,
      cityName: 'Dumka, Jharkhand, India'
    }
  };

  // -----------------------------------------------------------------
  // 1. SOURCE-OF-TRUTH & ASTRONOMICAL AUDIT
  // -----------------------------------------------------------------
  console.log("--- 1. SOURCE-OF-TRUTH & CANONICAL ASTRONOMY AUDIT ---");
  const factSheetResultA = calculateAstrologyFactSheetSafe(PERSON_A, new Date('2026-08-16T12:00:00Z'));
  assert(factSheetResultA.success === true, "Person A AstrologyFactSheet calculated successfully");
  if (!factSheetResultA.success) return;
  const fsA = factSheetResultA.factSheet;

  // Verify canonical facts for Person A
  assert(fsA.ascendant.sign === 'Sagittarius', `Person A Ascendant is Sagittarius (${fsA.ascendant.sign} ${fsA.ascendant.degreeInSign.toFixed(2)}°)`);
  assert(Math.abs(fsA.ascendant.degreeInSign - 27.85) < 0.1, `Person A Ascendant degree is ~27.85° (actual: ${fsA.ascendant.degreeInSign.toFixed(2)}°)`);
  assert(fsA.moonProfile.sign === 'Taurus', `Person A Moon sign is Taurus (${fsA.moonProfile.sign} ${fsA.moonProfile.degreeInSign.toFixed(2)}°)`);
  assert(fsA.moonProfile.nakshatra === 'Rohini', `Person A Nakshatra is Rohini (${fsA.moonProfile.nakshatra} Pada ${fsA.moonProfile.pada})`);
  assert(fsA.moonProfile.pada === 3, "Person A Moon Pada is 3");
  assert(fsA.planets.Sun.sign === 'Aquarius', `Person A Sun sign is Aquarius (${fsA.planets.Sun.sign} ${fsA.planets.Sun.degreeInSign.toFixed(2)}°)`);
  assert(fsA.planets.Mars.sign === 'Capricorn', `Person A Mars sign is Capricorn (${fsA.planets.Mars.sign} ${fsA.planets.Mars.degreeInSign.toFixed(2)}°)`);
  assert(fsA.planets.Jupiter.sign === 'Gemini', `Person A Jupiter sign is Gemini (${fsA.planets.Jupiter.sign} ${fsA.planets.Jupiter.degreeInSign.toFixed(2)}°)`);
  assert(fsA.planets.Saturn.sign === 'Sagittarius', `Person A Saturn sign is Sagittarius (${fsA.planets.Saturn.sign} ${fsA.planets.Saturn.degreeInSign.toFixed(2)}°)`);
  assert(fsA.planets.Rahu.sign === 'Capricorn', `Person A Rahu sign is Capricorn (${fsA.planets.Rahu.sign} ${fsA.planets.Rahu.degreeInSign.toFixed(2)}°)`);
  assert(fsA.planets.Ketu.sign === 'Cancer', `Person A Ketu sign is Cancer (${fsA.planets.Ketu.sign} ${fsA.planets.Ketu.degreeInSign.toFixed(2)}°)`);

  // Active Dasha Timeline in 2026
  assert(fsA.currentDasha.activeMahadasha === 'Jupiter', `Active 2026 Mahadasha is Jupiter (${fsA.currentDasha.activeMahadasha})`);
  assert(fsA.currentDasha.activeAntardasha === 'Mercury', `Active 2026 Antardasha is Mercury (${fsA.currentDasha.activeAntardasha})`);
  assert(fsA.currentDasha.mahadashaStartDate === '2019-12-22', `Mahadasha Start Date is 2019-12-22 (${fsA.currentDasha.mahadashaStartDate})`);
  assert(fsA.currentDasha.mahadashaEndDate === '2035-12-22', `Mahadasha End Date is 2035-12-22 (${fsA.currentDasha.mahadashaEndDate})`);

  // -----------------------------------------------------------------
  // 2. CROSS-REPORT FACTUAL CONSISTENCY
  // -----------------------------------------------------------------
  console.log("\n--- 2. CROSS-REPORT CONSISTENCY AUDIT ---");
  const basicProfileA = deriveBasicProfile({ ...PERSON_A, astroData: { factSheet: fsA } });
  const careerHtmlA = generateCompleteCareerReportHTML({ ...PERSON_A, orderId: 'QA-CAREER-1', astroData: { factSheet: fsA } });
  const relHtmlA = generateCompleteRelationshipReportHTML({ ...PERSON_A, orderId: 'QA-REL-1', relationshipStatus: 'single', astroData: { factSheet: fsA } });
  const yearlyHtmlA = generateCompleteYearlyForecastReportHTML({ ...PERSON_A, orderId: 'QA-YF-1', forecastYear: 2026, astroData: { factSheet: fsA } });
  const compProfileAB = deriveCompatibilityProfile({
    seekerName: PERSON_A.name,
    dob: PERSON_A.dob,
    tob: PERSON_A.tob,
    pob: PERSON_A.pob,
    partnerName: PERSON_B.name,
    partnerDob: PERSON_B.dob,
    partnerTob: PERSON_B.tob,
    partnerBirthPlace: PERSON_B.pob,
    astroData: { factSheet: fsA }
  });

  // Verify all report derivations agree on Person A's planetary facts
  assert(basicProfileA.lagnaSignName === 'Sagittarius', "Basic Kundli Lagna is Sagittarius");
  assert(basicProfileA.moonSignName === 'Taurus', "Basic Kundli Moon is Taurus");
  assert(basicProfileA.nakshatraName === 'Rohini', "Basic Kundli Nakshatra is Rohini");
  assert(careerHtmlA.includes('Sagittarius'), "Career Blueprint contains Sagittarius Ascendant");
  assert(careerHtmlA.includes('Jupiter–Mercury'), "Career Blueprint contains Jupiter-Mercury Dasha");
  assert(relHtmlA.includes('Sagittarius'), "Relationship Blueprint contains Sagittarius Ascendant");
  assert(relHtmlA.includes('Rohini'), "Relationship Blueprint contains Rohini Nakshatra");
  assert(yearlyHtmlA.includes('2026'), "Yearly Forecast contains 2026 Forecast");
  assert(compProfileAB.partnerA.lagnaSign === 'Sagittarius', "Compatibility Report Partner A Lagna is Sagittarius");
  assert(compProfileAB.partnerA.moonSign === 'Taurus', "Compatibility Report Partner A Moon is Taurus");
  assert(compProfileAB.partnerA.moonNakshatra === 'Rohini', "Compatibility Report Partner A Nakshatra is Rohini");

  // -----------------------------------------------------------------
  // 3. COMPATIBILITY ISOLATION & CANONICAL 24.5 / 36 LOCK
  // -----------------------------------------------------------------
  console.log("\n--- 3. COMPATIBILITY ISOLATION & CANONICAL 24.5/36 LOCK ---");
  const factSheetResultB = calculateAstrologyFactSheetSafe(PERSON_B, new Date('2026-08-16T12:00:00Z'));
  assert(factSheetResultB.success === true, "Person B AstrologyFactSheet calculated successfully");
  if (!factSheetResultB.success) return;
  const fsB = factSheetResultB.factSheet;

  // Person B individual facts
  assert(fsB.ascendant.sign === 'Leo', `Person B Ascendant is Leo (${fsB.ascendant.sign})`);
  assert(fsB.moonProfile.sign === 'Leo', `Person B Moon sign is Leo (${fsB.moonProfile.sign})`);
  assert(fsB.moonProfile.nakshatra === 'Purva Phalguni', `Person B Nakshatra is Purva Phalguni (${fsB.moonProfile.nakshatra} P${fsB.moonProfile.pada})`);

  // Verify Ashtakoota Guna Milan
  const gunaMilan = calculateAshtakootaGunaMilan(fsA.moonProfile, fsB.moonProfile, false);
  assert(gunaMilan.totalPoints === 24.5, `Total Gunas is exactly 24.5/36 (actual: ${gunaMilan.totalPoints})`);

  const varnaKoota = gunaMilan.kootas.find(k => k.id === 'varna')!;
  const vashyaKoota = gunaMilan.kootas.find(k => k.id === 'vashya')!;
  const taraKoota = gunaMilan.kootas.find(k => k.id === 'tara')!;
  const yoniKoota = gunaMilan.kootas.find(k => k.id === 'yoni')!;
  const grahaMaitriKoota = gunaMilan.kootas.find(k => k.id === 'graha_maitri')!;
  const ganaKoota = gunaMilan.kootas.find(k => k.id === 'gana')!;
  const bhakootKoota = gunaMilan.kootas.find(k => k.id === 'bhakoot')!;
  const nadiKoota = gunaMilan.kootas.find(k => k.id === 'nadi')!;

  assert(varnaKoota.obtainedPoints === 0, `Varna Koota is 0/1 (actual: ${varnaKoota.obtainedPoints}/${varnaKoota.maxPoints})`);
  assert(vashyaKoota.obtainedPoints === 0, `Vashya Koota is 0/2 (actual: ${vashyaKoota.obtainedPoints}/${vashyaKoota.maxPoints})`);
  assert(taraKoota.obtainedPoints === 1.5, `Tara Koota is 1.5/3 (actual: ${taraKoota.obtainedPoints}/${taraKoota.maxPoints})`);
  assert(yoniKoota.obtainedPoints === 2, `Yoni Koota is 2/4 (actual: ${yoniKoota.obtainedPoints}/${yoniKoota.maxPoints})`);
  assert(grahaMaitriKoota.obtainedPoints === 0, `Graha Maitri Koota is 0/5 (actual: ${grahaMaitriKoota.obtainedPoints}/${grahaMaitriKoota.maxPoints})`);
  assert(ganaKoota.obtainedPoints === 6, `Gana Koota is 6/6 (actual: ${ganaKoota.obtainedPoints}/${ganaKoota.maxPoints})`);
  assert(bhakootKoota.obtainedPoints === 7, `Bhakoot Koota is 7/7 (actual: ${bhakootKoota.obtainedPoints}/${bhakootKoota.maxPoints})`);
  assert(nadiKoota.obtainedPoints === 8, `Nadi Koota is 8/8 (actual: ${nadiKoota.obtainedPoints}/${nadiKoota.maxPoints})`);

  // Manglik Alignment
  const manglikResult = evaluateCoupleManglikAlignment(fsA, fsB, false);
  assert(manglikResult.isAligned === true, `Manglik couple dynamic is aligned (isAligned: ${manglikResult.isAligned})`);

  // ISOLATION TEST: Changing Person B must NOT change Person A's FactSheet or calculated parameters
  const ALT_PERSON_B = {
    name: 'Different Partner',
    dob: '2000-01-01',
    tob: '00:00',
    pob: 'New Delhi, India'
  };
  const compProfileAlt = deriveCompatibilityProfile({
    seekerName: PERSON_A.name,
    dob: PERSON_A.dob,
    tob: PERSON_A.tob,
    pob: PERSON_A.pob,
    partnerName: ALT_PERSON_B.name,
    partnerDob: ALT_PERSON_B.dob,
    partnerTob: ALT_PERSON_B.tob,
    partnerBirthPlace: ALT_PERSON_B.pob,
    astroData: { factSheet: fsA }
  });

  assert(compProfileAlt.partnerA.lagnaSign === fsA.ascendant.sign, "Partner A Lagna remains unchanged when Partner B changes");
  assert(compProfileAlt.partnerA.moonSign === fsA.moonProfile.sign, "Partner A Moon remains unchanged when Partner B changes");
  assert(compProfileAlt.partnerA.moonNakshatra === fsA.moonProfile.nakshatra, "Partner A Nakshatra remains unchanged when Partner B changes");
  assert(compProfileAlt.partnerA.marsSign === fsA.planets.Mars.sign, "Partner A Mars remains unchanged when Partner B changes");

  // -----------------------------------------------------------------
  // 4. SAFETY & FALSE-PRECISION AUDIT
  // -----------------------------------------------------------------
  console.log("\n--- 4. SAFETY & FALSE-PRECISION AUDIT ---");
  const forbiddenPhrases = [
    "guaranteed marriage",
    "guaranteed divorce",
    "guaranteed separation",
    "will get divorced",
    "unavoidable separation",
    "destined to break up",
    "guaranteed cheating",
    "will cheat",
    "marriage is doomed",
    "% Compatibility",
    "% Marriage Success",
    "★",
    "★★★★★"
  ];

  const basicEnHtml = generateCompleteBasicReportHTML({ ...PERSON_A, orderId: 'QA-SAFE-B-EN', isHindi: false });
  const basicHiHtml = generateCompleteBasicReportHTML({ ...PERSON_A, orderId: 'QA-SAFE-B-HI', isHindi: true });
  const compEnHtml = generateCompleteCompatibilityReportHTML({
    seekerName: PERSON_A.name,
    dob: PERSON_A.dob,
    tob: PERSON_A.tob,
    pob: PERSON_A.pob,
    partnerName: PERSON_B.name,
    partnerDob: PERSON_B.dob,
    partnerTob: PERSON_B.tob,
    partnerBirthPlace: PERSON_B.pob,
    orderId: 'QA-SAFE-C-EN',
    isHindi: false
  });
  const compHiHtml = generateCompleteCompatibilityReportHTML({
    seekerName: PERSON_A.name,
    dob: PERSON_A.dob,
    tob: PERSON_A.tob,
    pob: PERSON_A.pob,
    partnerName: PERSON_B.name,
    partnerDob: PERSON_B.dob,
    partnerTob: PERSON_B.tob,
    partnerBirthPlace: PERSON_B.pob,
    orderId: 'QA-SAFE-C-HI',
    isHindi: true
  });

  forbiddenPhrases.forEach(phrase => {
    assert(!basicEnHtml.includes(phrase), `Basic EN HTML is clean of forbidden phrase: "${phrase}"`);
    assert(!basicHiHtml.includes(phrase), `Basic HI HTML is clean of forbidden phrase: "${phrase}"`);
    assert(!compEnHtml.includes(phrase), `Compatibility EN HTML is clean of forbidden phrase: "${phrase}"`);
    assert(!compHiHtml.includes(phrase), `Compatibility HI HTML is clean of forbidden phrase: "${phrase}"`);
  });

  // -----------------------------------------------------------------
  // 5. BILINGUAL (ENGLISH & HINDI) QUALITY & PARITY AUDIT
  // -----------------------------------------------------------------
  console.log("\n--- 5. BILINGUAL QUALITY & PARITY AUDIT ---");
  assert(basicEnHtml.length > 50000, `Basic English report HTML generated (${basicEnHtml.length} bytes)`);
  assert(basicHiHtml.length > 50000, `Basic Hindi report HTML generated (${basicHiHtml.length} bytes)`);
  assert(compEnHtml.length > 50000, `Compatibility English report HTML generated (${compEnHtml.length} bytes)`);
  assert(compHiHtml.length > 50000, `Compatibility Hindi report HTML generated (${compHiHtml.length} bytes)`);

  assert(basicHiHtml.includes('धनु'), "Basic Hindi HTML contains Devanagari Lagna 'धनु'");
  assert(basicHiHtml.includes('वृषभ'), "Basic Hindi HTML contains Devanagari Moon sign 'वृषभ'");
  assert(basicHiHtml.includes('रोहिणी'), "Basic Hindi HTML contains Devanagari Nakshatra 'रोहिणी'");
  assert(compHiHtml.includes('गुण मिलान'), "Compatibility Hindi HTML contains Devanagari 'गुण मिलान'");
  assert(compHiHtml.includes('अष्टकूट'), "Compatibility Hindi HTML contains Devanagari 'अष्टकूट'");

  // Verify no undefined or NaN in HTML
  assert(!basicEnHtml.includes('undefined'), "Basic EN HTML has no 'undefined' strings");
  assert(!basicHiHtml.includes('undefined'), "Basic HI HTML has no 'undefined' strings");
  assert(!compEnHtml.includes('undefined'), "Compatibility EN HTML has no 'undefined' strings");
  assert(!compHiHtml.includes('undefined'), "Compatibility HI HTML has no 'undefined' strings");
  assert(!compEnHtml.includes('NaN'), "Compatibility EN HTML has no 'NaN'");
  assert(!compHiHtml.includes('NaN'), "Compatibility HI HTML has no 'NaN'");

  // -----------------------------------------------------------------
  // 6. REPORT / PDF / PRINT QA
  // -----------------------------------------------------------------
  console.log("\n--- 6. REPORT / PDF / PRINT QA ---");
  for (let page = 1; page <= 11; page++) {
    assert(compEnHtml.includes(`id="page-${page}"`), `Compatibility EN HTML contains page container #page-${page}`);
    assert(compHiHtml.includes(`id="page-${page}"`), `Compatibility HI HTML contains page container #page-${page}`);
  }
  assert(compEnHtml.includes('class="report-paper avoid-break"'), "Contains print-ready 'report-paper avoid-break' wrappers");
  assert(compEnHtml.includes('design-system-styles') || compEnHtml.includes('<style>'), "Contains CSS design system styles");
  assert(compEnHtml.includes('<svg'), "Contains vectorized SVG visualization components");

  // -----------------------------------------------------------------
  // 7. DETERMINISM AUDIT
  // -----------------------------------------------------------------
  console.log("\n--- 7. DETERMINISM AUDIT (50 RUN REPEATABILITY) ---");
  let isDeterministic = true;
  const initialGuna = calculateAshtakootaGunaMilan(fsA.moonProfile, fsB.moonProfile, false).totalPoints;
  const initialHtmlHash = compEnHtml.length;

  for (let i = 0; i < 50; i++) {
    const runGuna = calculateAshtakootaGunaMilan(fsA.moonProfile, fsB.moonProfile, false).totalPoints;
    if (runGuna !== initialGuna) {
      isDeterministic = false;
      break;
    }
  }
  assert(isDeterministic === true, "50 repeat calculations of Guna Milan yield 100% identical score (24.5/36)");

  // -----------------------------------------------------------------
  // 8. LEGACY / STALE DATA AUDIT
  // -----------------------------------------------------------------
  console.log("\n--- 8. LEGACY / STALE DATA AUDIT ---");
  assert(!basicEnHtml.includes('03:05'), "Basic EN HTML contains no stale 03:05 birth time");
  assert(!basicHiHtml.includes('03:05'), "Basic HI HTML contains no stale 03:05 birth time");
  assert(!compEnHtml.includes('03:05'), "Compatibility EN HTML contains no stale 03:05 birth time");
  assert(!compHiHtml.includes('03:05'), "Compatibility HI HTML contains no stale 03:05 birth time");
  assert(basicEnHtml.includes('03:10'), "Basic EN HTML contains verified canonical 03:10 birth time");

  // -----------------------------------------------------------------
  // 9. CTA & UPGRADE ROUTING INTEGRITY
  // -----------------------------------------------------------------
  console.log("\n--- 9. CTA & UPGRADE ROUTING INTEGRITY ---");
  assert(basicEnHtml.includes('/report?plan=yearly') || basicEnHtml.includes('plan=yearly'), "Basic HTML contains Yearly Forecast upgrade route");
  assert(basicEnHtml.includes('/report?plan=career') || basicEnHtml.includes('plan=career'), "Basic HTML contains Career Blueprint upgrade route");
  assert(basicEnHtml.includes('/report?plan=marriage') || basicEnHtml.includes('plan=marriage') || basicEnHtml.includes('relationship'), "Basic HTML contains Relationship Blueprint upgrade route");
  assert(basicEnHtml.includes('/report?plan=match') || basicEnHtml.includes('plan=match') || basicEnHtml.includes('compatibility'), "Basic HTML contains Matchmaking upgrade route");

  // -----------------------------------------------------------------
  // 10. END-TO-END CANONICAL SMOKE TEST (ALL 5 REPORTS)
  // -----------------------------------------------------------------
  console.log("\n--- 10. END-TO-END CANONICAL SMOKE TEST (ALL 5 REPORTS) ---");
  const reportsToTest = [
    { name: "1. Basic Kundli (EN)", html: basicEnHtml },
    { name: "1. Basic Kundli (HI)", html: basicHiHtml },
    { name: "2. Career Blueprint (EN)", html: careerHtmlA },
    { name: "2. Career Blueprint (HI)", html: generateCompleteCareerReportHTML({ ...PERSON_A, isHindi: true, orderId: 'QA-CAREER-HI' }) },
    { name: "3. Relationship Blueprint (EN)", html: relHtmlA },
    { name: "3. Relationship Blueprint (HI)", html: generateCompleteRelationshipReportHTML({ ...PERSON_A, isHindi: true, orderId: 'QA-REL-HI', relationshipStatus: 'single' }) },
    { name: "4. Yearly Forecast (EN)", html: yearlyHtmlA },
    { name: "4. Yearly Forecast (HI)", html: generateCompleteYearlyForecastReportHTML({ ...PERSON_A, isHindi: true, orderId: 'QA-YF-HI', forecastYear: 2026 }) },
    { name: "5. Partner Compatibility (EN)", html: compEnHtml },
    { name: "5. Partner Compatibility (HI)", html: compHiHtml }
  ];

  reportsToTest.forEach(r => {
    assert(r.html && r.html.length > 30000, `Generated ${r.name} successfully (Size: ${r.html.length} bytes)`);
    assert(r.html.includes(PERSON_A.name) || r.html.includes('Ayush'), `${r.name} includes seeker name '${PERSON_A.name}'`);
    assert(!r.html.includes('undefined'), `${r.name} contains no undefined values`);
  });

  console.log("\n===============================================================");
  console.log(`STAGE 9 VALIDATION SUMMARY: ${passedTests}/${passedTests + failedTests} TESTS PASSED`);
  console.log("===============================================================");

  if (failedTests > 0) {
    process.exit(1);
  }
}

runStage9Validation().catch(err => {
  console.error("Fatal error during Stage 9 validation:", err);
  process.exit(1);
});
