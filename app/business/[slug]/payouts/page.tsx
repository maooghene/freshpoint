import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { authorizeBusinessAccess } from "@/lib/authorize-business-access";
import { getPayoutState } from "@/lib/payouts";
import PayoutForm from "./PayoutForm";

export default async function PayoutsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { userId: clerkId } = await auth();
  if (!clerkId) redirect("/sign-in");

  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });
  const business = await prisma.business.findUnique({
    where: { slug },
    select: { id: true, ownerId: true },
  });
  if (!user || !business) notFound();
  const allowed = await authorizeBusinessAccess({
    businessId: business.id,
    ownerId: business.ownerId,
    systemUserId: user.id,
    allowStaff: false,
  });
  if (!allowed) notFound();

  const { ready, account } = await getPayoutState(business.id);

  return (
    <div className="mx-auto w-full max-w-xl space-y-6">
      <div className="space-y-1 border-b border-border pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
          Payout Account
        </h1>
        <p className="text-sm text-muted-foreground">
          Customer payments go straight to this bank account, less the Paystack
          processing fee. You need one before customers can pay you online.
        </p>
      </div>

      {account && (
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-bold uppercase text-muted-foreground">
            Current account
          </p>
          <p className="mt-1 font-semibold text-foreground">{account.accountName}</p>
          <p className="text-sm text-muted-foreground">
            {account.bankName} · ******{account.accountLast4}
          </p>
        </div>
      )}

      {ready ? (
        <PayoutForm businessId={business.id} hasAccount={Boolean(account)} />
      ) : (
        <p className="text-sm text-muted-foreground">
          Payout accounts are not switched on yet. Please check back soon.
        </p>
      )}
    </div>
  );
}
