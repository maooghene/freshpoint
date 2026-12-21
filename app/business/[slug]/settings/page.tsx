import * as React from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { getBusinessCategories } from "@/lib/actions/admin-categories";
import { authorizeBusinessAccess } from "@/lib/authorize-business-access";
import { SettingsForm } from "./SettingsForm";
import { BookingPolicyForm } from "./BookingPolicyForm";
import { PageHeading } from "@/components/business/PageHeading";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function VendorSettingsPage({ params }: PageProps) {
  const { slug } = await params;
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  // Include staff rows to find the owner's corresponding specialist profile
  const business = await prisma.business.findUnique({
    where: { slug },
    include: {
      owner: true,
      staff: true,
    },
  });

  if (!business) {
    notFound();
  }

  // Find the exact system user id associated with the active Clerk session
  const userRecord = await prisma.user.findUnique({
    where: { clerkId: userId },
    select: { id: true },
  });

  // Same guard as the dashboard and staff pages: owner, or a verified admin
  // impersonation session for this exact business. (Previously this was a raw
  // clerkId comparison that redirected to /dashboard, which doesn't exist.)
  const authorized = userRecord
    ? await authorizeBusinessAccess({
        businessId: business.id,
        ownerId: business.ownerId,
        systemUserId: userRecord.id,
        allowStaff: false,
      })
    : false;

  if (!authorized) {
    redirect("/select-workspace");
  }

  const ownerProfileRow = business.staff.find(
    (s) => s.userId === userRecord?.id,
  );

  // 🎯 STRICT TYPE EXCLUSION: Ensure an absolute boolean fallback value fallsdown
  const computedOwnerIsActive = ownerProfileRow
    ? ownerProfileRow.isActive
    : true;

  const categoryOptions = (await getBusinessCategories())
    .filter((c) => c.isActive)
    .map((c) => ({ label: c.label, value: c.value }));

  const serializedBusinessForForm = {
    id: business.id,
    name: business.name,
    slug: business.slug,
    phone: business.phone,
    address: business.address,
    sittingCapacity: business.sittingCapacity,
    categories: business.categories,
    latitude: business.latitude,
    longitude: business.longitude,
    description: business.description,
    image: business.image ?? null,
    baseDeliveryFee: business.baseDeliveryFee ?? 0,
    deliveryFeePerKm: business.deliveryFeePerKm ?? 0,
    deliveryRadiusKm: business.deliveryRadiusKm ?? null,
    subscriptionTier: business.subscriptionTier,
    // Add parameters safely to the carrier shape objects
    initialOwnerActive: computedOwnerIsActive,
  };

  const serializedPoliciesForForm = {
    id: business.id,
    slug: business.slug,
    minNoticeHours: business.minNoticeHours ?? 2,
    maxAheadDays: business.maxAheadDays ?? 30,
    cancelWindowHours: business.cancelWindowHours ?? 24,
    bufferTimeMinutes: business.bufferTimeMinutes ?? 0,
    timezone: business.timezone || "Africa/Lagos",
    currencyCode: business.currencyCode || "NGN",
    emailAlertsActive: business.emailAlertsActive ?? true,
    customInvoiceNote: business.customInvoiceNote ?? null,
  };

  return (
    <main className="mx-auto w-full max-w-3xl pb-28 text-foreground">
      <PageHeading
        plain="Shop"
        accent="settings"
        description="Update your shop details, delivery prices and booking rules."
      />

      <div className="mt-6 grid gap-6">
        <SettingsForm
          business={serializedBusinessForForm}
          categoryOptions={categoryOptions}
        />
        <BookingPolicyForm business={serializedPoliciesForForm} />
      </div>
    </main>
  );
}
