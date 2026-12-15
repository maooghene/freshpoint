import { prisma } from "@/lib/prisma";

/**
 * Automatic split payments: each business is a Paystack subaccount, so its
 * share of a payment goes straight to its bank.
 */

/**
 * `ready` is false only while the PayoutAccount table has not been created in
 * the database yet; checkout then behaves as it did before splits existed.
 */
export async function getPayoutState(businessId: string) {
  try {
    const account = await prisma.payoutAccount.findUnique({
      where: { businessId },
    });
    return { ready: true as const, account };
  } catch (error) {
    if ((error as { code?: string }).code === "P2021") {
      return { ready: false as const, account: null };
    }
    throw error;
  }
}

export type SplitCheck =
  | "ok"
  /** The money stayed with the platform, so it can safely be refunded. */
  | "missing"
  /** The money went to some other subaccount. Never refund this. */
  | "wrong";

/** The browser starts the payment, so confirm where the money actually went. */
export async function checkSplit(
  businessId: string,
  transaction: unknown,
): Promise<SplitCheck> {
  const { ready, account } = await getPayoutState(businessId);
  if (!ready) return "ok";
  const paidTo = (
    transaction as { subaccount?: { subaccount_code?: string } | null }
  )?.subaccount?.subaccount_code;
  if (!paidTo) return "missing";
  return paidTo === account?.subaccountCode ? "ok" : "wrong";
}
