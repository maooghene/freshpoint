// components/Banner.tsx
"use client";

import * as React from "react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { ArrowRight, Megaphone, Store } from "lucide-react";
import { getPublicAlertBannerText } from "@/lib/actions/admin-settings";

function Banner() {
  const { user } = useUser();
  const [alertNotice, setAlertNotice] = React.useState<string | null>(null);

  // Read the emergency settings text from the database when page loads
  React.useEffect(() => {
    async function loadAlert() {
      const liveText = await getPublicAlertBannerText();
      if (liveText && liveText.trim().length > 0) {
        setAlertNotice(liveText.trim());
      } else {
        setAlertNotice(null);
      }
    }
    loadAlert();
  }, []);

  // MODE A: EMERGENCY MODE (Shows your bright alert banner if text is entered)
  // In normal flow (not fixed) so a long notice can wrap instead of being cut
  // off, and so it never sits underneath the navbar.
  if (alertNotice) {
    return (
      <div
        role="status"
        className="relative z-50 flex min-h-8 items-center justify-center bg-amber-500 px-4 py-1.5 text-center text-xs font-bold tracking-tight text-neutral-950 select-none animate-in fade-in duration-300"
      >
        <div className="flex items-center gap-2">
          <Megaphone className="size-3.5 shrink-0 stroke-[2.5]" />
          <span>{alertNotice}</span>
        </div>
      </div>
    );
  }

  // MODE B: REGULAR MODE (Shows your normal onboard invite text if no emergency)
  return (
    <div className="relative z-50 flex min-h-8 items-center justify-center bg-primary px-4 py-1 text-xs font-medium tracking-wide text-primary-foreground animate-in fade-in duration-300">
      <div className="flex items-center gap-2">
        <Store className="size-3.5 hidden sm:inline" />
        <span className="hidden sm:inline">
          Are you a salon, spa, or wellness space owner?
        </span>
        <span className="sm:hidden">Own a salon or spa?</span>
        <Link
          href={user ? "/register-business" : "/sign-up"}
          className="inline-flex min-h-8 items-center gap-1 font-semibold underline underline-offset-2 transition-opacity hover:opacity-90 active:opacity-75 focus-visible:outline-2 focus-visible:outline-primary-foreground"
        >
          <span className="hidden sm:inline">List your space on Freshpoint</span>
          <span className="sm:hidden">List your business</span>
          <ArrowRight className="size-3" />
        </Link>
      </div>
    </div>
  );
}

export default Banner;
