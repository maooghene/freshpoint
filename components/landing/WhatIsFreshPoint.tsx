import * as React from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Check, Store } from "lucide-react";
import { btnPrimary, container, gutter, iconTile, step } from "./styles";
import { SectionHeading } from "./SectionHeading";

const FOR_CUSTOMERS = [
  "See services and prices before you go",
  "Book a time that suits you",
  "Pay safely online",
] as const;

const FOR_OWNERS = [
  "Get your own page for your business",
  "Take bookings and orders online",
  "Get paid straight to your bank",
] as const;

/**
 * "What is FreshPoint?" in two short cards: one for people who want to book,
 * one for people who run a business. The first thing a new visitor should read.
 */
export function WhatIsFreshPoint(): React.JSX.Element {
  return (
    <section
      id="about"
      aria-labelledby="what-title"
      className="scroll-mt-28 py-8 sm:py-12"
    >
      <div className={`${container} ${gutter} flex flex-col gap-6`}>
        <SectionHeading
          id="what-title"
          eyebrow="About FreshPoint"
          title="What is FreshPoint?"
          description="FreshPoint is a website where you can find salons, spas, barbershops and clinics near you, book a time and pay online. Business owners use it to get more customers and run their work from one place."
        />

        <div className="grid gap-3 md:grid-cols-2 md:gap-4">
          {/* For people who want to book */}
          <div
            style={step("--i", 0)}
            className="fp-reveal flex flex-col gap-4 rounded-3xl border border-border bg-card p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10 sm:p-6"
          >
            <span aria-hidden className={`${iconTile} size-11`}>
              <CalendarCheck className="size-5" />
            </span>
            <h3 className="text-lg font-bold tracking-tight">
              If you want to book
            </h3>
            <ul className="flex flex-col gap-2.5">
              {FOR_CUSTOMERS.map((text) => (
                <li key={text} className="flex items-start gap-2.5 text-sm sm:text-[0.95rem]">
                  <Check
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                  />
                  {text}
                </li>
              ))}
            </ul>
            <Link href="/explore" className={`${btnPrimary} mt-1 w-full sm:w-fit`}>
              Browse places
            </Link>
          </div>

          {/* For people who run a business */}
          <div
            style={step("--i", 1)}
            className="fp-reveal relative isolate flex flex-col gap-4 overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/20 sm:p-6"
          >
            <span
              aria-hidden
              className="absolute -top-10 -right-8 -z-10 size-44 rounded-full bg-emerald-400/30 blur-3xl"
            />
            <span
              aria-hidden
              className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-foreground/15"
            >
              <Store className="size-5" />
            </span>
            <h3 className="text-lg font-bold tracking-tight">
              If you own a business
            </h3>
            <ul className="flex flex-col gap-2.5">
              {FOR_OWNERS.map((text) => (
                <li key={text} className="flex items-start gap-2.5 text-sm sm:text-[0.95rem]">
                  <Check
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-emerald-300"
                  />
                  {text}
                </li>
              ))}
            </ul>
            <a
              href="#for-owners"
              className="fp-press mt-1 inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
            >
              See what owners get
              <ArrowRight className="size-4" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
