"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LocateFixed, LoaderCircle, X } from "lucide-react";
import { LOCATION_COOKIE } from "@/lib/near-me";

type Status = "idle" | "loading" | "denied" | "unsupported" | "failed";

const THIRTY_DAYS = 60 * 60 * 24 * 30;

function setCookie(value: string, maxAge: number) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${LOCATION_COOKIE}=${value}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

/**
 * Asks the browser for the visitor's position once, saves it for 30 days in a
 * cookie (rounded to about 1 km, so it is not an exact address) and reloads
 * the page data so providers are listed nearest first.
 */
export function NearMeButton({
  active,
  className = "",
}: {
  active: boolean;
  className?: string;
}): React.JSX.Element {
  const router = useRouter();
  const [status, setStatus] = React.useState<Status>("idle");

  function turnOn() {
    if (!("geolocation" in navigator)) {
      setStatus("unsupported");
      return;
    }
    setStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(2);
        const lng = pos.coords.longitude.toFixed(2);
        setCookie(`${lat},${lng}`, THIRTY_DAYS);
        setStatus("idle");
        router.refresh();
      },
      (err) => setStatus(err.code === err.PERMISSION_DENIED ? "denied" : "failed"),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  }

  function turnOff() {
    setCookie("", 0);
    setStatus("idle");
    router.refresh();
  }

  const pill =
    "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return (
    <div className={`flex flex-col items-center gap-1.5 ${className}`}>
      {active ? (
        <button
          type="button"
          onClick={turnOff}
          className={`${pill} border-primary/30 bg-primary/10 text-primary hover:bg-primary/15`}
        >
          <LocateFixed className="size-3.5" aria-hidden />
          Showing places near you
          <span className="inline-flex items-center gap-0.5 text-muted-foreground">
            <X className="size-3" aria-hidden /> Turn off
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={turnOn}
          disabled={status === "loading"}
          className={`${pill} border-border bg-card text-foreground hover:bg-muted/50 disabled:opacity-70`}
        >
          {status === "loading" ? (
            <LoaderCircle
              className="size-3.5 animate-spin motion-reduce:animate-none"
              aria-hidden
            />
          ) : (
            <LocateFixed className="size-3.5 text-primary" aria-hidden />
          )}
          {status === "loading" ? "Finding you..." : "Show places near me"}
        </button>
      )}
      <p role="status" className="min-h-4 text-center text-xs text-muted-foreground">
        {status === "denied" &&
          "Location is blocked. Allow it in your browser settings, then try again."}
        {status === "unsupported" && "Your browser cannot share location."}
        {status === "failed" && "We could not find your location. Please try again."}
      </p>
    </div>
  );
}
