import { BirthInput } from '../types';

export interface TestCaseDefinition {
  id: string;
  description: string;
  input: BirthInput;
  expected: {
    utcDateIso: string;
    approxAyanamsaDeg: number;
    moonTropicalApprox: number;
    moonSiderealApprox: number;
    moonSign: string;
    moonNakshatra: string;
    moonPada: number;
    birthDashaLord: string;
    minBalanceYears: number;
    maxBalanceYears: number;
    ascendantSign?: string;
  };
}

export const AYUSH_MAWANDIA_CASE: TestCaseDefinition = {
  id: 'CASE_AYUSH',
  description: 'Ayush Mawandia - Dumka, Jharkhand, India (1990-03-04 03:10 IST)',
  input: {
    name: 'Ayush Mawandia',
    dob: '1990-03-04',
    tob: '03:10',
    timezoneOffset: 5.5,
    location: {
      latitude: 24.269,
      longitude: 87.248,
      cityName: 'Dumka, Jharkhand, India',
    },
  },
  expected: {
    utcDateIso: '1990-03-03T21:40:00.000Z',
    approxAyanamsaDeg: 23.7198,
    moonTropicalApprox: 70.65,
    moonSiderealApprox: 46.93,
    moonSign: 'Taurus',
    moonNakshatra: 'Rohini',
    moonPada: 3,
    birthDashaLord: 'Moon',
    minBalanceYears: 4.79,
    maxBalanceYears: 4.85,
    ascendantSign: 'Sagittarius',
  },
};

export const EDGE_TEST_CASES: TestCaseDefinition[] = [
  {
    id: 'CASE_1_MIDNIGHT',
    description: 'New Year Midnight Transition (2000-01-01 00:00 IST)',
    input: {
      name: 'Midnight Ingress',
      dob: '2000-01-01',
      tob: '00:00',
      timezoneOffset: 5.5,
      location: { latitude: 28.6139, longitude: 77.2090, cityName: 'New Delhi, India' },
    },
    expected: {
      utcDateIso: '1999-12-31T18:30:00.000Z',
      approxAyanamsaDeg: 23.8571,
      moonTropicalApprox: 214.51,
      moonSiderealApprox: 190.66,
      moonSign: 'Libra',
      moonNakshatra: 'Swati',
      moonPada: 2,
      birthDashaLord: 'Rahu',
      minBalanceYears: 12.0,
      maxBalanceYears: 13.0,
      ascendantSign: 'Virgo',
    },
  },
  {
    id: 'CASE_2_LEAP_DAY',
    description: 'Leap Day Birth (1996-02-29 12:00 IST)',
    input: {
      name: 'Leap Day Baby',
      dob: '1996-02-29',
      tob: '12:00',
      timezoneOffset: 5.5,
      location: { latitude: 19.0760, longitude: 72.8777, cityName: 'Mumbai, India' },
    },
    expected: {
      utcDateIso: '1996-02-29T06:30:00.000Z',
      approxAyanamsaDeg: 23.8035,
      moonTropicalApprox: 103.01,
      moonSiderealApprox: 79.20,
      moonSign: 'Gemini',
      moonNakshatra: 'Ardra',
      moonPada: 4,
      birthDashaLord: 'Rahu',
      minBalanceYears: 1.0,
      maxBalanceYears: 1.2,
      ascendantSign: 'Taurus',
    },
  },
  {
    id: 'CASE_3_WESTERN_HEMISPHERE',
    description: 'Western Longitude & Negative Timezone (1985-07-15 18:30 EST)',
    input: {
      name: 'New York Native',
      dob: '1985-07-15',
      tob: '18:30',
      timezoneOffset: -5.0,
      location: { latitude: 40.7128, longitude: -74.0060, cityName: 'New York, USA' },
    },
    expected: {
      utcDateIso: '1985-07-15T23:30:00.000Z',
      approxAyanamsaDeg: 23.6551,
      moonTropicalApprox: 89.26,
      moonSiderealApprox: 65.61,
      moonSign: 'Gemini',
      moonNakshatra: 'Mrigashira',
      moonPada: 4,
      birthDashaLord: 'Mars',
      minBalanceYears: 0.5,
      maxBalanceYears: 0.7,
      ascendantSign: 'Sagittarius',
    },
  },
  {
    id: 'CASE_4_SOUTHERN_HEMISPHERE',
    description: 'Southern Hemisphere & High Positive Timezone (1992-11-20 06:15 AEDT)',
    input: {
      name: 'Sydney Native',
      dob: '1992-11-20',
      tob: '06:15',
      timezoneOffset: 11.0,
      location: { latitude: -33.8688, longitude: 151.2093, cityName: 'Sydney, Australia' },
    },
    expected: {
      utcDateIso: '1992-11-19T19:15:00.000Z',
      approxAyanamsaDeg: 23.7577,
      moonTropicalApprox: 178.34,
      moonSiderealApprox: 154.58,
      moonSign: 'Virgo',
      moonNakshatra: 'Uttara Phalguni',
      moonPada: 3,
      birthDashaLord: 'Sun',
      minBalanceYears: 2.3,
      maxBalanceYears: 2.6,
      ascendantSign: 'Scorpio',
    },
  },
  {
    id: 'CASE_5_EQUINOX_UTC',
    description: 'Spring Equinox at Prime Meridian (2001-03-21 08:45 UTC)',
    input: {
      name: 'London Equinox',
      dob: '2001-03-21',
      tob: '08:45',
      timezoneOffset: 0.0,
      location: { latitude: 51.5074, longitude: -0.1278, cityName: 'London, UK' },
    },
    expected: {
      utcDateIso: '2001-03-21T08:45:00.000Z',
      approxAyanamsaDeg: 23.8741,
      moonTropicalApprox: 319.73,
      moonSiderealApprox: 295.86,
      moonSign: 'Capricorn',
      moonNakshatra: 'Dhanishta',
      moonPada: 1,
      birthDashaLord: 'Mars',
      minBalanceYears: 5.5,
      maxBalanceYears: 5.8,
      ascendantSign: 'Taurus',
    },
  },
  {
    id: 'CASE_6_SOLSTICE_LATE_NIGHT',
    description: 'Summer Solstice Late Night (1978-06-21 23:59 IST)',
    input: {
      name: 'Solstice Native',
      dob: '1978-06-21',
      tob: '23:59',
      timezoneOffset: 5.5,
      location: { latitude: 13.0827, longitude: 80.2707, cityName: 'Chennai, India' },
    },
    expected: {
      utcDateIso: '1978-06-21T18:29:00.000Z',
      approxAyanamsaDeg: 23.5563,
      moonTropicalApprox: 283.13,
      moonSiderealApprox: 259.57,
      moonSign: 'Sagittarius',
      moonNakshatra: 'Purva Ashadha',
      moonPada: 2,
      birthDashaLord: 'Venus',
      minBalanceYears: 10.4,
      maxBalanceYears: 10.8,
      ascendantSign: 'Pisces',
    },
  },
  {
    id: 'CASE_7_ARIES_INGRESS',
    description: 'Vedic Mesha Sankranti / Aries Solar Ingress (1995-04-14 14:10 IST)',
    input: {
      name: 'Sankranti Birth',
      dob: '1995-04-14',
      tob: '14:10',
      timezoneOffset: 5.5,
      location: { latitude: 22.5726, longitude: 88.3639, cityName: 'Kolkata, India' },
    },
    expected: {
      utcDateIso: '1995-04-14T08:40:00.000Z',
      approxAyanamsaDeg: 23.7912,
      moonTropicalApprox: 188.49,
      moonSiderealApprox: 164.70,
      moonSign: 'Virgo',
      moonNakshatra: 'Hasta',
      moonPada: 2,
      birthDashaLord: 'Moon',
      minBalanceYears: 6.3,
      maxBalanceYears: 6.6,
      ascendantSign: 'Leo',
    },
  },
  {
    id: 'CASE_8_PISCES_EDGE',
    description: 'High Degree Ecliptic Pisces Ingress (1988-09-25 04:30 IST)',
    input: {
      name: 'Pisces Edge',
      dob: '1988-09-25',
      tob: '04:30',
      timezoneOffset: 5.5,
      location: { latitude: 26.9124, longitude: 75.7873, cityName: 'Jaipur, India' },
    },
    expected: {
      utcDateIso: '1988-09-24T23:00:00.000Z',
      approxAyanamsaDeg: 23.6997,
      moonTropicalApprox: 350.21,
      moonSiderealApprox: 326.51,
      moonSign: 'Aquarius',
      moonNakshatra: 'Purva Bhadrapada',
      moonPada: 2,
      birthDashaLord: 'Jupiter',
      minBalanceYears: 8.0,
      maxBalanceYears: 8.4,
      ascendantSign: 'Leo',
    },
  },
  {
    id: 'CASE_9_NAKSHATRA_BOUNDARY',
    description: 'Close to Nakshatra Boundary 264.89° (2005-12-31 23:45 IST)',
    input: {
      name: 'Boundary Ingress',
      dob: '2005-12-31',
      tob: '23:45',
      timezoneOffset: 5.5,
      location: { latitude: 12.9716, longitude: 77.5946, cityName: 'Bengaluru, India' },
    },
    expected: {
      utcDateIso: '2005-12-31T18:15:00.000Z',
      approxAyanamsaDeg: 23.9409,
      moonTropicalApprox: 288.83,
      moonSiderealApprox: 264.89,
      moonSign: 'Sagittarius',
      moonNakshatra: 'Purva Ashadha',
      moonPada: 4,
      birthDashaLord: 'Venus',
      minBalanceYears: 2.5,
      maxBalanceYears: 2.8,
      ascendantSign: 'Virgo',
    },
  },
  {
    id: 'CASE_10_DASHA_BOUNDARY_TIGHT',
    description: 'High Balance Mars Dasha (2012-07-04 15:20 IST)',
    input: {
      name: 'Mars Dasha Transition',
      dob: '2012-07-04',
      tob: '15:20',
      timezoneOffset: 5.5,
      location: { latitude: 23.0225, longitude: 72.5714, cityName: 'Ahmedabad, India' },
    },
    expected: {
      utcDateIso: '2012-07-04T09:50:00.000Z',
      approxAyanamsaDeg: 23.9953,
      moonTropicalApprox: 291.24,
      moonSiderealApprox: 267.25,
      moonSign: 'Sagittarius',
      moonNakshatra: 'Uttara Ashadha',
      moonPada: 1,
      birthDashaLord: 'Sun',
      minBalanceYears: 5.6,
      maxBalanceYears: 5.9,
      ascendantSign: 'Libra',
    },
  },
];

export const MONIKA_MAWANDIA_CASE: TestCaseDefinition = {
  id: 'CASE_MONIKA',
  description: 'Monika Mawandia - Dumka, Jharkhand, India (1989-06-10 10:00 IST)',
  input: {
    name: 'Monika Mawandia',
    dob: '1989-06-10',
    tob: '10:00',
    timezoneOffset: 5.5,
    location: {
      latitude: 24.269,
      longitude: 87.248,
      cityName: 'Dumka, Jharkhand, India',
    },
  },
  expected: {
    utcDateIso: '1989-06-10T04:30:00.000Z',
    approxAyanamsaDeg: 23.7093,
    moonTropicalApprox: 153.25,
    moonSiderealApprox: 129.54,
    moonSign: 'Leo',
    moonNakshatra: 'Purva Phalguni',
    moonPada: 1,
    birthDashaLord: 'Venus',
    minBalanceYears: 18.0,
    maxBalanceYears: 19.5,
    ascendantSign: 'Leo',
  },
};

export const CANONICAL_COUPLE_CASE = {
  personA: AYUSH_MAWANDIA_CASE,
  personB: MONIKA_MAWANDIA_CASE,
  expectedAshtakoota: {
    totalPoints: 24.5,
    varna: 0,
    vashya: 0,
    tara: 1.5,
    yoni: 2,
    grahaMaitri: 0,
    gana: 6,
    bhakoot: 7,
    nadi: 8
  },
  expectedManglik: {
    personAIntensity: 'Mild',
    personACancelled: true,
    personBIntensity: 'High',
    personBCancelled: false,
    coupleAligned: true
  },
  expectedDashas: {
    personA: {
      activeMahadasha: 'Jupiter',
      activeAntardasha: 'Mercury',
      antardashaStart: '2024-08-21',
      antardashaEnd: '2026-11-27'
    },
    personB: {
      activeMahadasha: 'Mars',
      activeAntardasha: 'Rahu',
      antardashaStart: '2025-10-04',
      antardashaEnd: '2026-10-22'
    }
  }
};
