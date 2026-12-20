import { redirect, notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { authorizeBusinessAccess } from "@/lib/authorize-business-access";
import BroadcastForm from "./BroadcastForm";
import { hasPromotionalBroadcasts } from "@/lib/subscription-tiers";
import { PlanLockedCard } from "@/components/business/PageHeading";

export default async function BroadcastPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const user = await prisma.user.findUnique({ where: { clerkId: userId }, select: { id: true } });
  const business = await prisma.business.findUnique({ where: { slug }, select: { id: true, ownerId: true, subscriptionTier: true } });
  if (!user || !business) notFound();
  const authorized = await authorizeBusinessAccess({ businessId: business.id, ownerId: business.ownerId, systemUserId: user.id, allowStaff: false });
  if (!authorized) redirect("/select-workspace");
  if (!hasPromotionalBroadcasts(business.subscriptionTier)) {
    return (
      <PlanLockedCard
        title="Broadcasts are on the Pro plan"
        text="Send a message that shows to your customers. Upgrade to Pro to use it."
        href={`/business/${slug}/subscription`}
      />
    );
  }
  return (
    <main className="mx-auto w-full max-w-2xl pb-24">
      <BroadcastForm businessId={business.id} />
    </main>
  );
}
