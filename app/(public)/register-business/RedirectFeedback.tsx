// app/register-business/RedirectFeedback.tsx
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Store } from "lucide-react";

interface RedirectFeedbackProps {
  slug: string;
}

export function RedirectFeedback({ slug }: RedirectFeedbackProps) {
  const router = useRouter();

  React.useEffect(() => {
    // Fire the replacement router shift straight onto your /business/[slug] parameter layout tree
    if (slug) {
      router.replace(`/business/${slug}`);
    }
  }, [slug, router]);

  return (
    <main className="min-h-dvh bg-background flex flex-col items-center justify-center px-4 py-6 text-center">
      <div className="fp-pop rounded-3xl border border-border bg-card p-6 sm:p-8 max-w-sm shadow-xl flex flex-col items-center">
        <div className="rounded-2xl bg-primary/10 p-3 text-primary mb-4">
          <Store className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-black text-foreground">
          You already have a shop
        </h2>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
          Taking you to your dashboard now...
        </p>
        <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-primary">
          <Loader2 className="h-4 w-4 animate-spin" />
          Please wait
        </div>
      </div>
    </main>
  );
}
