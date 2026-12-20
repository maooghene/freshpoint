"use client";

import { PromoBanner } from "@/components/explore/PromoBanner";
import * as React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeftIcon, ConciergeBell, ShoppingBagIcon, Store } from "lucide-react";
import {
  BackLink,
  EmptyState,
  LoadingState,
  PageContainer,
  PageShell,
} from "@/components/shell/page";
import { Button } from "@/components/ui/button";

import { ServiceCatalogGrid } from "@/components/ServiceCatalogGrid";
import { ProductCatalogGrid } from "@/components/ProductCatalogGrid";
import { BusinessProfileHeader } from "@/components/BusinessProfileHeader";

const STOCK_POLL_INTERVAL_MS = 15000;

interface UnifiedItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  type: "SERVICE" | "PRODUCT";
  image: string | null;
  duration: number | null;
  stock: number | null;
  businessId: string;
}

interface BusinessProfileInfo {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  address: string;
  email: string;
  phone: string;
  categories: string[] | null;
  isActive: boolean;
  rating?: number | string;
  reviewCount?: number;
}

interface StorefrontPromotion {
  id: string;
  title: string;
  details: string | null;
  endsAt: string;
}

// Moved outside the component to fix the React Compiler skip
const resolveWorkspaceImage = (savedPath: string | null): string => {
  if (!savedPath || savedPath.trim().length === 0) {
    return "/placeholder-business.jpg";
  }
  if (savedPath.startsWith("http://") || savedPath.startsWith("https://")) {
    return savedPath;
  }
  const cleanPath = savedPath.replace(/^\//, "");
  return `https://imagekit.io{cleanPath}`;
};

export default function BusinessProfile() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const router = useRouter();

  const [businessInfo, setBusinessInfo] = useState<BusinessProfileInfo | null>(
    null,
  );
  const [services, setServices] = useState<UnifiedItem[]>([]);
  const [products, setProducts] = useState<UnifiedItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [promotion, setPromotion] = useState<StorefrontPromotion | null>(null);

  // First load shows the full-page spinner; subsequent polling refreshes
  // happen silently in the background so the grid doesn't flash/reset.
  const hasLoadedOnce = useRef(false);

  const fetchWorkspaceData = useCallback(async (currentSlug: string) => {
    try {
      const cleanSlug = decodeURIComponent(currentSlug);
      const res = await fetch(`/api/businesses/slug/${cleanSlug}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        if (!hasLoadedOnce.current) setBusinessInfo(null);
        return;
      }

      const data = await res.json();

      setBusinessInfo({
        id: data.id,
        name: data.name,
        slug: data.slug,
        description: data.description,
        image: resolveWorkspaceImage(data.image),
        address: data.address,
        email: data.email,
        phone: data.phone,
        categories: data.categories || [],
        isActive: data.isActive,
        rating: data.rating || "New",
        reviewCount: data.totalReviews || 0,
      });

      setPromotion(data.promotion ?? null);

      const allItems: UnifiedItem[] = data.items || [];
      setServices(allItems.filter((item) => item.type === "SERVICE"));
      setProducts(allItems.filter((item) => item.type === "PRODUCT"));
    } catch (error) {
      console.error("Error loading profile:", error);
      if (!hasLoadedOnce.current) setBusinessInfo(null);
    } finally {
      hasLoadedOnce.current = true;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!slug) return;

    hasLoadedOnce.current = false;
    void fetchWorkspaceData(slug);

    // Silent background refresh so stock badges ("Only X left" / "Out of
    // Stock") stay current for anyone browsing the storefront, without
    // requiring a manual refresh or full page reload.
    const intervalId = setInterval(() => {
      void fetchWorkspaceData(slug);
    }, STOCK_POLL_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [slug, fetchWorkspaceData]);

  if (loading) return <LoadingState text="Loading this place..." />;

  if (!businessInfo) {
    return (
      <PageShell>
        <PageContainer>
          <EmptyState
            icon={<Store className="size-6" aria-hidden />}
            title="We could not find this place"
            text="The link may be old, or the business may have moved."
            action={
              <Button
                onClick={() => router.push("/explore")}
                variant="outline"
                className="rounded-full"
              >
                <ArrowLeftIcon className="mr-2 size-4" /> See all places
              </Button>
            }
          />
        </PageContainer>
      </PageShell>
    );
  }

  const hasBoth = services.length > 0 && products.length > 0;
  const jump =
    "fp-press inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-bold text-foreground transition-colors hover:bg-muted";

  return (
    <PageShell>
      <PageContainer>
        <BackLink href="/explore">All places</BackLink>

        {promotion && (
          <PromoBanner
            key={promotion.id}
            title={promotion.title}
            details={promotion.details}
            endsAt={promotion.endsAt}
            onExpired={() => setPromotion(null)}
          />
        )}

        <BusinessProfileHeader
          id={businessInfo.id}
          name={businessInfo.name}
          image={businessInfo.image}
          description={businessInfo.description}
          rating={businessInfo.rating || "New"}
          reviewCount={businessInfo.reviewCount || 0}
          categories={businessInfo.categories}
          address={businessInfo.address}
          email={businessInfo.email}
        />

        {hasBoth && (
          <nav aria-label="Jump to" className="relative mb-8 mt-6 flex flex-wrap gap-2">
            <a href="#services" className={jump}>
              <ConciergeBell className="size-3.5 text-primary" aria-hidden />
              Services ({services.length})
            </a>
            <a href="#products" className={jump}>
              <ShoppingBagIcon className="size-3.5 text-primary" aria-hidden />
              Products ({products.length})
            </a>
          </nav>
        )}

        <div className="space-y-12 sm:space-y-16">
          <section id="services" aria-labelledby="services-title" className="scroll-mt-24 space-y-5">
            <h2
              id="services-title"
              className="flex items-center gap-2 text-xl font-extrabold tracking-tight sm:text-2xl"
            >
              <ConciergeBell className="size-5 text-primary" aria-hidden />
              Services
            </h2>
            {services.length > 0 ? (
              <ServiceCatalogGrid services={services} />
            ) : (
              <EmptyState
                title="No services yet"
                text="This place has not added any services. Check back soon."
              />
            )}
          </section>

          <section id="products" aria-labelledby="products-title" className="scroll-mt-24 space-y-5">
            <h2
              id="products-title"
              className="flex items-center gap-2 text-xl font-extrabold tracking-tight sm:text-2xl"
            >
              <ShoppingBagIcon className="size-5 text-primary" aria-hidden />
              Products
            </h2>
            {products.length > 0 ? (
              <ProductCatalogGrid products={products} />
            ) : (
              <EmptyState
                title="No products yet"
                text="This place has not added any products to buy online."
              />
            )}
          </section>
        </div>
      </PageContainer>
    </PageShell>
  );
}
