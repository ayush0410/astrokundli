import {
  AntardashaPeriod,
  DashaBalanceAtBirth,
  MahadashaPeriod,
  MoonProfile,
  PlanetName,
  ActiveDashaLookup,
} from './types';
import {
  VIMSHOTTARI_CYCLE_YEARS,
  VIMSHOTTARI_ORDER,
  MS_PER_YEAR,
  SOLAR_YEAR_DAYS,
} from './constants';

/**
 * Calculates the Vimshottari Dasha balance at birth based on the Moon's
 * exact traversed arc inside its birth Nakshatra.
 */
export function calculateDashaBalance(moonProfile: MoonProfile): DashaBalanceAtBirth {
  const startingLord = moonProfile.nakshatraLord;
  const fullYears = VIMSHOTTARI_CYCLE_YEARS[startingLord];

  const fractionElapsed = moonProfile.degreeInNakshatra / (360 / 27);
  const fractionRemaining = Math.max(0, Math.min(1, 1 - fractionElapsed));

  const balanceYears = fractionRemaining * fullYears;

  // Breakdown into years, months, days
  const bYears = Math.floor(balanceYears);
  const remYears = balanceYears - bYears;
  const bMonths = Math.floor(remYears * 12);
  const remMonths = remYears * 12 - bMonths;
  const bDays = Math.round(remMonths * (SOLAR_YEAR_DAYS / 12));

  return {
    startingLord,
    birthNakshatra: moonProfile.nakshatra,
    birthNakshatraIndex: moonProfile.nakshatraIndex,
    degreeInNakshatra: moonProfile.degreeInNakshatra,
    fractionElapsed,
    fractionRemaining,
    balanceYears,
    balanceMonths: bMonths,
    balanceDays: bDays,
  };
}

/**
 * Formats a Date object into YYYY-MM-DD string
 */
function formatDateFormatted(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Calculates Antardashas for a given Mahadasha.
 * For the birth Mahadasha, calculates from the theoretical start of the full period
 * and slices only the live portion occurring on or after birth.
 */
export function calculateAntardashasForMahadasha(
  mdLord: PlanetName,
  mdStartMs: number,
  mdEndMs: number,
  isBirthDasha: boolean,
  birthMs: number,
  fullYears: number
): AntardashaPeriod[] {
  const lordIndex = VIMSHOTTARI_ORDER.indexOf(mdLord);
  const antardashas: AntardashaPeriod[] = [];

  if (!isBirthDasha) {
    // Standard full Mahadasha
    let currentStartMs = mdStartMs;

    for (let j = 0; j < 9; j++) {
      const adLord = VIMSHOTTARI_ORDER[(lordIndex + j) % 9];
      const adYears = (fullYears * VIMSHOTTARI_CYCLE_YEARS[adLord]) / 120;
      const adMs = Math.round(adYears * MS_PER_YEAR);

      // For the 9th Antardasha, close exactly at mdEndMs to eliminate rounding drift
      const currentEndMs = j === 8 ? mdEndMs : currentStartMs + adMs;

      const startDate = new Date(currentStartMs);
      const endDate = new Date(currentEndMs);

      antardashas.push({
        mahadashaLord: mdLord,
        antardashaLord: adLord,
        startTimestampMs: currentStartMs,
        endTimestampMs: currentEndMs,
        startDateIso: startDate.toISOString(),
        endDateIso: endDate.toISOString(),
        startDateFormatted: formatDateFormatted(startDate),
        endDateFormatted: formatDateFormatted(endDate),
        durationYears: adYears,
        durationDays: (currentEndMs - currentStartMs) / (86400 * 1000),
      });

      currentStartMs = currentEndMs;
    }
  } else {
    // Birth Mahadasha: calculate full theoretical Antardashas from theoretical start
    const fullMdMs = Math.round(fullYears * MS_PER_YEAR);
    const theoreticalStartMs = mdEndMs - fullMdMs;
    let currentStartMs = theoreticalStartMs;

    for (let j = 0; j < 9; j++) {
      const adLord = VIMSHOTTARI_ORDER[(lordIndex + j) % 9];
      const adYears = (fullYears * VIMSHOTTARI_CYCLE_YEARS[adLord]) / 120;
      const adMs = Math.round(adYears * MS_PER_YEAR);
      const currentEndMs = j === 8 ? mdEndMs : currentStartMs + adMs;

      // Only include if the Antardasha ends after the moment of birth
      if (currentEndMs > birthMs) {
        // Clamp the live start timestamp to birthMs if it started before birth
        const liveStartMs = Math.max(birthMs, currentStartMs);
        const liveYears = (currentEndMs - liveStartMs) / MS_PER_YEAR;

        const startDate = new Date(liveStartMs);
        const endDate = new Date(currentEndMs);

        antardashas.push({
          mahadashaLord: mdLord,
          antardashaLord: adLord,
          startTimestampMs: liveStartMs,
          endTimestampMs: currentEndMs,
          startDateIso: startDate.toISOString(),
          endDateIso: endDate.toISOString(),
          startDateFormatted: formatDateFormatted(startDate),
          endDateFormatted: formatDateFormatted(endDate),
          durationYears: liveYears,
          durationDays: (currentEndMs - liveStartMs) / (86400 * 1000),
        });
      }

      currentStartMs = currentEndMs;
    }
  }

  return antardashas;
}

/**
 * Calculates the complete 120-year Vimshottari Mahadasha timeline starting from the birth moment.
 */
export function calculateVimshottariTimeline(
  birthDateUtc: Date,
  dashaBalance: DashaBalanceAtBirth
): MahadashaPeriod[] {
  const birthMs = birthDateUtc.getTime();
  const mahadashas: MahadashaPeriod[] = [];

  const startingLord = dashaBalance.startingLord;
  const startingLordIdx = VIMSHOTTARI_ORDER.indexOf(startingLord);
  const firstFullYears = VIMSHOTTARI_CYCLE_YEARS[startingLord];

  // 1. First Mahadasha (Birth Balance)
  const firstDurationMs = Math.round(dashaBalance.balanceYears * MS_PER_YEAR);
  const firstEndMs = birthMs + firstDurationMs;

  const firstStartDate = new Date(birthMs);
  const firstEndDate = new Date(firstEndMs);

  const firstAntardashas = calculateAntardashasForMahadasha(
    startingLord,
    birthMs,
    firstEndMs,
    true,
    birthMs,
    firstFullYears
  );

  mahadashas.push({
    lord: startingLord,
    orderIndex: 1,
    startTimestampMs: birthMs,
    endTimestampMs: firstEndMs,
    startDateIso: firstStartDate.toISOString(),
    endDateIso: firstEndDate.toISOString(),
    startDateFormatted: formatDateFormatted(firstStartDate),
    endDateFormatted: formatDateFormatted(firstEndDate),
    durationYears: dashaBalance.balanceYears,
    fullVimshottariYears: firstFullYears,
    isBirthDasha: true,
    antardashas: firstAntardashas,
  });

  // 2. Subsequent 8 Mahadashas completing the 120-year cycle
  let prevEndMs = firstEndMs;

  for (let i = 1; i < 9; i++) {
    const nextLord = VIMSHOTTARI_ORDER[(startingLordIdx + i) % 9];
    const fullYears = VIMSHOTTARI_CYCLE_YEARS[nextLord];
    const durationMs = Math.round(fullYears * MS_PER_YEAR);
    const nextEndMs = prevEndMs + durationMs;

    const startDate = new Date(prevEndMs);
    const endDate = new Date(nextEndMs);

    const antardashas = calculateAntardashasForMahadasha(
      nextLord,
      prevEndMs,
      nextEndMs,
      false,
      birthMs,
      fullYears
    );

    mahadashas.push({
      lord: nextLord,
      orderIndex: i + 1,
      startTimestampMs: prevEndMs,
      endTimestampMs: nextEndMs,
      startDateIso: startDate.toISOString(),
      endDateIso: endDate.toISOString(),
      startDateFormatted: formatDateFormatted(startDate),
      endDateFormatted: formatDateFormatted(endDate),
      durationYears: fullYears,
      fullVimshottariYears: fullYears,
      isBirthDasha: false,
      antardashas,
    });

    prevEndMs = nextEndMs;
  }

  return mahadashas;
}

/**
 * Looks up the active Mahadasha and Antardasha for any target date.
 */
export function getActiveDashaForDate(
  mahadashas: MahadashaPeriod[],
  targetDateUtc: Date
): ActiveDashaLookup | undefined {
  const targetMs = targetDateUtc.getTime();

  for (const md of mahadashas) {
    if (targetMs >= md.startTimestampMs && targetMs < md.endTimestampMs) {
      for (const ad of md.antardashas) {
        if (targetMs >= ad.startTimestampMs && targetMs < ad.endTimestampMs) {
          const totalMs = ad.endTimestampMs - ad.startTimestampMs;
          const elapsedMs = targetMs - ad.startTimestampMs;
          const progressPercent = Math.min(100, Math.max(0, (elapsedMs / totalMs) * 100));

          return {
            asOfDateIso: targetDateUtc.toISOString(),
            activeMahadasha: md.lord,
            activeAntardasha: ad.antardashaLord,
            mahadashaStartDate: md.startDateFormatted,
            mahadashaEndDate: md.endDateFormatted,
            antardashaStartDate: ad.startDateFormatted,
            antardashaEndDate: ad.endDateFormatted,
            progressPercent: parseFloat(progressPercent.toFixed(1)),
          };
        }
      }
    }
  }

  return undefined;
}
