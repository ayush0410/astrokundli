/**
 * Real month-by-month transit (Gochara) calculation.
 *
 * For each month we compute the actual sidereal (Lahiri) positions of the
 * planets on the 15th, then judge each planet by the classical Gochara rules,
 * counting houses from the natal Moon sign. Mercury retrograde is detected from
 * real positions sampled through the month. Nothing here is seeded from the
 * person's name: two people with the same Moon sign get the same transit
 * picture, as in traditional Gochara.
 */
import { calculateRawAstronomicalPositions } from './astronomy';
import { calculateLahiriAyanamsha } from './ayanamsa';
import { tropicalToSidereal } from './sidereal';

export type TransitPlanet = 'Sun' | 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn' | 'Rahu';

/** Houses (counted from the Moon, 1-based) in which each planet gives good results. */
const GOOD_HOUSES_FROM_MOON: Record<TransitPlanet, number[]> = {
  Sun: [3, 6, 10, 11],
  Mercury: [2, 4, 6, 8, 10, 11],
  Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
  Mars: [3, 6, 11],
  Jupiter: [2, 5, 7, 9, 11],
  Saturn: [3, 6, 11],
  Rahu: [3, 6, 11],
};

/** Slow planets shape the month far more than fast ones. */
const WEIGHTS: Record<TransitPlanet, number> = {
  Jupiter: 3,
  Saturn: 3,
  Rahu: 1.5,
  Mars: 1.5,
  Sun: 1,
  Venus: 1,
  Mercury: 1,
};

export const HOUSE_AREAS_EN: Record<number, string> = {
  1: 'you personally and your energy',
  2: 'money and family',
  3: 'courage, effort and short trips',
  4: 'home, property and peace of mind',
  5: 'studies, creativity and children',
  6: 'work, health and dealing with rivals',
  7: 'partnerships and marriage',
  8: 'sudden changes and shared money',
  9: 'luck, mentors and long travel',
  10: 'career and reputation',
  11: 'income, gains and friends',
  12: 'expenses, rest and time away',
};

export const HOUSE_AREAS_HI: Record<number, string> = {
  1: 'आप स्वयं और आपकी ऊर्जा',
  2: 'पैसा और परिवार',
  3: 'साहस, मेहनत और छोटी यात्राएं',
  4: 'घर, संपत्ति और मन की शांति',
  5: 'पढ़ाई, रचनात्मकता और संतान',
  6: 'काम, सेहत और प्रतिस्पर्धा',
  7: 'साझेदारी और विवाह',
  8: 'अचानक बदलाव और साझा पैसा',
  9: 'भाग्य, गुरु और लंबी यात्रा',
  10: 'करियर और प्रतिष्ठा',
  11: 'आमदनी, लाभ और मित्र',
  12: 'खर्च, आराम और दूर रहना',
};

export const PLANET_NAMES_HI: Record<string, string> = {
  Sun: 'सूर्य', Moon: 'चंद्र', Mercury: 'बुध', Venus: 'शुक्र', Mars: 'मंगल', Jupiter: 'बृहस्पति', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु',
};

export interface TransitInfluence {
  planet: TransitPlanet;
  signIndex: number;
  houseFromMoon: number;
  houseFromLagna: number | null;
  isGood: boolean;
  weight: number;
  isRetrograde: boolean;
}

export interface MonthlyTransit {
  year: number;
  monthIndex: number; // 0-11
  /** 0-100; 50 is neutral. */
  score: number;
  influences: TransitInfluence[];
  mercuryRetrograde: boolean;
  /** Saturn in the 12th, 1st or 2nd from the Moon (Sade Sati). */
  sadeSati: boolean;
}

function positionsAt(date: Date): Record<string, { signIndex: number; isRetrograde: boolean }> {
  const iso = date.toISOString();
  const raw = calculateRawAstronomicalPositions({
    name: 'transit',
    dob: iso.slice(0, 10),
    tob: iso.slice(11, 16),
    timezoneOffset: 0,
    location: { latitude: 0, longitude: 0, cityName: 'UTC' },
  } as any);
  const ayan = calculateLahiriAyanamsha((raw as any).julianDateUt ?? (date.getTime() / 86400000 + 2440587.5));
  const out: Record<string, { signIndex: number; isRetrograde: boolean }> = {};
  for (const [planet, v] of Object.entries((raw as any).tropicalLongitudes || {})) {
    const p = v as { longitude: number; isRetrograde: boolean };
    out[planet] = { signIndex: Math.floor(tropicalToSidereal(p.longitude, ayan) / 30), isRetrograde: p.isRetrograde };
  }
  return out;
}

function houseFrom(baseSignIndex: number, signIndex: number): number {
  return ((signIndex - baseSignIndex + 12) % 12) + 1;
}

/**
 * Calculate the transit picture for `months` consecutive months starting at
 * (startYear, startMonthIndex).
 */
export function calculateMonthlyTransits(params: {
  moonSignIndex: number;
  lagnaSignIndex?: number;
  startYear: number;
  startMonthIndex?: number;
  months?: number;
}): MonthlyTransit[] {
  const { moonSignIndex, lagnaSignIndex, startYear, startMonthIndex = 0, months = 12 } = params;
  const result: MonthlyTransit[] = [];
  const maxRaw = Object.values(WEIGHTS).reduce((a, b) => a + b, 0);

  for (let i = 0; i < months; i++) {
    const mi = (startMonthIndex + i) % 12;
    const yr = startYear + Math.floor((startMonthIndex + i) / 12);
    const mid = positionsAt(new Date(Date.UTC(yr, mi, 15, 12, 0, 0)));

    let mercuryRetrograde = false;
    for (const day of [1, 8, 22, 28]) {
      const p = positionsAt(new Date(Date.UTC(yr, mi, day, 12, 0, 0)));
      if (p.Mercury?.isRetrograde) { mercuryRetrograde = true; break; }
    }
    if (mid.Mercury?.isRetrograde) mercuryRetrograde = true;

    const influences: TransitInfluence[] = [];
    let raw = 0;
    (Object.keys(WEIGHTS) as TransitPlanet[]).forEach((planet) => {
      const pos = mid[planet];
      if (!pos) return;
      const hMoon = houseFrom(moonSignIndex, pos.signIndex);
      const isGood = GOOD_HOUSES_FROM_MOON[planet].includes(hMoon);
      const weight = WEIGHTS[planet];
      raw += isGood ? weight : -weight;
      influences.push({
        planet,
        signIndex: pos.signIndex,
        houseFromMoon: hMoon,
        houseFromLagna: typeof lagnaSignIndex === 'number' ? houseFrom(lagnaSignIndex, pos.signIndex) : null,
        isGood,
        weight,
        isRetrograde: pos.isRetrograde,
      });
    });

    if (mercuryRetrograde) raw -= 0.75;
    const satHouse = influences.find(x => x.planet === 'Saturn')?.houseFromMoon;
    const sadeSati = satHouse === 12 || satHouse === 1 || satHouse === 2;

    const score = Math.round(50 + (raw / maxRaw) * 50);
    result.push({ year: yr, monthIndex: mi, score: Math.max(0, Math.min(100, score)), influences, mercuryRetrograde, sadeSati });
  }
  return result;
}

const PLANET_PLAIN_EN: Record<TransitPlanet, { good: string; hard: string }> = {
  Jupiter: { good: 'Jupiter brings support and growth to', hard: 'Jupiter gives less support to' },
  Saturn: { good: 'Saturn rewards steady effort in', hard: 'Saturn adds pressure and delays around' },
  Rahu: { good: 'Rahu brings unusual openings in', hard: 'Rahu can bring confusion around' },
  Mars: { good: 'Mars gives you energy for', hard: 'Mars can bring friction around' },
  Sun: { good: 'the Sun brings visibility to', hard: 'the Sun can strain' },
  Venus: { good: 'Venus brings ease and warmth to', hard: 'Venus asks for care with' },
  Mercury: { good: 'Mercury helps conversations and deals about', hard: 'Mercury can cause mix-ups around' },
};

const PLANET_PLAIN_HI: Record<TransitPlanet, { good: string; hard: string }> = {
  Jupiter: { good: 'बृहस्पति सहयोग और बढ़त देता है:', hard: 'बृहस्पति का सहयोग कम रहता है:' },
  Saturn: { good: 'शनि लगातार मेहनत का फल देता है:', hard: 'शनि दबाव और देरी ला सकता है:' },
  Rahu: { good: 'राहु नए, अलग मौके देता है:', hard: 'राहु भ्रम पैदा कर सकता है:' },
  Mars: { good: 'मंगल ऊर्जा देता है:', hard: 'मंगल टकराव ला सकता है:' },
  Sun: { good: 'सूर्य पहचान दिलाता है:', hard: 'सूर्य तनाव दे सकता है:' },
  Venus: { good: 'शुक्र सुख और मधुरता लाता है:', hard: 'शुक्र सावधानी मांगता है:' },
  Mercury: { good: 'बुध बातचीत और सौदों में मदद करता है:', hard: 'बुध गलतफ़हमी ला सकता है:' },
};

/** One plain-language sentence explaining why a month scores the way it does. */
export function explainMonth(m: MonthlyTransit, isHindi: boolean, tone: 'best' | 'careful'): string {
  const wantGood = tone === 'best';
  const picks = m.influences
    .filter(x => x.isGood === wantGood)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 2);
  const areas = isHindi ? HOUSE_AREAS_HI : HOUSE_AREAS_EN;
  const parts = picks.map(x => {
    const phr = (isHindi ? PLANET_PLAIN_HI : PLANET_PLAIN_EN)[x.planet][wantGood ? 'good' : 'hard'];
    return `${phr} ${areas[x.houseFromMoon]}`;
  });
  if (!wantGood && m.mercuryRetrograde) {
    parts.push(isHindi ? 'बुध वक्री है, इसलिए काग़ज़ और बातचीत दोबारा जांचें' : 'Mercury is retrograde, so double-check paperwork and messages');
  }
  if (!parts.length) return '';
  const sentence = parts.join(isHindi ? '; ' : '; ');
  return isHindi ? `${sentence}।` : `${sentence.charAt(0).toUpperCase()}${sentence.slice(1)}.`;
}

/** The area of life a month is most about (strongest influence in the given tone). */
export function mainAreaHouse(m: MonthlyTransit, tone: 'best' | 'careful', preferFast = false): number {
  const wantGood = tone === 'best';
  const FAST: TransitPlanet[] = ['Sun', 'Mars', 'Venus', 'Mercury'];
  const pool = m.influences.filter(x => x.isGood === wantGood);
  const fast = pool.filter(x => FAST.includes(x.planet)).sort((a, b) => b.weight - a.weight);
  const pick = (preferFast && fast[0]) || pool.sort((a, b) => b.weight - a.weight)[0];
  return pick ? pick.houseFromMoon : (wantGood ? 11 : 12);
}

export function pickBestAndCarefulMonths(months: MonthlyTransit[], count = 2): { best: MonthlyTransit[]; careful: MonthlyTransit[] } {
  const sorted = [...months].sort((a, b) => b.score - a.score || (a.year - b.year) || (a.monthIndex - b.monthIndex));
  const best = sorted.slice(0, count).sort((a, b) => (a.year - b.year) || (a.monthIndex - b.monthIndex));
  const careful = sorted.slice(-count).sort((a, b) => (a.year - b.year) || (a.monthIndex - b.monthIndex));
  return { best, careful };
}

const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_HI = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];

export function monthLabel(m: { year: number; monthIndex: number }, isHindi: boolean): string {
  return `${(isHindi ? MONTHS_HI : MONTHS_EN)[m.monthIndex]} ${m.year}`;
}

/** Compact text block for LLM prompts so generated month text matches real transits. */
export function formatMonthlyTransitsForPrompt(months: MonthlyTransit[]): string {
  return months.map(m => {
    const good = m.influences.filter(x => x.isGood).map(x => `${x.planet}(${x.houseFromMoon} from Moon)`).join(', ') || 'none';
    const hard = m.influences.filter(x => !x.isGood).map(x => `${x.planet}(${x.houseFromMoon} from Moon)`).join(', ') || 'none';
    return `- ${monthLabel(m, false)}: score ${m.score}/100; supportive: ${good}; challenging: ${hard}${m.mercuryRetrograde ? '; Mercury retrograde' : ''}${m.sadeSati ? '; Sade Sati active' : ''}`;
  }).join('\n');
}

/** Plain-language theme, action and caution for each house area (from the Moon). */
export const AREA_GUIDE: Record<number, { themeEn: string; themeHi: string; doEn: string; doHi: string; avoidEn: string; avoidHi: string }> = {
  1: { themeEn: 'Your health and confidence', themeHi: 'सेहत और आत्मविश्वास', doEn: 'Start the personal habit you have been putting off.', doHi: 'जो निजी आदत टाल रहे थे, उसे शुरू करें।', avoidEn: 'Pushing your body without rest.', avoidHi: 'बिना आराम के शरीर पर ज़ोर डालना।' },
  2: { themeEn: 'Money and family', themeHi: 'पैसा और परिवार', doEn: 'Review your savings and talk money matters through with family.', doHi: 'बचत की समीक्षा करें और परिवार से पैसों की बात साफ़ करें।', avoidEn: 'Harsh words at home and impulse buys.', avoidHi: 'घर में कड़वी बातें और अचानक की ख़रीदारी।' },
  3: { themeEn: 'Effort and initiative', themeHi: 'मेहनत और पहल', doEn: 'Make the call, send the pitch, take the first step yourself.', doHi: 'ख़ुद पहल करें: फ़ोन करें, प्रस्ताव भेजें।', avoidEn: 'Waiting for others to move first.', avoidHi: 'दूसरों के पहल करने का इंतज़ार करना।' },
  4: { themeEn: 'Home and peace of mind', themeHi: 'घर और मन की शांति', doEn: 'Sort out a pending home or property matter.', doHi: 'घर या संपत्ति का कोई अटका काम निपटाएं।', avoidEn: 'Big property decisions in a rush.', avoidHi: 'जल्दबाज़ी में संपत्ति के बड़े फ़ैसले।' },
  5: { themeEn: 'Learning and creativity', themeHi: 'सीखना और रचनात्मकता', doEn: 'Begin a course or a creative project.', doHi: 'कोई कोर्स या रचनात्मक काम शुरू करें।', avoidEn: 'Speculative bets and risky trades.', avoidHi: 'सट्टे वाले या जोखिम भरे निवेश।' },
  6: { themeEn: 'Work and health routines', themeHi: 'काम और सेहत की दिनचर्या', doEn: 'Clear backlogs and fix your sleep and meal timings.', doHi: 'अटके काम निपटाएं और सोने-खाने का समय ठीक करें।', avoidEn: 'Arguments with colleagues or taking on new loans.', avoidHi: 'सहकर्मियों से बहस या नया क़र्ज़ लेना।' },
  7: { themeEn: 'Partnerships', themeHi: 'साझेदारी', doEn: 'Have the important conversation with your partner or business partner.', doHi: 'जीवनसाथी या पार्टनर से ज़रूरी बात करें।', avoidEn: 'Signing joint agreements without reading them twice.', avoidHi: 'बिना दो बार पढ़े साझा समझौते पर हस्ताक्षर।' },
  8: { themeEn: 'Change and shared money', themeHi: 'बदलाव और साझा पैसा', doEn: 'Check insurance, taxes and joint accounts.', doHi: 'बीमा, टैक्स और साझा खातों की जांच करें।', avoidEn: 'Lending money or taking hidden risks.', avoidHi: 'उधार देना या छिपे जोखिम लेना।' },
  9: { themeEn: 'Luck, mentors and travel', themeHi: 'भाग्य, गुरु और यात्रा', doEn: 'Ask a mentor for advice or plan a meaningful trip.', doHi: 'किसी गुरु से सलाह लें या सार्थक यात्रा की योजना बनाएं।', avoidEn: 'Ignoring advice from elders.', avoidHi: 'बड़ों की सलाह अनसुनी करना।' },
  10: { themeEn: 'Career and reputation', themeHi: 'करियर और प्रतिष्ठा', doEn: 'Ask for the role, raise or project you want.', doHi: 'जो पद, वेतन या प्रोजेक्ट चाहिए, उसके लिए बात करें।', avoidEn: 'Clashing with your boss in public.', avoidHi: 'सबके सामने बॉस से टकराव।' },
  11: { themeEn: 'Income and friends', themeHi: 'आमदनी और मित्र', doEn: 'Follow up on payments owed to you and reconnect with your network.', doHi: 'बकाया भुगतान की याद दिलाएं और अपने नेटवर्क से दोबारा जुड़ें।', avoidEn: 'Neglecting old friends who helped you.', avoidHi: 'पुराने मददगार दोस्तों की अनदेखी।' },
  12: { themeEn: 'Rest and expenses', themeHi: 'आराम और ख़र्च', doEn: 'Plan a break and set a spending limit for the month.', doHi: 'आराम की योजना बनाएं और महीने की ख़र्च सीमा तय करें।', avoidEn: 'Overspending and late nights.', avoidHi: 'ज़्यादा ख़र्च और देर रात तक जागना।' },
};

/**
 * Rank-based label for a month within its year (top 3 strong ... bottom 3 go slow).
 * Absolute Gochara scores skew low, so the label compares months with each other.
 */
export function rankLabels(months: MonthlyTransit[], isHindi: boolean): Array<{ text: string; bg: string; border: string; color: string; tone: 'best' | 'careful' }> {
  const order = months.map((m, i) => ({ i, s: m.score })).sort((a, b) => b.s - a.s || a.i - b.i);
  const rankOf: number[] = new Array(months.length);
  order.forEach((o, r) => { rankOf[o.i] = r; });
  const n = months.length;
  return months.map((_, i) => {
    const q = rankOf[i] / Math.max(1, n);
    if (q < 0.25) return { text: isHindi ? 'मज़बूत महीना' : 'Strong month', bg: '#ECFDF5', border: '#A7F3D0', color: '#047857', tone: 'best' as const };
    if (q < 0.5) return { text: isHindi ? 'अच्छा महीना' : 'Good month', bg: '#EFF6FF', border: '#BFDBFE', color: '#1D4ED8', tone: 'best' as const };
    if (q < 0.75) return { text: isHindi ? 'मिला-जुला' : 'Mixed month', bg: '#FFFBEB', border: '#FDE68A', color: '#92400E', tone: 'careful' as const };
    return { text: isHindi ? 'धीमे चलें' : 'Go slow', bg: '#FEF2F2', border: '#FECACA', color: '#B91C1C', tone: 'careful' as const };
  });
}

/**
 * Re-score months for one life area: supportive transits through the given
 * houses (counted from the Ascendant) add weight, difficult ones subtract.
 * Used for career (10, 11, 6, 2) and relationship (7, 5, 11, 2) calendars.
 */
export function focusMonths(months: MonthlyTransit[], housesFromLagna: number[]): MonthlyTransit[] {
  return months.map(m => {
    let bonus = 0;
    for (const x of m.influences) {
      if (x.houseFromLagna && housesFromLagna.includes(x.houseFromLagna)) bonus += (x.isGood ? 1 : -1) * x.weight * 4;
    }
    return { ...m, score: Math.max(0, Math.min(100, Math.round(m.score + bonus))) };
  });
}

/** Explain a month for a specific area using influences in the given houses from the Ascendant first. */
export function explainFocusedMonth(m: MonthlyTransit, housesFromLagna: number[], isHindi: boolean, tone: 'best' | 'careful'): string {
  const wantGood = tone === 'best';
  const areas = isHindi ? HOUSE_AREAS_HI : HOUSE_AREAS_EN;
  const focused = m.influences
    .filter(x => x.isGood === wantGood && x.houseFromLagna && housesFromLagna.includes(x.houseFromLagna))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 2);
  if (!focused.length) return explainMonth(m, isHindi, tone);
  const parts = focused.map(x => `${(isHindi ? PLANET_PLAIN_HI : PLANET_PLAIN_EN)[x.planet][wantGood ? 'good' : 'hard']} ${areas[x.houseFromLagna as number]}`);
  if (!wantGood && m.mercuryRetrograde) parts.push(isHindi ? 'बुध वक्री है, इसलिए काग़ज़ और बातचीत दोबारा जांचें' : 'Mercury is retrograde, so double-check paperwork and messages');
  const sentence = parts.join('; ');
  return isHindi ? `${sentence}।` : `${sentence.charAt(0).toUpperCase()}${sentence.slice(1)}.`;
}
