import * as React from "react";
import Link from "next/link";
import { ListBusinessLink } from "./ListBusinessLink";
import { container, gutter } from "./styles";

// Inverse buttons: they swap the theme tokens, so the panel stays readable in
// both light mode (indigo panel) and dark mode (platinum panel).
const onPanelPrimary =
  "fp-press inline-flex h-11 items-center justify-center rounded-full bg-primary-foreground px-5 text-sm font-semibold text-primary transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground";
const onPanelOutline =
  "fp-press inline-flex h-11 items-center justify-center rounded-full border border-primary-foreground/40 px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground";

export function FinalCta(): React.JSX.Element {
  return (
    <section aria-labelledby="final-title" className="py-8 sm:py-12">
      <div className={`${container} ${gutter}`}>
        <div className="fp-reveal relative isolate flex flex-col gap-6 overflow-hidden rounded-[1.75rem] bg-primary px-6 py-8 text-primary-foreground sm:px-10 sm:py-11 lg:flex-row lg:items-center lg:justify-between">
          {/* Soft glow in the corner. Decorative. */}
          <span
            aria-hidden
            className="absolute -top-16 -right-10 -z-10 size-56 rounded-full bg-emerald-400/30 blur-3xl"
          />
          <span
            aria-hidden
            className="absolute -bottom-20 left-1/4 -z-10 size-48 rounded-full bg-primary-foreground/10 blur-3xl"
          />
          <div className="flex max-w-xl flex-col gap-2">
            <h2
              id="final-title"
              className="text-balance text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl"
            >
              Ready for your next appointment?
            </h2>
            <p className="text-sm leading-relaxed text-primary-foreground/85 sm:text-base">
              Find a place near you, or put your own business on FreshPoint.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
            <Link href="/explore" className={onPanelPrimary}>
              Find a place
            </Link>
            <ListBusinessLink className={onPanelOutline}>
              List your business
            </ListBusinessLink>
          </div>
        </div>
      </div>
    </section>
  );
}
