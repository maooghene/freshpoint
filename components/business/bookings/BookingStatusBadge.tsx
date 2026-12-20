"use client";

import * as React from "react";
import { BookingStatus } from "./types";
import { BOOKING_STATUS_LABEL } from "./labels";

interface StatusBadgeProps {
  status: BookingStatus;
}

export function BookingStatusBadge({ status }: StatusBadgeProps) {
  const themes = {
    CONFIRMED: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    PENDING: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    COMPLETED: "bg-primary/10 text-primary",
    CANCELLED: "bg-destructive/10 text-destructive",
    NO_SHOW: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  };

  const activeTheme = themes[status] || themes.PENDING;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-bold px-2.5 py-1 rounded-full ${activeTheme}`}
    >
      <span className="size-1.5 rounded-full bg-current shrink-0" />
      <span>{BOOKING_STATUS_LABEL[status] ?? status}</span>
    </span>
  );
}
