"use client";

import { Sun, Moon } from "lucide-react";
import { ScheduleItem } from "./types";

interface ScheduleRowProps {
  item: ScheduleItem;
  index: number;
  onUpdate: (
    index: number,
    field: keyof ScheduleItem,
    value: string | boolean,
  ) => void;
}

const timeClass =
  "h-11 w-full cursor-pointer rounded-2xl border border-border bg-background px-3 text-base font-semibold outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 sm:w-36 sm:text-sm";

export default function ScheduleRow({
  item,
  index,
  onUpdate,
}: ScheduleRowProps) {
  const dayName = item.day.charAt(0) + item.day.slice(1).toLowerCase();

  return (
    <div
      className={`fp-reveal rounded-3xl border p-4 transition-colors sm:p-5 ${
        item.isClosed
          ? "border-border bg-muted/30"
          : "border-border bg-card shadow-sm"
      }`}
      style={{ ["--i" as string]: index % 4 }}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-base font-extrabold text-foreground">{dayName}</p>
          <p
            className={`text-xs font-semibold ${item.isClosed ? "text-muted-foreground" : "text-emerald-600"}`}
          >
            {item.isClosed ? "Closed" : "Open"}
          </p>
        </div>

        <label className="relative inline-flex cursor-pointer select-none items-center">
          <input
            type="checkbox"
            checked={!item.isClosed}
            onChange={(e) => onUpdate(index, "isClosed", !e.target.checked)}
            className="peer sr-only"
            aria-label={`${dayName}: open or closed`}
          />
          <div className="h-7 w-12 rounded-full border border-border bg-muted transition-colors after:absolute after:left-[3px] after:top-[3px] after:size-[22px] after:rounded-full after:bg-white after:shadow after:transition-all after:content-[''] peer-checked:bg-primary peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40" />
        </label>
      </div>

      {!item.isClosed && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:max-w-md">
          <label className="flex flex-col gap-1">
            <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
              <Sun className="size-3.5 text-amber-500" aria-hidden /> Opens
            </span>
            <input
              type="time"
              value={item.openTime || ""}
              onChange={(e) => onUpdate(index, "openTime", e.target.value)}
              className={timeClass}
              step="300"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
              <Moon className="size-3.5 text-indigo-400" aria-hidden /> Closes
            </span>
            <input
              type="time"
              value={item.closeTime || ""}
              onChange={(e) => onUpdate(index, "closeTime", e.target.value)}
              className={timeClass}
              step="300"
            />
          </label>
        </div>
      )}
    </div>
  );
}
