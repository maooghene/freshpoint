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
  Search,
} from "lucide-react";
import BusinessesGrid, { GridItem } from "./BusinessesGrid";
import { getBusinessCategories } from "@/lib/actions/admin-categories"; // CHANGED: was static import from "@/lib/categories"
import { compareTierRank, isSponsoredTier } from "@/lib/subscription-tiers";
import { getVisitorLocation } from "@/lib/visitor-location";
import { byDistance, distanceFromVisitor } from "@/lib/near-me";
import { NearMeButton } from "@/components/NearMeButton";
import {
  EmptyState,
  PageContainer,
  PageHeader,
  PageShell,
} from "@/components/shell/page";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ search?: string; category?: string }>;
}

// Icons for known/legacy categories. Anything not listed here falls back to <Tag />.
const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  "": <Store className="size-3.5" />,
  SALON: <Scissors className="size-3.5" />,
  SPA: <Flower2 className="size-3.5" />,
  CLINIC: <HeartPulse className="size-3.5" />,
  WELLNESS: <Stethoscope className="size-3.5" />,
  OTHER: <MoreHorizontal className="size-3.5" />,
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

  const total = normalizedBusinesses.length;
  const hasFilters = Boolean(searchQuery || selectedCategory);

  return (
    <PageShell>
      <PageContainer className="space-y-6 sm:space-y-8">
        <PageHeader
          eyebrow="Explore"
          title={
            searchQuery
              ? `Results for "${searchQuery}"`
              : selectedCategoryLabel
                ? selectedCategoryLabel
                : "Find a place to book"
          }
          description={
            visitor
              ? "Showing the closest places first. Book services and order products online."
              : "Salons, spas, barbershops and clinics. Book a service or order a product online."
          }
        >
          <div className="flex flex-col gap-4">
            <form
              action="/explore"
              method="get"
              role="search"
              className="flex h-12 w-full max-w-xl items-center gap-1 rounded-full border border-border bg-card p-1 shadow-sm shadow-primary/5 transition-shadow focus-within:border-primary/40 focus-within:ring-4 focus-within:ring-primary/10"
            >
              {selectedCategory && (
                <input type="hidden" name="category" value={selectedCategory} />
              )}
              <label htmlFor="explore-search" className="sr-only">
                Search for a place or a service
              </label>
              <Search
                aria-hidden
                className="ml-3 size-4 shrink-0 text-muted-foreground"
              />
              <input
                id="explore-search"
                name="search"
                type="search"
                defaultValue={searchQuery}
                autoComplete="off"
                enterKeyHint="search"
                placeholder="Braids, haircut..."
                className="h-full min-w-0 flex-1 bg-transparent px-1 text-base text-foreground placeholder:text-muted-foreground focus:outline-none sm:text-sm"
              />
              <button
                type="submit"
                className="fp-press h-10 shrink-0 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Search
              </button>
            </form>
            <NearMeButton active={!!visitor} className="items-start" />
          </div>
        </PageHeader>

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
                className={`fp-press flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2.5 text-xs font-bold transition-colors ${
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                }`}
              >
                {CATEGORY_ICONS[cat.value] ?? <Tag className="size-3.5" />}
                <span>{cat.value === "" ? "All places" : cat.label}</span>
              </Link>
            );
          })}
        </ScrollableChips>

        {total === 0 ? (
          <EmptyState
            icon={<Store className="size-6" aria-hidden />}
            title={hasFilters ? "No places found" : "No places yet"}
            text={
              hasFilters
                ? "Try a different word or pick another category."
                : "New places are joining. Please check back soon."
            }
            action={
              hasFilters ? (
                <Link
                  href="/explore"
                  className="text-sm font-semibold text-primary underline underline-offset-4"
                >
                  Clear search and filters
                </Link>
              ) : undefined
            }
          />
        ) : (
          <div className="space-y-8 sm:space-y-12">
            <p className="text-sm font-medium text-muted-foreground">
              {total} {total === 1 ? "place" : "places"}
            </p>
            {sponsoredBusinesses.length > 0 && (
              <section aria-labelledby="sponsored-heading" className="space-y-4">
                <h2
                  id="sponsored-heading"
                  className="text-xs font-bold uppercase tracking-widest text-muted-foreground"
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
                    className="text-xs font-bold uppercase tracking-widest text-muted-foreground"
                  >
                    All places
                  </h2>
                )}
                <BusinessesGrid businesses={regularBusinesses} />
              </section>
            )}
          </div>
        )}
      </PageContainer>
    </PageShell>
  );
}
