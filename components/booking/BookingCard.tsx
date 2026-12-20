// components/booking/BookingCard.tsx
"use client";

import React from "react";
import { Clock, Eye, MapPin, Store, Ticket, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LocalBookingTableData } from "./types";

interface BookingCardProps {
  booking: LocalBookingTableData;
  onSelect: (booking: LocalBookingTableData) => void;
}

function statusLook(status: string): { label: string; className: string } {
  const s = status.toLowerCase();
  if (s === "confirmed" || s === "completed") {
    return {
      label: s === "completed" ? "Done" : "Confirmed",
      className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    };
  }
  if (s === "cancelled" || s === "no_show") {
    return {
      label: s === "no_show" ? "Missed" : "Cancelled",
      className: "bg-red-500/10 text-red-600 dark:text-red-400",
    };
  }
  return {
    label: s.replace(/_/g, " "),
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  };
}

export function BookingCard({ booking, onSelect }: BookingCardProps) {
  const isOutCall = booking.locationType === "OUT_CALL";
  const code = booking.queueCode
    ? booking.queueCode
    : `#${booking.id.slice(-6).toUpperCase()}`;
  const first = booking.items?.[0]?.item?.name || "Service";
  const more = (booking.items?.length || 0) - 1;
  const start = new Date(booking.startTime);
  const status = statusLook(booking.status);

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/30 px-5 py-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 font-mono text-sm font-bold text-primary">
          <Ticket className="size-3.5" aria-hidden />
          {code}
        </span>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-bold ${status.className}`}
        >
          {status.label}
        </span>
      </div>

      <div className="space-y-4 p-5">
        <div className="space-y-1">
          <h3 className="text-lg font-extrabold leading-snug tracking-tight">
            {first}
            {more > 0 && (
              <span className="font-medium text-muted-foreground">
                {" "}
                and {more} more
              </span>
            )}
          </h3>
          <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Store className="size-3.5 shrink-0 text-primary" aria-hidden />
            <span className="truncate">
              {booking.business?.name || "Business"}
            </span>
          </p>
          <span className="inline-flex w-fit items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
            {isOutCall ? "They come to you" : "At the shop"}
          </span>
          {booking.business?.address && (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="size-3 shrink-0" aria-hidden />
              <span className="truncate">{booking.business.address}</span>
            </p>
          )}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-2xl bg-muted/50 px-4 py-3">
            <Clock className="size-4 shrink-0 text-primary" aria-hidden />
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                When
              </p>
              <p className="text-sm font-semibold" suppressHydrationWarning>
                {start.toLocaleDateString("en-NG", { dateStyle: "medium" })},{" "}
                {start.toLocaleTimeString("en-NG", { timeStyle: "short" })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-muted/50 px-4 py-3">
            <User className="size-4 shrink-0 text-primary" aria-hidden />
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                With
              </p>
              <p className="truncate text-sm font-semibold">
                {booking.staffName || "Anyone available"}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border/50 pt-4">
          <div>
            <p className="text-xs font-bold uppercase text-muted-foreground">
              Paid
            </p>
            <p className="text-lg font-extrabold text-primary">
              ₦{Number(booking.totalAmount || 0).toLocaleString()}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => onSelect(booking)}
            className="fp-press h-10 cursor-pointer gap-1.5 rounded-full px-4 text-sm font-semibold"
          >
            <Eye className="size-4" aria-hidden />
            See details
          </Button>
        </div>
      </div>
    </div>
  );
}
