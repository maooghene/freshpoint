// app/(public)/page.tsx
import * as React from "react";
import { Suspense } from "react";
import { CategoryRail } from "@/components/landing/CategoryRail";
import { FinalCta } from "@/components/landing/FinalCta";
import {
  FeaturedProviders,
  ProviderRailSkeleton,
} from "@/components/landing/FeaturedProviders";
import { HowItWorksSteps } from "@/components/landing/HowItWorksSteps";
import { LandingHero } from "@/components/landing/LandingHero";
import { OwnerBento } from "@/components/landing/OwnerBento";
import { SocialProof } from "@/components/landing/SocialProof";
import { StickyFindBar } from "@/components/landing/StickyFindBar";

// Featured providers and the numbers in "Book with confidence" come from the
// database. Render per request, like /explore, and stream those two sections
// so the hero is never held up waiting for the database.
export const dynamic = "force-dynamic";

export default function Home(): React.JSX.Element {
  return (
    <div className="relative flex w-full flex-col">
      <LandingHero />
      <CategoryRail />
      <HowItWorksSteps />
      <Suspense fallback={<ProviderRailSkeleton />}>
        <FeaturedProviders />
      </Suspense>
      <Suspense fallback={<div aria-hidden className="min-h-[32rem]" />}>
        <SocialProof />
      </Suspense>
      <OwnerBento />
      <FinalCta />
      <StickyFindBar />
    </div>
  );
}
