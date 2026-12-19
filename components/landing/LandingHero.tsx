import * as React from "react";
import Image from "next/image";
import { CalendarCheck, Lock, Search, ShieldCheck } from "lucide-react";
import { HeroGreeting } from "./HeroGreeting";
import { ListBusinessLink } from "./ListBusinessLink";
import { btnOutline, btnPrimary, container, gutter } from "./styles";

const TRUST = [
  { icon: ShieldCheck, label: "Approved providers" },
  { icon: Lock, label: "Secure payments" },
  { icon: CalendarCheck, label: "Book in a few taps" },
] as const;

/**
 * Hero. Text first on phones so the headline and the action are on the first
 * screen; photo and text sit side by side from the lg breakpoint.
 * The search is a plain GET form to /explore, so it works with no JavaScript.
 */
export function LandingHero(): React.JSX.Element {
  return (
    <section aria-labelledby="hero-title">
      <div
        className={`${container} ${gutter} grid gap-7 pt-4 pb-8 sm:pt-8 lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-12 lg:pb-14`}
      >
        <div className="flex flex-col gap-5 lg:col-span-6">
          <HeroGreeting />

          <h1
            id="hero-title"
            className="text-balance text-[2.2rem] font-extrabold leading-[1.04] tracking-tight sm:text-5xl lg:text-6xl"
          >
            Beauty and wellness, booked in minutes.
          </h1>

          <p className="max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            Discover approved salons, barbershops, spas and clinics. See what
            they offer, pick a time and pay securely.
          </p>

          <form
            action="/explore"
            method="get"
            role="search"
            className="flex flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="hero-search" className="sr-only">
              Search providers and services
            </label>
            <div className="relative flex-1">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="hero-search"
                name="search"
                type="search"
                autoComplete="off"
                enterKeyHint="search"
                placeholder="Try braids, haircut or massage"
                className="h-12 w-full rounded-2xl border border-input bg-card pr-4 pl-12 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              />
            </div>
            <button type="submit" className={`${btnPrimary} sm:shrink-0`}>
              Find a provider
            </button>
          </form>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <ListBusinessLink className={`${btnOutline} sm:w-auto`}>
              List your business
            </ListBusinessLink>
          </div>

          <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm text-muted-foreground">
            {TRUST.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon className="size-4 text-primary" aria-hidden />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-muted sm:aspect-[16/10] lg:aspect-[5/4]">
            <Image
              src="/landing/hero-spa.webp"
              alt="Two therapists giving massages in a calm spa"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
