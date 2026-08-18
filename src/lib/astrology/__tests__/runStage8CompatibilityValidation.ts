/**
 * AstroKundli AI — Stage 8 Compatibility & Matchmaking Validation Suite
 * Validates deterministic Ashtakoota calculation, Manglik evaluation, 11-page report rendering,
 * non-fatalistic language enforcement, and full bilingual (EN/HI) parity.
 */

import { calculateVedicChart, calculateAstrologyFactSheetSafe } from '../engine';
import { calculateAshtakootaGunaMilan, evaluateCoupleManglikAlignment } from '../ashtakoota';
import { AYUSH_MAWANDIA_CASE, MONIKA_MAWANDIA_CASE } from './fixtures';
import { deriveCompatibilityProfile } from '../../../reportFramework/generators/compatibilityProfile';
import { generateCompleteCompatibilityReportHTML } from '../../../reportFramework/generators/generateCompatibilityReport';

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

async function runStage8CompatibilityValidation() {
  console.log('===============================================================');
  console.log('ASTROKUNDLI AI: STAGE 8 COMPATIBILITY & MATCHMAKING VALIDATION');
  console.log('===============================================================\n');

  // 1. FactSheet Ground-Truth Verification for Both Partners
  console.log('--- TEST GROUP 1: Canonical Couple FactSheet Sourcing ---');
  const factSheetA = calculateVedicChart(AYUSH_MAWANDIA_CASE.input, new Date('2026-06-01T00:00:00Z'));
  const factSheetB = calculateVedicChart(MONIKA_MAWANDIA_CASE.input, new Date('2026-06-01T00:00:00Z'));

  // Person A (Ayush)
  assert(
    factSheetA.ascendant.sign === 'Sagittarius',
    `Person A Ascendant is Sagittarius (${factSheetA.ascendant.sign} ${factSheetA.ascendant.degreeInSign.toFixed(2)}°)`
  );
  assert(
    factSheetA.moonProfile.sign === 'Taurus',
    `Person A Moon is Taurus (${factSheetA.moonProfile.sign} ${factSheetA.moonProfile.degreeInSign.toFixed(2)}°)`
  );
  assert(
    factSheetA.moonProfile.nakshatra === 'Rohini' && factSheetA.moonProfile.pada === 3,
    `Person A Nakshatra is Rohini Pada 3 (${factSheetA.moonProfile.nakshatra} P${factSheetA.moonProfile.pada})`
  );

  // Person B (Monika)
  assert(
    factSheetB.ascendant.sign === 'Leo',
    `Person B Ascendant is Leo (${factSheetB.ascendant.sign} ${factSheetB.ascendant.degreeInSign.toFixed(2)}°)`
  );
  assert(
    factSheetB.moonProfile.sign === 'Leo',
    `Person B Moon is Leo (${factSheetB.moonProfile.sign} ${factSheetB.moonProfile.degreeInSign.toFixed(2)}°)`
  );
  assert(
    factSheetB.moonProfile.nakshatra === 'Purva Phalguni' && factSheetB.moonProfile.pada === 1,
    `Person B Nakshatra is Purva Phalguni Pada 1 (${factSheetB.moonProfile.nakshatra} P${factSheetB.moonProfile.pada})`
  );

  // 2. Classical Ashtakoota Guna Milan Calculation
  console.log('\n--- TEST GROUP 2: Classical Ashtakoota Guna Milan & Manglik Analysis ---');
  const ashtakoota = calculateAshtakootaGunaMilan(factSheetA.moonProfile, factSheetB.moonProfile, false);

  assert(ashtakoota.kootas.length === 8, `Ashtakoota contains 8 kootas (got: ${ashtakoota.kootas.length})`);
  assert(ashtakoota.totalPoints >= 18, `Ashtakoota score is favorable/auspicious (${ashtakoota.totalPoints}/36 Gunas)`);
  
  const varna = ashtakoota.kootas.find(k => k.id === 'varna');
  const vashya = ashtakoota.kootas.find(k => k.id === 'vashya');
  const tara = ashtakoota.kootas.find(k => k.id === 'tara');
  const yoni = ashtakoota.kootas.find(k => k.id === 'yoni');
  const grahaMaitri = ashtakoota.kootas.find(k => k.id === 'graha_maitri');
  const gana = ashtakoota.kootas.find(k => k.id === 'gana');
  const bhakoot = ashtakoota.kootas.find(k => k.id === 'bhakoot');
  const nadi = ashtakoota.kootas.find(k => k.id === 'nadi');

  assert(varna !== undefined, `Varna koota calculated (${varna?.obtainedPoints}/${varna?.maxPoints})`);
  assert(vashya !== undefined, `Vashya koota calculated (${vashya?.obtainedPoints}/${vashya?.maxPoints})`);
  assert(tara !== undefined, `Tara koota calculated (${tara?.obtainedPoints}/${tara?.maxPoints})`);
  assert(yoni !== undefined, `Yoni koota calculated (${yoni?.obtainedPoints}/${yoni?.maxPoints})`);
  assert(grahaMaitri !== undefined, `Graha Maitri calculated (${grahaMaitri?.obtainedPoints}/${grahaMaitri?.maxPoints})`);
  assert(gana?.obtainedPoints === 6, `Gana koota is Manushya-Manushya full points (${gana?.obtainedPoints}/6)`);
  assert(bhakoot?.obtainedPoints === 7, `Bhakoot is 4-10 auspicious relationship (${bhakoot?.obtainedPoints}/7)`);
  assert(nadi?.obtainedPoints === 8, `Nadi koota is Antya-Madhya different full points (${nadi?.obtainedPoints}/8)`);

  const manglik = evaluateCoupleManglikAlignment(factSheetA, factSheetB, false);
  assert(manglik.partnerAManglik !== undefined, `Person A Manglik evaluated`);
  assert(manglik.partnerBManglik !== undefined, `Person B Manglik evaluated`);
  assert(manglik.isAligned === true, `Manglik couple dynamic is aligned`);

  // 3. Profile Derivation in English and Hindi
  console.log('\n--- TEST GROUP 3: Deterministic Profile Derivation (EN & HI) ---');
  const inputDataEn = {
    seekerName: "Ayush Mawandia",
    dob: "1990-03-04",
    tob: "03:10",
    pob: "Dumka, Jharkhand, India",
    partnerName: "Monika Mawandia",
    partnerDob: "1989-06-10",
    partnerTob: "10:00",
    partnerPob: "Dumka, Jharkhand, India",
    isHindi: false,
    orderId: "AK-STAGE8-TEST-EN"
  };

  const inputDataHi = {
    ...inputDataEn,
    isHindi: true,
    orderId: "AK-STAGE8-TEST-HI"
  };

  const profileEn = deriveCompatibilityProfile(inputDataEn, new Date('2026-06-01T00:00:00Z'));
  const profileHi = deriveCompatibilityProfile(inputDataHi, new Date('2026-06-01T00:00:00Z'));

  assert(profileEn.partnerA.moonSign === 'Taurus', `EN Profile Partner A Moon is Taurus`);
  assert(profileHi.partnerA.moonSignHi === 'वृषभ', `HI Profile Partner A Moon is वृषभ`);
  assert(profileEn.partnerB.moonSign === 'Leo', `EN Profile Partner B Moon is Leo`);
  assert(profileHi.partnerB.moonSignHi === 'सिंह', `HI Profile Partner B Moon is सिंह`);

  assert(profileEn.keyStrengthsEn.length === 4, `4 Key Strengths in English`);
  assert(profileHi.keyStrengthsHi.length === 4, `4 Key Strengths in Hindi`);
  assert(profileEn.growthAreasEn.length === 3, `3 Growth Areas in English`);
  assert(profileHi.growthAreasHi.length === 3, `3 Growth Areas in Hindi`);

  // 4. Complete 11-Page HTML Generation (English)
  console.log('\n--- TEST GROUP 4: English 11-Page HTML Generation & Safety Audit ---');
  const htmlEn = generateCompleteCompatibilityReportHTML(inputDataEn);

  assert(htmlEn.length > 8000, `English report HTML length is solid (${htmlEn.length} bytes)`);
  assert(htmlEn.includes('Ayush Mawandia &amp; Monika Mawandia') || htmlEn.includes('Ayush Mawandia & Monika Mawandia'), `Contains couple names`);
  assert(htmlEn.includes('Sagittarius'), `Contains Person A Lagna Sagittarius`);
  assert(htmlEn.includes('Leo'), `Contains Person B Lagna Leo`);
  assert(htmlEn.includes('Rohini'), `Contains Person A Moon Nakshatra Rohini`);
  assert(htmlEn.includes('Purva Phalguni'), `Contains Person B Moon Nakshatra Purva Phalguni`);
  assert(htmlEn.includes('Vedic Ashtakoota Gun Milan Score'), `Contains Ashtakoota header`);
  assert(htmlEn.includes('Sacred Ashtakoota 8 Dimensions Breakdown'), `Contains 8 dimensions table`);

  // Verify all 11 pages are present
  for (let p = 1; p <= 11; p++) {
    assert(htmlEn.includes(`id="page-${p}"`), `Page ${p} container exists`);
  }

  // 5. Complete 11-Page HTML Generation (Hindi)
  console.log('\n--- TEST GROUP 5: Hindi 11-Page HTML Generation & Parity ---');
  const htmlHi = generateCompleteCompatibilityReportHTML(inputDataHi);

  assert(htmlHi.length > 8000, `Hindi report HTML length is solid (${htmlHi.length} bytes)`);
  assert(htmlHi.includes('धनु') || htmlHi.includes('Sagittarius'), `Contains Hindi Lagna term`);
  assert(htmlHi.includes('वृषभ'), `Contains Hindi Moon sign वृषभ`);
  assert(htmlHi.includes('सिंह'), `Contains Hindi Moon sign सिंह`);
  assert(htmlHi.includes('अष्टकूट 8 आयामों का विस्तृत विश्लेषण'), `Contains Hindi 8 Kootas table header`);

  for (let p = 1; p <= 11; p++) {
    assert(htmlHi.includes(`id="page-${p}"`), `Hindi Page ${p} container exists`);
  }

  // 6. Non-Fatalistic Language & Astrological Ethics Audit
  console.log('\n--- TEST GROUP 6: Non-Fatalistic Safety & Quality Boundaries ---');
  const forbiddenPhrases = [
    'guaranteed divorce',
    'will get divorced',
    'guaranteed separation',
    'unavoidable separation',
    'destined to break up',
    'guaranteed cheating',
    'will cheat',
    'marriage is doomed',
    'fatalistic',
    'Math.random'
  ];

  for (const phrase of forbiddenPhrases) {
    const hasForbiddenEn = htmlEn.toLowerCase().includes(phrase.toLowerCase());
    const hasForbiddenHi = htmlHi.toLowerCase().includes(phrase.toLowerCase());
    assert(!hasForbiddenEn && !hasForbiddenHi, `No forbidden phrase: "${phrase}"`);
  }

  // Check ethical boundary declaration presence
  assert(htmlEn.includes('Ethical Astrological Declaration'), `English report includes Ethical Declaration`);
  assert(htmlHi.includes('नैतिक ज्योतिषीय घोषणा एवं मर्यादा'), `Hindi report includes Ethical Declaration in Hindi`);

  // Final Summary
  console.log('\n===============================================================');
  console.log(`TEST RESULTS: ${passedTests}/${totalTests} PASSED (${failedTests} FAILED)`);
  console.log('===============================================================');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runStage8CompatibilityValidation().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
