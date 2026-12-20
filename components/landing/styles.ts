import type * as React from "react";

// Shared class strings for the landing page. Colours come from the app's
// theme tokens (primary, card, border, ...) so light and dark mode both work.

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Main action: solid primary pill, 44px tall (a comfortable thumb target). */
export const btnPrimary = `fp-press inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 ${focusRing}`;

/** Secondary action: outlined pill, same size as the primary one. */
export const btnOutline = `fp-press inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border bg-card/70 px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted ${focusRing}`;

/**
 * The brand gradient from the original welcome message: the theme's primary
 * colour fading into emerald. `inline-block` + a little bottom padding stop
 * the clip from cutting off letters like "g" and "y".
 */
export const nameGradient =
  "inline-block bg-gradient-to-r from-primary to-emerald-500 bg-clip-text pb-[0.1em] text-transparent";

/** Icon tile that uses the same gradient. */
export const iconTile =
  "flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-emerald-500 text-primary-foreground shadow-sm";

/** Page gutters shared by every section so edges line up. */
export const gutter = "px-4 sm:px-6";

export const container = "mx-auto w-full max-w-7xl";

/**
 * Sets a stagger step for the motion classes in globals.css. The classes read
 * `--d` (entrance delay) or `--i` (scroll-reveal stagger).
 */
export const step = (name: "--d" | "--i", n: number): React.CSSProperties =>
  ({ [name]: n }) as React.CSSProperties;
