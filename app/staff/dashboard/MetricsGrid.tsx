"use client";

import * as React from "react";
import { CalendarRange, CheckCircle2, ClipboardList } from "lucide-react";
import {
  ClientBookingDataShape,
  ClientOrderDataShape,
} from "./StaffDashboardClient";

interface MetricsGridProps {
  bookings: ClientBookingDataShape[];
  orders: ClientOrderDataShape[];
}

export function MetricsGrid({ bookings, orders }: MetricsGridProps) {
  const activeBookings = bookings.filter(
    (b) => b.status === "CONFIRMED" || b.status === "PENDING",
  ).length;
  const completedBookings = bookings.filter(
    (b) => b.status === "COMPLETED",
  ).length;
  const processingOrders = orders.filter(
    (o) => o.status === "PROCESSING" || o.status === "PENDING",
  ).length;

  const cardConfig = [
    {
      title: "Coming up",
      value: activeBookings,
      label: "Bookings for you",
      icon: CalendarRange,
      color: "text-primary bg-primary/10 border-primary/20",
    },
    {
      title: "Done",
      value: completedBookings,
      label: "Finished bookings",
      icon: CheckCircle2,
      /* Updated to matching semantic emerald tokens for clear green validation */
      color: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: "Open orders",
      value: processingOrders,
      label: "Waiting to be handed over",
      icon: ClipboardList,
      color: "text-muted-foreground bg-muted border-border",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full min-w-0">
      {cardConfig.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="fp-rise p-5 border border-border bg-card rounded-3xl shadow-sm flex items-center justify-between min-w-0 group hover:shadow-md transition-all duration-200"
            style={{ ["--d" as string]: idx }}
          >
            <div className="space-y-1 min-w-0 flex-1">
              <p className="text-sm font-semibold text-muted-foreground">
                {card.title}
              </p>
              <h3 className="text-3xl font-black text-foreground tracking-tight tabular-nums mt-1 leading-none">
                {card.value}
              </h3>
              <p className="text-xs text-muted-foreground pt-1">
                {card.label}
              </p>
            </div>
            <div
              className={`p-3 rounded-2xl shrink-0 ${card.color} border group-hover:scale-105 transition-transform duration-200`}
            >
              <Icon className="h-5 w-5 shrink-0" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
