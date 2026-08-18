import { calculateVedicChart } from '../engine';
import { calculateLahiriAyanamsha, LAHIRI_AYANAMSHA_CALIBRATION_POINTS } from '../ayanamsa';
import { validateAstrologyFactSheet, AstrologyValidationError } from '../validation';
import { AYUSH_MAWANDIA_CASE, EDGE_TEST_CASES } from './fixtures';
import { AstrologyFactSheet } from '../types';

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

async function runTestSuite() {
  console.log('===============================================================');
  console.log('ASTROKUNDLI AI: DETERMINISTIC ASTROLOGY ENGINE TEST SUITE');
  console.log('===============================================================\n');

  // ==========================================================
  // 1. LAHIRI AYANAMSHA CALIBRATION TESTS
  // ==========================================================
  console.log('--- TEST GROUP 1: Lahiri Ayanamsha Calibration Reference Points ---');
  for (const pt of LAHIRI_AYANAMSHA_CALIBRATION_POINTS) {
    const calc = calculateLahiriAyanamsha(pt.jd);
    const diff = Math.abs(calc - pt.expectedAyanamsaDeg);
    assert(
      diff <= pt.tolerance,
      `Ayanamsha for epoch [${pt.epoch}] (calc: ${calc.toFixed(4)}°, expected: ${pt.expectedAyanamsaDeg}°, diff: ${diff.toFixed(4)}°)`,
      { pt, calc, diff }
    );
  }

  // ==========================================================
  // 2. AYUSH MAWANDIA GROUND TRUTH CASE
  // ==========================================================
  console.log('\n--- TEST GROUP 2: Ground-Truth Case (Ayush Mawandia) ---');
  const ayushFactSheet = calculateVedicChart(AYUSH_MAWANDIA_CASE.input, new Date('2026-06-01T00:00:00Z'));

  assert(
    ayushFactSheet.birthInput.utcDateTimeStr === AYUSH_MAWANDIA_CASE.expected.utcDateIso,
    `UTC Date matches expected (${ayushFactSheet.birthInput.utcDateTimeStr} === ${AYUSH_MAWANDIA_CASE.expected.utcDateIso})`
  );

  const ayushAyanamsaDiff = Math.abs(
    ayushFactSheet.calculationConvention.ayanamshaValueDeg - AYUSH_MAWANDIA_CASE.expected.approxAyanamsaDeg
  );
  assert(
    ayushAyanamsaDiff < 0.01,
    `Lahiri Ayanamsha matches (${ayushFactSheet.calculationConvention.ayanamshaValueDeg.toFixed(4)}° ≈ ${AYUSH_MAWANDIA_CASE.expected.approxAyanamsaDeg}°)`
  );

  assert(
    ayushFactSheet.ascendant.sign === 'Sagittarius',
    `Ascendant is Sagittarius (got: ${ayushFactSheet.ascendant.sign} ${ayushFactSheet.ascendant.degreeInSign.toFixed(2)}°)`
  );

  assert(
    ayushFactSheet.moonProfile.sign === 'Taurus',
    `Moon Sign is Taurus (got: ${ayushFactSheet.moonProfile.sign} ${ayushFactSheet.moonProfile.degreeInSign.toFixed(2)}°)`
  );

  assert(
    ayushFactSheet.moonProfile.nakshatra === 'Rohini',
    `Moon Nakshatra is Rohini (got: ${ayushFactSheet.moonProfile.nakshatra})`
  );

  assert(
    ayushFactSheet.moonProfile.pada === 3,
    `Moon Pada is 3 (got: ${ayushFactSheet.moonProfile.pada})`
  );

  assert(
    ayushFactSheet.moonProfile.nakshatraLord === 'Moon',
    `Moon Nakshatra Lord is Moon (got: ${ayushFactSheet.moonProfile.nakshatraLord})`
  );

  const balYears = ayushFactSheet.dashaBalance.balanceYears;
  assert(
    balYears >= 4.80 && balYears <= 4.88,
    `Dasha Balance at Birth is ~4.84 years of Moon (got: ${balYears.toFixed(4)} yrs)`
  );

  // Check 2026 Active Dasha for Ayush
  const active2026 = ayushFactSheet.currentDasha;
  assert(
    active2026?.activeMahadasha === 'Jupiter',
    `Active Mahadasha in 2026 is Jupiter (got: ${active2026?.activeMahadasha})`
  );
  assert(
    active2026?.activeAntardasha === 'Mercury',
    `Active Antardasha in Mid-2026 is Mercury (got: ${active2026?.activeAntardasha})`
  );

  // Print exact timestamp table for Ayush
  console.log('\n  [Ayush Mawandia Detailed Timelines]');
  console.log(`    Ascendant : ${ayushFactSheet.ascendant.sign} at ${ayushFactSheet.ascendant.degreeInSign.toFixed(4)}° (House 1)`);
  console.log(`    Moon      : ${ayushFactSheet.moonProfile.sign} at ${ayushFactSheet.moonProfile.degreeInSign.toFixed(4)}° (Nakshatra: ${ayushFactSheet.moonProfile.nakshatra} Pada ${ayushFactSheet.moonProfile.pada})`);
  console.log(`    Birth Dasha Balance: ${ayushFactSheet.dashaBalance.balanceYears.toFixed(4)} yrs of ${ayushFactSheet.dashaBalance.startingLord} (${ayushFactSheet.dashaBalance.balanceYears.toFixed(0)}y ${ayushFactSheet.dashaBalance.balanceMonths}m ${ayushFactSheet.dashaBalance.balanceDays}d)`);
  console.log('    Mahadasha Sequence:');
  for (const md of ayushFactSheet.mahadashas) {
    console.log(`      • ${md.lord.padEnd(8)} : ${md.startDateFormatted} to ${md.endDateFormatted} (${md.startDateIso} -> ${md.endDateIso})`);
  }

  // Antardashas of Jupiter Mahadasha (2020-2036)
  const jupMd = ayushFactSheet.mahadashas.find(m => m.lord === 'Jupiter')!;
  console.log('\n    Jupiter Mahadasha Antardashas (2020 to 2036):');
  for (const ad of jupMd.antardashas) {
    console.log(`      - Jupiter-${ad.antardashaLord.padEnd(8)} : ${ad.startDateFormatted} to ${ad.endDateFormatted} (${ad.startDateIso} to ${ad.endDateIso}) [${(ad.durationYears * 12).toFixed(1)} mos]`);
  }

  // ==========================================================
  // 3. TEN COMPREHENSIVE EDGE CASES
  // ==========================================================
  console.log('\n--- TEST GROUP 3: 10 Comprehensive Global Edge Cases ---');
  for (const tc of EDGE_TEST_CASES) {
    console.log(`\n  Checking: ${tc.description}`);
    const fs = calculateVedicChart(tc.input);

    assert(
      fs.birthInput.utcDateTimeStr === tc.expected.utcDateIso,
      `[${tc.id}] UTC Date conversion (${fs.birthInput.utcDateTimeStr} === ${tc.expected.utcDateIso})`
    );

    const moonSidDiff = Math.abs(fs.moonProfile.siderealLongitude - tc.expected.moonSiderealApprox);
    assert(
      moonSidDiff < 0.15,
      `[${tc.id}] Sidereal Moon longitude (${fs.moonProfile.siderealLongitude.toFixed(2)}° ≈ ${tc.expected.moonSiderealApprox}°, diff: ${moonSidDiff.toFixed(3)}°)`
    );

    assert(
      fs.moonProfile.sign === tc.expected.moonSign,
      `[${tc.id}] Moon Sign (${fs.moonProfile.sign} === ${tc.expected.moonSign})`
    );

    assert(
      fs.moonProfile.nakshatra === tc.expected.moonNakshatra,
      `[${tc.id}] Moon Nakshatra (${fs.moonProfile.nakshatra} === ${tc.expected.moonNakshatra})`
    );

    assert(
      fs.moonProfile.pada === tc.expected.moonPada,
      `[${tc.id}] Moon Pada (${fs.moonProfile.pada} === ${tc.expected.moonPada})`
    );

    assert(
      fs.dashaBalance.startingLord === tc.expected.birthDashaLord,
      `[${tc.id}] Birth Dasha Lord (${fs.dashaBalance.startingLord} === ${tc.expected.birthDashaLord})`
    );

    const bal = fs.dashaBalance.balanceYears;
    assert(
      bal >= tc.expected.minBalanceYears && bal <= tc.expected.maxBalanceYears,
      `[${tc.id}] Dasha Balance (${bal.toFixed(2)} yrs in range [${tc.expected.minBalanceYears}, ${tc.expected.maxBalanceYears}])`
    );

    if (tc.expected.ascendantSign) {
      assert(
        fs.ascendant.sign === tc.expected.ascendantSign,
        `[${tc.id}] Ascendant Sign (${fs.ascendant.sign} === ${tc.expected.ascendantSign})`
      );
    }
  }

  // ==========================================================
  // 4. STRICT VALIDATION & ERROR POLICY TESTS
  // ==========================================================
  console.log('\n--- TEST GROUP 4: Strict Validation & Error Handling ---');
  
  // Test invalid input throwing error
  let caughtError = false;
  try {
    const corruptedFactSheet = JSON.parse(JSON.stringify(ayushFactSheet)) as AstrologyFactSheet;
    corruptedFactSheet.ascendant.siderealLongitude = 400; // Invalid longitude > 360
    validateAstrologyFactSheet(corruptedFactSheet);
  } catch (err: any) {
    if (err instanceof AstrologyValidationError) {
      caughtError = true;
    }
  }
  assert(caughtError, 'Validation error thrown for out-of-bounds Ascendant longitude (> 360)');

  // Test gap in Mahadashas throwing error
  caughtError = false;
  try {
    const corruptedFactSheet = JSON.parse(JSON.stringify(ayushFactSheet)) as AstrologyFactSheet;
    corruptedFactSheet.mahadashas[1].startTimestampMs += 1000000; // Gap between MD 1 and MD 2
    validateAstrologyFactSheet(corruptedFactSheet);
  } catch (err: any) {
    if (err instanceof AstrologyValidationError) {
      caughtError = true;
    }
  }
  assert(caughtError, 'Validation error thrown for discontinuous Mahadasha timestamps (gap detected)');

  // Test gap in Antardashas throwing error
  caughtError = false;
  try {
    const corruptedFactSheet = JSON.parse(JSON.stringify(ayushFactSheet)) as AstrologyFactSheet;
    corruptedFactSheet.mahadashas[3].antardashas[2].startTimestampMs += 50000; // Gap between AD 2 and AD 3
    validateAstrologyFactSheet(corruptedFactSheet);
  } catch (err: any) {
    if (err instanceof AstrologyValidationError) {
      caughtError = true;
    }
  }
  assert(caughtError, 'Validation error thrown for discontinuous Antardasha timestamps (gap detected)');

  // ==========================================================
  // 5. PERFORMANCE BENCHMARK (1,000 CHARTS)
  // ==========================================================
  console.log('\n--- TEST GROUP 5: Performance Benchmark ---');
  const ITERATIONS = 1000;
  const startHr = process.hrtime();
  
  for (let i = 0; i < ITERATIONS; i++) {
    calculateVedicChart(AYUSH_MAWANDIA_CASE.input);
  }
  
  const [sec, nano] = process.hrtime(startHr);
  const totalMs = sec * 1000 + nano / 1e6;
  const avgMs = totalMs / ITERATIONS;

  console.log(`  Executed ${ITERATIONS} full Vedic charts + Ascendant + Whole-Sign + 120yr Vimshottari in ${totalMs.toFixed(2)} ms`);
  console.log(`  Average calculation latency per chart: ${avgMs.toFixed(4)} ms`);
  assert(avgMs < 10.0, `Performance benchmark: average time per chart is < 10ms (actual: ${avgMs.toFixed(4)} ms)`);

  // ==========================================================
  // FINAL SUMMARY
  // ==========================================================
  console.log('\n===============================================================');
  console.log(`TEST SUMMARY: ${passedTests} / ${totalTests} PASSED (${failedTests} failed)`);
  console.log('===============================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runTestSuite().catch(err => {
  console.error('Fatal test runner error:', err);
  process.exit(1);
});
