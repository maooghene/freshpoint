import { MULTI_LOCATION_ENABLED } from "@/lib/launch-config";
import * as React from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { authorizeBusinessAccess } from "@/lib/authorize-business-access";
import { LocationsManager } from "./LocationsManager";
import { PageHeading } from "@/components/business/PageHeading";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function LocationsPage({ params }: PageProps) {
  if (!MULTI_LOCATION_ENABLED) redirect(`/business/${(await params).slug}`);

  const { slug } = await params;
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const business = await prisma.business.findUnique({
    where: { slug },
    include: {
      owner: true,
      locations: {
        orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
      },
    },
  });

  if (!business) {
    notFound();
  }

  const systemUser = await prisma.user.findUnique({
    where: { clerkId: userId },
    select: { id: true },
  });

  // Same guard as the dashboard and staff pages: owner, or a verified admin
  // impersonation session for this exact business. (Previously this was a raw
  // clerkId comparison that redirected to /dashboard, which doesn't exist.)
  const authorized = systemUser
    ? await authorizeBusinessAccess({
        businessId: business.id,
        ownerId: business.ownerId,
        systemUserId: systemUser.id,
        allowStaff: false,
      })
    : false;

  if (!authorized) {
    redirect("/select-workspace");
  }

  const serializedBusinessForForm = {
    id: business.id,
    slug: business.slug,
    subscriptionTier: business.subscriptionTier,
  };

  const serializedLocations = business.locations.map((loc) => ({
    id: loc.id,
    name: loc.name,
    address: loc.address,
    latitude: loc.latitude,
    longitude: loc.longitude,
    deliveryRadiusKm: loc.deliveryRadiusKm,
    isPrimary: loc.isPrimary,
    isActive: loc.isActive,
  }));

  return (
    <main className="container mx-auto px-4 py-6 sm:py-8 max-w-4xl min-h-dvh text-foreground transition-colors duration-200">
      <div className="mb-8">
        <PageHeading
          plain="Shop"
          accent="locations"
          description={
            <>
              The branches customers can book or order from for{" "}
              <span className="rounded-md border border-border/60 bg-muted px-1.5 py-0.5 font-mono text-xs font-bold text-foreground">
                {business.slug}
              </span>
              .
            </>
          }
        />
      </div>

      <LocationsManager
        business={serializedBusinessForForm}
        locations={serializedLocations}
      />
    </main>
  );
}
