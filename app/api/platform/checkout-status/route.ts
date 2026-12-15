import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminSession } from "@/lib/admin";
import { getPayoutState } from "@/lib/payouts";
import { resolveCommissionRate } from "@/lib/subscription-tiers";
import {
  getPlatformRules,
  countRecentBookings,
  dailyBookingLimitMessage,
  MAINTENANCE_MESSAGE,
} from "@/lib/platform-rules";

// Tells the browser whether it may show a Pay button (kind=booking|order) or
// whether the whole site should show the maintenance notice (no kind). The
// confirm routes enforce the same rules again on the server.
export async function GET(req: NextRequest) {
  const kind = req.nextUrl.searchParams.get("kind");
  const rules = await getPlatformRules();

  if (rules.maintenanceModeActive) {
    const { isAdmin, isPlatformStaff } = await verifyAdminSession();
    if (!isAdmin && !isPlatformStaff) {
      return NextResponse.json({
        blocked: true,
        maintenance: true,
        message: MAINTENANCE_MESSAGE,
      });
    }
  }

  if (kind === "booking") {
    const { userId: clerkId } = await auth();
    if (clerkId) {
      const user = await prisma.user.findUnique({
        where: { clerkId },
        select: { id: true },
      });
      if (user) {
        const used = await countRecentBookings(user.id);
        if (used >= rules.maxDailyBookingsPerUser) {
          return NextResponse.json({
            blocked: true,
            maintenance: false,
            message: dailyBookingLimitMessage(rules.maxDailyBookingsPerUser),
          });
        }
      }
    }
  }

  // Where this business's money should go.
  const businessId = req.nextUrl.searchParams.get("businessId");
  if (kind && businessId) {
    const { ready, account } = await getPayoutState(businessId);
    if (ready && !account) {
      return NextResponse.json({
        blocked: true,
        maintenance: false,
        message: "This business cannot take online payments yet.",
      });
    }
    if (account) {
      const business = await prisma.business.findUnique({
        where: { id: businessId },
        select: { commissionRate: true, subscriptionTier: true },
      });
      const commissionRate = business
        ? resolveCommissionRate(business.commissionRate, business.subscriptionTier)
        : 0;
      return NextResponse.json({
        blocked: false,
        maintenance: false,
        message: "",
        split: { subaccount: account.subaccountCode, commissionRate },
      });
    }
  }

  return NextResponse.json({ blocked: false, maintenance: false, message: "" });
}
