import { AstrologyFactSheet, PlanetName } from './types';
import { VIMSHOTTARI_CYCLE_YEARS } from './constants';

export class AstrologyValidationError extends Error {
  constructor(message: string, public readonly details?: Record<string, any>) {
    super(`[ASTROLOGY_VALIDATION_ERROR] ${message}`);
    this.name = 'AstrologyValidationError';
  }
}

/**
 * Strict validator for AstrologyFactSheet.
 * Throws AstrologyValidationError if ANY assertion fails.
 */
export function validateAstrologyFactSheet(factSheet: AstrologyFactSheet): void {
  if (!factSheet) {
    throw new AstrologyValidationError('FactSheet is null or undefined');
  }

  if (factSheet.schemaVersion !== '1.0.0') {
    throw new AstrologyValidationError(`Unsupported schema version: ${factSheet.schemaVersion}`);
  }

  // 1. Validate Birth Context
  const { birthInput, calculationConvention } = factSheet;
  if (!birthInput.name || !birthInput.localDateTimeStr || !birthInput.utcDateTimeStr || !birthInput.location) {
    throw new AstrologyValidationError('Missing required birth input fields', { birthInput });
  }

  if (isNaN(birthInput.julianDateUt) || birthInput.julianDateUt < 2000000 || birthInput.julianDateUt > 3000000) {
    throw new AstrologyValidationError(`Invalid Julian Date: ${birthInput.julianDateUt}`);
  }

  if (isNaN(calculationConvention.ayanamshaValueDeg) || calculationConvention.ayanamshaValueDeg < 15 || calculationConvention.ayanamshaValueDeg > 35) {
    throw new AstrologyValidationError(`Ayanamsha value out of reasonable range: ${calculationConvention.ayanamshaValueDeg}`);
  }

  // 2. Validate Ascendant
  const { ascendant } = factSheet;
  if (ascendant.siderealLongitude < 0 || ascendant.siderealLongitude >= 360) {
    throw new AstrologyValidationError(`Ascendant sidereal longitude out of bounds: ${ascendant.siderealLongitude}`);
  }
  if (ascendant.signIndex < 0 || ascendant.signIndex > 11) {
    throw new AstrologyValidationError(`Ascendant sign index out of range: ${ascendant.signIndex}`);
  }
  if (ascendant.pada < 1 || ascendant.pada > 4) {
    throw new AstrologyValidationError(`Ascendant pada out of range: ${ascendant.pada}`);
  }

  // 3. Validate Planetary Positions (All 9 planets must exist)
  const expectedPlanets: PlanetName[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  for (const pName of expectedPlanets) {
    const pos = factSheet.planets[pName];
    if (!pos) {
      throw new AstrologyValidationError(`Missing planet in planetary table: ${pName}`);
    }

    if (pos.siderealLongitude < 0 || pos.siderealLongitude >= 360) {
      throw new AstrologyValidationError(`Planet ${pName} longitude out of bounds: ${pos.siderealLongitude}`);
    }

    if (pos.signIndex < 0 || pos.signIndex > 11) {
      throw new AstrologyValidationError(`Planet ${pName} signIndex out of range: ${pos.signIndex}`);
    }

    if (pos.degreeInSign < 0 || pos.degreeInSign >= 30) {
      throw new AstrologyValidationError(`Planet ${pName} degreeInSign out of range: ${pos.degreeInSign}`);
    }

    if (pos.house < 1 || pos.house > 12) {
      throw new AstrologyValidationError(`Planet ${pName} house out of range: ${pos.house}`);
    }

    // Verify Whole-Sign House alignment: House = ((PlanetSign - LagnaSign + 12) % 12) + 1
    const expectedHouse = ((pos.signIndex - ascendant.signIndex + 12) % 12) + 1;
    if (pos.house !== expectedHouse) {
      throw new AstrologyValidationError(
        `Planet ${pName} Whole-Sign house mismatch: got ${pos.house}, expected ${expectedHouse}`,
        { planet: pName, planetSign: pos.signIndex, lagnaSign: ascendant.signIndex }
      );
    }
  }

  // 4. Validate Lunar Nodes Polarity (Rahu & Ketu 180° apart)
  const rahuLon = factSheet.planets.Rahu.siderealLongitude;
  const ketuLon = factSheet.planets.Ketu.siderealLongitude;
  const expectedKetuLon = (rahuLon + 180) % 360;
  const nodeDiff = Math.abs(ketuLon - expectedKetuLon);
  if (nodeDiff > 0.001 && Math.abs(nodeDiff - 360) > 0.001) {
    throw new AstrologyValidationError(`Rahu and Ketu are not exactly 180° opposite: Rahu=${rahuLon}, Ketu=${ketuLon}`);
  }

  // 5. Validate Moon Profile & Dasha Balance
  const { moonProfile, dashaBalance } = factSheet;
  if (moonProfile.nakshatraIndex < 0 || moonProfile.nakshatraIndex > 26) {
    throw new AstrologyValidationError(`Moon nakshatraIndex out of range: ${moonProfile.nakshatraIndex}`);
  }
  if (moonProfile.pada < 1 || moonProfile.pada > 4) {
    throw new AstrologyValidationError(`Moon pada out of range: ${moonProfile.pada}`);
  }

  const fractionSum = dashaBalance.fractionElapsed + dashaBalance.fractionRemaining;
  if (Math.abs(fractionSum - 1.0) > 0.00001) {
    throw new AstrologyValidationError(`Dasha balance fractions do not sum to 1.0: ${fractionSum}`);
  }

  const totalLordYears = VIMSHOTTARI_CYCLE_YEARS[dashaBalance.startingLord];
  const expectedBalanceYears = dashaBalance.fractionRemaining * totalLordYears;
  if (Math.abs(dashaBalance.balanceYears - expectedBalanceYears) > 0.0001) {
    throw new AstrologyValidationError(`Dasha balance years mismatch: got ${dashaBalance.balanceYears}, expected ${expectedBalanceYears}`);
  }

  // 6. Validate Mahadasha & Antardasha Timeline
  const { mahadashas } = factSheet;
  if (!Array.isArray(mahadashas) || mahadashas.length !== 9) {
    throw new AstrologyValidationError(`Expected exactly 9 Mahadasha periods, received ${mahadashas?.length}`);
  }

  for (let i = 0; i < mahadashas.length; i++) {
    const md = mahadashas[i];

    if (md.endTimestampMs <= md.startTimestampMs) {
      throw new AstrologyValidationError(`Mahadasha ${md.lord} has non-positive duration`, { md });
    }

    // Continuity with next Mahadasha
    if (i < mahadashas.length - 1) {
      const nextMd = mahadashas[i + 1];
      if (md.endTimestampMs !== nextMd.startTimestampMs) {
        throw new AstrologyValidationError(
          `Mahadasha gap/overlap between ${md.lord} and ${nextMd.lord}: ${md.endTimestampMs} !== ${nextMd.startTimestampMs}`
        );
      }
    }

    // Antardashas validation
    if (!Array.isArray(md.antardashas) || md.antardashas.length === 0) {
      throw new AstrologyValidationError(`Mahadasha ${md.lord} has empty antardashas`);
    }

    for (let j = 0; j < md.antardashas.length; j++) {
      const ad = md.antardashas[j];
      if (ad.endTimestampMs <= ad.startTimestampMs) {
        throw new AstrologyValidationError(`Antardasha ${ad.mahadashaLord}-${ad.antardashaLord} has non-positive duration`);
      }

      if (j === 0) {
        if (ad.startTimestampMs !== md.startTimestampMs) {
          throw new AstrologyValidationError(`First Antardasha start does not match Mahadasha start in ${md.lord}`);
        }
      } else {
        const prevAd = md.antardashas[j - 1];
        if (ad.startTimestampMs !== prevAd.endTimestampMs) {
          throw new AstrologyValidationError(
            `Antardasha gap/overlap in ${md.lord} between ${prevAd.antardashaLord} and ${ad.antardashaLord}`
          );
        }
      }

      if (j === md.antardashas.length - 1) {
        if (ad.endTimestampMs !== md.endTimestampMs) {
          throw new AstrologyValidationError(`Last Antardasha end does not match Mahadasha end in ${md.lord}`);
        }
      }
    }
  }

  // 7. Validate Whole-Sign Houses Collection
  const { houses } = factSheet;
  if (!Array.isArray(houses) || houses.length !== 12) {
    throw new AstrologyValidationError(`Expected exactly 12 house placements, received ${houses?.length}`);
  }
}
