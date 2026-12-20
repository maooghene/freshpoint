// app/(public)/bookings/success/page.tsx
"use client";

import { Suspense } from "react";
import { LoadingState, PageShell } from "@/components/shell/page";
import { BookingSuccessContent } from "@/components/booking/BookingSuccessContent";

export default function BookingSuccessPage() {
  return (
    <Suspense
      fallback={
        <PageShell>
          <LoadingState text="Loading..." />
        </PageShell>
      }
    >
      <BookingSuccessContent />
    </Suspense>
  );
}
