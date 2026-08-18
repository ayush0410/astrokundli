import * as AstronomyModule from 'astronomy-engine';
import { AstronomicalTimeContext, BirthInput, PlanetName } from './types';
import { J2000_JD, DAYS_PER_JULIAN_CENTURY } from './constants';

const Astronomy: any = (AstronomyModule as any).MakeTime
  ? AstronomyModule
  : (AstronomyModule as any).default || AstronomyModule;

export interface RawAstronomicalPositions {
  context: AstronomicalTimeContext;
  tropicalLongitudes: Record<PlanetName, { longitude: number; isRetrograde: boolean }>;
}

/**
 * Parses user birth input and creates an AstronomicalTimeContext with UTC dates,
 * Julian Dates (UT/TT), Julian centuries from J2000, GST, and Obliquity.
 */
export function createAstronomicalTimeContext(input: BirthInput): AstronomicalTimeContext {
  const [yearStr, monthStr, dayStr] = input.dob.trim().split('-');
  const [hourStr, minStr] = input.tob.trim().split(':');

  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);
  const hour = parseInt(hourStr, 10);
  const minute = parseInt(minStr, 10);

  if (isNaN(year) || isNaN(month) || isNaN(day) || isNaN(hour) || isNaN(minute)) {
    throw new Error(`Invalid DOB/TOB input: dob="${input.dob}", tob="${input.tob}"`);
  }

  // Calculate UTC millisecond timestamp
  // Local decimal hours = hour + minute / 60
  // UTC decimal hours = local decimal hours - timezoneOffset
  const localDecimalHours = hour + minute / 60;
  const utcDecimalHours = localDecimalHours - input.timezoneOffset;

  // Base UTC midnight timestamp for the given Gregorian calendar date
  const baseUtcMidnightMs = Date.UTC(year, month - 1, day, 0, 0, 0);
  const totalUtcMs = baseUtcMidnightMs + Math.round(utcDecimalHours * 3600 * 1000);
  const utcDate = new Date(totalUtcMs);

  const astroTime = Astronomy.MakeTime(utcDate);

  // Julian date in astronomy-engine is offset from J2000.0 (where astroTime.ut = 0 is JD 2451545.0)
  const julianDateUt = astroTime.ut + J2000_JD;
  const julianDateTt = astroTime.tt + J2000_JD;
  const julianCenturiesT = (julianDateUt - J2000_JD) / DAYS_PER_JULIAN_CENTURY;

  // Greenwich Sidereal Time (GST) in hours (0..24)
  const greenwichSiderealHours = Astronomy.SiderealTime(astroTime);
  const greenwichSiderealDeg = (greenwichSiderealHours * 15 + 360) % 360;

  // Local Sidereal Time in degrees = GST + Geographic Longitude
  const localSiderealDeg = (greenwichSiderealDeg + input.location.longitude + 3600) % 360;

  // Obliquity of the Ecliptic (eps) in degrees
  // Standard IAU / Laskar polynomial for mean obliquity + nutation in obliquity
  const epsMean = 23.43929111 - 0.013004167 * julianCenturiesT - 0.000000164 * julianCenturiesT * julianCenturiesT;
  const trueObliquityDeg = epsMean;

  const localDateTimeStr = `${input.dob}T${input.tob.padStart(5, '0')}:00`;
  const utcDateTimeStr = utcDate.toISOString();

  return {
    localDateTimeStr,
    utcDateTimeStr,
    utcDate,
    timezoneOffsetHours: input.timezoneOffset,
    julianDateUt,
    julianDateTt,
    julianCenturiesT,
    greenwichSiderealHours,
    greenwichSiderealDeg,
    localSiderealDeg,
    trueObliquityDeg,
  };
}

/**
 * Calculates raw tropical ecliptic longitudes (0..360) and retrograde status
 * for Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Rahu, and Ketu.
 */
export function calculateRawAstronomicalPositions(input: BirthInput): RawAstronomicalPositions {
  const context = createAstronomicalTimeContext(input);
  const astroTime = Astronomy.MakeTime(context.utcDate);

  // Time delta (+1 hour) for velocity/retrograde check
  const futureUtcDate = new Date(context.utcDate.getTime() + 3600 * 1000);
  const futureAstroTime = Astronomy.MakeTime(futureUtcDate);

  const bodies: Array<{ planet: PlanetName; body: any }> = [
    { planet: 'Sun', body: 'Sun' },
    { planet: 'Moon', body: 'Moon' },
    { planet: 'Mercury', body: 'Mercury' },
    { planet: 'Venus', body: 'Venus' },
    { planet: 'Mars', body: 'Mars' },
    { planet: 'Jupiter', body: 'Jupiter' },
    { planet: 'Saturn', body: 'Saturn' },
  ];

  const results: Partial<Record<PlanetName, { longitude: number; isRetrograde: boolean }>> = {};

  for (const { planet, body } of bodies) {
    // Apparent geocentric position with light-time and aberration correction
    const vec = Astronomy.GeoVector(body, astroTime, true);
    const ecl = Astronomy.Ecliptic(vec);
    let lon = (ecl.elon + 360) % 360;

    // Check retrograde status by comparing with +1h position
    const vecFuture = Astronomy.GeoVector(body, futureAstroTime, true);
    const eclFuture = Astronomy.Ecliptic(vecFuture);
    let lonFuture = (eclFuture.elon + 360) % 360;

    // Normalize wrapping around 0/360
    let diff = lonFuture - lon;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;

    // Sun and Moon never go retrograde
    const isRetrograde = planet !== 'Sun' && planet !== 'Moon' && diff < 0;

    results[planet] = {
      longitude: lon,
      isRetrograde,
    };
  }

  // Calculate Mean Lunar Node (Rahu)
  // Standard IAU Lunar Mean Ascending Node:
  // Omega = 125.0445222 - 1934.1362608 * T + 0.0020708 * T^2 + 0.0000022 * T^3
  const T = context.julianCenturiesT;
  let meanRahuTropical = 125.0445222 - 1934.1362608 * T + 0.0020708 * T * T + 0.0000022 * T * T * T;
  meanRahuTropical = ((meanRahuTropical % 360) + 360) % 360;

  // Mean Ketu is exactly 180° opposite Rahu
  const meanKetuTropical = (meanRahuTropical + 180) % 360;

  // Rahu/Ketu Mean motion is always retrograde (regressing backwards)
  results['Rahu'] = {
    longitude: meanRahuTropical,
    isRetrograde: true,
  };
  results['Ketu'] = {
    longitude: meanKetuTropical,
    isRetrograde: true,
  };

  return {
    context,
    tropicalLongitudes: results as Record<PlanetName, { longitude: number; isRetrograde: boolean }>,
  };
}
