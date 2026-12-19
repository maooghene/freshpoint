import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";

/**
 * Thumb-reach action for phones. It is `sticky` inside the landing page, so it
 * rides along while you scroll and then scrolls away with the page's end, which
 * keeps it off the footer. The right side is left free for the support chat
 * button that floats there. CSS (globals.css) fades it in after the hero.
 */
export function StickyFindBar(): React.JSX.Element {
  return (
    <div className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 h-0 lg:hidden">
      <Link
        href="/explore"
        className="fp-sticky-cta fp-press absolute bottom-0 left-3 right-[4.75rem] flex h-12 items-center justify-center gap-2 rounded-full bg-primary text-base font-semibold text-primary-foreground shadow-lg shadow-black/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Search className="size-5" aria-hidden />
        Find a provider
      </Link>
    </div>
  );
}
