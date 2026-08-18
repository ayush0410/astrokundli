/**
 * Core Types & Data Contracts for AstroKundli Vedic Astrology Engine
 * Schema Version: 1.0.0
 */

export type PlanetName = 
  | 'Sun' 
  | 'Moon' 
  | 'Mars' 
  | 'Mercury' 
  | 'Jupiter' 
  | 'Venus' 
  | 'Saturn' 
  | 'Rahu' 
  | 'Ketu';

export type ZodiacSignName = 
  | 'Aries' 
  | 'Taurus' 
  | 'Gemini' 
  | 'Cancer' 
  | 'Leo' 
  | 'Virgo' 
  | 'Libra' 
  | 'Scorpio' 
  | 'Sagittarius' 
  | 'Capricorn' 
  | 'Aquarius' 
  | 'Pisces';

export interface GeoLocation {
  latitude: number;   // Decimal degrees (-90 to +90)
  longitude: number;  // Decimal degrees (-180 to +180)
  cityName: string;
  countryCode?: string;
}

export interface BirthInput {
  name: string;
  dob: string;            // YYYY-MM-DD
  tob: string;            // HH:mm (24-hour)
  timezoneOffset: number; // e.g. +5.5 for IST, -5.0 for EST, 0.0 for UTC
  location: GeoLocation;
}

export interface AstronomicalTimeContext {
  localDateTimeStr: string;
  utcDateTimeStr: string;
  utcDate: Date;
  timezoneOffsetHours: number;
  julianDateUt: number;
  julianDateTt: number;
  julianCenturiesT: number;
  greenwichSiderealHours: number;
  greenwichSiderealDeg: number;
  localSiderealDeg: number;
  trueObliquityDeg: number;
}

export interface PlanetaryPosition {
  planet: PlanetName;
  tropicalLongitude: number;   // 0.0000 to 359.9999
  siderealLongitude: number;   // 0.0000 to 359.9999
  sign: ZodiacSignName;
  signIndex: number;           // 0 to 11 (0=Aries, 11=Pisces)
  degreeInSign: number;        // 0.0000 to 29.9999
  house: number;               // 1 to 12 (Whole-Sign)
  nakshatra: string;
  nakshatraIndex: number;      // 0 to 26 (0=Ashwini, 26=Revati)
  nakshatraLord: PlanetName;
  pada: number;                // 1 to 4
  degreeInNakshatra: number;   // 0.0000 to 13.3333
  isRetrograde: boolean;
}

export interface AscendantInfo {
  tropicalLongitude: number;
  siderealLongitude: number;
  sign: ZodiacSignName;
  signIndex: number;
  degreeInSign: number;
  nakshatra: string;
  nakshatraIndex: number;
  pada: number;
  degreeInNakshatra: number;
}

export interface MoonProfile {
  sign: ZodiacSignName;
  signIndex: number;
  degreeInSign: number;
  nakshatra: string;
  nakshatraIndex: number;
  nakshatraLord: PlanetName;
  pada: number;
  degreeInNakshatra: number;
  tropicalLongitude: number;
  siderealLongitude: number;
}

export interface AntardashaPeriod {
  mahadashaLord: PlanetName;
  antardashaLord: PlanetName;
  startTimestampMs: number;
  endTimestampMs: number;
  startDateIso: string;       // ISO 8601 UTC
  endDateIso: string;         // ISO 8601 UTC
  startDateFormatted: string; // YYYY-MM-DD
  endDateFormatted: string;   // YYYY-MM-DD
  durationYears: number;
  durationDays: number;
}

export interface MahadashaPeriod {
  lord: PlanetName;
  orderIndex: number;         // 1 to 9 in cycle
  startTimestampMs: number;
  endTimestampMs: number;
  startDateIso: string;       // ISO 8601 UTC
  endDateIso: string;         // ISO 8601 UTC
  startDateFormatted: string; // YYYY-MM-DD
  endDateFormatted: string;   // YYYY-MM-DD
  durationYears: number;
  fullVimshottariYears: number;
  isBirthDasha: boolean;
  antardashas: AntardashaPeriod[];
}

export interface DashaBalanceAtBirth {
  startingLord: PlanetName;
  birthNakshatra: string;
  birthNakshatraIndex: number;
  degreeInNakshatra: number;
  fractionElapsed: number;     // 0.000000 to 1.000000
  fractionRemaining: number;   // 0.000000 to 1.000000
  balanceYears: number;
  balanceMonths: number;
  balanceDays: number;
}

export interface HousePlacement {
  houseNumber: number;         // 1 to 12
  sign: ZodiacSignName;
  signIndex: number;
  planets: PlanetName[];
}

export interface CalculationConvention {
  zodiac: 'Sidereal';
  ayanamshaSystem: 'Chitrapaksha / Lahiri (IAU standard)';
  ayanamshaValueDeg: number;
  ayanamshaFormatted: string; // e.g. 23° 43' 11.15"
  houseSystem: 'Whole Sign (Vedic Bhava)';
  dashaSystem: 'Vimshottari (120-Year Classical Parashari)';
  nodeConvention: 'Mean Lunar Node';
  yearLengthDays: number;     // 365.2425 days (standard tropical solar year)
  dateConversionMethod: 'Exact Millisecond Timestamps with 365.2425d/year factor';
}

export interface ActiveDashaLookup {
  asOfDateIso: string;
  activeMahadasha: PlanetName;
  activeAntardasha: PlanetName;
  mahadashaStartDate: string;
  mahadashaEndDate: string;
  antardashaStartDate: string;
  antardashaEndDate: string;
  progressPercent: number;
}

/**
 * IMMUTABLE ASTROLOGY FACT SHEET (Version 1.0.0)
 * Deterministic source-of-truth passed to report synthesizers.
 */
export interface AstrologyFactSheet {
  schemaVersion: '1.0.0';
  engineVersion: string;
  calculatedAtUtc: string;
  calculationConvention: CalculationConvention;
  birthInput: {
    name: string;
    localDateTimeStr: string;
    utcDateTimeStr: string;
    timezoneOffsetHours: number;
    location: GeoLocation;
    julianDateUt: number;
  };
  ascendant: AscendantInfo;
  planets: Record<PlanetName, PlanetaryPosition>;
  houses: HousePlacement[];
  moonProfile: MoonProfile;
  dashaBalance: DashaBalanceAtBirth;
  mahadashas: MahadashaPeriod[];
  currentDasha?: ActiveDashaLookup;
}
