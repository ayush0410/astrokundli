/**
 * Which calendar year the "Life Forecast" product covers.
 *
 * The yearly report runs January–December. Selling the current year late in the
 * year means buyers pay for months that have already passed, so from November
 * onwards the product switches to the following year. The website, the support
 * chatbot, the order record and the report generator all use this one rule so
 * that what the customer sees on the site is exactly what they receive.
 */
export const FORECAST_ROLLOVER_MONTH_INDEX = 10; // November (0-based)

export function getForecastYear(now: Date = new Date()): number {
  const year = now.getFullYear();
  return now.getMonth() >= FORECAST_ROLLOVER_MONTH_INDEX ? year + 1 : year;
}
