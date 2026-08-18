import {
  ActiveDashaLookup,
  AstrologyFactSheet,
  BirthInput,
  GeoLocation,
  MoonProfile,
  PlanetName,
  PlanetaryPosition,
} from './types';
import { ENGINE_VERSION, SOLAR_YEAR_DAYS } from './constants';
import { calculateRawAstronomicalPositions } from './astronomy';
import { calculateLahiriAyanamsha, formatDegreesMinutesSeconds } from './ayanamsa';
import { calculateAscendant } from './lagna';
import { getZodiacSignInfo, tropicalToSidereal } from './sidereal';
import { getNakshatraInfo } from './nakshatra';
import { buildWholeSignHouses, calculateWholeSignHouseNumber } from './houses';
import {
  calculateDashaBalance,
  calculateVimshottariTimeline,
  getActiveDashaForDate,
} from './vimshottariDasha';
import { validateAstrologyFactSheet } from './validation';

/**
 * Normalizes flexible raw birth details into a strict, validated BirthInput object.
 * Handles diverse date formats (YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY), 12h/24h time formats,
 * string/numeric timezone offsets, and various location schemas.
 */
export function normalizeBirthInput(raw: any): BirthInput {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Birth details must be a non-null object.');
  }

  const name = (raw.name || raw.seekerName || 'Seeker').toString().trim();

  // 1. Normalize Date of Birth (DOB) -> YYYY-MM-DD
  const rawDob = (raw.dob || raw.dateOfBirth || '').toString().trim();
  if (!rawDob || rawDob === 'Not Provided') {
    throw new Error('Missing or invalid date of birth (DOB). Valid date required.');
  }

  let year: number;
  let month: number;
  let day: number;

  if (/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(rawDob)) {
    const parts = rawDob.split(/[-/.]/).map(Number);
    year = parts[0];
    month = parts[1];
    day = parts[2];
  } else if (/^\d{1,2}[-/.]\d{1,2}[-/.]\d{4}$/.test(rawDob)) {
    const parts = rawDob.split(/[-/.]/).map(Number);
    day = parts[0];
    month = parts[1];
    year = parts[2];
  } else {
    const parsedDate = new Date(rawDob);
    if (isNaN(parsedDate.getTime())) {
      throw new Error(`Unable to parse date of birth: "${rawDob}". Expected format: YYYY-MM-DD or DD/MM/YYYY.`);
    }
    year = parsedDate.getUTCFullYear();
    month = parsedDate.getUTCMonth() + 1;
    day = parsedDate.getUTCDate();
  }

  if (year < 1800 || year > 2200 || month < 1 || month > 12 || day < 1 || day > 31) {
    throw new Error(`Date of birth out of valid range (1800-2200): "${rawDob}".`);
  }

  const dob = `${year.toString().padStart(4, '0')}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;

  // 2. Normalize Time of Birth (TOB) -> HH:mm (24-hour)
  const rawTob = (raw.tob || raw.timeOfBirth || '12:00').toString().trim();
  let hours = 12;
  let minutes = 0;

  const timeMatch = rawTob.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i);
  if (timeMatch) {
    hours = parseInt(timeMatch[1], 10);
    minutes = parseInt(timeMatch[2], 10);
    const ampm = timeMatch[3]?.toUpperCase();

    if (ampm === 'PM' && hours < 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;
  } else if (/^\d{1,2}$/.test(rawTob)) {
    hours = parseInt(rawTob, 10);
    minutes = 0;
  }

  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    throw new Error(`Time of birth out of valid range (00:00 - 23:59): "${rawTob}".`);
  }

  const tob = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

  // 3. Normalize Timezone Offset (Hours from UTC)
  let timezoneOffset = 5.5; // Default to IST for Vedic context if completely unspecified
  const rawTz = raw.timezoneOffset ?? raw.timezone ?? raw.tz ?? raw.geoData?.offset;

  if (typeof rawTz === 'number' && !isNaN(rawTz)) {
    timezoneOffset = rawTz;
  } else if (typeof rawTz === 'string') {
    const tzClean = rawTz.trim().toUpperCase().replace(/UTC|GMT/g, '');
    if (tzClean === 'IST') {
      timezoneOffset = 5.5;
    } else if (tzClean === 'EST') {
      timezoneOffset = -5.0;
    } else if (tzClean === 'EDT') {
      timezoneOffset = -4.0;
    } else if (tzClean === 'PST') {
      timezoneOffset = -8.0;
    } else if (tzClean === 'PDT') {
      timezoneOffset = -7.0;
    } else {
      const tzMatch = tzClean.match(/^([+-]?)(\d{1,2})(?::?(\d{2}))?$/);
      if (tzMatch) {
        const sign = tzMatch[1] === '-' ? -1 : 1;
        const tzH = parseInt(tzMatch[2], 10);
        const tzM = tzMatch[3] ? parseInt(tzMatch[3], 10) : 0;
        timezoneOffset = sign * (tzH + tzM / 60);
      }
    }
  }

  if (timezoneOffset < -14 || timezoneOffset > 14) {
    throw new Error(`Timezone offset out of valid bounds (-14 to +14): ${timezoneOffset}`);
  }

  // 4. Normalize GeoLocation (Latitude & Longitude)
  let lat = 28.6139; // Default New Delhi if not provided
  let lon = 77.2090;
  const cityName = (raw.location?.cityName || raw.birthPlace || raw.pob || raw.geoData?.city || 'Specified Location').toString().trim();

  const rawLat = raw.location?.latitude ?? raw.geoData?.lat ?? raw.lat ?? raw.latitude;
  const rawLon = raw.location?.longitude ?? raw.geoData?.lon ?? raw.lon ?? raw.longitude;

  if (rawLat !== undefined && rawLat !== null && rawLat !== '') {
    const parsedLat = typeof rawLat === 'number' ? rawLat : parseFloat(rawLat.toString());
    if (!isNaN(parsedLat)) lat = parsedLat;
  }
  if (rawLon !== undefined && rawLon !== null && rawLon !== '') {
    const parsedLon = typeof rawLon === 'number' ? rawLon : parseFloat(rawLon.toString());
    if (!isNaN(parsedLon)) lon = parsedLon;
  }

  if (lat < -90 || lat > 90) {
    throw new Error(`Latitude out of bounds (-90 to +90): ${lat}`);
  }
  if (lon < -180 || lon > 180) {
    throw new Error(`Longitude out of bounds (-180 to +180): ${lon}`);
  }

  const location: GeoLocation = {
    latitude: lat,
    longitude: lon,
    cityName: cityName || 'Specified Location',
    countryCode: raw.location?.countryCode || raw.geoData?.country || 'IN',
  };

  return {
    name,
    dob,
    tob,
    timezoneOffset,
    location,
  };
}

/**
 * Top-level deterministic calculation engine for AstroKundli.
 * Computes the full Vedic Nirayana chart, Ascendant, Whole-Sign houses,
 * Nakshatras, and complete Vimshottari Dasha timeline.
 * 
 * @param input BirthInput (Name, DOB, TOB, Timezone, GeoLocation)
 * @param asOfDate Optional target date for current Dasha lookup (defaults to current date)
 * @returns Fully validated, immutable AstrologyFactSheet
 */
export function calculateVedicChart(input: BirthInput, asOfDate?: Date): AstrologyFactSheet {
  const calculationTimeUtc = new Date().toISOString();

  // 1. Compute raw astronomical positions (apparent geocentric tropical + GST + Obliquity)
  const { context, tropicalLongitudes } = calculateRawAstronomicalPositions(input);

  // 2. Compute exact Chitrapaksha / Lahiri Ayanamsha for the birth Julian Date
  const ayanamsaValueDeg = calculateLahiriAyanamsha(context.julianDateUt);
  const ayanamshaFormatted = formatDegreesMinutesSeconds(ayanamsaValueDeg);

  // 3. Compute mathematical Ascendant (Lagna)
  const ascendant = calculateAscendant(
    context.greenwichSiderealHours,
    input.location,
    context.trueObliquityDeg,
    ayanamsaValueDeg
  );

  // 4. Compute Sidereal planetary positions, Signs, Houses, Nakshatras, and Padas
  const planets: Partial<Record<PlanetName, PlanetaryPosition>> = {};
  const planetList: PlanetName[] = [
    'Sun',
    'Moon',
    'Mars',
    'Mercury',
    'Jupiter',
    'Venus',
    'Saturn',
    'Rahu',
    'Ketu',
  ];

  for (const pName of planetList) {
    const raw = tropicalLongitudes[pName];
    const siderealLon = tropicalToSidereal(raw.longitude, ayanamsaValueDeg);
    const signInfo = getZodiacSignInfo(siderealLon);
    const nakInfo = getNakshatraInfo(siderealLon);
    const house = calculateWholeSignHouseNumber(signInfo.signIndex, ascendant.signIndex);

    planets[pName] = {
      planet: pName,
      tropicalLongitude: raw.longitude,
      siderealLongitude: siderealLon,
      sign: signInfo.sign,
      signIndex: signInfo.signIndex,
      degreeInSign: signInfo.degreeInSign,
      house,
      nakshatra: nakInfo.nakshatraName,
      nakshatraIndex: nakInfo.nakshatraIndex,
      nakshatraLord: nakInfo.nakshatraLord,
      pada: nakInfo.pada,
      degreeInNakshatra: nakInfo.degreeInNakshatra,
      isRetrograde: raw.isRetrograde,
    };
  }

  const completePlanets = planets as Record<PlanetName, PlanetaryPosition>;

  // 5. Construct Moon Profile
  const moonPos = completePlanets.Moon;
  const moonProfile: MoonProfile = {
    sign: moonPos.sign,
    signIndex: moonPos.signIndex,
    degreeInSign: moonPos.degreeInSign,
    nakshatra: moonPos.nakshatra,
    nakshatraIndex: moonPos.nakshatraIndex,
    nakshatraLord: moonPos.nakshatraLord,
    pada: moonPos.pada,
    degreeInNakshatra: moonPos.degreeInNakshatra,
    tropicalLongitude: moonPos.tropicalLongitude,
    siderealLongitude: moonPos.siderealLongitude,
  };

  // 6. Build Whole-Sign House Occupancies
  const houses = buildWholeSignHouses(ascendant.signIndex, completePlanets);

  // 7. Calculate Starting Vimshottari Dasha Balance at Birth
  const dashaBalance = calculateDashaBalance(moonProfile);

  // 8. Generate Complete 120-Year Vimshottari Timeline
  const mahadashas = calculateVimshottariTimeline(context.utcDate, dashaBalance);

  // 9. Determine Active Dasha for the specified reference date
  const referenceDate = asOfDate || new Date();
  const currentDasha = getActiveDashaForDate(mahadashas, referenceDate);

  // 10. Assemble Immutable AstrologyFactSheet
  const factSheet: AstrologyFactSheet = {
    schemaVersion: '1.0.0',
    engineVersion: ENGINE_VERSION,
    calculatedAtUtc: calculationTimeUtc,
    calculationConvention: {
      zodiac: 'Sidereal',
      ayanamshaSystem: 'Chitrapaksha / Lahiri (IAU standard)',
      ayanamshaValueDeg: ayanamsaValueDeg,
      ayanamshaFormatted,
      houseSystem: 'Whole Sign (Vedic Bhava)',
      dashaSystem: 'Vimshottari (120-Year Classical Parashari)',
      nodeConvention: 'Mean Lunar Node',
      yearLengthDays: SOLAR_YEAR_DAYS,
      dateConversionMethod: 'Exact Millisecond Timestamps with 365.2425d/year factor',
    },
    birthInput: {
      name: input.name,
      localDateTimeStr: context.localDateTimeStr,
      utcDateTimeStr: context.utcDateTimeStr,
      timezoneOffsetHours: input.timezoneOffset,
      location: input.location,
      julianDateUt: context.julianDateUt,
    },
    ascendant,
    planets: completePlanets,
    houses,
    moonProfile,
    dashaBalance,
    mahadashas,
    currentDasha,
  };

  // 11. Run Strict Pre-Flight Validation
  validateAstrologyFactSheet(factSheet);

  return factSheet;
}

/**
 * SINGLE PUBLIC PRODUCTION API for AstroKundli.
 * Accepts flexible birth details, normalizes timezone and location,
 * calculates the chart deterministically, validates the FactSheet,
 * and returns the authoritative AstrologyFactSheet.
 */
export function calculateAstrologyFactSheet(rawBirthDetails: any, asOfDate?: Date): AstrologyFactSheet {
  const normalizedInput = normalizeBirthInput(rawBirthDetails);
  return calculateVedicChart(normalizedInput, asOfDate);
}

/**
 * Safe version of calculateAstrologyFactSheet that catches errors and returns a result object.
 */
export function calculateAstrologyFactSheetSafe(
  rawBirthDetails: any,
  asOfDate?: Date
): { success: true; factSheet: AstrologyFactSheet } | { success: false; error: string } {
  try {
    const factSheet = calculateAstrologyFactSheet(rawBirthDetails, asOfDate);
    return { success: true, factSheet };
  } catch (err: any) {
    return { success: false, error: err.message || 'Astrology calculation failed' };
  }
}

/**
 * Formats an AstrologyFactSheet into a comprehensive, unambiguous factual prompt block
 * for Gemini. Instructs Gemini to treat this as the sole, unalterable source of truth.
 */
export function formatAstrologyFactSheetForPrompt(factSheet: AstrologyFactSheet): string {
  const { birthInput, ascendant, planets, houses, moonProfile, dashaBalance, currentDasha, calculationConvention } = factSheet;

  const planetRows = Object.values(planets).map(p => 
    `  - ${p.planet.padEnd(8)}: ${p.sign.padEnd(12)} (${p.degreeInSign.toFixed(2)}°) | House ${p.house.toString().padStart(2)} | Nakshatra: ${p.nakshatra} (Pada ${p.pada}, Lord: ${p.nakshatraLord}) | ${p.isRetrograde ? 'Retrograde' : 'Direct'}`
  ).join('\n');

  const houseRows = houses.map(h => 
    `  - House ${h.houseNumber.toString().padStart(2)} (${h.sign}): ${h.planets.length > 0 ? h.planets.join(', ') : '(Empty)'}`
  ).join('\n');

  const currentDashaSummary = currentDasha 
    ? `Active Mahadasha: ${currentDasha.activeMahadasha} (${currentDasha.mahadashaStartDate} to ${currentDasha.mahadashaEndDate})
Active Antardasha: ${currentDasha.activeMahadasha}-${currentDasha.activeAntardasha} (${currentDasha.antardashaStartDate} to ${currentDasha.antardashaEndDate}, ${currentDasha.progressPercent}% completed)`
    : 'Not calculated for specific date';

  return `
===================================================================
AUTHORITATIVE VEDIC ASTROLOGY FACT SHEET (CALCULATED DETERMINISTICALLY)
===================================================================
ENGINE VERSION: ${factSheet.engineVersion} (Chitrapaksha / Lahiri Ayanamsha: ${calculationConvention.ayanamshaFormatted})
ZODIAC: Sidereal (Nirayana) | HOUSE SYSTEM: Whole Sign (Vedic Bhava)
BIRTH DETAILS:
  - Subject Name   : ${birthInput.name}
  - Local DateTime : ${birthInput.localDateTimeStr} (UTC: ${birthInput.utcDateTimeStr})
  - Location       : ${birthInput.location.cityName} (${birthInput.location.latitude.toFixed(3)}° N, ${birthInput.location.longitude.toFixed(3)}° E)

ASCENDANT (LAGNA):
  - Sign           : ${ascendant.sign} (${ascendant.degreeInSign.toFixed(2)}°)
  - Nakshatra      : ${ascendant.nakshatra} (Pada ${ascendant.pada})

PLANETARY POSITIONS (NIRAYANA):
${planetRows}

WHOLE-SIGN HOUSE OCCUPANCIES:
${houseRows}

MOON & NAKSHATRA PROFILE:
  - Moon Sign      : ${moonProfile.sign} (${moonProfile.degreeInSign.toFixed(2)}°)
  - Birth Nakshatra: ${moonProfile.nakshatra} (Pada ${moonProfile.pada}, Lord: ${moonProfile.nakshatraLord})
  - Dasha Balance  : ${dashaBalance.startingLord} Dasha — ${dashaBalance.balanceYears.toFixed(2)} years remaining at birth (${dashaBalance.balanceYears.toFixed(2)}y / ${(dashaBalance.fractionRemaining * 100).toFixed(1)}% remaining)

CURRENT TIMING (DASHA STATUS):
${currentDashaSummary}

CRITICAL STRICT RULES FOR ASTROLOGICAL FACT USAGE:
1. The above AstrologyFactSheet is the SOLE AUTHORITATIVE SOURCE of all astrological facts (planetary positions, signs, houses, Ascendant, Nakshatras, Padas, and Dasha dates).
2. You MUST NOT calculate, override, or hallucinate different planetary positions, house placements, signs, or Dasha dates.
3. If any astrological fact is not present in this FactSheet, state that it is unavailable rather than inventing it.
===================================================================
`.trim();
}

/**
 * Adapter converting AstrologyFactSheet to legacy astroData format for backward compatibility
 * with existing visual SVG charts and report template generators.
 */
export function convertFactSheetToLegacyAstroData(factSheet: AstrologyFactSheet): any {
  const { ascendant, planets, houses, moonProfile, dashaBalance, currentDasha } = factSheet;

  const housePlanets: Record<number, string[]> = {};
  for (let h = 1; h <= 12; h++) {
    housePlanets[h] = [];
  }

  // Map planet short codes for SVG Kundli chart
  const codeMap: Record<string, string> = {
    Sun: 'Su',
    Moon: 'Mo',
    Mars: 'Ma',
    Mercury: 'Me',
    Jupiter: 'Ju',
    Venus: 'Ve',
    Saturn: 'Sa',
    Rahu: 'Ra',
    Ketu: 'Ke',
  };

  // Add Lagna code to House 1
  housePlanets[1].push('Lg');

  // Populate house occupied planets
  for (const p of Object.values(planets)) {
    const code = codeMap[p.planet] || p.planet.substring(0, 2);
    housePlanets[p.house].push(code);
  }

  const results = [
    {
      PlanetName: 'Lagna',
      SignName: ascendant.sign,
      Degree: ascendant.degreeInSign.toFixed(2),
      House: 1,
      Nakshatra: ascendant.nakshatra,
      Pada: ascendant.pada,
    },
    ...Object.values(planets).map(p => ({
      PlanetName: p.planet,
      SignName: p.sign,
      Degree: p.degreeInSign.toFixed(2),
      House: p.house,
      Nakshatra: p.nakshatra,
      Pada: p.pada,
      Lord: p.nakshatraLord,
      IsRetrograde: p.isRetrograde,
    }))
  ];

  return {
    factSheet,
    ascendantSignIdx: ascendant.signIndex,
    ascendantSignName: ascendant.sign,
    ascendantDegree: ascendant.degreeInSign,
    ascendantNakshatra: ascendant.nakshatra,
    ascendantPada: ascendant.pada,

    moonSignIdx: moonProfile.signIndex,
    moonSignName: moonProfile.sign,
    moonDegree: moonProfile.degreeInSign,
    nakshatraIdx: moonProfile.nakshatraIndex,
    nakshatraName: moonProfile.nakshatra,
    nakshatraPada: moonProfile.pada,
    nakshatraLord: moonProfile.nakshatraLord,

    sunSignIdx: planets.Sun.signIndex,
    marsSignIdx: planets.Mars.signIndex,
    mercurySignIdx: planets.Mercury.signIndex,
    jupiterSignIdx: planets.Jupiter.signIndex,
    venusSignIdx: planets.Venus.signIndex,
    saturnSignIdx: planets.Saturn.signIndex,
    rahuSignIdx: planets.Rahu.signIndex,
    ketuSignIdx: planets.Ketu.signIndex,

    housePlanets,
    results, // For raw tables

    dashaBalance: {
      startingLord: dashaBalance.startingLord,
      balanceYears: dashaBalance.balanceYears,
      balanceFormatted: `${dashaBalance.balanceYears.toFixed(2)} years`,
    },

    currentDasha: currentDasha ? {
      activeMahadasha: currentDasha.activeMahadasha,
      activeAntardasha: currentDasha.activeAntardasha,
      mahadashaStartDate: currentDasha.mahadashaStartDate,
      mahadashaEndDate: currentDasha.mahadashaEndDate,
      antardashaStartDate: currentDasha.antardashaStartDate,
      antardashaEndDate: currentDasha.antardashaEndDate,
      progressPercent: currentDasha.progressPercent,
    } : undefined,
  };
}

