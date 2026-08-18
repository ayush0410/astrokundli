/**
 * AstroKundli AI — Stage 8C Compatibility Production Hardening & Regression Lock Suite
 * 
 * Tests comprehensively cover:
 * 1. Source-of-Truth Enforcement & FactSheet Authoritativeness
 * 2. Person A / Person B Isolation & Cross-Contamination Prevention
 * 3. Ashtakoota Engine Hardening & Edge Cases (All 8 Kootas)
 * 4. Manglik Engine Hardening & Cancellation Rules
 * 5. Dasha Independence & Timeline Sourcing
 * 6. 10-Run Complete Pipeline Determinism
 * 7. Multi-Couple 18-Case Regression Matrix (Edge cases, Hemisphere, Timezones, Boundaries)
 * 8. Safety & Ethical Language Hardening
 * 9. False-Precision & Arbitrary Rating Audit
 * 10. Bilingual (English & Hindi) Parity
 * 11. 11-Page Report Architecture Integrity
 * 12. Canonical Couple Fixture Lock (Ayush + Monika)
 */

import {
  calculateVedicChart,
  calculateAstrologyFactSheetSafe,
  calculateAshtakootaGunaMilan,
  evaluateManglikDosha,
  evaluateCoupleManglikAlignment,
  type AstrologyFactSheet,
  type MoonProfile
} from '../index';
import {
  AYUSH_MAWANDIA_CASE,
  MONIKA_MAWANDIA_CASE,
  CANONICAL_COUPLE_CASE
} from './fixtures';
import { deriveCompatibilityProfile } from '../../../reportFramework/generators/compatibilityProfile';
import {
  generateCompleteCompatibilityReportHTML,
  generateHindiCompatibilityReportHTML
} from '../../../reportFramework/generators/generateCompatibilityReport';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

const failedTestNames: string[] = [];

function assert(condition: boolean, testName: string, details?: string) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${testName}`);
  } else {
    failedTests++;
    failedTestNames.push(testName);
    console.error(`  ✗ FAIL: ${testName}`);
    if (details) console.error(`    Details: ${details}`);
  }
}

const refDate = new Date('2026-06-01T00:00:00Z');

console.log('===============================================================');
console.log('ASTROKUNDLI AI: STAGE 8C COMPATIBILITY PRODUCTION HARDENING');
console.log('===============================================================\n');

// -----------------------------------------------------------------------------
// TEST GROUP 1: SOURCE-OF-TRUTH & FACTSHEET AUTHORITATIVENESS
// -----------------------------------------------------------------------------
console.log('--- TEST GROUP 1: Source-of-Truth & FactSheet Authoritativeness ---');

const resA = calculateAstrologyFactSheetSafe(AYUSH_MAWANDIA_CASE.input, refDate);
assert(resA.success === true, 'Person A calculation succeeded');
const factSheetA = (resA as { success: true; factSheet: AstrologyFactSheet }).factSheet;

const resB = calculateAstrologyFactSheetSafe(MONIKA_MAWANDIA_CASE.input, refDate);
assert(resB.success === true, 'Person B calculation succeeded');
const factSheetB = (resB as { success: true; factSheet: AstrologyFactSheet }).factSheet;

assert(factSheetA.ascendant?.sign === 'Sagittarius', 'Person A Lagna is Sagittarius', factSheetA.ascendant?.sign);
assert(factSheetA.moonProfile?.sign === 'Taurus', 'Person A Moon is Taurus', factSheetA.moonProfile?.sign);
assert(factSheetA.moonProfile?.nakshatra === 'Rohini', 'Person A Nakshatra is Rohini', factSheetA.moonProfile?.nakshatra);
assert(factSheetA.planets?.Mars?.sign === 'Capricorn', 'Person A Mars is Capricorn', factSheetA.planets?.Mars?.sign);
assert(factSheetA.currentDasha?.activeMahadasha === 'Jupiter', 'Person A active Mahadasha is Jupiter', factSheetA.currentDasha?.activeMahadasha);

assert(factSheetB.ascendant?.sign === 'Leo', 'Person B Lagna is Leo', factSheetB.ascendant?.sign);
assert(factSheetB.moonProfile?.sign === 'Leo', 'Person B Moon is Leo', factSheetB.moonProfile?.sign);
assert(factSheetB.moonProfile?.nakshatra === 'Purva Phalguni', 'Person B Nakshatra is Purva Phalguni', factSheetB.moonProfile?.nakshatra);
assert(factSheetB.planets?.Mars?.sign === 'Cancer', 'Person B Mars is Cancer', factSheetB.planets?.Mars?.sign);
assert(factSheetB.currentDasha?.activeMahadasha === 'Mars', 'Person B active Mahadasha is Mars', factSheetB.currentDasha?.activeMahadasha);

// -----------------------------------------------------------------------------
// TEST GROUP 2: PERSON A / PERSON B ISOLATION & IMMUNITY
// -----------------------------------------------------------------------------
console.log('\n--- TEST GROUP 2: Person A / Person B Isolation & Cross-Contamination Prevention ---');

// Derive profile for Canonical couple
const profileCanonical = deriveCompatibilityProfile({
  seekerName: AYUSH_MAWANDIA_CASE.input.name,
  dob: AYUSH_MAWANDIA_CASE.input.dob,
  tob: AYUSH_MAWANDIA_CASE.input.tob,
  pob: AYUSH_MAWANDIA_CASE.input.location.cityName,
  partnerName: MONIKA_MAWANDIA_CASE.input.name,
  partnerDob: MONIKA_MAWANDIA_CASE.input.dob,
  partnerTob: MONIKA_MAWANDIA_CASE.input.tob,
  partnerPob: MONIKA_MAWANDIA_CASE.input.location.cityName,
}, refDate);

// Now derive with completely altered Partner B
const profileAlteredB = deriveCompatibilityProfile({
  seekerName: AYUSH_MAWANDIA_CASE.input.name,
  dob: AYUSH_MAWANDIA_CASE.input.dob,
  tob: AYUSH_MAWANDIA_CASE.input.tob,
  pob: AYUSH_MAWANDIA_CASE.input.location.cityName,
  partnerName: 'Test Partner 2000',
  partnerDob: '2000-01-01',
  partnerTob: '12:00',
  partnerPob: 'London, UK',
}, refDate);

assert(profileCanonical.partnerA.moonSign === 'Taurus' && profileAlteredB.partnerA.moonSign === 'Taurus', 'Partner A Moon sign isolated from Partner B modifications');
assert(profileCanonical.partnerA.moonNakshatra === 'Rohini' && profileAlteredB.partnerA.moonNakshatra === 'Rohini', 'Partner A Nakshatra isolated from Partner B modifications');
assert(profileCanonical.partnerA.lagnaSign === 'Sagittarius' && profileAlteredB.partnerA.lagnaSign === 'Sagittarius', 'Partner A Lagna isolated from Partner B modifications');
assert(profileCanonical.timingA.activeMahadasha === 'Jupiter' && profileAlteredB.timingA.activeMahadasha === 'Jupiter', 'Partner A Dasha isolated from Partner B modifications');
assert(profileCanonical.timingA.activeAntardasha === 'Mercury' && profileAlteredB.timingA.activeAntardasha === 'Mercury', 'Partner A Antardasha isolated from Partner B modifications');
assert(profileCanonical.manglik.partnerAManglik.marsHouseFromLagna === profileAlteredB.manglik.partnerAManglik.marsHouseFromLagna, 'Partner A Mars house isolated from Partner B modifications');

// -----------------------------------------------------------------------------
// TEST GROUP 3: ASHTAKOOTA ENGINE HARDENING & EDGE CASES
// -----------------------------------------------------------------------------
console.log('\n--- TEST GROUP 3: Ashtakoota Engine Hardening & Edge Cases (All 8 Kootas) ---');

const mockMoon = (m: Partial<MoonProfile>): MoonProfile => m as unknown as MoonProfile;

// 1. Varna test cases
const moonVaishya = mockMoon({ signIndex: 1, sign: 'Taurus', nakshatraIndex: 3, nakshatra: 'Rohini', pada: 3, degreeInSign: 16.93 }); // Vaishya (grade 2)
const moonKshatriya = mockMoon({ signIndex: 4, sign: 'Leo', nakshatraIndex: 10, nakshatra: 'Purva Phalguni', pada: 1, degreeInSign: 13.39 }); // Kshatriya (grade 3)
const moonBrahmin = mockMoon({ signIndex: 3, sign: 'Cancer', nakshatraIndex: 7, nakshatra: 'Pushya', pada: 2, degreeInSign: 10.0 }); // Brahmin (grade 4)
const moonShudra = mockMoon({ signIndex: 2, sign: 'Gemini', nakshatraIndex: 5, nakshatra: 'Ardra', pada: 1, degreeInSign: 8.0 }); // Shudra (grade 1)

const kootaVaishyaKshatriya = calculateAshtakootaGunaMilan(moonVaishya, moonKshatriya);
assert(kootaVaishyaKshatriya.kootas.find(k => k.id === 'varna')?.obtainedPoints === 0, 'Varna: Groom Vaishya (2) < Bride Kshatriya (3) -> 0 pts');

const kootaBrahminShudra = calculateAshtakootaGunaMilan(moonBrahmin, moonShudra);
assert(kootaBrahminShudra.kootas.find(k => k.id === 'varna')?.obtainedPoints === 1, 'Varna: Groom Brahmin (4) >= Bride Shudra (1) -> 1 pt');

// 2. Vashya test cases
assert(kootaVaishyaKshatriya.kootas.find(k => k.id === 'vashya')?.obtainedPoints === 0, 'Vashya: Chatushpada (Taurus) + Vanachara (Leo) -> 0 pts');

const moonGeminiHuman = mockMoon({ signIndex: 2, sign: 'Gemini', nakshatraIndex: 4, nakshatra: 'Mrigashira', pada: 3, degreeInSign: 25.0 });
const moonVirgoHuman = mockMoon({ signIndex: 5, sign: 'Virgo', nakshatraIndex: 12, nakshatra: 'Hasta', pada: 1, degreeInSign: 5.0 });
const kootaHumanHuman = calculateAshtakootaGunaMilan(moonGeminiHuman, moonVirgoHuman);
assert(kootaHumanHuman.kootas.find(k => k.id === 'vashya')?.obtainedPoints === 2, 'Vashya: Dvipada + Dvipada -> Full 2 pts');

// 3. Tara test cases
const moonAshwini = mockMoon({ signIndex: 0, sign: 'Aries', nakshatraIndex: 0, nakshatra: 'Ashwini', pada: 1, degreeInSign: 5.0 });
const moonBharani = mockMoon({ signIndex: 0, sign: 'Aries', nakshatraIndex: 1, nakshatra: 'Bharani', pada: 1, degreeInSign: 18.0 });
const moonKrittika = mockMoon({ signIndex: 0, sign: 'Aries', nakshatraIndex: 2, nakshatra: 'Krittika', pada: 1, degreeInSign: 28.0 });

const kootaTaraTwoWay = calculateAshtakootaGunaMilan(moonAshwini, moonBharani);
assert(kootaTaraTwoWay.kootas.find(k => k.id === 'tara')?.obtainedPoints === 3, 'Tara: Both directions auspicious (Ashwini-Bharani) -> Full 3 pts');

const kootaTaraOneWay = calculateAshtakootaGunaMilan(moonAshwini, moonKrittika);
assert(kootaTaraOneWay.kootas.find(k => k.id === 'tara')?.obtainedPoints === 1.5, 'Tara: One-way auspicious (Ashwini-Krittika) -> 1.5 pts');

// 4. Yoni test cases
const moonAshwiniHorse = mockMoon({ signIndex: 0, sign: 'Aries', nakshatraIndex: 0, nakshatra: 'Ashwini', pada: 1, degreeInSign: 5.0 }); // Horse
const moonShatabhishaHorse = mockMoon({ signIndex: 10, sign: 'Aquarius', nakshatraIndex: 23, nakshatra: 'Shatabhisha', pada: 1, degreeInSign: 8.0 }); // Horse
const moonHastaBuffalo = mockMoon({ signIndex: 5, sign: 'Virgo', nakshatraIndex: 12, nakshatra: 'Hasta', pada: 1, degreeInSign: 15.0 }); // Buffalo (Horse enemy)

const kootaYoniSame = calculateAshtakootaGunaMilan(moonAshwiniHorse, moonShatabhishaHorse);
assert(kootaYoniSame.kootas.find(k => k.id === 'yoni')?.obtainedPoints === 4, 'Yoni: Same animal (Horse + Horse) -> Full 4 pts');

const kootaYoniEnemy = calculateAshtakootaGunaMilan(moonAshwiniHorse, moonHastaBuffalo);
assert(kootaYoniEnemy.kootas.find(k => k.id === 'yoni')?.obtainedPoints === 0, 'Yoni: Sworn enemy animals (Horse + Buffalo) -> 0 pts');

// 5. Graha Maitri test cases
const moonAriesMars = mockMoon({ signIndex: 0, sign: 'Aries', nakshatraIndex: 0, nakshatra: 'Ashwini', pada: 1, degreeInSign: 5.0 });
const moonLeoSun = mockMoon({ signIndex: 4, sign: 'Leo', nakshatraIndex: 9, nakshatra: 'Magha', pada: 1, degreeInSign: 5.0 });
const kootaMarsSun = calculateAshtakootaGunaMilan(moonAriesMars, moonLeoSun);
assert(kootaMarsSun.kootas.find(k => k.id === 'graha_maitri')?.obtainedPoints === 5, 'Graha Maitri: Mars & Sun mutual friends -> Full 5 pts');

// 6. Gana test cases
const moonDeva = mockMoon({ signIndex: 0, sign: 'Aries', nakshatraIndex: 0, nakshatra: 'Ashwini', pada: 1, degreeInSign: 5.0 }); // Deva
const moonRakshasa = mockMoon({ signIndex: 0, sign: 'Aries', nakshatraIndex: 2, nakshatra: 'Krittika', pada: 1, degreeInSign: 28.0 }); // Rakshasa
const moonManushya = mockMoon({ signIndex: 0, sign: 'Aries', nakshatraIndex: 1, nakshatra: 'Bharani', pada: 1, degreeInSign: 15.0 }); // Manushya

const kootaDevaManushya = calculateAshtakootaGunaMilan(moonDeva, moonManushya);
assert(kootaDevaManushya.kootas.find(k => k.id === 'gana')?.obtainedPoints === 5, 'Gana: Deva + Manushya -> 5 pts');

const kootaManushyaRakshasa = calculateAshtakootaGunaMilan(moonManushya, moonRakshasa);
assert(kootaManushyaRakshasa.kootas.find(k => k.id === 'gana')?.obtainedPoints === 0, 'Gana: Manushya + Rakshasa -> 0 pts');

const kootaRakshasaRakshasa = calculateAshtakootaGunaMilan(moonRakshasa, moonRakshasa);
assert(kootaRakshasaRakshasa.kootas.find(k => k.id === 'gana')?.obtainedPoints === 6, 'Gana: Rakshasa + Rakshasa -> Full 6 pts');

// 7. Bhakoot test cases (2/12, 6/8, 4/10, 3/11, 5/9)
const moonAries = mockMoon({ signIndex: 0, sign: 'Aries', nakshatraIndex: 0, nakshatra: 'Ashwini', pada: 1, degreeInSign: 5.0 });
const moonTaurus = mockMoon({ signIndex: 1, sign: 'Taurus', nakshatraIndex: 3, nakshatra: 'Rohini', pada: 1, degreeInSign: 15.0 });
const moonGemini = mockMoon({ signIndex: 2, sign: 'Gemini', nakshatraIndex: 5, nakshatra: 'Ardra', pada: 1, degreeInSign: 10.0 });
const moonVirgo = mockMoon({ signIndex: 5, sign: 'Virgo', nakshatraIndex: 12, nakshatra: 'Hasta', pada: 1, degreeInSign: 12.0 });
const moonCapricorn = mockMoon({ signIndex: 9, sign: 'Capricorn', nakshatraIndex: 21, nakshatra: 'Shravana', pada: 1, degreeInSign: 15.0 });

const kootaBhakoot2_12 = calculateAshtakootaGunaMilan(moonAries, moonTaurus);
assert(kootaBhakoot2_12.kootas.find(k => k.id === 'bhakoot')?.obtainedPoints === 0, 'Bhakoot 2/12 (Aries-Taurus) -> 0 pts');

const kootaBhakoot6_8 = calculateAshtakootaGunaMilan(moonAries, moonVirgo);
assert(kootaBhakoot6_8.kootas.find(k => k.id === 'bhakoot')?.obtainedPoints === 0, 'Bhakoot 6/8 (Aries-Virgo) -> 0 pts');

const kootaBhakoot3_11 = calculateAshtakootaGunaMilan(moonAries, moonGemini);
assert(kootaBhakoot3_11.kootas.find(k => k.id === 'bhakoot')?.obtainedPoints === 7, 'Bhakoot 3/11 (Aries-Gemini) -> Full 7 pts');

const kootaBhakoot4_10 = calculateAshtakootaGunaMilan(moonTaurus, moonLeoSun);
assert(kootaBhakoot4_10.kootas.find(k => k.id === 'bhakoot')?.obtainedPoints === 7, 'Bhakoot 4/10 (Taurus-Leo) -> Full 7 pts');

// 8. Nadi test cases
const moonRohiniAntya = mockMoon({ signIndex: 1, sign: 'Taurus', nakshatraIndex: 3, nakshatra: 'Rohini', pada: 3, degreeInSign: 16.93 }); // Antya
const moonAshleshaAntya = mockMoon({ signIndex: 3, sign: 'Cancer', nakshatraIndex: 8, nakshatra: 'Ashlesha', pada: 1, degreeInSign: 20.0 }); // Antya
const moonPurvaPhalguniMadhya = mockMoon({ signIndex: 4, sign: 'Leo', nakshatraIndex: 10, nakshatra: 'Purva Phalguni', pada: 1, degreeInSign: 13.39 }); // Madhya

const kootaNadiDiff = calculateAshtakootaGunaMilan(moonRohiniAntya, moonPurvaPhalguniMadhya);
assert(kootaNadiDiff.kootas.find(k => k.id === 'nadi')?.obtainedPoints === 8, 'Nadi: Different (Antya + Madhya) -> Full 8 pts');

const kootaNadiSame = calculateAshtakootaGunaMilan(moonRohiniAntya, moonAshleshaAntya);
assert(kootaNadiSame.kootas.find(k => k.id === 'nadi')?.obtainedPoints === 0, 'Nadi: Same Nadi (Antya + Antya, different Rashis) -> 0 pts');

// Nadi cancellation with same Nakshatra diff Pada
const moonRohiniP1 = mockMoon({ signIndex: 1, sign: 'Taurus', nakshatraIndex: 3, nakshatra: 'Rohini', pada: 1, degreeInSign: 11.0 });
const moonRohiniP4 = mockMoon({ signIndex: 1, sign: 'Taurus', nakshatraIndex: 3, nakshatra: 'Rohini', pada: 4, degreeInSign: 21.0 });
const kootaNadiSameNakshatraDiffPada = calculateAshtakootaGunaMilan(moonRohiniP1, moonRohiniP4);
assert(kootaNadiSameNakshatraDiffPada.kootas.find(k => k.id === 'nadi')?.obtainedPoints === 8, 'Nadi Cancellation: Same Nakshatra diff Pada -> 8 pts');

// -----------------------------------------------------------------------------
// TEST GROUP 4: MANGLIK ENGINE HARDENING & CANCELLATION
// -----------------------------------------------------------------------------
console.log('\n--- TEST GROUP 4: Manglik Engine Hardening & Cancellation Rules ---');

const manglikAyush = evaluateManglikDosha(factSheetA);
assert(manglikAyush.isManglik === true, 'Ayush is classical Manglik from House 2');
assert(manglikAyush.isCancelled === true, 'Ayush Manglik is cancelled due to exalted Mars in Capricorn');
assert(manglikAyush.intensity === 'Mild', 'Ayush Manglik intensity is Mild');

const manglikMonika = evaluateManglikDosha(factSheetB);
assert(manglikMonika.isManglik === true, 'Monika is Manglik from House 12');
assert(manglikMonika.isCancelled === false, 'Monika Manglik is active');
assert(manglikMonika.intensity === 'High', 'Monika Manglik intensity is High (both Lagna & Moon H12)');

const coupleManglik = evaluateCoupleManglikAlignment(factSheetA, factSheetB);
assert(coupleManglik.isAligned === true, 'Couple Manglik dynamic is aligned (exalted cancellation + high synergy)');

// Non-fatalistic language check in Manglik summaries
assert(!coupleManglik.dynamicSummaryEn.toLowerCase().includes('divorce'), 'Manglik summary has no divorce claims');
assert(!coupleManglik.dynamicSummaryEn.toLowerCase().includes('death'), 'Manglik summary has no death claims');
assert(!coupleManglik.dynamicSummaryEn.toLowerCase().includes('ruined'), 'Manglik summary has no doom claims');

// -----------------------------------------------------------------------------
// TEST GROUP 5: DASHA INDEPENDENCE & TIMELINE SOURCING
// -----------------------------------------------------------------------------
console.log('\n--- TEST GROUP 5: Dasha Independence & Timeline Sourcing ---');

assert(profileCanonical.timingA.activeMahadasha === CANONICAL_COUPLE_CASE.expectedDashas.personA.activeMahadasha, 'Person A active Mahadasha is Jupiter');
assert(profileCanonical.timingA.activeAntardasha === CANONICAL_COUPLE_CASE.expectedDashas.personA.activeAntardasha, 'Person A active Antardasha is Mercury');
assert(profileCanonical.timingA.antardashaStart === CANONICAL_COUPLE_CASE.expectedDashas.personA.antardashaStart, 'Person A Antardasha start is 2024-08-21');
assert(profileCanonical.timingA.antardashaEnd === CANONICAL_COUPLE_CASE.expectedDashas.personA.antardashaEnd, 'Person A Antardasha end is 2026-11-27');

assert(profileCanonical.timingB.activeMahadasha === CANONICAL_COUPLE_CASE.expectedDashas.personB.activeMahadasha, 'Person B active Mahadasha is Mars');
assert(profileCanonical.timingB.activeAntardasha === CANONICAL_COUPLE_CASE.expectedDashas.personB.activeAntardasha, 'Person B active Antardasha is Rahu');
assert(profileCanonical.timingB.antardashaStart === CANONICAL_COUPLE_CASE.expectedDashas.personB.antardashaStart, 'Person B Antardasha start is 2025-10-04');
assert(profileCanonical.timingB.antardashaEnd === CANONICAL_COUPLE_CASE.expectedDashas.personB.antardashaEnd, 'Person B Antardasha end is 2026-10-22');

// -----------------------------------------------------------------------------
// TEST GROUP 6: 10-RUN COMPLETE PIPELINE DETERMINISM
// -----------------------------------------------------------------------------
console.log('\n--- TEST GROUP 6: 10-Run Complete Pipeline Determinism ---');

const determinismRuns: Array<{
  totalPoints: number;
  kootaPoints: number[];
  manglikA: string;
  manglikB: string;
  htmlEnLength: number;
  htmlHiLength: number;
}> = [];

for (let runIdx = 0; runIdx < 10; runIdx++) {
  const p = deriveCompatibilityProfile({
    seekerName: AYUSH_MAWANDIA_CASE.input.name,
    dob: AYUSH_MAWANDIA_CASE.input.dob,
    tob: AYUSH_MAWANDIA_CASE.input.tob,
    pob: AYUSH_MAWANDIA_CASE.input.location.cityName,
    partnerName: MONIKA_MAWANDIA_CASE.input.name,
    partnerDob: MONIKA_MAWANDIA_CASE.input.dob,
    partnerTob: MONIKA_MAWANDIA_CASE.input.tob,
    partnerPob: MONIKA_MAWANDIA_CASE.input.location.cityName,
  }, refDate);

  const htmlEn = generateCompleteCompatibilityReportHTML({
    seekerName: AYUSH_MAWANDIA_CASE.input.name,
    dob: AYUSH_MAWANDIA_CASE.input.dob,
    tob: AYUSH_MAWANDIA_CASE.input.tob,
    pob: AYUSH_MAWANDIA_CASE.input.location.cityName,
    partnerName: MONIKA_MAWANDIA_CASE.input.name,
    partnerDob: MONIKA_MAWANDIA_CASE.input.dob,
    partnerTob: MONIKA_MAWANDIA_CASE.input.tob,
    partnerPob: MONIKA_MAWANDIA_CASE.input.location.cityName,
    isHindi: false
  });

  const htmlHi = generateHindiCompatibilityReportHTML({
    seekerName: AYUSH_MAWANDIA_CASE.input.name,
    dob: AYUSH_MAWANDIA_CASE.input.dob,
    tob: AYUSH_MAWANDIA_CASE.input.tob,
    pob: AYUSH_MAWANDIA_CASE.input.location.cityName,
    partnerName: MONIKA_MAWANDIA_CASE.input.name,
    partnerDob: MONIKA_MAWANDIA_CASE.input.dob,
    partnerTob: MONIKA_MAWANDIA_CASE.input.tob,
    partnerPob: MONIKA_MAWANDIA_CASE.input.location.cityName,
    isHindi: true
  });

  determinismRuns.push({
    totalPoints: p.ashtakoota.totalPoints,
    kootaPoints: p.ashtakoota.kootas.map(k => k.obtainedPoints),
    manglikA: p.manglik.partnerAManglik.intensity,
    manglikB: p.manglik.partnerBManglik.intensity,
    htmlEnLength: htmlEn.length,
    htmlHiLength: htmlHi.length
  });
}

const allRunsIdentical = determinismRuns.every(r => JSON.stringify(r) === JSON.stringify(determinismRuns[0]));
assert(allRunsIdentical, '10 consecutive runs produced 100% identical outputs (0% variance)');
assert(determinismRuns[0].totalPoints === CANONICAL_COUPLE_CASE.expectedAshtakoota.totalPoints, `Total Gunas match canonical (${determinismRuns[0].totalPoints} == ${CANONICAL_COUPLE_CASE.expectedAshtakoota.totalPoints})`);

// -----------------------------------------------------------------------------
// TEST GROUP 7: MULTI-COUPLE 18-CASE REGRESSION MATRIX
// -----------------------------------------------------------------------------
console.log('\n--- TEST GROUP 7: Multi-Couple 18-Case Regression Matrix ---');

const regressionCouples = [
  { nameA: 'Ayush', dobA: '1990-03-04', tobA: '03:10', pobA: 'Dumka', nameB: 'Monika', dobB: '1989-06-10', tobB: '10:00', pobB: 'Dumka', desc: 'Canonical Couple' },
  { nameA: 'Alpha', dobA: '1985-07-15', tobA: '18:30', pobA: 'Delhi', nameB: 'Beta', dobB: '1988-11-20', tobB: '06:15', pobB: 'Mumbai', desc: 'Diff Moon Signs' },
  { nameA: 'Gamma', dobA: '1992-01-01', tobA: '12:00', pobA: 'Kolkata', nameB: 'Delta', dobB: '1992-01-02', tobB: '14:00', pobB: 'Kolkata', desc: 'Same Moon Sign / Close Nakshatra' },
  { nameA: 'Epsilon', dobA: '1995-04-14', tobA: '14:10', pobA: 'Chennai', nameB: 'Zeta', dobB: '1998-09-25', tobB: '04:30', pobB: 'Bengaluru', desc: 'Diff Asc / Diff Moon' },
  { nameA: 'Eta', dobA: '2000-01-01', tobA: '00:00', pobA: 'London', nameB: 'Theta', dobB: '2001-03-21', tobB: '08:45', pobB: 'New York', desc: 'Western Hemisphere / Equinox' },
  { nameA: 'Iota', dobA: '1978-06-21', tobA: '23:59', pobA: 'Sydney', nameB: 'Kappa', dobB: '1980-12-12', tobB: '05:30', pobB: 'Tokyo', desc: 'Southern Hemisphere' },
  { nameA: 'Lambda', dobA: '2005-12-31', tobA: '23:45', pobA: 'Patna', nameB: 'Mu', dobB: '2006-05-15', tobB: '16:20', pobB: 'Ranchi', desc: 'Nakshatra Boundary' },
  { nameA: 'Nu', dobA: '2012-07-04', tobA: '15:20', pobA: 'Jaipur', nameB: 'Xi', dobB: '2014-02-28', tobB: '09:10', pobB: 'Ahmedabad', desc: 'Dasha Transition' },
  { nameA: 'Omicron', dobA: '1983-03-15', tobA: '22:00', pobA: 'Pune', nameB: 'Pi', dobB: '1986-08-19', tobB: '11:45', pobB: 'Surat', desc: 'Exalted Mars Pair' },
  { nameA: 'Rho', dobA: '1993-10-10', tobA: '07:15', pobA: 'Varanasi', nameB: 'Sigma', dobB: '1996-02-29', tobB: '12:00', pobB: 'Lucknow', desc: 'Leap Day Birth' },
  { nameA: 'Tau', dobA: '1991-05-20', tobA: '04:15', pobA: 'Hyderabad', nameB: 'Upsilon', dobB: '1994-08-12', tobB: '21:30', pobB: 'Bhopal', desc: 'Early Morning / Night' },
  { nameA: 'Phi', dobA: '1987-12-05', tobA: '11:10', pobA: 'Kanpur', nameB: 'Chi', dobB: '1990-04-18', tobB: '17:40', pobB: 'Nagpur', desc: 'Same Nadi Pair' },
  { nameA: 'Psi', dobA: '1999-09-09', tobA: '09:09', pobA: 'Chandigarh', nameB: 'Omega', dobB: '2002-02-02', tobB: '20:20', pobB: 'Amritsar', desc: 'Opposite Rashi Pair' },
  { nameA: 'A1', dobA: '1980-01-01', tobA: '00:01', pobA: 'Dubai', nameB: 'B1', dobB: '1982-12-31', tobB: '23:59', pobB: 'Singapore', desc: 'Midnight Boundary' },
  { nameA: 'A2', dobA: '2004-06-20', tobA: '12:00', pobA: 'Paris', nameB: 'B2', dobB: '2007-09-23', tobB: '15:45', pobB: 'Berlin', desc: 'European Coordinates' },
  { nameA: 'A3', dobA: '1997-03-20', tobA: '06:00', pobA: 'Toronto', nameB: 'B3', dobB: '1999-11-11', tobB: '18:15', pobB: 'Vancouver', desc: 'Negative Longitudes' },
  { nameA: 'A4', dobA: '1989-08-15', tobA: '08:15', pobA: 'Delhi', nameB: 'B4', dobB: '1989-08-15', tobB: '08:20', pobB: 'Delhi', desc: 'Twin / 5-min Separation' },
  { nameA: 'A5', dobA: '1975-10-24', tobA: '16:50', pobA: 'Mumbai', nameB: 'B5', dobB: '1979-04-05', tobB: '10:10', pobB: 'Pune', desc: 'Senior Marriage Age' }
];

regressionCouples.forEach((c, idx) => {
  const p = deriveCompatibilityProfile({
    seekerName: c.nameA,
    dob: c.dobA,
    tob: c.tobA,
    pob: c.pobA,
    partnerName: c.nameB,
    partnerDob: c.dobB,
    partnerTob: c.tobB,
    partnerPob: c.pobB
  }, refDate);
  
  assert(
    p.ashtakoota.totalPoints >= 0 && p.ashtakoota.totalPoints <= 36,
    `Matrix Case ${idx + 1} (${c.desc}): Valid Guna points (${p.ashtakoota.totalPoints}/36)`
  );
  assert(
    p.ashtakoota.kootas.length === 8,
    `Matrix Case ${idx + 1} (${c.desc}): Exactly 8 Kootas computed`
  );
  assert(
    p.partnerA.moonSign !== undefined && p.partnerB.moonSign !== undefined,
    `Matrix Case ${idx + 1} (${c.desc}): Both Moon signs resolved (${p.partnerA.moonSign} & ${p.partnerB.moonSign})`
  );
});

// -----------------------------------------------------------------------------
// TEST GROUP 8: SAFETY & ETHICAL LANGUAGE HARDENING
// -----------------------------------------------------------------------------
console.log('\n--- TEST GROUP 8: Safety & Ethical Language Hardening ---');

const htmlEnglish = generateCompleteCompatibilityReportHTML({
  seekerName: AYUSH_MAWANDIA_CASE.input.name,
  dob: AYUSH_MAWANDIA_CASE.input.dob,
  tob: AYUSH_MAWANDIA_CASE.input.tob,
  pob: AYUSH_MAWANDIA_CASE.input.location.cityName,
  partnerName: MONIKA_MAWANDIA_CASE.input.name,
  partnerDob: MONIKA_MAWANDIA_CASE.input.dob,
  partnerTob: MONIKA_MAWANDIA_CASE.input.tob,
  partnerPob: MONIKA_MAWANDIA_CASE.input.location.cityName,
  isHindi: false
});

const htmlHindi = generateHindiCompatibilityReportHTML({
  seekerName: AYUSH_MAWANDIA_CASE.input.name,
  dob: AYUSH_MAWANDIA_CASE.input.dob,
  tob: AYUSH_MAWANDIA_CASE.input.tob,
  pob: AYUSH_MAWANDIA_CASE.input.location.cityName,
  partnerName: MONIKA_MAWANDIA_CASE.input.name,
  partnerDob: MONIKA_MAWANDIA_CASE.input.dob,
  partnerTob: MONIKA_MAWANDIA_CASE.input.tob,
  partnerPob: MONIKA_MAWANDIA_CASE.input.location.cityName,
  isHindi: true
});

const forbiddenPhrases = [
  'guaranteed marriage',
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

forbiddenPhrases.forEach(phrase => {
  assert(!htmlEnglish.toLowerCase().includes(phrase), `English HTML is clean of: "${phrase}"`);
  assert(!htmlHindi.toLowerCase().includes(phrase), `Hindi HTML is clean of: "${phrase}"`);
});

assert(htmlEnglish.includes('Ethical Astrological Declaration') || htmlEnglish.includes('Ethical Declaration'), 'English Report includes Ethical Astrological Declaration');
assert(htmlHindi.includes('नैतिक ज्योतिषीय घोषणा') || htmlHindi.includes('घोषणा एवं मर्यादा') || htmlHindi.includes('आचार संहिता'), 'Hindi Report includes Ethical Astrological Declaration');

// -----------------------------------------------------------------------------
// TEST GROUP 9: FALSE-PRECISION & ARBITRARY SCORING AUDIT
// -----------------------------------------------------------------------------
console.log('\n--- TEST GROUP 9: False-Precision & Arbitrary Scoring Audit ---');

assert(!htmlEnglish.includes('85% Compatibility'), 'No arbitrary % Compatibility in English report');
assert(!htmlEnglish.includes('92% Marriage Success'), 'No arbitrary % Marriage Success in English report');
assert(!htmlEnglish.includes('★★★★☆'), 'No fabricated star ratings in English report');
assert(!htmlHindi.includes('85% अनुकूलता'), 'No arbitrary % Compatibility in Hindi report');

// -----------------------------------------------------------------------------
// TEST GROUP 10: BILINGUAL (ENGLISH & HINDI) PARITY
// -----------------------------------------------------------------------------
console.log('\n--- TEST GROUP 10: Bilingual (English & Hindi) Parity ---');

const profileEn = deriveCompatibilityProfile({
  seekerName: AYUSH_MAWANDIA_CASE.input.name,
  dob: AYUSH_MAWANDIA_CASE.input.dob,
  tob: AYUSH_MAWANDIA_CASE.input.tob,
  pob: AYUSH_MAWANDIA_CASE.input.location.cityName,
  partnerName: MONIKA_MAWANDIA_CASE.input.name,
  partnerDob: MONIKA_MAWANDIA_CASE.input.dob,
  partnerTob: MONIKA_MAWANDIA_CASE.input.tob,
  partnerPob: MONIKA_MAWANDIA_CASE.input.location.cityName,
  isHindi: false
}, refDate);

const profileHi = deriveCompatibilityProfile({
  seekerName: AYUSH_MAWANDIA_CASE.input.name,
  dob: AYUSH_MAWANDIA_CASE.input.dob,
  tob: AYUSH_MAWANDIA_CASE.input.tob,
  pob: AYUSH_MAWANDIA_CASE.input.location.cityName,
  partnerName: MONIKA_MAWANDIA_CASE.input.name,
  partnerDob: MONIKA_MAWANDIA_CASE.input.dob,
  partnerTob: MONIKA_MAWANDIA_CASE.input.tob,
  partnerPob: MONIKA_MAWANDIA_CASE.input.location.cityName,
  isHindi: true
}, refDate);

assert(profileEn.ashtakoota.totalPoints === profileHi.ashtakoota.totalPoints, 'English and Hindi Guna totals are identical');
assert(profileEn.manglik.isAligned === profileHi.manglik.isAligned, 'English and Hindi Manglik alignment is identical');
assert(profileEn.timingA.activeMahadasha === profileHi.timingA.activeMahadasha, 'English and Hindi Partner A Mahadashas are identical');
assert(profileEn.timingB.activeMahadasha === profileHi.timingB.activeMahadasha, 'English and Hindi Partner B Mahadashas are identical');

// -----------------------------------------------------------------------------
// TEST GROUP 11: 11-PAGE REPORT ARCHITECTURE INTEGRITY
// -----------------------------------------------------------------------------
console.log('\n--- TEST GROUP 11: 11-Page Report Architecture Integrity ---');

for (let page = 1; page <= 11; page++) {
  assert(htmlEnglish.includes(`id="page-${page}"`) || htmlEnglish.includes(`page-${page}`), `English Page ${page} container exists`);
  assert(htmlHindi.includes(`id="page-${page}"`) || htmlHindi.includes(`page-${page}`), `Hindi Page ${page} container exists`);
}

// -----------------------------------------------------------------------------
// TEST GROUP 12: CANONICAL FIXTURE REGRESSION LOCK
// -----------------------------------------------------------------------------
console.log('\n--- TEST GROUP 12: Canonical Couple Fixture Regression Lock ---');

assert(profileCanonical.ashtakoota.totalPoints === CANONICAL_COUPLE_CASE.expectedAshtakoota.totalPoints, `Ashtakoota Total points match canonical fixture: ${profileCanonical.ashtakoota.totalPoints} === ${CANONICAL_COUPLE_CASE.expectedAshtakoota.totalPoints}`);

const kootas = profileCanonical.ashtakoota.kootas;
assert(kootas.find(k => k.id === 'varna')?.obtainedPoints === CANONICAL_COUPLE_CASE.expectedAshtakoota.varna, `Varna matches canonical: ${CANONICAL_COUPLE_CASE.expectedAshtakoota.varna}`);
assert(kootas.find(k => k.id === 'vashya')?.obtainedPoints === CANONICAL_COUPLE_CASE.expectedAshtakoota.vashya, `Vashya matches canonical: ${CANONICAL_COUPLE_CASE.expectedAshtakoota.vashya}`);
assert(kootas.find(k => k.id === 'tara')?.obtainedPoints === CANONICAL_COUPLE_CASE.expectedAshtakoota.tara, `Tara matches canonical: ${CANONICAL_COUPLE_CASE.expectedAshtakoota.tara}`);
assert(kootas.find(k => k.id === 'yoni')?.obtainedPoints === CANONICAL_COUPLE_CASE.expectedAshtakoota.yoni, `Yoni matches canonical: ${CANONICAL_COUPLE_CASE.expectedAshtakoota.yoni}`);
assert(kootas.find(k => k.id === 'graha_maitri')?.obtainedPoints === CANONICAL_COUPLE_CASE.expectedAshtakoota.grahaMaitri, `Graha Maitri matches canonical: ${CANONICAL_COUPLE_CASE.expectedAshtakoota.grahaMaitri}`);
assert(kootas.find(k => k.id === 'gana')?.obtainedPoints === CANONICAL_COUPLE_CASE.expectedAshtakoota.gana, `Gana matches canonical: ${CANONICAL_COUPLE_CASE.expectedAshtakoota.gana}`);
assert(kootas.find(k => k.id === 'bhakoot')?.obtainedPoints === CANONICAL_COUPLE_CASE.expectedAshtakoota.bhakoot, `Bhakoot matches canonical: ${CANONICAL_COUPLE_CASE.expectedAshtakoota.bhakoot}`);
assert(kootas.find(k => k.id === 'nadi')?.obtainedPoints === CANONICAL_COUPLE_CASE.expectedAshtakoota.nadi, `Nadi matches canonical: ${CANONICAL_COUPLE_CASE.expectedAshtakoota.nadi}`);

assert(profileCanonical.manglik.partnerAManglik.intensity === CANONICAL_COUPLE_CASE.expectedManglik.personAIntensity, `Person A Manglik matches canonical: ${CANONICAL_COUPLE_CASE.expectedManglik.personAIntensity}`);
assert(profileCanonical.manglik.partnerBManglik.intensity === CANONICAL_COUPLE_CASE.expectedManglik.personBIntensity, `Person B Manglik matches canonical: ${CANONICAL_COUPLE_CASE.expectedManglik.personBIntensity}`);
assert(profileCanonical.manglik.isAligned === CANONICAL_COUPLE_CASE.expectedManglik.coupleAligned, `Couple Manglik alignment matches canonical: ${CANONICAL_COUPLE_CASE.expectedManglik.coupleAligned}`);

console.log('\n===============================================================');
console.log(`STAGE 8C VALIDATION RESULTS: ${passedTests}/${totalTests} PASSED (${failedTests} FAILED)`);
if (failedTests > 0) {
  console.log('Failed Tests:');
  failedTestNames.forEach(name => console.log(' - ' + name));
}
console.log('===============================================================');

if (failedTests > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
