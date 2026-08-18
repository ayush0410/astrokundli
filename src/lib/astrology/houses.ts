import { HousePlacement, PlanetName, PlanetaryPosition, ZodiacSignName } from './types';
import { ZODIAC_SIGNS } from './constants';

/**
 * Computes Whole-Sign house number (1..12) for a given planet sign relative to the Lagna sign.
 */
export function calculateWholeSignHouseNumber(planetSignIndex: number, lagnaSignIndex: number): number {
  return ((planetSignIndex - lagnaSignIndex + 12) % 12) + 1;
}

/**
 * Constructs the 12 Vedic Whole-Sign House placements, populating the sign and planets in each house.
 */
export function buildWholeSignHouses(
  lagnaSignIndex: number,
  planets: Record<PlanetName, PlanetaryPosition>
): HousePlacement[] {
  const houses: HousePlacement[] = [];

  for (let h = 1; h <= 12; h++) {
    const signIndex = (lagnaSignIndex + (h - 1)) % 12;
    const sign: ZodiacSignName = ZODIAC_SIGNS[signIndex];

    const occupyingPlanets: PlanetName[] = [];
    for (const [planetName, pPos] of Object.entries(planets) as Array<[PlanetName, PlanetaryPosition]>) {
      if (pPos.house === h) {
        occupyingPlanets.push(planetName);
      }
    }

    houses.push({
      houseNumber: h,
      sign,
      signIndex,
      planets: occupyingPlanets,
    });
  }

  return houses;
}
