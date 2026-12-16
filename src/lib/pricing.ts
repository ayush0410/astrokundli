/**
 * Single source of truth for report prices (in rupees).
 *
 * The website shows these prices and the server charges these prices. The
 * server never trusts an amount sent by the browser: it looks the price up
 * here from the plan, applies a validated coupon, and creates the Razorpay
 * order for that amount.
 */
export const PLAN_PRICES_INR = {
  basic: 0,
  yearly: 499,
  match: 399,
  marriage: 299,
  career: 199,
} as const;

export type PlanId = keyof typeof PLAN_PRICES_INR;

export function isPlanId(value: unknown): value is PlanId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(PLAN_PRICES_INR, value);
}

/** Work out the plan from an explicit id, or from the (English or Hindi) plan name. */
export function resolvePlanId(planId?: string | null, planName?: string | null): PlanId | null {
  if (isPlanId(planId)) return planId;
  const n = String(planName || '').toLowerCase();
  if (!n) return null;
  if (/compatib|match|milan|मिलान|अनुकूलता/.test(n)) return 'match';
  if (/forecast|yearly|annual|फोरकास्ट|वार्षिक|भविष्यफल/.test(n)) return 'yearly';
  if (/career|wealth|करियर|धन/.test(n)) return 'career';
  if (/marriage|relationship|विवाह|रिलेशनशिप|मैरिज/.test(n)) return 'marriage';
  if (/discover|basic|free|खोजें|स्वयं|मुफ्त|मुफ़्त/.test(n)) return 'basic';
  return null;
}

/** Coupons take a flat rupee amount off, only when the price is higher than the discount. */
export function priceAfterCoupon(priceInr: number, couponDiscountInr?: number | null): number {
  const d = Number(couponDiscountInr) || 0;
  return d > 0 && priceInr > d ? priceInr - d : priceInr;
}

export function formatPriceInr(planId: PlanId): string {
  return `₹${PLAN_PRICES_INR[planId]}`;
}
