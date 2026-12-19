import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface SectionHeadingProps {
  id: string;
  eyebrow?: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  action,
}: SectionHeadingProps): React.JSX.Element {
  return (
    <div className="fp-reveal flex items-end justify-between gap-4">
      <div className="flex max-w-2xl flex-col gap-2">
        {eyebrow && (
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <span
              aria-hidden
              className="h-1 w-6 rounded-full bg-gradient-to-r from-primary to-emerald-500"
            />
            {eyebrow}
          </p>
        )}
        <h2
          id={id}
          className="text-balance text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl"
        >
          {title}
        </h2>
        {description && (
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>
        )}
      </div>
      {action && (
        <Link
          href={action.href}
          className="fp-press inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          {action.label}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}
