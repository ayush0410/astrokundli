import { PlanetName, ZodiacSignName } from './types';

export const ENGINE_VERSION = '1.0.0-deterministic';

export const ZODIAC_SIGNS: readonly ZodiacSignName[] = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
] as const;

export interface NakshatraDefinition {
  index: number;         // 0 to 26
  name: string;
  lord: PlanetName;
  startDegree: number;   // 0, 13.333333, etc.
  endDegree: number;     // 13.333333, 26.666667, etc.
}

export const NAKSHATRA_NAMES = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
  'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
  'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
  'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
] as const;

export const NAKSHATRA_SPAN_DEG = 360 / 27; // 13.333333333333334° = 13° 20'
export const PADA_SPAN_DEG = NAKSHATRA_SPAN_DEG / 4; // 3.3333333333333335° = 3° 20'

export const VIMSHOTTARI_CYCLE_YEARS: Record<PlanetName, number> = {
  Ketu: 7,
  Venus: 20,
  Sun: 6,
  Moon: 10,
  Mars: 7,
  Rahu: 18,
  Jupiter: 16,
  Saturn: 19,
  Mercury: 17,
};

export const VIMSHOTTARI_ORDER: readonly PlanetName[] = [
  'Ketu',
  'Venus',
  'Sun',
  'Moon',
  'Mars',
  'Rahu',
  'Jupiter',
  'Saturn',
  'Mercury',
] as const;

export const NAKSHATRA_LORDS_ORDER: readonly PlanetName[] = [
  'Ketu',    // 0: Ashwini
  'Venus',   // 1: Bharani
  'Sun',     // 2: Krittika
  'Moon',    // 3: Rohini
  'Mars',    // 4: Mrigashira
  'Rahu',    // 5: Ardra
  'Jupiter', // 6: Punarvasu
  'Saturn',  // 7: Pushya
  'Mercury', // 8: Ashlesha
  'Ketu',    // 9: Magha
  'Venus',   // 10: Purva Phalguni
  'Sun',     // 11: Uttara Phalguni
  'Moon',    // 12: Hasta
  'Mars',    // 13: Chitra
  'Rahu',    // 14: Swati
  'Jupiter', // 15: Vishakha
  'Saturn',  // 16: Anuradha
  'Mercury', // 17: Jyeshtha
  'Ketu',    // 18: Mula
  'Venus',   // 19: Purva Ashadha
  'Sun',     // 20: Uttara Ashadha
  'Moon',    // 21: Shravana
  'Mars',    // 22: Dhanishta
  'Rahu',    // 23: Shatabhisha
  'Jupiter', // 24: Purva Bhadrapada
  'Saturn',  // 25: Uttara Bhadrapada
  'Mercury', // 26: Revati
] as const;

/**
 * Standard Tropical / Solar Year Length in Days.
 * 365.2425 days = standard Gregorian solar year length (365d 5h 49m 12s).
 * Total Milliseconds per year = 365.2425 * 86,400,000 = 31,556,952,000 ms.
 */
export const SOLAR_YEAR_DAYS = 365.2425;
export const MS_PER_DAY = 86400000;
export const MS_PER_YEAR = SOLAR_YEAR_DAYS * MS_PER_DAY; // 31,556,952,000 ms
export const J2000_JD = 2451545.0; // Julian Date at 2000-01-01 12:00 TT
export const DAYS_PER_JULIAN_CENTURY = 36525.0;
