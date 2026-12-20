"use client";

import * as React from "react";
import { Link2, Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CopyBusinessLinkProps {
  slug: string;
}

export function CopyBusinessLink({ slug }: CopyBusinessLinkProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      // Data Flow Anchor: Constructs the explicit public path pointing to your (public)/explore route group layer
      const publicUrl = `${window.location.origin}/explore/${slug}`;
      await navigator.clipboard.writeText(publicUrl);

      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy link to clipboard:", err);
    }
  };

  return (
    <div className="flex w-full flex-col gap-3 rounded-3xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-0.5">
        <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
          <Link2 className="h-4 w-4 text-primary" />
          Share your page
        </h3>
        <p className="text-sm text-muted-foreground">
          Send this link on WhatsApp or social media. Customers can see your services and book.
        </p>
      </div>

      <Button
        onClick={handleCopy}
        variant={copied ? "secondary" : "default"}
        className="fp-press h-11 w-full shrink-0 cursor-pointer gap-2 rounded-full px-5 text-sm font-semibold transition-all sm:w-auto"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-emerald-600" />
            Link copied
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            Copy link
          </>
        )}
      </Button>
    </div>
  );
}
