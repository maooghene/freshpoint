import * as React from "react";
import Link from "next/link";
import { ListBusinessLink } from "./ListBusinessLink";
import { container, gutter } from "./styles";

// Inverse buttons: they swap the theme tokens, so the panel stays readable in
// both light mode (indigo panel) and dark mode (platinum panel).
const onPanelPrimary =
  "fp-press inline-flex h-12 items-center justify-center rounded-2xl bg-primary-foreground px-6 text-base font-semibold text-primary transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground";
const onPanelOutline =
  "fp-press inline-flex h-12 items-center justify-center rounded-2xl border border-primary-foreground/40 px-6 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground";

export function FinalCta(): React.JSX.Element {
  return (
    <section aria-labelledby="final-title" className="py-10 sm:py-14">
      <div className={`${container} ${gutter}`}>
        <div className="fp-reveal flex flex-col gap-6 rounded-[2rem] bg-primary px-6 py-9 text-primary-foreground sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex max-w-xl flex-col gap-3">
            <h2
              id="final-title"
              className="text-balance text-[1.8rem] font-extrabold leading-tight tracking-tight sm:text-4xl"
            >
              Your next appointment is a few taps away.
            </h2>
            <p className="text-base leading-relaxed text-primary-foreground/85">
              Find a provider near you, or bring your own business onto
              FreshPoint.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
            <Link href="/explore" className={onPanelPrimary}>
              Find a provider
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
