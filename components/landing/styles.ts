// Shared class strings for the landing page. Colours come from the app's
// theme tokens (primary, card, border, ...) so light and dark mode both work.

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Main action: solid primary, 48px tall, easy to hit with a thumb. */
export const btnPrimary = `fp-press inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 ${focusRing}`;

/** Secondary action: outlined, same size as the primary one. */
export const btnOutline = `fp-press inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-border bg-card px-6 text-base font-semibold text-foreground transition-colors hover:bg-muted ${focusRing}`;

/** Page gutters shared by every section so edges line up. */
export const gutter = "px-4 sm:px-6";

export const container = "mx-auto w-full max-w-7xl";
