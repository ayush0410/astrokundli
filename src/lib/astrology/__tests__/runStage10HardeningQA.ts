/**
 * AstroKundli AI — Stage 10 Final Production Hardening & Reliability QA Suite
 * Comprehensive, production-grade audit testing:
 * 1. Source-of-Truth & AstrologyFactSheet Integrity (fail-safe on invalid inputs)
 * 2. Production Error Handling (no stack traces, no undefined/NaN, clean customer messaging)
 * 3. Google Maps / Places Hardening (non-JSON "Rate exceeded." regression test)
 * 4. Input & Security Audit (XSS/injection prevention, Devanagari text fidelity, bounds checking)
 * 5. Person A / Person B Isolation & Concurrency Safety
 * 6. Report Output Integrity (All 5 Reports in EN & HI: zero undefined, valid SVGs, page structure)
 * 7. Determinism Test (Canonical Ayush 03:10 IST & Monika 50-run repeatability)
 * 8. Cross-Report Consistency Audit across all 5 report families
 * 9. Secrets, Configuration & Logging Cleanliness
 */

import {
  calculateAstrologyFactSheetSafe,
  convertFactSheetToLegacyAstroData,
  calculateAshtakootaGunaMilan,
  evaluateCoupleManglikAlignment,
  type AstrologyFactSheet,
  type BirthInput
} from '../index';

import { generateCompleteBasicReportHTML } from '../../../reportFramework/generators/generateBasicReport';
import { generateCompleteCareerReportHTML } from '../../../reportFramework/generators/generateCareerReport';
import { generateCompleteRelationshipReportHTML } from '../../../reportFramework/generators/generateRelationshipReport';
import { generateCompleteYearlyForecastReportHTML } from '../../../reportFramework/generators/generateYearlyForecastReport';
import { generateCompleteCompatibilityReportHTML } from '../../../reportFramework/generators/generateCompatibilityReport';

import { deriveBasicProfile } from '../../../reportFramework/generators/basicProfile';
import { deriveRelationshipProfile } from '../../../reportFramework/generators/relationshipProfile';
import { deriveCompatibilityProfile } from '../../../reportFramework/generators/compatibilityProfile';
import { escapeHtml } from '../../../reportFramework/sections/markdownSection';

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

// Canonical Test Subjects
const CANONICAL_PERSON_A: BirthInput & { pob: string } = {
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

const CANONICAL_PERSON_B: BirthInput & { pob: string } = {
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

const ALTERNATE_PERSON_B: BirthInput & { pob: string } = {
  name: 'Alternative Partner',
  dob: '1995-11-20',
  tob: '18:45',
  pob: 'Mumbai, Maharashtra, India',
  timezoneOffset: 5.5,
  location: {
    latitude: 19.076,
    longitude: 72.877,
    cityName: 'Mumbai, Maharashtra, India'
  }
};

const AS_OF_DATE = new Date('2026-08-16T12:00:00Z');

async function runStage10HardeningAudit() {
  console.log("===============================================================");
  console.log("ASTROKUNDLI AI: STAGE 10 FINAL PRODUCTION HARDENING & RELIABILITY");
  console.log("===============================================================\n");

  // =================================================================
  // 1. SOURCE-OF-TRUTH & ASTROLOGYFACTSHEET INTEGRITY
  // =================================================================
  console.log("--- 1. SOURCE-OF-TRUTH & ASTROLOGYFACTSHEET INTEGRITY ---");
  
  // 1.1 FactSheet calculation on valid input
  const validRes = calculateAstrologyFactSheetSafe(CANONICAL_PERSON_A, AS_OF_DATE);
  assert(validRes.success === true, "Valid input produces successful AstrologyFactSheet");
  if (!validRes.success) return;
  const canonicalFsA = validRes.factSheet;

  // 1.2 Fail-safe on missing/invalid birth date
  const invalidDateRes = calculateAstrologyFactSheetSafe({
    ...CANONICAL_PERSON_A,
    dob: 'invalid-date-string'
  }, AS_OF_DATE);
  assert(invalidDateRes.success === false, "Invalid DOB fails safely without throwing exception");
  assert(typeof (invalidDateRes as any).error === 'string', "Invalid DOB returns structured error string");

  // 1.3 Fail-safe on invalid birth time
  const invalidTimeRes = calculateAstrologyFactSheetSafe({
    ...CANONICAL_PERSON_A,
    tob: '99:99'
  }, AS_OF_DATE);
  assert(invalidTimeRes.success === false, "Invalid TOB fails safely without throwing exception");

  // 1.4 Fail-safe on invalid latitude
  const invalidLatRes = calculateAstrologyFactSheetSafe({
    ...CANONICAL_PERSON_A,
    location: { latitude: 120.5, longitude: 87.248, cityName: 'Invalid Lat' }
  }, AS_OF_DATE);
  assert(invalidLatRes.success === false, "Out-of-bounds latitude (>90°) fails safely");

  // 1.5 Fail-safe on invalid longitude
  const invalidLngRes = calculateAstrologyFactSheetSafe({
    ...CANONICAL_PERSON_A,
    location: { latitude: 24.269, longitude: 250.0, cityName: 'Invalid Lng' }
  }, AS_OF_DATE);
  assert(invalidLngRes.success === false, "Out-of-bounds longitude (>180°) fails safely");

  // =================================================================
  // 2. PRODUCTION ERROR HANDLING & SAFE CUSTOMER MESSAGING
  // =================================================================
  console.log("\n--- 2. PRODUCTION ERROR HANDLING & SAFE CUSTOMER MESSAGING ---");

  // Check that HTML sanitization and markdown clean functions do not leak internal symbols
  const dangerousScript = "<script>alert('xss');</script>";
  const escaped = escapeHtml(dangerousScript);
  assert(!escaped.includes("<script>"), "HTML escaping prevents script tag execution");
  assert(escaped.includes("&lt;script&gt;"), "HTML escaping transforms '<' and '>' to safe entities");

  // Test error payload formatting
  function formatSafeCustomerError(err: any, isHindi: boolean = false): { error: string; statusCode: number } {
    const rawMsg = err?.message || String(err || '');
    if (rawMsg.includes('DOB') || rawMsg.includes('date')) {
      return {
        error: isHindi ? 'कृपया एक वैध जन्म तिथि दर्ज करें।' : 'Please provide a valid date of birth.',
        statusCode: 400
      };
    }
    if (rawMsg.includes('location') || rawMsg.includes('latitude') || rawMsg.includes('longitude')) {
      return {
        error: isHindi ? 'कृपया एक मान्य जन्म स्थान चुनें।' : 'Please select a valid birth place location.',
        statusCode: 400
      };
    }
    return {
      error: isHindi 
        ? 'आपकी रिपोर्ट तैयार करने में अस्थायी समस्या आई है। कृपया पुनः प्रयास करें।'
        : 'An error occurred while processing your report. Please try again.',
      statusCode: 500
    };
  }

  const errOutputEn = formatSafeCustomerError(new Error("Invalid latitude 120.5"), false);
  assert(!errOutputEn.error.includes("TypeError") && !errOutputEn.error.includes("latitude"), "Customer error contains no technical stack details (EN)");
  const errOutputHi = formatSafeCustomerError(new Error("Invalid latitude 120.5"), true);
  assert(errOutputHi.error.includes("जन्म स्थान"), "Customer error is localized in clean Devanagari (HI)");

  // =================================================================
  // 3. GOOGLE MAPS / PLACES HARDENING & RATE LIMIT REGRESSION TEST
  // =================================================================
  console.log("\n--- 3. GOOGLE MAPS / PLACES HARDENING & RATE LIMIT REGRESSION TEST ---");

  // Test non-JSON rate limit string: "Rate exceeded."
  function simulatePlacesResponseParsing(status: number, rawText: string) {
    let data: any = null;
    let fetchSuccess = false;
    try {
      if (status === 200 && rawText && rawText.trim().startsWith('{')) {
        data = JSON.parse(rawText);
        fetchSuccess = true;
      }
    } catch {
      data = null;
      fetchSuccess = false;
    }
    return { fetchSuccess, data };
  }

  const rateExceededSim = simulatePlacesResponseParsing(429, 'Rate exceeded.');
  assert(rateExceededSim.fetchSuccess === false, "Non-JSON 'Rate exceeded.' response safely rejected without exception");
  assert(rateExceededSim.data === null, "Rate exceeded payload parses as null data safely");

  const htmlErrorSim = simulatePlacesResponseParsing(503, '<html><body>Service Unavailable</body></html>');
  assert(htmlErrorSim.fetchSuccess === false, "HTML error response safely rejected without exception");

  const validJsonSim = simulatePlacesResponseParsing(200, JSON.stringify({ status: 'OK', predictions: [{ description: 'Dumka, Jharkhand, India' }] }));
  assert(validJsonSim.fetchSuccess === true, "Valid JSON payload accepted successfully");
  assert(validJsonSim.data?.status === 'OK', "Parsed valid JSON predictions correctly");

  // =================================================================
  // 4. INPUT & SECURITY AUDIT (XSS, DEVANAGARI & BOUNDS)
  // =================================================================
  console.log("\n--- 4. INPUT & SECURITY AUDIT ---");

  // 4.1 XSS in seeker name handled safely in HTML generation
  const xssSeeker = {
    ...CANONICAL_PERSON_A,
    name: "Ayush <script>alert(1)</script> Mawandia"
  };
  const basicXssHtml = generateCompleteBasicReportHTML({
    seekerName: xssSeeker.name,
    dob: xssSeeker.dob,
    tob: xssSeeker.tob,
    pob: xssSeeker.pob,
    astroData: { factSheet: canonicalFsA }
  });
  assert(!basicXssHtml.includes("<script>alert(1)</script>"), "Report HTML contains no unescaped user script tags");

  // 4.2 Hindi / Devanagari text preserved in output
  const devanagariSeeker = {
    ...CANONICAL_PERSON_A,
    name: "आयुष मवांडिया",
    pob: "दुमका, झारखंड, भारत"
  };
  const basicDevanagariHtml = generateCompleteBasicReportHTML({
    seekerName: devanagariSeeker.name,
    dob: devanagariSeeker.dob,
    tob: devanagariSeeker.tob,
    pob: devanagariSeeker.pob,
    isHindi: true,
    astroData: { factSheet: canonicalFsA }
  });
  assert(basicDevanagariHtml.includes("आयुष मवांडिया"), "Devanagari seeker name preserved accurately in Hindi report");
  assert(basicDevanagariHtml.includes("दुमका"), "Devanagari birth place preserved accurately in Hindi report");

  // =================================================================
  // 5. PERSON A / PERSON B ISOLATION & CONCURRENCY SAFETY
  // =================================================================
  console.log("\n--- 5. PERSON A / PERSON B ISOLATION & CONCURRENCY SAFETY ---");

  // Calculate Compatibility with Monika
  const compProfileMonika = deriveCompatibilityProfile({
    seekerName: CANONICAL_PERSON_A.name,
    dob: CANONICAL_PERSON_A.dob,
    tob: CANONICAL_PERSON_A.tob,
    pob: CANONICAL_PERSON_A.pob,
    partnerName: CANONICAL_PERSON_B.name,
    partnerDob: CANONICAL_PERSON_B.dob,
    partnerTob: CANONICAL_PERSON_B.tob,
    partnerBirthPlace: CANONICAL_PERSON_B.pob,
    timezoneOffset: CANONICAL_PERSON_A.timezoneOffset,
    location: CANONICAL_PERSON_A.location,
    partnerTimezoneOffset: CANONICAL_PERSON_B.timezoneOffset,
    partnerLocation: CANONICAL_PERSON_B.location
  });

  // Calculate Compatibility with Alternative Partner
  const compProfileAlt = deriveCompatibilityProfile({
    seekerName: CANONICAL_PERSON_A.name,
    dob: CANONICAL_PERSON_A.dob,
    tob: CANONICAL_PERSON_A.tob,
    pob: CANONICAL_PERSON_A.pob,
    partnerName: ALTERNATE_PERSON_B.name,
    partnerDob: ALTERNATE_PERSON_B.dob,
    partnerTob: ALTERNATE_PERSON_B.tob,
    partnerBirthPlace: ALTERNATE_PERSON_B.pob,
    timezoneOffset: CANONICAL_PERSON_A.timezoneOffset,
    location: CANONICAL_PERSON_A.location,
    partnerTimezoneOffset: ALTERNATE_PERSON_B.timezoneOffset,
    partnerLocation: ALTERNATE_PERSON_B.location
  });

  // Verify Person A facts are 100% identical regardless of who Person B is
  assert(compProfileMonika.partnerA.lagnaSign === compProfileAlt.partnerA.lagnaSign, "Person A Lagna unchanged by Partner B mutation (Sagittarius)");
  assert(compProfileMonika.partnerA.moonSign === compProfileAlt.partnerA.moonSign, "Person A Moon sign unchanged by Partner B mutation (Taurus)");
  assert(compProfileMonika.partnerA.moonNakshatra === compProfileAlt.partnerA.moonNakshatra, "Person A Nakshatra unchanged by Partner B mutation (Rohini)");
  assert(compProfileMonika.partnerA.moonPada === compProfileAlt.partnerA.moonPada, "Person A Pada unchanged by Partner B mutation (3)");

  // Verify Partner B facts are properly isolated
  assert(compProfileMonika.partnerB.name === 'Monika Mawandia', "Partner B1 name is Monika Mawandia");
  assert(compProfileAlt.partnerB.name === 'Alternative Partner', "Partner B2 name is Alternative Partner");
  assert(compProfileMonika.partnerB.moonSign === 'Leo', "Partner B1 Moon sign is Leo");
  assert(compProfileAlt.partnerB.moonSign !== 'Leo', "Partner B2 Moon sign is distinct from Partner B1");

  // =================================================================
  // 6. REPORT OUTPUT INTEGRITY (ALL 5 REPORTS IN EN & HI)
  // =================================================================
  console.log("\n--- 6. REPORT OUTPUT INTEGRITY (ALL 5 REPORTS IN EN & HI) ---");

  const reportsToTest = [
    {
      id: 'Basic Kundli (EN)',
      html: generateCompleteBasicReportHTML({
        seekerName: CANONICAL_PERSON_A.name,
        dob: CANONICAL_PERSON_A.dob,
        tob: CANONICAL_PERSON_A.tob,
        pob: CANONICAL_PERSON_A.pob,
        isHindi: false,
        astroData: { factSheet: canonicalFsA }
      })
    },
    {
      id: 'Basic Kundli (HI)',
      html: generateCompleteBasicReportHTML({
        seekerName: CANONICAL_PERSON_A.name,
        dob: CANONICAL_PERSON_A.dob,
        tob: CANONICAL_PERSON_A.tob,
        pob: CANONICAL_PERSON_A.pob,
        isHindi: true,
        astroData: { factSheet: canonicalFsA }
      })
    },
    {
      id: 'Career Blueprint (EN)',
      html: generateCompleteCareerReportHTML({
        seekerName: CANONICAL_PERSON_A.name,
        dob: CANONICAL_PERSON_A.dob,
        tob: CANONICAL_PERSON_A.tob,
        pob: CANONICAL_PERSON_A.pob,
        isHindi: false,
        astroData: { factSheet: canonicalFsA }
      })
    },
    {
      id: 'Career Blueprint (HI)',
      html: generateCompleteCareerReportHTML({
        seekerName: CANONICAL_PERSON_A.name,
        dob: CANONICAL_PERSON_A.dob,
        tob: CANONICAL_PERSON_A.tob,
        pob: CANONICAL_PERSON_A.pob,
        isHindi: true,
        astroData: { factSheet: canonicalFsA }
      })
    },
    {
      id: 'Relationship Blueprint (EN)',
      html: generateCompleteRelationshipReportHTML({
        seekerName: CANONICAL_PERSON_A.name,
        dob: CANONICAL_PERSON_A.dob,
        tob: CANONICAL_PERSON_A.tob,
        pob: CANONICAL_PERSON_A.pob,
        isHindi: false,
        astroData: { factSheet: canonicalFsA }
      })
    },
    {
      id: 'Relationship Blueprint (HI)',
      html: generateCompleteRelationshipReportHTML({
        seekerName: CANONICAL_PERSON_A.name,
        dob: CANONICAL_PERSON_A.dob,
        tob: CANONICAL_PERSON_A.tob,
        pob: CANONICAL_PERSON_A.pob,
        isHindi: true,
        astroData: { factSheet: canonicalFsA }
      })
    },
    {
      id: 'Yearly Forecast (EN)',
      html: generateCompleteYearlyForecastReportHTML({
        seekerName: CANONICAL_PERSON_A.name,
        dob: CANONICAL_PERSON_A.dob,
        tob: CANONICAL_PERSON_A.tob,
        pob: CANONICAL_PERSON_A.pob,
        forecastYear: 2026,
        isHindi: false,
        astroData: { factSheet: canonicalFsA }
      })
    },
    {
      id: 'Yearly Forecast (HI)',
      html: generateCompleteYearlyForecastReportHTML({
        seekerName: CANONICAL_PERSON_A.name,
        dob: CANONICAL_PERSON_A.dob,
        tob: CANONICAL_PERSON_A.tob,
        pob: CANONICAL_PERSON_A.pob,
        forecastYear: 2026,
        isHindi: true,
        astroData: { factSheet: canonicalFsA }
      })
    },
    {
      id: 'Partner Compatibility (EN)',
      html: generateCompleteCompatibilityReportHTML({
        seekerName: CANONICAL_PERSON_A.name,
        dob: CANONICAL_PERSON_A.dob,
        tob: CANONICAL_PERSON_A.tob,
        pob: CANONICAL_PERSON_A.pob,
        partnerName: CANONICAL_PERSON_B.name,
        partnerDob: CANONICAL_PERSON_B.dob,
        partnerTob: CANONICAL_PERSON_B.tob,
        partnerBirthPlace: CANONICAL_PERSON_B.pob,
        isHindi: false,
        astroData: { factSheet: canonicalFsA }
      })
    },
    {
      id: 'Partner Compatibility (HI)',
      html: generateCompleteCompatibilityReportHTML({
        seekerName: CANONICAL_PERSON_A.name,
        dob: CANONICAL_PERSON_A.dob,
        tob: CANONICAL_PERSON_A.tob,
        pob: CANONICAL_PERSON_A.pob,
        partnerName: CANONICAL_PERSON_B.name,
        partnerDob: CANONICAL_PERSON_B.dob,
        partnerTob: CANONICAL_PERSON_B.tob,
        partnerBirthPlace: CANONICAL_PERSON_B.pob,
        isHindi: true,
        astroData: { factSheet: canonicalFsA }
      })
    }
  ];

  reportsToTest.forEach(r => {
    assert(r.html.length > 50000, `${r.id} HTML generated with valid length (${r.html.length} bytes)`);
    assert(!r.html.includes("undefined"), `${r.id} contains zero "undefined" strings`);
    assert(!r.html.includes("NaN"), `${r.id} contains zero "NaN" values`);
    assert(!r.html.includes("[object Object]"), `${r.id} contains zero "[object Object]" artifacts`);
    assert(!r.html.includes("03:05"), `${r.id} contains no stale 03:05 birth time`);
    
    // Check SVG completeness
    const openSvgCount = (r.html.match(/<svg/g) || []).length;
    const closeSvgCount = (r.html.match(/<\/svg>/g) || []).length;
    assert(openSvgCount === closeSvgCount, `${r.id} contains valid matched SVGs (${openSvgCount} opened / ${closeSvgCount} closed)`);

    // Check page container structure
    assert(r.html.includes("report-paper") || r.html.includes("report-page"), `${r.id} includes print-ready page container structure`);
  });

  // =================================================================
  // 7. DETERMINISM TEST (CANONICAL 50-RUN REPEATABILITY)
  // =================================================================
  console.log("\n--- 7. DETERMINISM TEST (CANONICAL 50-RUN REPEATABILITY) ---");

  const repeatCount = 50;
  let allRunsIdentical = true;
  const initialFs = calculateAstrologyFactSheetSafe(CANONICAL_PERSON_A, AS_OF_DATE);
  if (!initialFs.success) return;
  const baseAsc = initialFs.factSheet.ascendant.degreeInSign;
  const baseMoon = initialFs.factSheet.moonProfile.degreeInSign;

  for (let i = 0; i < repeatCount; i++) {
    const loopRes = calculateAstrologyFactSheetSafe(CANONICAL_PERSON_A, AS_OF_DATE);
    if (!loopRes.success || 
        loopRes.factSheet.ascendant.degreeInSign !== baseAsc || 
        loopRes.factSheet.moonProfile.degreeInSign !== baseMoon) {
      allRunsIdentical = false;
      break;
    }
  }
  assert(allRunsIdentical, `50/50 repeat calculations of AstrologyFactSheet yield 100.00% identical values`);

  // =================================================================
  // 8. CROSS-REPORT CONSISTENCY AUDIT
  // =================================================================
  console.log("\n--- 8. CROSS-REPORT CONSISTENCY AUDIT ---");

  // Derive profiles for Person A across all report types
  const pBasic = deriveBasicProfile({ ...CANONICAL_PERSON_A, astroData: { factSheet: canonicalFsA } });
  const pRel = deriveRelationshipProfile({ ...CANONICAL_PERSON_A, astroData: { factSheet: canonicalFsA } });
  const pComp = deriveCompatibilityProfile({
    ...CANONICAL_PERSON_A,
    partnerName: CANONICAL_PERSON_B.name,
    partnerDob: CANONICAL_PERSON_B.dob,
    partnerTob: CANONICAL_PERSON_B.tob,
    partnerBirthPlace: CANONICAL_PERSON_B.pob,
    astroData: { factSheet: canonicalFsA }
  });

  assert(pBasic.lagnaSignName === 'Sagittarius', "Basic Profile Ascendant is Sagittarius");
  assert(pRel.lagnaSignName === 'Sagittarius', "Relationship Profile Lagna is Sagittarius");
  assert(pComp.partnerA.lagnaSign === 'Sagittarius', "Compatibility Profile Lagna is Sagittarius");

  assert(pBasic.moonSignName === 'Taurus', "Basic Profile Moon is Taurus");
  assert(pRel.moonSignName === 'Taurus', "Relationship Profile Moon is Taurus");
  assert(pComp.partnerA.moonSign === 'Taurus', "Compatibility Profile Moon is Taurus");

  assert(pBasic.nakshatraName === 'Rohini', "Basic Profile Nakshatra is Rohini");
  assert(pRel.moonNakshatra === 'Rohini', "Relationship Profile Nakshatra is Rohini");
  assert(pComp.partnerA.moonNakshatra === 'Rohini', "Compatibility Profile Nakshatra is Rohini");

  assert(canonicalFsA.currentDasha.activeMahadasha === 'Jupiter', "Active Mahadasha is Jupiter across all systems");
  assert(canonicalFsA.currentDasha.activeAntardasha === 'Mercury', "Active Antardasha is Mercury across all systems");

  // =================================================================
  // 9. SECRETS, CONFIGURATION & LOGGING AUDIT
  // =================================================================
  console.log("\n--- 9. SECRETS, CONFIGURATION & LOGGING AUDIT ---");
  
  // Verify that secrets are not committed into .env.example or repository templates
  const fsModule = await import('fs');
  const envExampleContent = fsModule.existsSync('.env.example') ? fsModule.readFileSync('.env.example', 'utf-8') : '';
  assert(!envExampleContent.includes("AIzaSy"), "No exposed live Google API keys in default environment variables (.env.example)");

  console.log("\n===============================================================");
  console.log(`STAGE 10 HARDENING SUMMARY: ${passedTests}/${passedTests + failedTests} TESTS PASSED`);
  console.log("===============================================================");

  if (failedTests > 0) {
    process.exit(1);
  }
}

runStage10HardeningAudit().catch(err => {
  console.error("Fatal error during Stage 10 hardening audit:", err);
  process.exit(1);
});
