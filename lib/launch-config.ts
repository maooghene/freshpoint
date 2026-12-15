/**
 * Master switch for paid plans and commission.
 *
 * Paid plans are OFF unless NEXT_PUBLIC_PAID_PLANS_ENABLED is exactly "true".
 * While off: every business gets every feature, there is no subscription page,
 * FreshPoint takes no commission, and only the Paystack processing fee is
 * deducted from a business's payout.
 *
 * To start charging: set NEXT_PUBLIC_PAID_PLANS_ENABLED=true and redeploy.
 * (It is read at build time, so a redeploy is required.)
 */
export const PAID_PLANS_ENABLED =
  process.env.NEXT_PUBLIC_PAID_PLANS_ENABLED === "true";

/**
 * Features hidden until they work end to end.
 * Branches: bookings, orders and delivery do not use them yet.
 * Variants (size/colour): orders do not record which one was bought, and a
 * variant's own price is rejected at checkout.
 */
export const MULTI_LOCATION_ENABLED: boolean = false;
export const PRODUCT_VARIANTS_ENABLED: boolean = false;
