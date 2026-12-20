// components/Banner.tsx
"use client";

import * as React from "react";
import { Megaphone } from "lucide-react";
import { getPublicAlertBannerText } from "@/lib/actions/admin-settings";

/**
 * Emergency notice bar. It shows only when an admin types a notice into the
 * alert text in Admin Settings, and shows nothing otherwise.
 *
 * (The purple "Are you a salon owner? List your space" invite bar that used to
 * show when there was no notice has been removed on purpose: it sat on top of
 * every page. The landing page and the menu already invite business owners.)
 */
function Banner() {
  const [alertNotice, setAlertNotice] = React.useState<string | null>(null);

  // Read the emergency settings text from the database when the page loads.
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

  if (!alertNotice) return null;

  // In normal flow (not fixed) so a long notice can wrap instead of being cut
  // off, and so it never sits underneath the navbar.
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

export default Banner;
