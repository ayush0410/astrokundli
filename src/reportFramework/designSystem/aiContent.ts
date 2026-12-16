/**
 * Helpers for merging the AI-written JSON (from Gemini) into the deterministic
 * report templates. Calculated facts always come from the chart engine; the AI
 * only supplies the wording, and every field falls back to the template text.
 */

/** Parse the JSON object a model returned (tolerates ```json fences and stray text). */
export function parseReportJson(reportText: string | undefined | null): Record<string, any> | null {
  if (!reportText) return null;
  let t = String(reportText).trim();
  t = t.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  try {
    const obj = JSON.parse(t.slice(start, end + 1));
    return obj && typeof obj === 'object' ? obj : null;
  } catch {
    return null;
  }
}

/**
 * AI text is inserted into HTML templates, so strip anything that could form
 * markup. (Angle brackets are removed rather than escaped so the same text can
 * also pass through escaping helpers without showing entities.)
 */
export function cleanAiString(v: string): string {
  return v.replace(/[<>]/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
}

/** A non-empty string from the AI, or undefined. */
export function aiText(v: unknown, minLen = 8): string | undefined {
  return typeof v === 'string' && v.trim().length >= minLen ? cleanAiString(v) : undefined;
}

/** A non-empty list of strings from the AI, or undefined. */
export function aiList(v: unknown, min = 1, max = 5): string[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const list = v.filter((x) => typeof x === 'string' && x.trim().length >= 4).map((x: string) => cleanAiString(x)).slice(0, max);
  return list.length >= min ? list : undefined;
}

/**
 * Overwrite both language variants of a bilingual field (fooEn / fooHi) with the
 * AI text, which is already written in the report's language.
 */
export function overlayBilingual(target: Record<string, any>, field: string, value: string | string[] | undefined): void {
  if (value === undefined) return;
  target[`${field}En`] = value;
  target[`${field}Hi`] = value;
}
