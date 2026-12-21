import * as React from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { StaffDashboardClient } from "./StaffDashboardClient";

export default async function StaffDashboardPage() {
  const { userId: clerkId } = await auth();
  if (!clerkId) notFound();

  // Find profile records matching the user session
  const userProfile = await prisma.user.findUnique({
    where: { clerkId },
    include: {
      staffProfile: {
        include: {
          business: {
            select: { id: true, name: true, slug: true },
          },
        },
      },
    },
  });

  // Security Intercept Guard: If not verified workforce, redirect out cleanly
  if (!userProfile?.staffProfile || !userProfile.staffProfile.isActive) {
    redirect("/");
  }

  const staff = userProfile.staffProfile;
  const businessId = staff.businessId;

  // Dual-Track Atomic Parallel Queries
  const [personalBookings, sharedStoreOrders] = await Promise.all([
    prisma.booking.findMany({
      where: {
        businessId,
        // ✅ FIXED: Replaced staffProfileId with your actual schema database column identifier (staffId)
        staffId: staff.id,
      },
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
      },
    }),
    prisma.order.findMany({
      where: { businessId },
      take: 15,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
      },
    }),
  ]);

  return (
    <main className="mx-auto block w-full min-w-0 max-w-7xl pb-12">
      <div className="fp-rise mb-6 flex min-w-0 flex-col gap-1">
        <span className="w-fit rounded-full border border-primary/10 bg-primary/5 px-3 py-1 text-xs font-bold text-primary">
          {staff.business.name}
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          {"Welcome back, "}
          <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
            {userProfile.firstName || "friend"}
          </span>
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          See your bookings for today and the latest orders from your shop.
        </p>
      </div>

      <StaffDashboardClient
        staffId={staff.id}
        initialBookings={personalBookings}
        initialOrders={sharedStoreOrders}
      />
    </main>
  );
}
