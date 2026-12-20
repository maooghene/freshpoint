import { hasTeamAccounts } from "@/lib/subscription-tiers";
import * as React from "react";
import { PageHeading, PlanLockedCard } from "@/components/business/PageHeading";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
// Standardized named connection instance wrapper
import { prisma } from "@/lib/prisma";
import StaffDashboard from "@/components/business/staff/StaffDashboard";
import { authorizeBusinessAccess } from "@/lib/authorize-business-access";
interface PageProps {
  params: Promise<{ slug: string }>;
}
export default async function StaffPageRoute({ params }: PageProps) {
  const { slug } = await params;
  const { userId: clerkId } = await auth();
  if (!clerkId) notFound();
  const systemUser = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });
  if (!systemUser) notFound();
  // Resolve the business profile along with its full nested staff structure
  const business = await prisma.business.findUnique({
    where: { slug },
    include: {
      staff: {
        include: {
          schedules: true,
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              image: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      // Needed so the invite form can offer a location picker once a
      // business has more than one branch. Small dataset per business, so
      // pulling full Location rows here (rather than a narrow select) is
      // fine.
      locations: {
        orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
      },
    },
  });
  if (!business) notFound();
  // Verify absolute ownership guard rails to prevent cross-tenant leaks
  // (allows real owner, real rostered staff, or a verified admin impersonation session)
  const authorized = await authorizeBusinessAccess({
    businessId: business.id,
    ownerId: business.ownerId,
    systemUserId: systemUser.id,
    allowStaff: false,
  });
  if (!authorized) notFound();
  // Starter is a one-person plan: the owner runs everything from this
  // dashboard. Team accounts start at Growth.
  if (!hasTeamAccounts(business.subscriptionTier)) {
    return (
      <PlanLockedCard
        title="Team accounts start on Growth"
        text="On Starter you run everything yourself from this dashboard. Upgrade to Growth when you want to give a worker their own staff account."
        href={`/business/${slug}/subscription`}
      />
    );
  }

  // Safe JSON serialization to cleanly pass Date timestamps to Client Component trees
  const serializedBusiness = JSON.parse(JSON.stringify(business));
  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto pb-24">
      <PageHeading
        plain="Your"
        accent="team"
        description="Add your workers, choose what they do, and set when they work."
      />
      {/* Renders your refactored dashboard component smoothly passing business parameters */}
      <StaffDashboard
        business={serializedBusiness}
        businessId={serializedBusiness.id}
        businessSlug={slug}
      />
    </div>
  );
}
