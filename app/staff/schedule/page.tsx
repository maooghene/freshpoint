import { PageHeading } from "@/components/business/PageHeading";
import * as React from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { CalendarClock, ShieldCheck, Clock, Moon } from "lucide-react";

export default async function StaffSchedulePage() {
  const { userId: clerkId } = await auth();
  if (!clerkId) notFound();

  const userProfile = await prisma.user.findUnique({
    where: { clerkId },
    include: { staffProfile: true },
  });

  if (!userProfile?.staffProfile || !userProfile.staffProfile.isActive) {
    redirect("/");
  }

  const staff = userProfile.staffProfile;

  // 🎯 FIXED DATA MATCHING LAYER: Fetch all rota rows assigned to this staff member
  const rawSchedules = await prisma.staffSchedule.findMany({
    where: { staffId: staff.id },
  });

  // Chronological mapping constant used to sort database enum arrays cleanly
  const chronologicalDayMap: Record<string, number> = {
    MONDAY: 1,
    TUESDAY: 2,
    WEDNESDAY: 3,
    THURSDAY: 4,
    FRIDAY: 5,
    SATURDAY: 6,
    SUNDAY: 7,
  };

  // Sort schedules so the rota displays logically from Monday through Sunday
  const sortedSchedules = [...rawSchedules].sort((a, b) => {
    const dayA = chronologicalDayMap[String(a.day).toUpperCase()] || 99;
    const dayB = chronologicalDayMap[String(b.day).toUpperCase()] || 99;
    return dayA - dayB;
  });

  return (
    <main className="mx-auto block w-full min-w-0 max-w-3xl space-y-6 pb-12">
      <PageHeading
        plain="My"
        accent="work days"
        description="The days and hours your manager has set for you."
      />

      <div className="flex items-start gap-3 rounded-3xl border border-primary/10 bg-primary/5 p-4 text-sm text-foreground">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <p className="leading-relaxed">
          Only your manager or the shop owner can change your work days. If you
          need a change, please ask them.
        </p>
      </div>

      {/* Rota Visualization Core Layout */}
      {sortedSchedules.length === 0 ? (
        <div className="fp-pop rounded-3xl border border-dashed border-primary/20 bg-primary/5 py-14 text-center">
          <CalendarClock className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-semibold text-muted-foreground">
            {
              "No work days have been set for you yet."
            }
          </p>
        </div>
      ) : (
        <div className="space-y-3 w-full min-w-0">
          {sortedSchedules.map((rota) => {
            // 🎯 SYNCED SCHEMA MAP: Inverting your internal isOff boolean to compute user-friendly availability status text
            const isAvailable = !rota.isOff;

            return (
              <div
                key={rota.id}
                className={`fp-reveal flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-3xl min-w-0 gap-4 transition-all duration-200 ${
                  rota.isOff
                    ? "bg-muted/30 border-border/60 opacity-75"
                    : "bg-card border-border shadow-sm"
                }`}
              >
                {/* Left Block: Day Metadata and Sub-Labels */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`size-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                      rota.isOff
                        ? "bg-secondary text-muted-foreground border-border"
                        : "bg-primary/5 text-primary border-primary/10"
                    }`}
                  >
                    {rota.isOff ? (
                      <Moon className="h-4 w-4" />
                    ) : (
                      <Clock className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-extrabold text-base text-foreground truncate capitalize">
                      {/* Maps directly to your custom Day Enum property value */}
                      {String(rota.day).charAt(0) + String(rota.day).slice(1).toLowerCase()}
                    </p>
                    <p className="text-xs text-muted-foreground font-medium mt-0.5">
                      {isAvailable
                        ? "You are working"
                        : "Day off"}
                    </p>
                  </div>
                </div>

                {/* Right Block: Chronological Opening/Closing Boundary Sequences & Status Indicators */}
                <div className="flex flex-row items-center sm:justify-end gap-4 shrink-0 select-none">
                  {isAvailable && (
                    <div className="flex items-center gap-2 text-sm font-bold text-foreground bg-muted/60 px-3 py-1.5 border border-border/80 rounded-full">
                      {/* Enforces your standard boundary strings ("09:00" to "16:30") dynamically */}
                      <span>{rota.startTime || "09:00"}</span>
                      <span className="text-xs text-muted-foreground font-sans lowercase">
                        {"to"}
                      </span>
                      <span>{rota.endTime || "17:00"}</span>
                    </div>
                  )}

                  <span
                    className={`inline-flex px-3 py-1 rounded-full text-xs font-bold border ${
                      isAvailable
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-950/40"
                        : "bg-rose-500/10 text-rose-600 border-rose-500/20 dark:bg-rose-950/40"
                    }`}
                  >
                    {isAvailable ? "Working" : "Off"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
