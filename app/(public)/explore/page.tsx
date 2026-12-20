import { ScrollableChips } from "@/components/explore/ScrollableChips";
import * as React from "react";
import Link from "next/link";
import { Prisma, SubscriptionTier } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  Store,
  Scissors,
  Flower2,
  Stethoscope,
  MoreHorizontal,
  Tag,
  // ADDED: fallback icon for admin-created categories not in the map below,
  HeartPulse,
  CompassIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import BusinessesGrid, { GridItem } from "./BusinessesGrid";
import { getBusinessCategories } from "@/lib/actions/admin-categories"; // CHANGED: was static import from "@/lib/categories"
import { compareTierRank, isSponsoredTier } from "@/lib/subscription-tiers";
import { getVisitorLocation } from "@/lib/visitor-location";
import { byDistance, distanceFromVisitor } from "@/lib/near-me";
import { NearMeButton } from "@/components/NearMeButton";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ search?: string; category?: string }>;
}

// Icons for known/legacy categories. Anything not listed here falls back to <Tag />.
const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  "": <Store className="w-3.5 h-3.5" />,
  SALON: <Scissors className="w-3.5 h-3.5" />,
  SPA: <Flower2 className="w-3.5 h-3.5" />,
  CLINIC: <HeartPulse className="w-3.5 h-3.5" />,
  WELLNESS: <Stethoscope className="w-3.5 h-3.5" />,
  OTHER: <MoreHorizontal className="w-3.5 h-3.5" />,
};

export default async function ExplorePage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams.search?.trim() || "";
  const selectedCategory = resolvedParams.category?.trim().toUpperCase() || "";

  // ADDED: pull live, active categories set by admin instead of the static array
  const visitor = await getVisitorLocation();
  const businessCategories = await getBusinessCategories();
  const activeCategories = businessCategories
    .filter((c) => c.isActive)
    .map((c) => ({ label: c.label, value: c.value }));

  const CATEGORIES = [
    { label: "All Providers", value: "" },
    ...activeCategories,
  ];

  const baseConditions: Prisma.BusinessWhereInput[] = [
    {
      status: {
        in: [
          "approved",
          "verified",
          "APPROVED",
          "VERIFIED",
          "Approved",
          "Verified",
          "active",
          "ACTIVE",
        ],
      },
    },
  ];

  if (searchQuery) {
    baseConditions.push({
      OR: [
        { name: { contains: searchQuery, mode: "insensitive" } },
        { description: { contains: searchQuery, mode: "insensitive" } },
        { slug: { contains: searchQuery, mode: "insensitive" } },
        {
          items: {
            some: {
              isActive: true,
              name: { contains: searchQuery, mode: "insensitive" },
            },
          },
        },
      ],
    });
  }

  const businesses = await prisma.business.findMany({
    where: { AND: baseConditions },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      image: true,
      address: true,
      status: true,
      categories: true,
      subscriptionTier: true,
      latitude: true,
      longitude: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // Straight-line distance from the visitor, or null when we do not know it
  // (no shared location, or the shop never set its pin).
  const distanceOf = (b: { latitude: number; longitude: number }) =>
    visitor ? distanceFromVisitor(visitor, b) : null;

  // Placement: Growth/Pro businesses rank above Starter, then by
  // original createdAt-desc order within each tier group. Done in
  // application code since ranking by an enum's "importance" rather than
  // its literal value isn't expressible in a single Prisma orderBy clause.
  // A business is listed under its main category (the first one saved) and
  // also under any "also offers" extras. When a category is selected, shops
  // whose MAIN category it is come first, then shops that also offer it, each
  // group keeping the tier ranking.
  const isMain = (b: { categories: string[] }) =>
    b.categories[0] === selectedCategory;
  const matchingBusinesses = selectedCategory
    ? businesses.filter((b) => b.categories.includes(selectedCategory))
    : businesses;

  const sortedBusinesses = [...matchingBusinesses].sort(
    (a, b) =>
      (selectedCategory ? Number(isMain(b)) - Number(isMain(a)) : 0) ||
      (visitor ? byDistance(distanceOf(a), distanceOf(b)) : 0) ||
      compareTierRank(
        a.subscriptionTier as SubscriptionTier,
        b.subscriptionTier as SubscriptionTier,
      ),
  );

  const selectedCategoryLabel =
    activeCategories.find((c) => c.value === selectedCategory)?.label ?? null;

  const normalizedBusinesses: GridItem[] = sortedBusinesses.map((b) => {
    const validCategories = Array.isArray(b.categories)
      ? b.categories.filter((c) => typeof c === "string" && c.trim().length > 0)
      : [];

    const displayedCategory =
      validCategories.length > 0 ? validCategories[0] : "Shop";

    return {
      id: b.id,
      name: b.name,
      slug: b.slug,
      description: b.description,
      image: b.image,
      address: b.address,
      status: b.status,
      category: displayedCategory,
      // Set when the shop is listed here only because it also offers this
      // category, so the card can say why it appears.
      alsoOffers:
        selectedCategory && !isMain(b) ? selectedCategoryLabel : null,
      isSponsored: isSponsoredTier(b.subscriptionTier as SubscriptionTier),
      distanceKm: distanceOf(b),
    };
  });

  // Sponsored shops take turns: the order is shuffled once a day (same for
  // everyone that day) so no Pro shop is permanently first.
  const dayKey = new Date().toISOString().slice(0, 10);
  const dailyRank = (id: string) => {
    let h = 2166136261;
    for (const ch of `${dayKey}:${id}`) {
      h ^= ch.charCodeAt(0);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  const sponsoredBusinesses = normalizedBusinesses
    .filter((b) => b.isSponsored)
    .sort(
      (a, b) =>
        Number(a.alsoOffers !== null) - Number(b.alsoOffers !== null) ||
        dailyRank(a.id) - dailyRank(b.id),
    );
  const regularBusinesses = normalizedBusinesses.filter((b) => !b.isSponsored);

  return (
    <div className="relative min-h-screen pt-5 sm:pt-8 pb-24 sm:pb-32 bg-background text-foreground overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.04)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full space-y-6 sm:space-y-10">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <Badge className="bg-primary/10 text-primary border-primary/20 font-bold px-3">
            <CompassIcon className="w-3 h-3 mr-1" /> Discover Providers
          </Badge>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-foreground">
            Explore Providers & Products
          </h1>
          <p className="text-muted-foreground font-medium text-sm md:text-base leading-relaxed">
            {visitor
              ? "Showing the closest places first. Book services and order products online."
              : "Find salons, spas, barbershops and clinics. Book services and order products online."}
          </p>
          <NearMeButton active={!!visitor} className="pt-1" />
        </div>

        <ScrollableChips>
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.value;
            const queryString = new URLSearchParams();
            if (searchQuery) queryString.set("search", searchQuery);
            if (cat.value) queryString.set("category", cat.value);
            const finalHref = `/explore${queryString.toString() ? `?${queryString.toString()}` : ""}`;

            return (
              <Link
                key={cat.label}
                href={finalHref}
                className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold border whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground ring-4 ring-primary/10"
                    : "border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted/40"
                }`}
              >
                {CATEGORY_ICONS[cat.value] ?? <Tag className="w-3.5 h-3.5" />}
                <span>{cat.label}</span>
              </Link>
            );
          })}
        </ScrollableChips>

        {normalizedBusinesses.length === 0 ? (
          <div className="text-center py-24 border border-dashed border-border rounded-2xl bg-muted/20 max-w-xl mx-auto space-y-3">
            <Store className="mx-auto w-10 h-10 text-muted-foreground/30 animate-pulse" />
            <h3 className="text-base font-bold text-foreground">
              {searchQuery || selectedCategory
                ? "No matches found"
                : "No Providers Available"}
            </h3>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto px-4 font-medium">
              We couldn&apos;t find any verified providers matching your
              selected parameters filters.
            </p>
            <div className="pt-2">
              <Link
                href="/explore"
                className="text-xs font-bold text-primary underline underline-offset-4"
              >
                Reset all filters
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8 sm:space-y-12">
            {sponsoredBusinesses.length > 0 && (
              <section aria-labelledby="sponsored-heading" className="space-y-4">
                <h2
                  id="sponsored-heading"
                  className="text-xs font-black uppercase tracking-widest text-muted-foreground"
                >
                  Sponsored
                </h2>
                <BusinessesGrid businesses={sponsoredBusinesses} />
              </section>
            )}
            {regularBusinesses.length > 0 && (
              <section aria-labelledby="all-heading" className="space-y-4">
                {sponsoredBusinesses.length > 0 && (
                  <h2
                    id="all-heading"
                    className="text-xs font-black uppercase tracking-widest text-muted-foreground"
                  >
                    All providers
                  </h2>
                )}
                <BusinessesGrid businesses={regularBusinesses} />
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
