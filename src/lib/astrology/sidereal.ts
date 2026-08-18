import { ZodiacSignName } from './types';
import { ZODIAC_SIGNS } from './constants';

/**
 * Normalizes an angle in degrees into [0, 360) range.
 */
export function normalizeDegrees(deg: number): number {
  let normalized = deg % 360;
  if (normalized < 0) {
    normalized += 360;
  }
  return normalized;
}

/**
 * Converts a tropical longitude to sidereal (Nirayana) longitude
 * by subtracting the Lahiri Ayanamsha.
 */
export function tropicalToSidereal(tropicalDeg: number, ayanamsaDeg: number): number {
  return normalizeDegrees(tropicalDeg - ayanamsaDeg);
}

/**
 * Returns the 0-indexed zodiac sign (0=Aries, 1=Taurus, ..., 11=Pisces)
 * and the sign name for any 0..360 longitude.
 */
export function getZodiacSignInfo(longitudeDeg: number): {
  sign: ZodiacSignName;
  signIndex: number;
  degreeInSign: number;
} {
  const norm = normalizeDegrees(longitudeDeg);
  const signIndex = Math.floor(norm / 30);
  const degreeInSign = norm % 30;
  const sign = ZODIAC_SIGNS[signIndex];

  return {
    sign,
    signIndex,
    degreeInSign,
  };
}
