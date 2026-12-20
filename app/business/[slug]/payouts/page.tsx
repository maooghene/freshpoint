import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { authorizeBusinessAccess } from "@/lib/authorize-business-access";
import { getPayoutState } from "@/lib/payouts";
import PayoutForm from "./PayoutForm";
import { PageHeading } from "@/components/business/PageHeading";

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
    <div className="mx-auto w-full max-w-xl space-y-6 pb-24">
      <PageHeading
        plain="Get"
        accent="paid"
        description="Customer payments go straight to this bank account, less the Paystack fee. You need one before customers can pay you online."
      />

      {account && (
        <div className="fp-rise rounded-3xl border border-border bg-card p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Your account now
          </p>
          <p className="mt-1 text-base font-bold text-foreground">
            {account.accountName}
          </p>
          <p className="text-sm text-muted-foreground">
            {account.bankName} · ******{account.accountLast4}
          </p>
        </div>
      )}

      {ready ? (
        <PayoutForm businessId={business.id} hasAccount={Boolean(account)} />
      ) : (
        <p className="rounded-3xl border border-dashed border-border bg-card/50 p-6 text-center text-sm text-muted-foreground">
          Payouts are not switched on yet. Please check back soon.
        </p>
      )}
    </div>
  );
}
