import * as React from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { step } from "@/components/landing/styles";

// Shared pieces for the customer pages so they all look like the landing
// page: soft background glow, same gutters, same heading style, plain words.

/** Same card look everywhere: roomy, softly rounded, thin border. */
export const surface =
  "rounded-3xl border border-border bg-card shadow-sm";

/** Page wrapper: linen background with a soft indigo/green glow at the top. */
export function PageShell({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}): React.JSX.Element {
  return (
    <div
      className={`relative min-h-screen overflow-hidden bg-background pt-5 pb-24 text-foreground sm:pt-8 sm:pb-28 ${className}`}
    >
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[28rem]">
        <div className="fp-drift absolute -top-24 -right-20 size-72 rounded-full bg-emerald-400/20 blur-3xl sm:size-96" />
        <div
          className="fp-drift absolute -top-16 -left-24 size-64 rounded-full bg-primary/15 blur-3xl sm:size-80"
          style={{ animationDelay: "-6s" }}
        />
      </div>
      {children}
    </div>
  );
}

/** Centres content and sets the side gutters. `narrow` suits forms and receipts. */
export function PageContainer({
  children,
  narrow = false,
  className = "",
}: {
  children: React.ReactNode;
  narrow?: boolean;
  className?: string;
}): React.JSX.Element {
  return (
    <div
      className={`mx-auto w-full px-4 sm:px-6 ${narrow ? "max-w-2xl" : "max-w-7xl"} ${className}`}
    >
      {children}
    </div>
  );
}

/** Small label, big heading and one plain sentence. */
export function PageHeader({
  eyebrow,
  title,
  description,
  align = "left",
  children,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  children?: React.ReactNode;
}): React.JSX.Element {
  const center = align === "center";
  return (
    <header
      className={`flex flex-col gap-3 ${center ? "items-center text-center" : ""}`}
    >
      {eyebrow && (
        <p
          style={step("--d", 0)}
          className="fp-rise flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary"
        >
          <span
            aria-hidden
            className="h-1 w-6 rounded-full bg-gradient-to-r from-primary to-emerald-500"
          />
          {eyebrow}
        </p>
      )}
      <h1
        style={step("--d", 1)}
        className="fp-rise text-3xl font-extrabold tracking-tight text-balance sm:text-4xl"
      >
        {title}
      </h1>
      {description && (
        <p
          style={step("--d", 2)}
          className="fp-rise max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base"
        >
          {description}
        </p>
      )}
      {children && (
        <div style={step("--d", 3)} className="fp-rise w-full">
          {children}
        </div>
      )}
    </header>
  );
}

/** "Back" link that goes to a fixed page. */
export function BackLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <Link
      href={href}
      className="mb-5 inline-flex items-center gap-1.5 rounded-full py-1 pr-3 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span aria-hidden>←</span>
      {children}
    </Link>
  );
}

/** Friendly "nothing here" box. */
export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  text?: string;
  action?: React.ReactNode;
}): React.JSX.Element {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
      {icon && (
        <div className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-emerald-500 text-primary-foreground">
          {icon}
        </div>
      )}
      <h2 className="text-lg font-bold tracking-tight">{title}</h2>
      {text && <p className="text-sm text-muted-foreground">{text}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

/** Simple centred spinner with one line of text. */
export function LoadingState({
  text = "Loading...",
}: {
  text?: string;
}): React.JSX.Element {
  return (
    <div
      role="status"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-sm font-medium text-muted-foreground"
    >
      <LoaderCircle className="size-7 animate-spin text-primary motion-reduce:animate-none" />
      <span>{text}</span>
    </div>
  );
}
