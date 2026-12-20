"use client";

import * as React from "react";
import { CalendarClock, ChevronDown } from "lucide-react";
import { Booking, BookingStatus } from "./types";
import { BookingStatusBadge } from "./BookingStatusBadge";
import { BookingReminderBadge } from "./BookingReminderBadge";
import { BOOKING_STATUS_LABEL } from "./labels";

interface BookingTableProps {
  bookings: Booking[];
  onUpdateStatus: (id: string, status: BookingStatus) => Promise<void>;
  onRowClick: (booking: Booking) => void;
}

const STATUSES: BookingStatus[] = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "NO_SHOW",
  "CANCELLED",
];

const selectTheme: Record<BookingStatus, string> = {
  CONFIRMED: "border-emerald-500/30 bg-emerald-500/5 text-emerald-600",
  PENDING: "border-amber-500/30 bg-amber-500/5 text-amber-600",
  COMPLETED: "border-primary/30 bg-primary/5 text-primary",
  CANCELLED: "border-destructive/30 bg-destructive/5 text-destructive",
  NO_SHOW: "border-orange-500/30 bg-orange-500/5 text-orange-600",
};

export default function BookingTable({
  bookings,
  onUpdateStatus,
  onRowClick,
}: BookingTableProps) {
  return (
    <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 pb-24">
      {bookings.map((booking: Booking, i: number) => {
        const price = (booking.item?.price ?? 0).toLocaleString();
        const serviceName = booking.item?.name || "General appointment";
        const clientName = booking.user?.firstName
          ? `${booking.user.firstName} ${booking.user.lastName || ""}`.trim()
          : "Customer";
        const when = booking.startTime
          ? new Date(booking.startTime).toLocaleString("en-NG", {
              weekday: "short",
              day: "numeric",
              month: "short",
              hour: "numeric",
              minute: "2-digit",
            })
          : "Time not set";

        return (
          <li
            key={booking.id}
            className="fp-reveal rounded-3xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
            style={{ ["--i" as string]: Math.min(i, 8) }}
          >
            <button
              type="button"
              onClick={() => onRowClick(booking)}
              className="block w-full text-left cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-foreground">
                    {clientName}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    {serviceName}
                  </p>
                </div>
                <p className="shrink-0 text-base font-black text-primary">
                  ₦{price}
                </p>
              </div>

              <div className="mt-3 flex items-center gap-2 text-sm text-foreground">
                <CalendarClock className="size-4 shrink-0 text-primary" />
                <span suppressHydrationWarning>{when}</span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <BookingStatusBadge status={booking.status} />
                <BookingReminderBadge isReminderSent={booking.isReminderSent} />
              </div>
            </button>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
              <label
                htmlFor={`status-${booking.id}`}
                className="text-xs font-semibold text-muted-foreground"
              >
                Change status
              </label>
              <div className="relative">
                <select
                  id={`status-${booking.id}`}
                  value={booking.status}
                  onChange={(e) =>
                    void onUpdateStatus(
                      booking.id,
                      e.target.value as BookingStatus,
                    )
                  }
                  className={`h-9 cursor-pointer appearance-none rounded-full border pl-3.5 pr-8 text-xs font-bold outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${selectTheme[booking.status]}`}
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {BOOKING_STATUS_LABEL[st]}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2" />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
