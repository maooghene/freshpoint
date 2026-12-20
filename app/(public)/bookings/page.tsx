// app/(public)/bookings/page.tsx
"use client";

import { useEffect, useState, useCallback } from "react";
import { CalendarIcon } from "lucide-react";
import BookingDetailsModal from "@/components/BookingDetailsModal";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { LocalBookingTableData } from "@/components/booking/types";
import { BookingCard } from "@/components/booking/BookingCard";
import {
  EmptyState,
  LoadingState,
  PageContainer,
  PageHeader,
  PageShell,
} from "@/components/shell/page";
import { step } from "@/components/landing/styles";

export default function MyBookings() {
  const { user } = useUser();

  const [bookings, setBookings] = useState<LocalBookingTableData[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeBooking, setActiveBooking] = useState<any | null>(null);

  const syncBookingsData = useCallback(async (isMounted: boolean) => {
    try {
      const res = await fetch("/api/bookings");
      if (!res.ok) throw new Error("Failed to fetch bookings records index.");
      const data = await res.json();

      if (isMounted) {
        setBookings(data);
      }
    } catch (err) {
      console.error("[DATA RETRIEVAL FAILURE] Core client sync dropped:", err);
      if (isMounted) {
        setBookings([]);
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!user) return;

    let isMounted = true;
    syncBookingsData(isMounted);

    return () => {
      isMounted = false;
    };
  }, [user, syncBookingsData]);

  const handleModalClose = () => {
    setActiveBooking(null);
    setLoading(true);
    syncBookingsData(true);
  };

  return (
    <PageShell>
      <PageContainer narrow className="max-w-4xl space-y-6">
        {loading ? (
          <LoadingState text="Loading your bookings..." />
        ) : bookings.length > 0 ? (
          <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <PageHeader
                eyebrow="Bookings"
                title="My bookings"
                description={`You have ${bookings.length} booking${bookings.length === 1 ? "" : "s"}.`}
              />
              <Button
                asChild
                variant="outline"
                className="fp-press h-10 w-fit cursor-pointer rounded-full px-5 font-semibold"
              >
                <Link href="/explore">Book another service</Link>
              </Button>
            </div>

            <ul className="space-y-4">
              {bookings.map((booking, index) => (
                <li
                  key={booking.id}
                  style={step("--i", index % 4)}
                  className="fp-reveal"
                >
                  <BookingCard booking={booking} onSelect={setActiveBooking} />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <EmptyState
            icon={<CalendarIcon className="size-6" aria-hidden />}
            title="No bookings yet"
            text="When you book a service, it will show here. Find a salon, spa or clinic near you."
            action={
              <Button
                asChild
                className="fp-press h-11 rounded-full px-6 font-semibold"
              >
                <Link href="/explore">Find a place</Link>
              </Button>
            }
          />
        )}
      </PageContainer>

      {activeBooking && (
        <BookingDetailsModal
          isOpen={!!activeBooking}
          onClose={handleModalClose}
          bookingData={activeBooking}
        />
      )}
    </PageShell>
  );
}
