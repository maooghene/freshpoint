"use client";

import * as React from "react";
import { Calendar, ShoppingBag } from "lucide-react";

interface ActivityItem {
  id: string;
  type: "BOOKING" | "ORDER";
  customerName: string;
  customerEmail: string;
  status: string;
  amount: number;
  createdAt: Date;
}

interface RecentActivityFeedProps {
  activities: ActivityItem[];
}

export default function RecentActivityFeed({
  activities,
}: RecentActivityFeedProps) {
  // Status highlight tint resolver
  const getBadgeStyles = (type: "BOOKING" | "ORDER", status: string) => {
    const norm = status.trim().toUpperCase();
    if (norm === "COMPLETED" || norm === "DELIVERED") {
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
    }
    if (norm === "CANCELLED" || norm === "REJECTED") {
      return "border-destructive/20 bg-destructive/10 text-destructive";
    }
    return "border-primary/20 bg-primary/10 text-primary";
  };

  return (
    <section className="flex w-full min-w-0 flex-col gap-4 rounded-3xl border border-border bg-card p-5 text-foreground shadow-sm sm:p-6">
      <div>
        <h2 className="text-lg font-extrabold tracking-tight">
          Latest activity
        </h2>
        <p className="text-sm text-muted-foreground">
          The newest bookings and orders from your customers.
        </p>
      </div>

      {activities.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border py-10 text-center text-sm font-medium text-muted-foreground">
          Nothing yet. New bookings and orders will show here.
        </p>
      ) : (
        <ul className="divide-y divide-border/60">
          {activities.map((act) => (
            <li
              key={`${act.type}-${act.id}`}
              className="flex items-center gap-3 py-3.5 first:pt-0 last:pb-0"
            >
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-2xl ${
                  act.type === "BOOKING"
                    ? "bg-primary/10 text-primary"
                    : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {act.type === "BOOKING" ? (
                  <Calendar className="size-4" aria-hidden />
                ) : (
                  <ShoppingBag className="size-4" aria-hidden />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{act.customerName}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {act.type === "BOOKING" ? "Booking" : "Order"} ·{" "}
                  <span suppressHydrationWarning>
                    {new Date(act.createdAt).toLocaleDateString("en-NG", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="text-sm font-extrabold">
                  ₦{act.amount.toLocaleString()}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-xs font-bold capitalize ${getBadgeStyles(act.type, act.status)}`}
                >
                  {act.status.toLowerCase().replace(/_/g, " ")}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
