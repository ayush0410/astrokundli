/**
 * "Your report in 60 seconds" — the first page of every report.
 *
 * Readers with little time should get the whole point of the report on page 1:
 * who they are in a line, the period that matters, the one to be careful in,
 * what to do now, and where to read more. Birth details sit in a slim strip at
 * the top instead of filling a separate cover page.
 *
 * Copy passed in here must be plain, everyday language. Keep items short: the
 * page has a fixed A4 height and overflow is hidden.
 */
import { escapeHtml } from './components';

export interface SummaryPeriod {
  /** e.g. "Best period" */
  label?: string;
  /** e.g. "17 Mar – 9 Apr 2027" */
  when: string;
  /** One short sentence on why / what to use it for. */
  why: string;
}

export interface SummaryScore {
  label: string;
  value: number;
  max: number;
  /** One short sentence verdict, e.g. "A good match that needs patience around money." */
  verdict: string;
}

export interface SummaryPageOptions {
  isHindi: boolean;
  reportTitle: string;
  seekerName: string;
  /** e.g. "4 Mar 1990 · 03:10 · Bengaluru, Karnataka, India" */
  birthLine: string;
  orderId?: string;
  /** One sentence that sums the person / couple / year up. */
  headline: string;
  /** Up to 3 short points about the reader. */
  aboutYou: string[];
  aboutYouTitle?: string;
  score?: SummaryScore;
  /** Up to 3 key chart facts, each with a plain-language note. */
  keyFacts?: Array<{ label: string; value: string; note: string }>;
  bestPeriod?: SummaryPeriod;
  carefulPeriod?: SummaryPeriod;
  /** Up to 3 concrete actions. */
  doThis: string[];
  doThisTitle?: string;
  /** Table of contents for the rest of the report. */
  contents: Array<{ title: string; page: number }>;
}

const INK = '#1F2937';
const MUTED = '#6B7280';
const ACCENT = '#B45309';
const LINE = '#E5E7EB';
const SOFT = '#FFFBF2';

/** Trim long generated text to its first sentence(s) within a character budget. */
export function shortSentence(text: string | undefined | null, maxChars = 170): string {
  if (!text) return '';
  const clean = String(text).replace(/\s+/g, ' ').replace(/\*\*/g, '').trim();
  if (clean.length <= maxChars) return clean;
  const sentences = clean.match(/[^.!?।]+[.!?।]+/g) || [clean];
  let out = '';
  for (const s of sentences) {
    if ((out + s).trim().length > maxChars) break;
    out += s;
  }
  if (out.trim()) return out.trim();
  return clean.slice(0, maxChars).replace(/\s+\S*$/, '') + '…';
}

function periodBlock(p: SummaryPeriod, fallbackLabel: string, tone: 'good' | 'care'): string {
  const border = tone === 'good' ? '#059669' : '#B45309';
  const label = p.label || fallbackLabel;
  return `
    <div style="flex: 1; border: 1px solid ${LINE}; border-left: 4px solid ${border}; border-radius: 6px; padding: 10px 12px; background: #FFFFFF;">
      <div style="font-size: 10.5px; font-weight: 700; color: ${border}; text-transform: uppercase; letter-spacing: 0.06em;">${escapeHtml(label)}</div>
      <div style="font-size: 15px; font-weight: 700; color: ${INK}; margin: 3px 0 4px;">${escapeHtml(p.when)}</div>
      <div style="font-size: 12px; color: #374151; line-height: 1.45;">${escapeHtml(shortSentence(p.why, 210))}</div>
    </div>
  `;
}

export function renderSummaryFirstPage(o: SummaryPageOptions): string {
  const hi = o.isHindi;
  const t = {
    inSixty: hi ? 'आपकी रिपोर्ट 60 सेकंड में' : 'Your report in 60 seconds',
    about: o.aboutYouTitle || (hi ? 'आपके बारे में' : 'About you'),
    best: hi ? 'सबसे अच्छा समय' : 'Best period',
    careful: hi ? 'सावधानी का समय' : 'Be careful',
    doThis: o.doThisTitle || (hi ? 'अभी क्या करें' : 'What to do now'),
    inside: hi ? 'इस रिपोर्ट में आगे' : 'Inside this report',
    page: hi ? 'पेज' : 'Page',
    reportId: hi ? 'रिपोर्ट आईडी' : 'Report ID',
  };

  const about = o.aboutYou.filter(Boolean).slice(0, 3);
  const actions = o.doThis.filter(Boolean).slice(0, 3);

  const scoreHtml = o.score
    ? (() => {
        const pct = Math.max(0, Math.min(100, (o.score!.value / o.score!.max) * 100));
        return `
        <div style="display: flex; align-items: center; gap: 16px; border: 1px solid ${LINE}; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px; background: #FFFFFF;">
          <div style="text-align: center; min-width: 92px;">
            <div style="font-size: 30px; font-weight: 800; color: ${INK}; line-height: 1;">${o.score!.value}<span style="font-size: 15px; color: ${MUTED}; font-weight: 600;"> / ${o.score!.max}</span></div>
            <div style="font-size: 10.5px; color: ${MUTED}; margin-top: 4px; text-transform: uppercase; letter-spacing: 0.05em;">${escapeHtml(o.score!.label)}</div>
          </div>
          <div style="flex: 1;">
            <div style="height: 8px; background: #F3F4F6; border-radius: 9999px; overflow: hidden; margin-bottom: 8px;">
              <div style="width: ${pct.toFixed(0)}%; height: 100%; background: ${ACCENT};"></div>
            </div>
            <div style="font-size: 13px; color: ${INK}; line-height: 1.45;">${escapeHtml(shortSentence(o.score!.verdict, 190))}</div>
          </div>
        </div>`;
      })()
    : '';

  const periodsHtml = (o.bestPeriod || o.carefulPeriod)
    ? `<div style="display: flex; gap: 10px; margin-bottom: 12px;">
        ${o.bestPeriod ? periodBlock(o.bestPeriod, t.best, 'good') : ''}
        ${o.carefulPeriod ? periodBlock(o.carefulPeriod, t.careful, 'care') : ''}
      </div>`
    : '';

  return `
    <div class="report-paper avoid-break" id="page-1" style="padding: 12mm 14mm 16mm 14mm;">
      <!-- Slim identity strip -->
      <div style="display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid ${ACCENT}; padding-bottom: 8px; margin-bottom: 14px;">
        <div>
          <div style="font-size: 11px; font-weight: 700; color: ${ACCENT}; letter-spacing: 0.12em; text-transform: uppercase;">AstroKundli · ${escapeHtml(o.reportTitle)}</div>
          <div style="font-family: 'Playfair Display', Georgia, 'Noto Sans Devanagari', serif; font-size: 26px; font-weight: 700; color: ${INK}; margin-top: 4px; line-height: 1.15;">${escapeHtml(o.seekerName)}</div>
          <div style="font-size: 12px; color: ${MUTED}; margin-top: 3px;">${escapeHtml(o.birthLine)}</div>
        </div>
        ${o.orderId ? `<div style="font-size: 10.5px; color: ${MUTED}; text-align: right;">${t.reportId}<br/><span style="color: ${INK}; font-weight: 600;">${escapeHtml(o.orderId)}</span></div>` : ''}
      </div>

      <div style="font-size: 11px; font-weight: 700; color: ${MUTED}; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px;">${t.inSixty}</div>
      <div style="font-family: 'Playfair Display', Georgia, 'Noto Sans Devanagari', serif; font-size: 19px; font-weight: 600; color: ${INK}; line-height: 1.4; margin-bottom: 14px;">
        ${escapeHtml(shortSentence(o.headline, 220))}
      </div>

      ${scoreHtml}

      ${o.keyFacts && o.keyFacts.length ? `
      <div style="display: grid; grid-template-columns: repeat(${Math.min(3, o.keyFacts.length)}, 1fr); gap: 10px; margin-bottom: 12px;">
        ${o.keyFacts.slice(0, 3).map(f => `
          <div style="border: 1px solid ${LINE}; border-radius: 8px; padding: 9px 11px; background: #FFFFFF;">
            <div style="font-size: 10px; font-weight: 700; color: ${MUTED}; text-transform: uppercase; letter-spacing: 0.05em;">${escapeHtml(f.label)}</div>
            <div style="font-size: 15px; font-weight: 700; color: ${INK}; margin: 2px 0 3px;">${escapeHtml(f.value)}</div>
            <div style="font-size: 11.5px; color: #374151; line-height: 1.4;">${escapeHtml(shortSentence(f.note, 110))}</div>
          </div>`).join('')}
      </div>` : ''}

      ${about.length ? `
      <div style="background: ${SOFT}; border: 1px solid #F5E6C8; border-radius: 8px; padding: 10px 14px; margin-bottom: 12px;">
        <div style="font-size: 12px; font-weight: 700; color: ${ACCENT}; margin-bottom: 6px;">${escapeHtml(t.about)}</div>
        <ul style="margin: 0; padding-left: 18px; font-size: 12.5px; color: ${INK}; line-height: 1.5;">
          ${about.map(a => `<li style="margin-bottom: 3px;">${escapeHtml(shortSentence(a, 160))}</li>`).join('')}
        </ul>
      </div>` : ''}

      ${periodsHtml}

      ${actions.length ? `
      <div style="border: 1px solid ${LINE}; border-radius: 8px; padding: 10px 14px; margin-bottom: 12px;">
        <div style="font-size: 12px; font-weight: 700; color: ${INK}; margin-bottom: 6px;">${escapeHtml(t.doThis)}</div>
        <ol style="margin: 0; padding-left: 18px; font-size: 12.5px; color: ${INK}; line-height: 1.5;">
          ${actions.map(a => `<li style="margin-bottom: 3px;">${escapeHtml(shortSentence(a, 150))}</li>`).join('')}
        </ol>
      </div>` : ''}

      ${o.contents.length ? `
      <div style="position: absolute; left: 14mm; right: 14mm; bottom: 18mm;">
        <div style="font-size: 11px; font-weight: 700; color: ${MUTED}; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 4px;">${t.inside}</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; column-gap: 18px; font-size: 11.5px; color: #374151;">
          ${o.contents.map(c => `
            <div style="display: flex; justify-content: space-between; border-bottom: 1px dotted #D1D5DB; padding: 3px 0;">
              <span>${escapeHtml(c.title)}</span><span style="color: ${MUTED};">${t.page} ${c.page}</span>
            </div>`).join('')}
        </div>
      </div>` : ''}

      <div class="page-footer-bar avoid-break">
        <span>${escapeHtml(o.reportTitle)}</span>
        <span>astrokundliai.com</span>
        <span>${t.page} 1</span>
      </div>
    </div>
  `;
}

/** Format an ISO-ish date (YYYY-MM-DD) as "4 Mar 1990" / "4 मार्च 1990". */
export function formatReadableDate(value: string | undefined | null, isHindi: boolean): string {
  if (!value) return '';
  const m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return String(value);
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString(isHindi ? 'hi-IN' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function buildBirthLine(dob: string, tob: string, pob: string, isHindi: boolean): string {
  return [formatReadableDate(dob, isHindi), tob, pob].filter(v => v && !/not provided/i.test(v)).join(' · ');
}

/**
 * Pull the optional summary lines that the prompts ask the model to put at the
 * top of free-text reports:
 *   IN ONE LINE: <sentence>
 *   THINGS PEOPLE MAY NOT KNOW ABOUT YOU:
 *   - <trait>
 *   - <trait>
 * Returns empty values when the markers are absent, so callers fall back to
 * deterministic chart-based copy.
 */
export function extractSummaryHints(reportText: string | undefined | null): { oneLine: string; traits: string[] } {
  const text = String(reportText || '');
  // JSON-based reports carry the same hints as "inOneLine" / "thingsPeopleMayNotKnow".
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch && /"inOneLine"|"thingsPeopleMayNotKnow"/.test(jsonMatch[0])) {
    try {
      const obj = JSON.parse(jsonMatch[0]);
      const traits = Array.isArray(obj.thingsPeopleMayNotKnow) ? obj.thingsPeopleMayNotKnow.filter((t: any) => typeof t === 'string' && t.trim()).map((t: string) => t.trim()).slice(0, 3) : [];
      if (typeof obj.inOneLine === 'string' || traits.length) {
        return { oneLine: typeof obj.inOneLine === 'string' ? obj.inOneLine.trim() : '', traits };
      }
    } catch (e) { /* fall through to marker parsing */ }
  }
  const one = text.match(/(?:IN ONE LINE|एक पंक्ति में)\s*[:：]\s*\**\s*([^\n]+)/i);
  const traits: string[] = [];
  const block = text.match(/(?:THINGS PEOPLE MAY NOT KNOW ABOUT YOU|जो बातें लोग आपके बारे में शायद न जानते हों)\s*[:：]?\s*\n([\s\S]{0,900})/i);
  if (block) {
    for (const line of block[1].split('\n')) {
      const m = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.+)/);
      if (m) traits.push(m[1].replace(/\*\*/g, '').trim());
      else if (traits.length && line.trim() === '') break;
      if (traits.length >= 3) break;
    }
  }
  return { oneLine: one ? one[1].replace(/\*\*/g, '').trim() : '', traits };
}

/** Remove the summary marker lines so they are not repeated in body paragraphs. */
export function stripSummaryHints(reportText: string): string {
  return String(reportText || '')
    .replace(/^.*(?:IN ONE LINE|एक पंक्ति में)\s*[:：].*$/gim, '')
    .replace(/(?:THINGS PEOPLE MAY NOT KNOW ABOUT YOU|जो बातें लोग आपके बारे में शायद न जानते हों)\s*[:：]?\s*\n(?:\s*(?:[-*•]|\d+[.)])\s+.*\n?){0,4}/gi, '');
}
