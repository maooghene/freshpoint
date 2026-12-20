"use client";

import * as React from "react";
import { MailCheck, MailWarning } from "lucide-react";

interface ReminderBadgeProps {
  isReminderSent: boolean;
}

export function BookingReminderBadge({ isReminderSent }: ReminderBadgeProps) {
  if (isReminderSent) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600">
        <MailCheck className="size-3.5" />
        Reminder sent
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
      <MailWarning className="size-3.5 opacity-60" />
      Reminder not sent yet
    </span>
  );
}
