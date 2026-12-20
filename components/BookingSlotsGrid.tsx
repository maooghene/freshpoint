"use client";

import * as React from "react";
import { Loader2, CalendarOff, MoonIcon } from "lucide-react";

// Display only: "14:30" -> "2:30 PM". The value sent on is still "14:30".
function showTime(time24: string): string {
  const [hourStr, minute] = time24.split(":");
  const hour = Number(hourStr);
  if (!Number.isFinite(hour) || minute === undefined) return time24;
  const ampm = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minute} ${ampm}`;
}

interface BookingSlotsGridProps {
  fetchingHours: boolean;
  isSelectedSpecialistOffDuty: boolean;
  calculatedSlots: string[];
  selectedSlot: string;
  setSelectedSlot: (time: string) => void;
}

export function BookingSlotsGrid({
  fetchingHours,
  isSelectedSpecialistOffDuty,
  calculatedSlots,
  selectedSlot,
  setSelectedSlot,
}: BookingSlotsGridProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold text-lg tracking-tight text-foreground">
          Pick a time
        </h3>
        {calculatedSlots.length > 0 && !isSelectedSpecialistOffDuty && (
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-bold text-muted-foreground">
            {calculatedSlots.length} times open
          </span>
        )}
      </div>

      {fetchingHours ? (
        <div className="flex items-center gap-3 text-xs font-semibold text-muted-foreground p-5 bg-muted/30 dark:bg-muted/20 rounded-2xl border border-dashed border-border">
          <Loader2 className="animate-spin w-4 h-4 text-primary shrink-0" />
          <span>Checking open times...</span>
        </div>
      ) : isSelectedSpecialistOffDuty ? (
        /* OFF DUTY NOTICE */
        <div className="relative overflow-hidden flex flex-col items-center justify-center p-8 text-center rounded-2xl border border-orange-500/25 dark:border-orange-500/20 bg-gradient-to-b from-orange-500/8 to-orange-500/4 dark:from-orange-500/10 dark:to-orange-500/5 gap-3 animate-in fade-in">
          <div className="w-14 h-14 rounded-full bg-orange-500/10 dark:bg-orange-500/15 border border-orange-500/20 flex items-center justify-center">
            <MoonIcon className="w-6 h-6 text-orange-500 dark:text-orange-400" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-black text-foreground tracking-tight">
              Not working today
            </p>
            <p className="text-xs text-muted-foreground font-medium max-w-[240px] leading-relaxed">
              This person is not working on this day. Choose{" "}
              <strong className="text-foreground font-bold">
                Anyone available
              </strong>{" "}
              or pick another team member.
            </p>
          </div>
        </div>
      ) : calculatedSlots.length === 0 ? (
        /* CLOSED DAY NOTICE */
        <div className="relative overflow-hidden flex flex-col items-center justify-center p-8 text-center rounded-2xl border border-destructive/20 dark:border-destructive/15 bg-gradient-to-b from-destructive/5 to-transparent dark:from-destructive/8 gap-3 animate-in fade-in">
          <div className="w-14 h-14 rounded-full bg-destructive/10 dark:bg-destructive/15 border border-destructive/20 flex items-center justify-center">
            <CalendarOff className="w-6 h-6 text-destructive dark:text-red-400" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-black text-foreground tracking-tight">
              Closed on this day
            </p>
            <p className="text-xs text-muted-foreground font-medium max-w-[240px] leading-relaxed">
              This place is not open on this day. Please pick another day.
            </p>
          </div>
        </div>
      ) : (
        /* TIME SLOTS GRID */
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 animate-in fade-in duration-200">
          {calculatedSlots.map((time: string) => (
            <button
              key={time}
              type="button"
              onClick={() => setSelectedSlot(time)}
              aria-pressed={selectedSlot === time}
              className={`fp-press cursor-pointer rounded-full border p-3 text-center text-sm font-semibold transition-all ${
                selectedSlot === time
                  ? "border-primary bg-primary text-primary-foreground shadow-md"
                  : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-primary/5"
              }`}
            >
              {showTime(time)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
