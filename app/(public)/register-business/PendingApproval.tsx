import * as React from "react";
import Link from "next/link";
import { Clock, ShieldAlert } from "lucide-react";

interface PendingApprovalProps {
  /** "pending" = waiting for review; "suspended" = blocked by an admin. */
  variant?: "pending" | "suspended";
}

// Shown instead of the business dashboard while a store waits for an admin to
// approve it (instant approval turned off in Global Settings).
export function PendingApproval({ variant = "pending" }: PendingApprovalProps) {
  const isSuspended = variant === "suspended";
  const Icon = isSuspended ? ShieldAlert : Clock;

  return (
    <main className="min-h-dvh bg-background flex items-center justify-center px-4 py-6 w-full">
      <div className="fp-pop w-full max-w-md rounded-3xl border border-border bg-card p-6 sm:p-8 text-center shadow-xl">
        <div
          className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full ${
            isSuspended
              ? "bg-destructive/10 text-destructive"
              : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
          }`}
        >
          <Icon className="h-8 w-8" aria-hidden />
        </div>
        <h1 className="text-xl font-black tracking-tight text-foreground">
          {isSuspended ? "Your shop is suspended" : "We got your details"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {isSuspended
            ? "FreshPoint has suspended this shop. If you think this is a mistake, reply to any email we sent you."
            : "Thank you for signing up. Our team is checking your shop. This usually takes 1 to 2 days. When it is approved, sign in and open your dashboard."}
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground"
          >
            Go to home page
          </Link>
        </div>
      </div>
    </main>
  );
}
