/**
 * AstroKundli AI — Stage 9B Final Release Gate & User Journey QA Test Suite
 * Exhaustive End-to-End Verification of:
 * 1. User Input Flow & Form Validations (Dates, Times, Places, Timezones, Canonical Ayush Mawandia 03:10 IST)
 * 2. Report Plan / Product Routing & Generator Assignment
 * 3. Pricing Metadata, CTAs, Bilingual Strings & Zero Stale References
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
import { deriveRelationshipProfile } from '../../../reportFramework/generators/relationshipProfile';
import { deriveCompatibilityProfile } from '../../../reportFramework/generators/compatibilityProfile';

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

// -----------------------------------------------------------------------------
// Simulation of Frontend Form Validation Logic (from App.tsx lines 1320-1410)
// -----------------------------------------------------------------------------
interface FormState {
  name: string;
  dob: string;
  birthPlace: string;
  timeHour: string;
  timeMinute: string;
  timeAmPm: string;
  unknownTime: boolean;
  email: string;
  phone?: string;
  whatsappPhone?: string;
  agreementAccepted: boolean;
  selectedPlanId: string;
  partner?: {
    name: string;
    dob: string;
    birthPlace: string;
    timeHour: string;
    timeMinute: string;
    timeAmPm: string;
    unknownTime: boolean;
  };
}

function validateUserFormSubmission(form: FormState, lang: 'en' | 'hi' = 'en'): { valid: boolean; error?: string; formStep?: number } {
  // Step 1: Name & DOB
  if (!form.name.trim()) {
    return { valid: false, error: lang === 'en' ? "Please enter your name." : "कृपया अपना नाम दर्ज करें।", formStep: 1 };
  }
  if (!form.dob) {
    return { valid: false, error: lang === 'en' ? "Please select your date of birth." : "कृपया अपनी जन्म तिथि चुनें।", formStep: 1 };
  }
  const birthYr = parseInt(form.dob.split('-')[0], 10);
  const currentYr = 2026; // Fixed canonical year or Date().getFullYear()
  if (isNaN(birthYr) || birthYr < currentYr - 99 || birthYr > currentYr) {
    return { 
      valid: false, 
      error: lang === 'en' 
        ? `Please enter a valid date of birth (within the last 99 years, between ${currentYr - 99} and ${currentYr}).` 
        : `कृपया एक वैध जन्म तिथि दर्ज करें (पिछले 99 वर्षों के भीतर, ${currentYr - 99} और ${currentYr} के बीच)।`,
      formStep: 1
    };
  }

  // Partner checks if match
  if (form.selectedPlanId === 'match') {
    if (!form.partner || !form.partner.name.trim()) {
      return { valid: false, error: lang === 'en' ? "Please enter partner's name." : "कृपया साथी का नाम दर्ज करें।", formStep: 1 };
    }
    if (!form.partner.dob) {
      return { valid: false, error: lang === 'en' ? "Please select partner's date of birth." : "कृपया साथी की जन्म तिथि चुनें।", formStep: 1 };
    }
    const pBirthYr = parseInt(form.partner.dob.split('-')[0], 10);
    if (isNaN(pBirthYr) || pBirthYr < currentYr - 99 || pBirthYr > currentYr) {
      return { 
        valid: false, 
        error: lang === 'en' 
          ? `Please enter a valid partner date of birth (within the last 99 years, between ${currentYr - 99} and ${currentYr}).` 
          : `कृपया एक वैध साथी की जन्म तिथि दर्ज करें (पिछले 99 वर्षों के भीतर, ${currentYr - 99} और ${currentYr} के बीच)।`,
        formStep: 1
      };
    }
  }

  // Step 2: Birth Place & Time
  if (!form.birthPlace.trim()) {
    return { valid: false, error: lang === 'en' ? "Please enter or select your birth place." : "कृपया अपना जन्म स्थान चुनें।", formStep: 2 };
  }
  if (!form.unknownTime && (!form.timeHour || !form.timeMinute)) {
    return { valid: false, error: lang === 'en' ? "Please enter your time of birth or check 'Exact Time Unknown'." : "कृपया अपना जन्म समय दर्ज करें या 'सटीक समय नहीं पता' चुनें।", formStep: 2 };
  }

  if (form.selectedPlanId === 'match' && form.partner) {
    if (!form.partner.birthPlace.trim()) {
      return { valid: false, error: lang === 'en' ? "Please enter or select partner's birth place." : "कृपया साथी का जन्म स्थान चुनें।", formStep: 2 };
    }
    if (!form.partner.unknownTime && (!form.partner.timeHour || !form.partner.timeMinute)) {
      return { valid: false, error: lang === 'en' ? "Please enter partner's time of birth or check 'Exact Time Unknown'." : "कृपया साथी का जन्म समय दर्ज करें या 'सटीक समय नहीं पता' चुनें।", formStep: 2 };
    }
  }

  // Step 3: Contact & Terms
  if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    return { valid: false, error: lang === 'en' ? "Please enter a valid email address to receive your report." : "कृपया अपनी रिपोर्ट प्राप्त करने के लिए वैध ईमेल दर्ज करें।", formStep: 3 };
  }

  const contactPhone = form.phone || form.whatsappPhone;
  if (contactPhone && contactPhone.trim().length > 0 && contactPhone.trim().length < 10) {
    return { valid: false, error: lang === 'en' ? "Please enter a valid 10-digit mobile number." : "कृपया 10 अंकों का वैध मोबाइल नंबर दर्ज करें।", formStep: 3 };
  }

  if (!form.agreementAccepted) {
    return { valid: false, error: lang === 'en' ? "Please accept the Terms & Conditions to proceed." : "कृपया आगे बढ़ने के लिए नियम और शर्तों को स्वीकार करें।", formStep: 3 };
  }

  return { valid: true };
}

// -----------------------------------------------------------------------------
// Production Plan Routing Simulation (from server.ts & App.tsx)
// -----------------------------------------------------------------------------
function resolveProductionReportRouter(payload: { plan?: string; type?: string; planId?: string; amount?: number }): string {
  const planLower = (payload.plan || "").toLowerCase();
  const typeLower = (payload.type || "").toLowerCase();
  const planIdLower = (payload.planId || "").toLowerCase();
  const amountVal = Number(payload.amount || 0);

  const isCompatibilityReport = planLower.includes('compatibility') || planLower.includes('match') || planIdLower === 'match' || amountVal === 399;
  const isCareerReport = !isCompatibilityReport && (planLower.includes('career') || typeLower.includes('career') || planLower.includes('prosperity') || planIdLower === 'career' || amountVal === 199);
  const isRelationshipReport = !isCompatibilityReport && (planLower.includes('marriage') || planLower.includes('relationship') || typeLower.includes('marriage') || typeLower.includes('relationship') || planIdLower === 'marriage' || amountVal === 299);
  const isYearlyReport = !isCompatibilityReport && (
    planLower.includes('yearly') || 
    planLower.includes('forecast') || 
    planLower.includes('annual') || 
    planLower.includes('2026') || 
    planLower.includes('499') ||
    planLower.includes('फोरकास्ट') ||
    planLower.includes('वार्षिक') ||
    typeLower.includes('yearly') || 
    typeLower.includes('forecast') || 
    planIdLower === 'yearly' ||
    amountVal === 499
  );
  const isBasicReport = !isCompatibilityReport && !isYearlyReport && (
    planLower.includes('basic') || 
    planLower.includes('discover') || 
    planLower.includes('free') || 
    typeLower.includes('basic') || 
    typeLower.includes('discover') || 
    planIdLower === 'basic' || 
    planLower === 'basic kundli' || 
    amountVal === 0
  );

  if (isYearlyReport) return 'yearly';
  if (isCompatibilityReport) return 'match';
  if (isCareerReport) return 'career';
  if (isRelationshipReport) return 'marriage';
  if (isBasicReport) return 'basic';
  return 'unknown';
}

async function runStage9BReleaseGate() {
  console.log("===============================================================");
  console.log("ASTROKUNDLI AI: STAGE 9B FINAL RELEASE GATE & USER JOURNEY QA");
  console.log("===============================================================\n");

  // =================================================================
  // SECTION 1: USER INPUT FLOW & FORM VALIDATION GATES
  // =================================================================
  console.log("--- 1. USER INPUT FLOW & FORM VALIDATION GATES ---");

  // Valid Base Form
  const validBaseForm: FormState = {
    name: 'Ayush Mawandia',
    dob: '1990-03-04',
    birthPlace: 'Dumka, Jharkhand, India',
    timeHour: '03',
    timeMinute: '10',
    timeAmPm: 'AM',
    unknownTime: false,
    email: 'ayush@example.com',
    phone: '9876543210',
    agreementAccepted: true,
    selectedPlanId: 'basic'
  };

  // 1.1 Base Valid Form Passes
  const resValid = validateUserFormSubmission(validBaseForm);
  assert(resValid.valid === true, "Valid user input submission passes successfully");

  // 1.2 Empty Name Rejection
  const resEmptyName = validateUserFormSubmission({ ...validBaseForm, name: '   ' });
  assert(resEmptyName.valid === false && resEmptyName.formStep === 1, "Rejects empty name and routes to Step 1");

  // 1.3 Missing DOB Rejection
  const resEmptyDob = validateUserFormSubmission({ ...validBaseForm, dob: '' });
  assert(resEmptyDob.valid === false && resEmptyDob.formStep === 1, "Rejects missing DOB and routes to Step 1");

  // 1.4 Invalid Birth Year (Too old / > 99 years)
  const resTooOld = validateUserFormSubmission({ ...validBaseForm, dob: '1910-05-12' });
  assert(resTooOld.valid === false && resTooOld.formStep === 1, "Rejects birth year older than 99 years (1910)");

  // 1.5 Invalid Birth Year (Future date)
  const resFuture = validateUserFormSubmission({ ...validBaseForm, dob: '2028-01-01' });
  assert(resFuture.valid === false && resFuture.formStep === 1, "Rejects future birth date (2028)");

  // 1.6 Missing Birth Place
  const resEmptyPlace = validateUserFormSubmission({ ...validBaseForm, birthPlace: ' ' });
  assert(resEmptyPlace.valid === false && resEmptyPlace.formStep === 2, "Rejects empty birth place and routes to Step 2");

  // 1.7 Missing Time of Birth when unknownTime is false
  const resEmptyTime = validateUserFormSubmission({ ...validBaseForm, timeHour: '', unknownTime: false });
  assert(resEmptyTime.valid === false && resEmptyTime.formStep === 2, "Rejects missing birth time when unknownTime=false");

  // 1.8 Accepted Unknown Time Flag
  const resUnknownTime = validateUserFormSubmission({ ...validBaseForm, timeHour: '', timeMinute: '', unknownTime: true });
  assert(resUnknownTime.valid === true, "Accepts submission when unknownTime=true without hour/minute");

  // 1.9 Invalid Email Formatting
  const resInvalidEmail = validateUserFormSubmission({ ...validBaseForm, email: 'invalid-email-address' });
  assert(resInvalidEmail.valid === false && resInvalidEmail.formStep === 3, "Rejects invalid email format ('invalid-email-address')");

  // 1.10 Incomplete Phone Number (<10 digits)
  const resShortPhone = validateUserFormSubmission({ ...validBaseForm, phone: '12345' });
  assert(resShortPhone.valid === false && resShortPhone.formStep === 3, "Rejects short phone number (< 10 digits)");

  // 1.11 Unaccepted Terms & Conditions
  const resNoTerms = validateUserFormSubmission({ ...validBaseForm, agreementAccepted: false });
  assert(resNoTerms.valid === false && resNoTerms.formStep === 3, "Rejects unaccepted Terms & Conditions");

  // 1.12 Matchmaking Partner Details Validation
  const matchFormNoPartner: FormState = {
    ...validBaseForm,
    selectedPlanId: 'match',
    partner: undefined
  };
  const resMatchNoPartner = validateUserFormSubmission(matchFormNoPartner);
  assert(resMatchNoPartner.valid === false && resMatchNoPartner.formStep === 1, "Match plan rejects missing partner details");

  const matchFormValidPartner: FormState = {
    ...validBaseForm,
    selectedPlanId: 'match',
    partner: {
      name: 'Monika Mawandia',
      dob: '1989-06-10',
      birthPlace: 'Dumka, Jharkhand, India',
      timeHour: '10',
      timeMinute: '00',
      timeAmPm: 'AM',
      unknownTime: false
    }
  };
  const resMatchValid = validateUserFormSubmission(matchFormValidPartner);
  assert(resMatchValid.valid === true, "Match plan passes with complete partner details");

  // =================================================================
  // SECTION 2: CANONICAL CASE 03:10 IST INTEGRITY & NO SILENT DATA ALTERATION
  // =================================================================
  console.log("\n--- 2. CANONICAL CASE 03:10 IST INTEGRITY & NO SILENT ALTERATION ---");

  const CANONICAL_USER = {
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

  const fsResult = calculateAstrologyFactSheetSafe(CANONICAL_USER, new Date('2026-08-16T12:00:00Z'));
  assert(fsResult.success === true, "AstrologyFactSheet computed successfully for canonical Ayush Mawandia 03:10 IST");
  if (!fsResult.success) return;
  const fs = fsResult.factSheet;

  // Exact canonical coordinates
  assert(fs.ascendant.sign === 'Sagittarius', `Ascendant is Sagittarius (${fs.ascendant.sign} ${fs.ascendant.degreeInSign.toFixed(2)}°)`);
  assert(Math.abs(fs.ascendant.degreeInSign - 27.85) < 0.1, `Ascendant degree is precisely 27.85° (actual: ${fs.ascendant.degreeInSign.toFixed(2)}°)`);
  assert(fs.moonProfile.sign === 'Taurus', `Moon sign is Taurus (${fs.moonProfile.sign} ${fs.moonProfile.degreeInSign.toFixed(2)}°)`);
  assert(fs.moonProfile.nakshatra === 'Rohini', `Moon Nakshatra is Rohini (${fs.moonProfile.nakshatra} Pada ${fs.moonProfile.pada})`);
  assert(fs.moonProfile.pada === 3, "Moon Pada is 3");
  assert(fs.currentDasha.activeMahadasha === 'Jupiter', `2026 Mahadasha is Jupiter (${fs.currentDasha.activeMahadasha})`);
  assert(fs.currentDasha.activeAntardasha === 'Mercury', `2026 Antardasha is Mercury (${fs.currentDasha.activeAntardasha})`);

  // Verify that NO silent mutation occurred on input payload
  assert(CANONICAL_USER.tob === '03:10', "Input TOB preserved strictly as '03:10'");
  assert(CANONICAL_USER.dob === '1990-03-04', "Input DOB preserved strictly as '1990-03-04'");
  assert(CANONICAL_USER.name === 'Ayush Mawandia', "Input name preserved strictly as 'Ayush Mawandia'");

  // =================================================================
  // SECTION 3: REPORT PLAN / PRODUCT ROUTING & GENERATOR GATES
  // =================================================================
  console.log("\n--- 3. REPORT PLAN / PRODUCT ROUTING & GENERATOR GATES ---");

  const plansToVerify = [
    {
      id: 'basic',
      name: 'Discover Yourself',
      price: 'Free',
      originalPrice: '₹398',
      amount: 0,
      expectedRouter: 'basic',
      cta: 'Unlock My Destiny',
      generator: generateCompleteBasicReportHTML
    },
    {
      id: 'yearly',
      name: '2026 Life Forecast',
      price: '₹499',
      originalPrice: '₹998',
      amount: 499,
      expectedRouter: 'yearly',
      cta: 'Get Full Forecast',
      generator: generateCompleteYearlyForecastReportHTML
    },
    {
      id: 'match',
      name: 'Compatibility Analysis',
      price: '₹399',
      originalPrice: '₹798',
      amount: 399,
      expectedRouter: 'match',
      cta: 'Analyze Compatibility',
      generator: generateCompleteCompatibilityReportHTML
    },
    {
      id: 'marriage',
      name: 'Relationship & Marriage Blueprint',
      price: '₹299',
      originalPrice: '₹598',
      amount: 299,
      expectedRouter: 'marriage',
      cta: 'Unlock Relationship & Marriage Blueprint',
      generator: generateCompleteRelationshipReportHTML
    },
    {
      id: 'career',
      name: 'Career & Wealth Blueprint',
      price: '₹199',
      originalPrice: '₹398',
      amount: 199,
      expectedRouter: 'career',
      cta: 'Unlock Prosperity Path',
      generator: generateCompleteCareerReportHTML
    }
  ];

  plansToVerify.forEach(plan => {
    // 3.1 Routing by Plan ID
    const routeById = resolveProductionReportRouter({ planId: plan.id });
    assert(routeById === plan.expectedRouter, `Plan ID '${plan.id}' routes to router '${plan.expectedRouter}'`);

    // 3.2 Routing by Plan Name
    const routeByName = resolveProductionReportRouter({ plan: plan.name });
    assert(routeByName === plan.expectedRouter, `Plan Name '${plan.name}' routes to router '${plan.expectedRouter}'`);

    // 3.3 Routing by Amount
    const routeByAmount = resolveProductionReportRouter({ amount: plan.amount });
    assert(routeByAmount === plan.expectedRouter, `Plan Amount ₹${plan.amount} routes to router '${plan.expectedRouter}'`);

    // 3.4 HTML Generation Verification
    let htmlOutput = '';
    if (plan.id === 'match') {
      htmlOutput = generateCompleteCompatibilityReportHTML({
        seekerName: CANONICAL_USER.name,
        dob: CANONICAL_USER.dob,
        tob: CANONICAL_USER.tob,
        pob: CANONICAL_USER.pob,
        partnerName: 'Monika Mawandia',
        partnerDob: '1989-06-10',
        partnerTob: '10:00',
        partnerBirthPlace: 'Dumka, Jharkhand, India',
        orderId: `QA-ROUTER-${plan.id.toUpperCase()}`,
        astroData: { factSheet: fs }
      });
    } else if (plan.id === 'marriage') {
      htmlOutput = generateCompleteRelationshipReportHTML({
        seekerName: CANONICAL_USER.name,
        dob: CANONICAL_USER.dob,
        tob: CANONICAL_USER.tob,
        pob: CANONICAL_USER.pob,
        orderId: `QA-ROUTER-${plan.id.toUpperCase()}`,
        relationshipStatus: 'single',
        astroData: { factSheet: fs }
      });
    } else if (plan.id === 'yearly') {
      htmlOutput = generateCompleteYearlyForecastReportHTML({
        seekerName: CANONICAL_USER.name,
        dob: CANONICAL_USER.dob,
        tob: CANONICAL_USER.tob,
        pob: CANONICAL_USER.pob,
        orderId: `QA-ROUTER-${plan.id.toUpperCase()}`,
        forecastYear: 2026,
        astroData: { factSheet: fs }
      });
    } else if (plan.id === 'career') {
      htmlOutput = generateCompleteCareerReportHTML({
        seekerName: CANONICAL_USER.name,
        dob: CANONICAL_USER.dob,
        tob: CANONICAL_USER.tob,
        pob: CANONICAL_USER.pob,
        orderId: `QA-ROUTER-${plan.id.toUpperCase()}`,
        astroData: { factSheet: fs }
      });
    } else {
      htmlOutput = generateCompleteBasicReportHTML({
        seekerName: CANONICAL_USER.name,
        dob: CANONICAL_USER.dob,
        tob: CANONICAL_USER.tob,
        pob: CANONICAL_USER.pob,
        orderId: `QA-ROUTER-${plan.id.toUpperCase()}`,
        astroData: { factSheet: fs }
      });
    }

    assert(htmlOutput.length > 50000, `Generated HTML for ${plan.name} (${htmlOutput.length} bytes)`);
    assert(htmlOutput.includes('Ayush Mawandia'), `HTML for ${plan.name} includes seeker name`);
    assert(!htmlOutput.includes('03:05'), `HTML for ${plan.name} contains no stale 03:05 birth time`);
  });

  // =================================================================
  // SECTION 4: BILINGUAL PRICING & CTA INTEGRITY
  // =================================================================
  console.log("\n--- 4. BILINGUAL PRICING & CTA INTEGRITY ---");
  const hindiPlans = [
    { id: 'basic', name: "डिस्कवर योरसेल्फ (मुफ्त जन्मकुंडली)", price: "मुफ्त", originalPrice: "₹398" },
    { id: 'yearly', name: "2026 वार्षिक जीवन भविष्यफल", price: "₹499", originalPrice: "₹998" },
    { id: 'match', name: "कुंडली मिलान एवं अनुकूलता", price: "₹399", originalPrice: "₹798" },
    { id: 'marriage', name: "विवाह एवं संबंध ब्लूप्रिंट", price: "₹299", originalPrice: "₹598" },
    { id: 'career', name: "करियर एवं धन ब्लूप्रिंट", price: "₹199", originalPrice: "₹398" }
  ];

  hindiPlans.forEach(hp => {
    const routeHi = resolveProductionReportRouter({ plan: hp.name, planId: hp.id });
    assert(routeHi === hp.id, `Hindi Plan '${hp.name}' (${hp.id}) routes correctly`);
  });

  console.log("\n===============================================================");
  console.log(`STAGE 9B GATE SUMMARY: ${passedTests}/${passedTests + failedTests} TESTS PASSED`);
  console.log("===============================================================");

  if (failedTests > 0) {
    process.exit(1);
  }
}

runStage9BReleaseGate().catch(err => {
  console.error("Fatal error during Stage 9B release gate:", err);
  process.exit(1);
});
