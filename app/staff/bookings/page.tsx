import { PageHeading } from "@/components/business/PageHeading";
import * as React from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { StaffBookingsClient } from "./StaffBookingsClient";

export default async function StaffBookingsPage() {
  const { userId: clerkId } = await auth();
  if (!clerkId) notFound();

  const userProfile = await prisma.user.findUnique({
    where: { clerkId },
    include: { staffProfile: true },
  });

  if (!userProfile?.staffProfile || !userProfile.staffProfile.isActive) {
    redirect("/");
  }

  const staff = userProfile.staffProfile;

  // Query out all assigned appointment slots for this unique identity node
  const bookings = await prisma.booking.findMany({
    where: { staffId: staff.id },
    orderBy: { startTime: "asc" },
    include: {
      user: { select: { firstName: true, lastName: true, email: true } },
    },
  });

  return (
    <main className="mx-auto block w-full min-w-0 max-w-7xl space-y-6 pb-12">
      <PageHeading
        plain="My"
        accent="bookings"
        description="See who is coming to you, and when."
      />

      {/* Inject Interactive High-Utility Client Engine */}
      <StaffBookingsClient initialBookings={bookings} />
    </main>
  );
}
