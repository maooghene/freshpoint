import type { SubscriptionTier } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { compareTierRank } from "@/lib/subscription-tiers";

// Same list the Explore page uses to decide which providers are public.
const PUBLIC_STATUSES = [
  "approved",
  "verified",
  "APPROVED",
  "VERIFIED",
  "Approved",
  "Verified",
  "active",
  "ACTIVE",
];

export interface FeaturedProvider {
  id: string;
  name: string;
  slug: string;
  image: string;
  address: string | null;
  category: string;
}

export interface LandingReview {
  id: string;
  rating: number;
  text: string;
  author: string;
  businessName: string;
  businessSlug: string;
}

export interface LandingStats {
  providerCount: number;
  ratingCount: number;
  ratingAverage: number | null;
}

function toLabel(value: string): string {
  const v = value.trim();
  return v ? v.charAt(0).toUpperCase() + v.slice(1).toLowerCase() : "Provider";
}

/**
 * Providers for the landing rail: public, with a photo, Growth/Pro first.
 * Returns [] on any failure so the landing page never breaks if the database
 * is slow or down.
 */
export async function getFeaturedProviders(
  limit = 8,
): Promise<FeaturedProvider[]> {
  try {
    const rows = await prisma.business.findMany({
      where: { status: { in: PUBLIC_STATUSES }, image: { not: null } },
      select: {
        id: true,
        name: true,
        slug: true,
        image: true,
        address: true,
        categories: true,
        subscriptionTier: true,
      },
      orderBy: { createdAt: "desc" },
      take: 30,
    });

    return rows
      .filter((b) => !!b.image?.trim())
      .sort((a, b) =>
        compareTierRank(
          a.subscriptionTier as SubscriptionTier,
          b.subscriptionTier as SubscriptionTier,
        ),
      )
      .slice(0, limit)
      .map((b) => ({
        id: b.id,
        name: b.name,
        slug: b.slug,
        image: b.image as string,
        address: b.address,
        category: toLabel(b.categories.find((c) => c.trim()) ?? "Provider"),
      }));
  } catch (err) {
    console.error("[landing] featured providers failed:", err);
    return [];
  }
}

/** Real numbers and reviews only: nothing here is invented. */
export async function getSocialProof(): Promise<{
  stats: LandingStats;
  reviews: LandingReview[];
}> {
  const empty = {
    stats: { providerCount: 0, ratingCount: 0, ratingAverage: null },
    reviews: [],
  };

  try {
    const [providerCount, agg, rows] = await Promise.all([
      prisma.business.count({ where: { status: { in: PUBLIC_STATUSES } } }),
      prisma.rating.aggregate({
        where: { isApproved: true },
        _avg: { rating: true },
        _count: { rating: true },
      }),
      prisma.rating.findMany({
        where: { isApproved: true, rating: { gte: 4 }, review: { not: null } },
        orderBy: { createdAt: "desc" },
        take: 15,
        select: {
          id: true,
          rating: true,
          review: true,
          business: { select: { name: true, slug: true } },
          user: { select: { firstName: true } },
        },
      }),
    ]);

    const reviews = rows
      .map((r) => ({ ...r, text: (r.review ?? "").trim() }))
      .filter((r) => r.text.length >= 25 && r.text.length <= 220)
      .slice(0, 3)
      .map((r) => ({
        id: r.id,
        rating: r.rating,
        text: r.text,
        author: r.user.firstName?.trim() || "A customer",
        businessName: r.business.name,
        businessSlug: r.business.slug,
      }));

    return {
      stats: {
        providerCount,
        ratingCount: agg._count.rating,
        ratingAverage:
          agg._avg.rating != null
            ? Math.round(agg._avg.rating * 10) / 10
            : null,
      },
      reviews,
    };
  } catch (err) {
    console.error("[landing] social proof failed:", err);
    return empty;
  }
}
