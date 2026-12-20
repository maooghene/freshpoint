import * as React from "react";
import Link from "next/link";
import { Lock } from "lucide-react";

/** Heading used at the top of every business dashboard page. */
export function PageHeading({
  plain,
  accent,
  description,
}: {
  plain: string;
  accent: string;
  description?: React.ReactNode;
}): React.JSX.Element {
  return (
    <div className="flex flex-col gap-1 fp-rise">
      <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
        {plain}{" "}
        <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
          {accent}
        </span>
      </h1>
      {description && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}

/** Card shown when a plan does not include a feature. */
export function PlanLockedCard({
  title,
  text,
  href,
}: {
  title: string;
  text: string;
  href?: string;
}): React.JSX.Element {
  return (
    <div className="fp-pop mx-auto w-full max-w-xl rounded-3xl border border-border bg-card p-6 text-center shadow-sm sm:p-8">
      <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Lock className="size-5" aria-hidden />
      </div>
      <h1 className="text-xl font-extrabold tracking-tight text-foreground">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
      {href && (
        <Link
          href={href}
          className="fp-press mt-5 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          See plans
        </Link>
      )}
    </div>
  );
}

export const fieldClass =
  "w-full rounded-2xl border border-border bg-background px-4 py-3 text-base outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 sm:text-sm";
