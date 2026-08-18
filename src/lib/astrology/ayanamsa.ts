import { J2000_JD, DAYS_PER_JULIAN_CENTURY } from './constants';

/**
 * Standard Chitrapaksha / Lahiri Ayanamsha Model
 * Reference: Indian Calendar Reform Committee & IAU precession model.
 * 
 * At J2000.0 (2000-01-01 12:00 TT, JD 2451545.0):
 * Lahiri Ayanamsha = 23° 51' 25.532" = 23.8570922°
 * 
 * Annual Precession speed = 50.290966" / year = 1.396971° / Julian century
 */
export function calculateLahiriAyanamsha(julianDateUt: number): number {
  const T = (julianDateUt - J2000_JD) / DAYS_PER_JULIAN_CENTURY;
  
  // Standard IAU / Chitrapaksha polynomial formula
  const ayanamsa = 23.8570922 + 1.396971 * T + 0.000308 * T * T;
  return ayanamsa;
}

/**
 * Formats a decimal degree value into traditional D° M' S.SS" format
 */
export function formatDegreesMinutesSeconds(deg: number): string {
  const isNeg = deg < 0;
  const absDeg = Math.abs(deg);
  const d = Math.floor(absDeg);
  const remMin = (absDeg - d) * 60;
  const m = Math.floor(remMin);
  const s = ((remMin - m) * 60).toFixed(2);
  
  return `${isNeg ? '-' : ''}${d}° ${m.toString().padStart(2, '0')}' ${s.padStart(5, '0')}"`;
}

/**
 * Known reference points from Astronomical Ephemeris / Positional Astronomy Centre (India)
 * for testing and calibration.
 */
export const LAHIRI_AYANAMSHA_CALIBRATION_POINTS = [
  { epoch: '1900-01-01 12:00 UT', jd: 2415021.0, expectedAyanamsaDeg: 22.4601, tolerance: 0.005 },
  { epoch: '1950-01-01 12:00 UT', jd: 2433283.0, expectedAyanamsaDeg: 23.1586, tolerance: 0.005 },
  { epoch: '1990-03-04 00:00 UT', jd: 2447954.5, expectedAyanamsaDeg: 23.7198, tolerance: 0.005 },
  { epoch: '2000-01-01 12:00 UT', jd: 2451545.0, expectedAyanamsaDeg: 23.8571, tolerance: 0.002 },
  { epoch: '2026-01-01 00:00 UT', jd: 2461041.5, expectedAyanamsaDeg: 24.2201, tolerance: 0.005 },
  { epoch: '2050-01-01 12:00 UT', jd: 2469808.0, expectedAyanamsaDeg: 24.5556, tolerance: 0.005 },
];
