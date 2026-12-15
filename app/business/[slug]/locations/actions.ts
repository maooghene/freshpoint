"use server";

import { MULTI_LOCATION_ENABLED } from "@/lib/launch-config";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { authorizeBusinessAccess } from "@/lib/authorize-business-access";
import { canAddLocation } from "@/lib/subscription-tiers";

export interface LocationActionState {
  success: boolean;
  message: string;
  errors?: {
    name?: string[];
    address?: string[];
    latitude?: string[];
    longitude?: string[];
    deliveryRadiusKm?: string[];
  };
}

export async function createLocation(
  businessId: string,
  slug: string,
  prevState: LocationActionState,
  formData: FormData,
): Promise<LocationActionState> {
  if (!MULTI_LOCATION_ENABLED) {
    return { success: false, message: "Branches are not available yet." };
  }

  try {
    const { userId } = await auth();
    if (!userId) {
      return {
        success: false,
        message: "Unauthorized. Please authenticate again.",
      };
    }

    const systemUser = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    });

    if (!systemUser) {
      return {
        success: false,
        message: "Account profile context not found in database.",
      };
    }

    const business = await prisma.business.findUnique({
      where: { id: businessId },
      select: { id: true, ownerId: true, subscriptionTier: true },
    });

    if (!business) {
      return {
        success: false,
        message: "Forbidden. You do not own this workspace.",
      };
    }

    const authorized = await authorizeBusinessAccess({
      businessId: business.id,
      ownerId: business.ownerId,
      systemUserId: systemUser.id,
      allowStaff: false, // location management is owner-only, same as settings
    });

    if (!authorized) {
      return {
        success: false,
        message: "Forbidden. You do not own this workspace.",
      };
    }

    // Tier gate: the real security boundary. Looked up from the business's
    // own subscriptionTier (never trusted from the form) and the business's
    // actual current location count (never trusted from the client either).
    // A Starter/Growth owner hitting this action directly — e.g. via
    // devtools, bypassing a disabled "Add Location" button — gets rejected
    // here, not just blocked by UI. Same server-side pattern as other tier gates
    // in settings/actions.ts.
    const currentLocationCount = await prisma.location.count({
      where: { businessId: business.id },
    });

    if (!canAddLocation(business.subscriptionTier, currentLocationCount)) {
      return {
        success: false,
        message:
          "Adding another location requires the Pro plan. Upgrade to add multiple locations.",
      };
    }

    const name = formData.get("name")?.toString().trim() || "";
    const address = formData.get("address")?.toString().trim() || "";

    const latitudeRaw = formData.get("latitude");
    const longitudeRaw = formData.get("longitude");
    const latitude = latitudeRaw ? parseFloat(latitudeRaw.toString()) : NaN;
    const longitude = longitudeRaw ? parseFloat(longitudeRaw.toString()) : NaN;

    // Optional: blank = fall back to tier default at read-time, same as
    // deliveryRadiusKm does on Business today.
    const deliveryRadiusKmRaw = formData.get("deliveryRadiusKm");
    const deliveryRadiusKm =
      deliveryRadiusKmRaw && deliveryRadiusKmRaw.toString().trim() !== ""
        ? parseFloat(deliveryRadiusKmRaw.toString())
        : null;

    const errors: Record<string, string[]> = {};

    if (!name || name.length < 2 || name.length > 120) {
      errors.name = ["Location name must be between 2 and 120 characters."];
    }
    if (!address || address.length < 5 || address.length > 300) {
      errors.address = ["Address must be between 5 and 300 characters."];
    }
    if (isNaN(latitude) || latitude < -90 || latitude > 90) {
      errors.latitude = [
        "Valid coordinates are required. Please allow location access and try again.",
      ];
    }
    if (isNaN(longitude) || longitude < -180 || longitude > 180) {
      errors.longitude = [
        "Valid coordinates are required. Please allow location access and try again.",
      ];
    }
    if (
      deliveryRadiusKm !== null &&
      (!Number.isFinite(deliveryRadiusKm) ||
        deliveryRadiusKm <= 0 ||
        deliveryRadiusKm > 200)
    ) {
      errors.deliveryRadiusKm = [
        "Delivery radius must be a number between 0 and 200 km.",
      ];
    }

    if (Object.keys(errors).length > 0) {
      return { success: false, message: "Validation failed.", errors };
    }

    // First location for a business is always primary. Every path that
    // reaches here for a business's 2nd+ location already passed the tier
    // gate above, so isPrimary is simply "is this the first one".
    const isPrimary = currentLocationCount === 0;

    await prisma.location.create({
      data: {
        businessId: business.id,
        name,
        address,
        latitude,
        longitude,
        deliveryRadiusKm,
        isPrimary,
        isActive: true,
      },
    });

    revalidatePath(`/business/${slug}/locations`);
    revalidatePath(`/business/${slug}/settings`);

    return {
      success: true,
      message: "Location added successfully.",
    };
  } catch (error: unknown) {
    console.error("CREATE_LOCATION_ERROR:", error);
    return {
      success: false,
      message: "Could not add the location. Please try again.",
    };
  }
}
