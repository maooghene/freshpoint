import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Lock,
  Search,
  ShieldCheck,
} from "lucide-react";
import { HeroTitle } from "./HeroTitle";
import { ListBusinessLink } from "./ListBusinessLink";
import { container, gutter, step } from "./styles";

const QUICK_CATEGORIES = [
  { label: "Salon", value: "SALON" },
  { label: "Barbershop", value: "BARBER" },
  { label: "Spa", value: "SPA" },
  { label: "Wellness", value: "WELLNESS" },
  { label: "Clinic", value: "CLINIC" },
] as const;

const TRUST = [
  { icon: ShieldCheck, label: "Real local providers" },
  { icon: Lock, label: "Safe online payment" },
  { icon: CalendarCheck, label: "Easy booking" },
] as const;

/** Small floating label that sits on the hero photo. */
const CHIP =
  "absolute flex items-center gap-2 rounded-2xl border border-border/70 bg-card/90 px-3 py-2 text-xs font-semibold text-foreground shadow-lg shadow-black/10 backdrop-blur-md";
const CHIP_ICON =
  "flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-primary to-emerald-500 text-primary-foreground";

/**
 * Hero. Text first on phones so the welcome and the search are on the first
 * screen; the photo sits beside the text from the lg breakpoint.
 * The search is a plain GET form to /explore, so it works with no JavaScript.
 */
export function LandingHero(): React.JSX.Element {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden"
    >
      {/* Soft colour behind the hero: a little indigo and a little emerald. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50rem_30rem_at_100%_-10%,#10b98124,transparent_60%),radial-gradient(40rem_26rem_at_-10%_40%,color-mix(in_oklab,var(--primary)_14%,transparent),transparent_60%)]"
      />
      {/* Two soft blobs that drift slowly. Decorative. */}
      <div
        aria-hidden
        className="fp-drift pointer-events-none absolute -top-24 right-[-6rem] -z-10 size-72 rounded-full bg-emerald-400/20 blur-3xl"
      />
      <div
        aria-hidden
        className="fp-drift pointer-events-none absolute bottom-0 left-[-6rem] -z-10 size-64 rounded-full bg-primary/10 blur-3xl [animation-delay:-8s]"
      />

      <div
        className={`${container} ${gutter} grid grid-cols-1 gap-8 pt-6 pb-8 sm:pt-10 lg:grid-cols-12 lg:items-center lg:gap-12 lg:pt-14 lg:pb-14`}
      >
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-6">
          <p
            style={step("--d", 0)}
            className="fp-rise inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <span aria-hidden className="size-1.5 rounded-full bg-emerald-500" />
            Salons · Spas · Barbers · Clinics
          </p>

          <HeroTitle />

          <form
            action="/explore"
            method="get"
            role="search"
            style={step("--d", 3)}
            className="fp-rise flex h-12 w-full max-w-xl items-center gap-1 rounded-full border border-border bg-card p-1 shadow-sm shadow-primary/5 transition-shadow focus-within:border-primary/40 focus-within:ring-4 focus-within:ring-primary/10"
          >
            <label htmlFor="hero-search" className="sr-only">
              Search for a place or a service
            </label>
            <Search
              aria-hidden
              className="ml-3 size-4 shrink-0 text-muted-foreground"
            />
            <input
              id="hero-search"
              name="search"
              type="search"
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

          {/* Quick picks: one tap to a category. Swipes sideways on phones. */}
          <ul
            style={step("--d", 4)}
            className="fp-rise -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
            {QUICK_CATEGORIES.map((c) => (
              <li key={c.value} className="shrink-0">
                <Link
                  href={`/explore?category=${c.value}`}
                  className="fp-press inline-flex h-9 items-center rounded-full border border-border bg-card/70 px-4 text-[13px] font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>

          <p
            style={step("--d", 5)}
            className="fp-rise text-sm text-muted-foreground"
          >
            Own a business?{" "}
            <ListBusinessLink className="inline-flex items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline">
              List it on FreshPoint
              <ArrowRight className="size-3.5" aria-hidden />
            </ListBusinessLink>
          </p>
        </div>

        {/* Photo: an arch on large screens, a soft rounded card on phones. */}
        <div className="min-w-0 lg:col-span-6">
          <div
            style={step("--d", 2)}
            className="fp-pop relative mx-auto max-w-md sm:max-w-lg lg:max-w-md lg:pr-4">
            <div
              aria-hidden
              className="absolute -inset-3 -z-10 rounded-[2.5rem] bg-gradient-to-br from-primary/15 via-transparent to-emerald-500/20 blur-2xl"
            />
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-muted ring-1 ring-border sm:aspect-[16/11] lg:aspect-[4/5] lg:rounded-b-[2rem] lg:rounded-t-[999px]">
              <Image
                src="/landing/hero-spa.webp"
                alt="Two therapists giving massages in a calm spa"
                fill
                priority
                sizes="(min-width: 1024px) 28rem, (min-width: 640px) 32rem, 100vw"
                className="object-cover"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
              />
            </div>

            <p
              style={step("--d", 0)}
              className={`${CHIP} fp-float left-3 bottom-5 lg:-left-5 lg:bottom-14`}
            >
              <span aria-hidden className={CHIP_ICON}>
                <CalendarCheck className="size-3.5" />
              </span>
              Pick your time
            </p>
            <p
              style={step("--d", 1)}
              className={`${CHIP} fp-float right-3 top-5 lg:-right-2 lg:top-24`}
            >
              <span aria-hidden className={CHIP_ICON}>
                <ShieldCheck className="size-3.5" />
              </span>
              Real local providers
            </p>
          </div>
        </div>
      </div>

      <div className={`${container} ${gutter} pb-6 lg:pb-10`}>
        <ul
          style={step("--d", 6)}
          className="fp-rise grid grid-cols-3 gap-2 rounded-2xl border border-border bg-card/60 p-2 text-center sm:gap-4 sm:p-3">
          {TRUST.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex flex-col items-center gap-1.5 px-1 py-1.5 text-[11px] font-medium leading-tight text-muted-foreground sm:flex-row sm:justify-center sm:gap-2.5 sm:text-sm"
            >
              <Icon className="size-4 shrink-0 text-primary" aria-hidden />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
