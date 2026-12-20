"use client";

import * as React from "react";
import { useUser } from "@clerk/nextjs";
import { getGreetingFragment } from "@/lib/greetings";
import { nameGradient, step } from "./styles";

// The hour never changes while the page is open, so there is nothing to watch.
const subscribeNever = () => () => {};

/**
 * The headline of the page, plus the line under it.
 *
 * Signed in: a big welcome ("Good Evening," then the first name in the brand
 * gradient), the same style the app has always used.
 * Signed out (and while Clerk is still loading): the normal headline, so the
 * server-rendered page always has a real H1.
 */
export function HeroTitle(): React.JSX.Element {
  const { isLoaded, user } = useUser();
  // Server and first client render both see -1, so they match; the browser
  // then reads its own local hour. Avoids a hydration mismatch when the
  // server clock is in a different timezone.
  const hour = React.useSyncExternalStore(
    subscribeNever,
    () => new Date().getHours(),
    () => -1,
  );

  if (isLoaded && user) {
    let rawName = user.firstName || user.fullName || "";
    if (!rawName) {
      rawName = user.primaryEmailAddress?.emailAddress?.split("@")[0] || "";
    }
    const cleaned = rawName
      .replace(/\s?\d{4}$/, "")
      .replace(/\d+$/, "")
      .trim();
    const firstName = cleaned.split(" ")[0] || "Valued Guest";
    const greeting = hour < 0 ? "Welcome back" : getGreetingFragment(hour);
    // A very long first name gets a smaller size so it never runs off a phone.
    const nameSize =
      firstName.length > 10
        ? "text-4xl sm:text-6xl"
        : "text-[3.25rem] sm:text-7xl";

    return (
      <div className="fp-rise flex flex-col gap-3">
        <h1
          id="hero-title"
          className="flex flex-col font-black leading-[1.02] tracking-tight"
        >
          <span className="text-3xl text-foreground sm:text-5xl">
            {greeting},
          </span>
          <span
            style={step("--d", 3)}
            className={`${nameGradient} ${nameSize} fp-wipe w-fit max-w-full break-words`}
          >
            {firstName}
          </span>
        </h1>
        <p className="max-w-md text-pretty text-[0.95rem] leading-relaxed text-muted-foreground sm:text-base">
          Ready to book? Search for a salon, spa, barber or clinic near you.
        </p>
      </div>
    );
  }

  return (
    <div style={step("--d", 1)} className="fp-rise flex flex-col gap-3">
      <h1
        id="hero-title"
        className="text-balance text-[2.4rem] font-black leading-[1.04] tracking-tight sm:text-6xl lg:text-[3.5rem]"
      >
        Book salons, spas and barbers{" "}
        <span className={nameGradient}>near you.</span>
      </h1>
      <p className="max-w-md text-pretty text-[0.95rem] leading-relaxed text-muted-foreground sm:text-base">
        See what they offer, pick a time that works for you and pay online. No
        long calls, no stress.
      </p>
    </div>
  );
}
