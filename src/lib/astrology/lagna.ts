import { AscendantInfo, GeoLocation } from './types';
import { normalizeDegrees, tropicalToSidereal, getZodiacSignInfo } from './sidereal';
import { getNakshatraInfo } from './nakshatra';

/**
 * Calculates the exact Ascendant (Lagna) in both Tropical (Sayana) and Sidereal (Nirayana) coordinates
 * using standard spherical trigonometry.
 * 
 * @param greenwichSiderealHours GST in hours (0..24)
 * @param location Geographic latitude and longitude
 * @param trueObliquityDeg True obliquity of the ecliptic in degrees
 * @param ayanamsaDeg Lahiri Ayanamsha in degrees
 */
export function calculateAscendant(
  greenwichSiderealHours: number,
  location: GeoLocation,
  trueObliquityDeg: number,
  ayanamsaDeg: number
): AscendantInfo {
  // RAMC (Right Ascension of Medium Coeli / Local Sidereal Time in degrees)
  const gstDeg = (greenwichSiderealHours * 15 + 360) % 360;
  const ramcDeg = normalizeDegrees(gstDeg + location.longitude);

  const rad = Math.PI / 180;
  const ramcRad = ramcDeg * rad;
  const epsRad = trueObliquityDeg * rad;
  const latRad = location.latitude * rad;

  // Standard trigonometric formula for Ascendant on the Ecliptic
  // y = cos(RAMC)
  // x = -sin(RAMC)*cos(eps) - tan(lat)*sin(eps)
  const y = Math.cos(ramcRad);
  const x = -Math.sin(ramcRad) * Math.cos(epsRad) - Math.tan(latRad) * Math.sin(epsRad);

  let tropicalAscDeg = Math.atan2(y, x) * (180 / Math.PI);
  tropicalAscDeg = normalizeDegrees(tropicalAscDeg);

  const siderealAscDeg = tropicalToSidereal(tropicalAscDeg, ayanamsaDeg);
  const signInfo = getZodiacSignInfo(siderealAscDeg);
  const nakInfo = getNakshatraInfo(siderealAscDeg);

  return {
    tropicalLongitude: tropicalAscDeg,
    siderealLongitude: siderealAscDeg,
    sign: signInfo.sign,
    signIndex: signInfo.signIndex,
    degreeInSign: signInfo.degreeInSign,
    nakshatra: nakInfo.nakshatraName,
    nakshatraIndex: nakInfo.nakshatraIndex,
    pada: nakInfo.pada,
    degreeInNakshatra: nakInfo.degreeInNakshatra,
  };
}
