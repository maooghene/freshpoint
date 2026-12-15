// lib/fees.ts

import { PAID_PLANS_ENABLED } from "@/lib/launch-config";

const PAYSTACK_RATE = 0.015; // 1.5%
const PAYSTACK_FLAT = 100; // ₦100

// Paystack's local pricing: the flat fee is waived below ₦2,500 and the total
// is capped at ₦2,000. Used when the business pays this fee itself.
export function paystackProcessingFee(amount: number): number {
  const flat = amount < 2500 ? 0 : PAYSTACK_FLAT;
  return Math.min(Math.round(amount * PAYSTACK_RATE) + flat, 2000);
}

export function calculateFees(servicePrice: number, commissionRate: number) {
  if (!PAID_PLANS_ENABLED) {
    const paystackFee = paystackProcessingFee(servicePrice);
    return {
      servicePrice,
      freshpointFee: 0,
      paystackFee,
      providerPayout: servicePrice - paystackFee,
      freshpointNet: 0,
    };
  }

  const freshpointFee = Math.round(servicePrice * commissionRate);
  const paystackFee = Math.round(servicePrice * PAYSTACK_RATE) + PAYSTACK_FLAT;
  const providerPayout = servicePrice - freshpointFee;
  const freshpointNet = freshpointFee - paystackFee;

  return {
    servicePrice,
    freshpointFee,
    paystackFee,
    providerPayout,
    freshpointNet,
  };
}
