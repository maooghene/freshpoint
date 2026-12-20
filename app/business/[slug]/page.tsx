import * as React from "react";
import { notFound, unstable_rethrow } from "next/navigation";
import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { computeTimelineData, mergeActivities } from "@/lib/dashboard-helpers";
import PerformanceCharts from "./PerformanceCharts";
import RecentActivityFeed from "./RecentActivityFeed";
import DashboardHeader from "./DashboardHeader";
import DashboardMetricsWrapper from "./DashboardMetricsWrapper";
import { CopyBusinessLink } from "./components/CopyBusinessLink";
import {
  PageProps,
  FullDashboardBusinessData,
  RichBookingTimelineRecord,
  RichOrderTimelineRecord,
} from "./types";
import { getImpersonationContext } from "@/lib/actions/admin-impersonate";
import { verifyAdminSession } from "@/lib/admin";
import { hasFullAnalytics } from "@/lib/subscription-tiers";

export default async function BusinessDashboardPage({ params }: PageProps) {
  const { slug: rawSlug } = await params;
  const { userId: clerkId } = await auth();

  if (!clerkId) notFound();

  const clerkUser = await currentUser();
  const ownerName = clerkUser?.firstName ? `, ${clerkUser.firstName}` : "";

  let business: FullDashboardBusinessData | null = null;
  let latestBookings: RichBookingTimelineRecord[] = [];
  let latestOrders: RichOrderTimelineRecord[] = [];

  try {
    const systemUser = await prisma.user.findUnique({
      where: { clerkId },
      select: { id: true },
    });

    if (!systemUser) notFound();

    // Core Business Selective Retrieval
    const initialFetch = await prisma.business.findUnique({
      where: { slug: rawSlug },
      select: {
        id: true,
        slug: true,
        ownerId: true,
        subscriptionTier: true,
        staff: { where: { isActive: true }, select: { id: true } },
        items: { select: { id: true, type: true } },
        bookings: {
          select: {
            id: true,
            status: true,
            totalAmount: true,
            createdAt: true,
          },
        },
        orders: {
          select: {
            id: true,
            status: true,
            totalAmount: true,
            createdAt: true,
          },
        },
      },
    });

    business = initialFetch as unknown as FullDashboardBusinessData | null;

    if (!business) notFound();

    // Multi-tenant Security Scope Boundary Validation
    if (business.ownerId !== systemUser.id) {
      const isRosteredStaff = await prisma.staffProfile.findFirst({
        where: {
          userId: systemUser.id,
          businessId: business.id,
          isActive: true,
        },
        select: { id: true },
      });

      if (!isRosteredStaff) {
        // Allow access if an admin has a verified, active impersonation
        // session scoped to this exact business
        const impersonation = await getImpersonationContext();
        const isValidImpersonation =
          impersonation.isImpersonating &&
          impersonation.businessId === business.id;

        if (isValidImpersonation) {
          const adminSession = await verifyAdminSession();
          if (!adminSession.isAdmin && !adminSession.isPlatformStaff) {
            notFound();
          }
        } else {
          notFound();
        }
      }
    }
    const [bookingsRaw, ordersRaw] = await Promise.all([
      prisma.booking.findMany({
        where: { businessId: business.id },
        take: 3,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          status: true,
          totalAmount: true,
          createdAt: true,
          user: { select: { firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.order.findMany({
        where: { businessId: business.id },
        take: 3,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          status: true,
          totalAmount: true,
          createdAt: true,
          user: { select: { firstName: true, lastName: true, email: true } },
        },
      }),
    ]);

    latestBookings = bookingsRaw as unknown as RichBookingTimelineRecord[];
    latestOrders = ordersRaw as unknown as RichOrderTimelineRecord[];
  } catch (error: unknown) {
    unstable_rethrow(error);

    console.error("Dashboard database fetch failure:", error);
    return (
      <div className="mx-auto flex min-h-[50vh] w-full max-w-3xl items-center justify-center px-4">
        <div className="w-full rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-foreground">
            We could not load your business right now.
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Please refresh the page, or try again in a few minutes.
          </p>
        </div>
      </div>
    );
  }

  const performanceTimelineData = computeTimelineData(
    business.bookings,
    business.orders,
  );
  const unifiedActivities = mergeActivities(latestBookings, latestOrders);

  return (
    <div className="mx-auto w-full min-w-0 max-w-7xl space-y-6 px-0 py-2 sm:space-y-8 sm:px-2">
      <DashboardHeader ownerName={ownerName} />

      {/* Aligns link copies straight to the public explore profile layout */}
      <CopyBusinessLink slug={business.slug} />

      <DashboardMetricsWrapper business={business} />

      {hasFullAnalytics(business.subscriptionTier) ? (
        <div className="w-full min-w-0">
          <PerformanceCharts data={performanceTimelineData} />
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-card/60 p-6 text-sm text-muted-foreground">
          Charts come with the Growth and Pro plans. Your totals above always
          show.
        </div>
      )}

      <div className="w-full min-w-0">
        <RecentActivityFeed activities={unifiedActivities} />
      </div>
    </div>
  );
}
