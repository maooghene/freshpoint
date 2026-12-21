import { PageHeading } from "@/components/business/PageHeading";
import * as React from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { StaffOrdersClient } from "./StaffOrdersClient";

export default async function StaffOrdersPage() {
  const { userId: clerkId } = await auth();
  if (!clerkId) notFound();

  const userProfile = await prisma.user.findUnique({
    where: { clerkId },
    include: { staffProfile: true },
  });

  if (!userProfile?.staffProfile || !userProfile.staffProfile.isActive) {
    redirect("/");
  }

  const businessId = userProfile.staffProfile.businessId;

  // Pull active location store pipeline items for display tracking loops
  const orders = await prisma.order.findMany({
    where: { businessId },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { firstName: true, lastName: true } },
    },
  });

  return (
    <main className="mx-auto block w-full min-w-0 max-w-7xl space-y-6 pb-12">
      <PageHeading
        plain="Shop"
        accent="orders"
        description="See what customers bought from your shop."
      />

      {/* Inject Interactive Table-Driven Client Engine */}
      <StaffOrdersClient initialOrders={orders} />
    </main>
  );
}
