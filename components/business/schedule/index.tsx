"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { ScheduleItem, DAYS } from "./types";
import ScheduleRow from "./ScheduleRow";

interface BusinessScheduleProps {
  businessSlug: string;
}

export default function BusinessSchedule({
  businessSlug,
}: BusinessScheduleProps) {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [schedule, setSchedule] = useState<ScheduleItem[]>(() =>
    DAYS.map((d) => ({
      day: d,
      openTime: "08:00",
      closeTime: "20:00",
      isClosed: false,
    })),
  );

  // 1️⃣ Fix: Abstracting request logic out into a unified handler to prevent rendering lag crashes
  const fetchScheduleData = useCallback(
    async (slug: string, isMounted: boolean) => {
      try {
        // 2️⃣ Fix: Aligned URL path with your true plural backend folder structure: '/api/businesses/schedule'
        const res = await fetch(`/api/businesses/schedule?slug=${slug}`);

        if (!res.ok) {
          throw new Error("Failed to load operational hours");
        }

        const data = await res.json();

        if (isMounted && Array.isArray(data) && data.length > 0) {
          setSchedule(data);
        }
      } catch (err) {
        console.error("Schedule fetch error:", err);
      } finally {
        if (isMounted) setFetching(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!businessSlug) return;
    let isMounted = true;

    // Defer the execution to safely break out of any synchronous state cascade loops
    const timer = setTimeout(() => {
      fetchScheduleData(businessSlug, isMounted);
    }, 0);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [businessSlug, fetchScheduleData]);

  const updateItem = useCallback(
    (index: number, field: keyof ScheduleItem, value: string | boolean) => {
      setSchedule((prev) =>
        prev.map((item, i) =>
          i === index ? { ...item, [field]: value } : item,
        ),
      );
    },
    [],
  );

  const saveSchedule = async () => {
    try {
      setLoading(true);

      // 3️⃣ Fix: Swapped out legacy Axios header tokens for browser native request configurations matching your backend structure
      const res = await fetch("/api/businesses/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schedule,
          businessSlug,
        }),
      });

      if (!res.ok) {
        const errPayload = await res.json();
        throw new Error(
          errPayload.error || "Failed to update schedule metrics",
        );
      }

      toast.success("Your hours are saved");
    } catch (err) {
      console.error("Save schedule error:", err);
      toast.error("We could not save your hours");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-primary w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 pb-28">
      <div className="fp-rise flex flex-col gap-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Opening{" "}
          <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
            hours
          </span>
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Choose the days you open and your times. Customers can only book
          when you are open.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {schedule.map((item, index) => (
          <ScheduleRow
            key={item.day}
            item={item}
            index={index}
            onUpdate={updateItem}
          />
        ))}
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Customers see these hours on your shop page.
        </p>
        <Button
          onClick={saveSchedule}
          disabled={loading}
          className="fp-press h-12 w-full cursor-pointer rounded-full px-10 text-base font-bold shadow-md shadow-primary/20 sm:w-auto"
        >
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            "Save hours"
          )}
        </Button>
      </div>
    </div>
  );
}
