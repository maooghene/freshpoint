// app/(public)/page.tsx
import * as React from "react";
import { Suspense } from "react";
import { CategoryMarquee } from "@/components/landing/CategoryMarquee";
import { CategoryRail } from "@/components/landing/CategoryRail";
import { CustomerFeatures } from "@/components/landing/CustomerFeatures";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCta } from "@/components/landing/FinalCta";
import {
  FeaturedProviders,
  ProviderRailSkeleton,
} from "@/components/landing/FeaturedProviders";
import { HowItWorksSteps } from "@/components/landing/HowItWorksSteps";
import { LandingHero } from "@/components/landing/LandingHero";
import { OwnerBento } from "@/components/landing/OwnerBento";
import { OwnerSteps } from "@/components/landing/OwnerSteps";
import { SocialProof } from "@/components/landing/SocialProof";
import { StickyFindBar } from "@/components/landing/StickyFindBar";
import { WhatIsFreshPoint } from "@/components/landing/WhatIsFreshPoint";

// Featured providers and the numbers in "Book with peace of mind" come from the
// database. Render per request, like /explore, and stream those two sections
// so the hero is never held up waiting for the database.
export const dynamic = "force-dynamic";

export default function Home(): React.JSX.Element {
  return (
    <div className="fp-page relative flex w-full flex-col">
      {/*
        The floating "Find a place" pill is a `sticky` element, and a sticky
        element only stays on screen while its parent is on screen. So it lives
        at the end of THIS wrapper, which holds only the customer sections and
        stops before the business-owner sections and the closing panel (which
        has its own "Find a place" button). In browsers that support it,
        globals.css also fades the pill out as the owner section scrolls in.
      */}
      <div className="relative flex w-full flex-col">
        <LandingHero />
        <CategoryMarquee />
        <WhatIsFreshPoint />
        <CategoryRail />
        <HowItWorksSteps />
        <Suspense fallback={<ProviderRailSkeleton />}>
          <FeaturedProviders />
        </Suspense>
        <CustomerFeatures />
        <Suspense fallback={<div aria-hidden className="min-h-[32rem]" />}>
          <SocialProof />
        </Suspense>
        <StickyFindBar />
      </div>
      <OwnerBento />
      <OwnerSteps />
      <FaqSection />
      <FinalCta />
    </div>
  );
}
