// app/(public)/orders/success/page.tsx

"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircleIcon, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReceiptCard from "@/components/receipt/ReceiptCard";
import { OrderData } from "@/components/receipt/types";
import ReceiptSkeleton from "@/components/receipt/ReceiptSkeleton";
import { EmptyState, PageContainer, PageShell } from "@/components/shell/page";

// Define strict typing envelope matching the backend route delivery format
interface OrderApiResponsePayload {
  success: boolean;
  order: OrderData;
}

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference");

  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(reference));
  const [error, setError] = useState<string | null>(
    reference
      ? null
      : "Missing valid checkout identification reference string.",
  );

  useEffect(() => {
    if (!reference) return;

    let retryCount = 0;
    const maxRetries = 4; // Maximum re-polling iterations
    let pollTimeoutId: NodeJS.Timeout;

    const fetchOrderDetails = async () => {
      try {
        const response = await fetch(
          `/api/orders?reference=${encodeURIComponent(reference)}`,
        );

        if (!response.ok) {
          if (response.status === 404 && retryCount < maxRetries) {
            retryCount++;
            pollTimeoutId = setTimeout(fetchOrderDetails, 1500); // Check again in 1.5 seconds
            return;
          }
          throw new Error("Order parameters could not be found.");
        }

        // 🌟 FIXED: Cast to envelope wrapper layout type instead of forcing OrderData on the root level
        const data = (await response.json()) as OrderApiResponsePayload;

        // Extract the nested order node safely
        if (data && data.success && data.order) {
          setOrder(data.order);
          setError(null);
        } else {
          throw new Error(
            "Received malformed payload signature data from server.",
          );
        }

        setLoading(false);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : "An unexpected error occurred.",
        );
        setLoading(false);
      }
    };

    const handler = setTimeout(() => {
      fetchOrderDetails();
    }, 100);

    return () => {
      clearTimeout(handler);
      if (pollTimeoutId) clearTimeout(pollTimeoutId);
    };
  }, [reference]);

  if (loading) return <ReceiptSkeleton />;

  if (error || !reference) {
    return (
      <PageShell>
        <PageContainer>
          <EmptyState
            icon={<Receipt className="size-6" aria-hidden />}
            title="We could not load this receipt"
            text={
              error &&
              error !==
                "Missing valid checkout identification reference string."
                ? "We could not find this order. If you just paid, wait a moment and refresh the page."
                : "The link is missing its order reference."
            }
            action={
              <Button
                asChild
                className="fp-press h-11 rounded-full px-6 font-semibold"
              >
                <Link href="/orders/history">See my orders</Link>
              </Button>
            }
          />
        </PageContainer>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageContainer narrow className="max-w-xl space-y-6">
        <div className="fp-pop flex flex-col items-center rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
          <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-emerald-500 text-primary-foreground shadow-md">
            <CheckCircleIcon className="size-9" aria-hidden />
          </div>
          <h1 className="mb-2 text-3xl font-extrabold tracking-tight">
            Order confirmed
          </h1>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Thank you. Your payment went through and the seller has been told
            about your order.
          </p>
        </div>

        {order && <ReceiptCard order={order} />}

        <div className="flex w-full flex-col gap-3 pt-2">
          <Button
            asChild
            size="lg"
            className="fp-press h-12 w-full rounded-full text-base font-semibold shadow-sm"
          >
            <Link href="/orders/history">See all my orders</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-12 w-full rounded-full font-semibold"
          >
            <Link href="/explore">Keep shopping</Link>
          </Button>
        </div>
      </PageContainer>
    </PageShell>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<ReceiptSkeleton />}>
      <OrderSuccessContent />
    </Suspense>
  );
}
