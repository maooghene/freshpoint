"use client";

import * as React from "react";
import { CalendarX, Check, Loader2 } from "lucide-react";
import { toast } from "@/lib/toast";
import { ClientBookingDataShape } from "./StaffDashboardClient";

const BOOKING_LABEL: Record<string, string> = {
  PENDING: "Waiting",
  CONFIRMED: "Confirmed",
  COMPLETED: "Done",
  NO_SHOW: "Did not come",
  CANCELLED: "Cancelled",
};

interface ListProps {
  bookings: ClientBookingDataShape[];
  search: string;
}

export function PersonalBookingsList({ bookings, search }: ListProps) {
  const [loadingId, setLoadingId] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    const query = search.toLowerCase().trim();
    if (!query) return bookings;

    return bookings.filter((b) => {
      const fullName =
        `${b.user?.firstName || ""} ${b.user?.lastName || ""}`.toLowerCase();
      const matchEmail = (b.user?.email || "").toLowerCase();
      const matchId = b.id.toLowerCase();
      return (
        fullName.includes(query) ||
        matchEmail.includes(query) ||
        matchId.includes(query)
      );
    });
  }, [bookings, search]);

  const handleUpdateStatus = async (bookingId: string, nextStatus: string) => {
    setLoadingId(bookingId);
    try {
      const response = await fetch("/api/businesses/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ BookingId: bookingId, status: nextStatus }),
      });

      const result = await response.json();
      if (!response.ok) {
        toast.error(result.error || "We could not update this booking.");
        return;
      }

      toast.success(
        "Booking updated.",
      );
      window.location.reload();
    } catch (err: unknown) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoadingId(null);
    }
  };

  if (filtered.length === 0) {
    return (
      <div className="fp-pop flex flex-col items-center justify-center border border-dashed border-primary/20 rounded-3xl p-12 text-center bg-primary/5">
        <CalendarX className="h-8 w-8 text-muted-foreground/60 mb-3" />
        <p className="text-sm font-bold text-foreground">
          {"No bookings found."}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {"Try a different name."}
        </p>
      </div>
    );
  }

  return (
    <ul className="grid w-full min-w-0 grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
      {filtered.map((booking, i) => {
        const isActionable =
          booking.status === "CONFIRMED" || booking.status === "PENDING";
        const isLoading = loadingId === booking.id;
        const name =
          `${booking.user?.firstName ?? ""} ${booking.user?.lastName ?? ""}`.trim() ||
          "Customer";

        return (
          <li
            key={booking.id}
            className="fp-reveal min-w-0 rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5"
            style={{ ["--i" as string]: Math.min(i, 8) }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-base font-bold text-foreground">
                  {name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {booking.user?.email}
                </p>
              </div>
              <p className="shrink-0 text-base font-black text-primary">
                {"₦"}
                {(booking.totalAmount || 0).toLocaleString()}
              </p>
            </div>

            <p className="mt-3 text-sm font-semibold text-foreground">
              {new Date(booking.startTime || booking.createdAt).toLocaleDateString(
                "en-NG",
                { weekday: "short", day: "numeric", month: "short", year: "numeric" },
              )}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold ${
                  booking.status === "COMPLETED"
                    ? "border-primary/20 bg-primary/10 text-primary"
                    : booking.status === "CONFIRMED"
                      ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
                      : "border-border bg-muted text-muted-foreground"
                }`}
              >
                {BOOKING_LABEL[booking.status] ?? booking.status}
              </span>
              {isActionable && (
                <button
                  onClick={() => handleUpdateStatus(booking.id, "COMPLETED")}
                  disabled={isLoading}
                  type="button"
                  className="fp-press inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground shadow-sm transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Check className="mr-1.5 h-4 w-4" />
                      {"Mark as done"}
                    </>
                  )}
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
