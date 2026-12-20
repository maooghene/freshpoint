import React from "react";
import { LoadingState, PageShell } from "@/components/shell/page";

export default function ReceiptSkeleton() {
  return (
    <PageShell>
      <LoadingState text="Getting your receipt..." />
    </PageShell>
  );
}
