import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";

/**
 * Thumb-reach shortcut for phones. It is `sticky` inside the landing page, so
 * it rides along while you scroll and then scrolls away with the page's end,
 * which keeps it off the footer. It is a small pill on the left, so the
 * support chat button that floats on the right stays free. CSS (globals.css)
 * fades it in after the hero.
 */
export function StickyFindBar(): React.JSX.Element {
  return (
    <div className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 h-0 lg:hidden">
      <Link
        href="/explore"
        className="fp-sticky-cta fp-press absolute bottom-0 left-3 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-lg shadow-black/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Search className="size-4" aria-hidden />
        Find a place
      </Link>
    </div>
  );
}
