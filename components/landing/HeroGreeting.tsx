"use client";

import * as React from "react";
import { useUser } from "@clerk/nextjs";
import { getGreetingFragment } from "@/lib/greetings";

// The hour never changes while the page is open, so there is nothing to watch.
const subscribeNever = () => () => {};

/**
 * The small line above the headline. Signed out it is a static tagline; once
 * Clerk reports a user it greets them by first name. Kept as its own tiny
 * client component so the rest of the hero can stay a server component.
 */
export function HeroGreeting(): React.JSX.Element {
  const { user } = useUser();
  // Server and first client render both see -1, so they match; the browser
  // then reads its own local hour. Avoids a hydration mismatch when the
  // server clock is in a different timezone.
  const hour = React.useSyncExternalStore(
    subscribeNever,
    () => new Date().getHours(),
    () => -1,
  );

  let text = "Beauty and wellness, booked online";

  if (user) {
    const raw =
      user.firstName ||
      user.fullName ||
      user.primaryEmailAddress?.emailAddress?.split("@")[0] ||
      "";
    const first = raw.replace(/\d+$/, "").trim().split(" ")[0];
    const greeting = hour < 0 ? "Welcome back" : getGreetingFragment(hour);
    text = first ? `${greeting}, ${first}` : greeting;
  }

  return (
    <p className="flex min-h-6 items-center gap-2 text-sm font-semibold text-primary">
      <span aria-hidden className="size-2 rounded-full bg-accent" />
      <span>{text}</span>
    </p>
  );
}
