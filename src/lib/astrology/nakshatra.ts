import { PlanetName } from './types';
import {
  NAKSHATRA_NAMES,
  NAKSHATRA_LORDS_ORDER,
  NAKSHATRA_SPAN_DEG,
  PADA_SPAN_DEG,
} from './constants';
import { normalizeDegrees } from './sidereal';

export interface NakshatraCalculationResult {
  nakshatraName: string;
  nakshatraIndex: number;      // 0 to 26
  nakshatraLord: PlanetName;
  pada: number;                // 1 to 4
  degreeInNakshatra: number;   // 0.0000 to 13.3333
  fractionElapsed: number;     // 0.000000 to 1.000000
  fractionRemaining: number;   // 0.000000 to 1.000000
}

/**
 * Calculates Nakshatra, Pada, Lord, and fraction elapsed/remaining for any sidereal longitude.
 */
export function getNakshatraInfo(siderealLongitudeDeg: number): NakshatraCalculationResult {
  const norm = normalizeDegrees(siderealLongitudeDeg);

  // Exact nakshatra index (0..26)
  const nakshatraIndex = Math.min(26, Math.floor(norm / NAKSHATRA_SPAN_DEG));
  const nakshatraName = NAKSHATRA_NAMES[nakshatraIndex];
  const nakshatraLord = NAKSHATRA_LORDS_ORDER[nakshatraIndex];

  // Degree within the nakshatra (0..13.333333)
  const degreeInNakshatra = norm - nakshatraIndex * NAKSHATRA_SPAN_DEG;

  // Pada 1, 2, 3, or 4 (each 3° 20' = 3.333333°)
  const pada = Math.min(4, Math.floor(degreeInNakshatra / PADA_SPAN_DEG) + 1);

  // Fraction elapsed & remaining (bounded 0..1)
  const fractionElapsed = Math.max(0, Math.min(1, degreeInNakshatra / NAKSHATRA_SPAN_DEG));
  const fractionRemaining = 1.0 - fractionElapsed;

  return {
    nakshatraName,
    nakshatraIndex,
    nakshatraLord,
    pada,
    degreeInNakshatra,
    fractionElapsed,
    fractionRemaining,
  };
}
