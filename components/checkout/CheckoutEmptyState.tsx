// components/checkout/CheckoutEmptyState.tsx
"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  EmptyState,
  PageContainer,
  PageShell,
} from "@/components/shell/page";

export function CheckoutEmptyState() {
  return (
    <PageShell>
      <PageContainer>
        <EmptyState
          icon={<ShoppingBag className="size-6" aria-hidden />}
          title="Your cart is empty"
          text="Add a product first, then come back here to pay."
          action={
            <Button asChild className="fp-press h-11 rounded-full px-6 font-semibold">
              <Link href="/explore">Find products</Link>
            </Button>
          }
        />
      </PageContainer>
    </PageShell>
  );
}
