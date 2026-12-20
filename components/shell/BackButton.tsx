"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

/** "Back" that returns to the page the visitor came from. */
export function BackButton({
  children = "Back",
  fallbackHref = "/explore",
}: {
  children?: React.ReactNode;
  fallbackHref?: string;
}): React.JSX.Element {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        if (window.history.length > 1) router.back();
        else router.push(fallbackHref);
      }}
      className="mb-5 inline-flex cursor-pointer items-center gap-1.5 rounded-full py-1 pr-3 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span aria-hidden>←</span>
      {children}
    </button>
  );
}
