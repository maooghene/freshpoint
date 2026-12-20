"use client";

import { PriceTag } from "@/components/PriceTag";
import { toast } from "@/lib/toast";
import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ClockIcon,
  MapPinIcon,
  Calendar,
  Info,
  ConciergeBell,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { useBookingState } from "@/hooks/useBookingState";
import { BookingSlotsGrid } from "@/components/BookingSlotsGrid";
import { SpecialistSidebar } from "@/components/SpecialistSidebar";
import { ImageWithFallback } from "@/components/ImageWithFallback";

interface StaffScheduleDetails {
  day: string;
  isOff: boolean;
}

interface StaffMemberDetails {
  id: string;
  name: string;
  schedules?: StaffScheduleDetails[];
}

interface ItemDetails {
  id: string;
  name: string;
  description: string | null;
  price: number;
  originalPrice?: number | null;
  duration: number | null;
  image: string | null;
  type: string;
  business: {
    id: string;
    slug: string;
    name: string;
    address: string;
    staff: StaffMemberDetails[];
  };
}

// Display-only: "14:30" -> "2:30 PM". Does not affect the value sent to checkout.
function formatSlotForDisplay(time24: string): string {
  const [hourStr, minute] = time24.split(":");
  const hour = Number(hourStr);
  const ampm = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minute} ${ampm}`;
}

export default function BookingWizardClient({ item }: { item: ItemDetails }) {
  const router = useRouter();
  const {
    selectedDate,
    setSelectedDate,
    selectedSlot,
    setSelectedSlot,
    selectedStaff,
    setSelectedStaff,
    calculatedSlots,
    fetchingHours,
    evaluatedStaffRoster,
    isSelectedSpecialistOffDuty,
    todayString,
  } = useBookingState(item);

  const getReadableSelectedDate = () => {
    if (!selectedDate) return "";
    const [year, month, day] = selectedDate.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("en-NG", {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleAddToBasket = () => {
    if (!selectedDate) {
      toast.warning("Please pick a day first.");
      return;
    }

    if (isSelectedSpecialistOffDuty) {
      toast.warning(
        "This team member is not working on this day. Please choose someone else or another day.",
      );
      return;
    }

    if (!selectedSlot) {
      toast.warning("Please pick a time first.");
      return;
    }

    // selectedSlot is "HH:MM" 24-hour format — passed through as-is, untouched,
    // all the way to the server where it's converted using the business's timezone.
    const params = new URLSearchParams({
      itemId: item.id,
      businessId: item.business.id,
      date: selectedDate,
      time: encodeURIComponent(selectedSlot),
    });

    if (selectedStaff !== "any") {
      params.set("staffId", selectedStaff);
    }

    router.push(`/checkout?${params.toString()}`);
  };

  return (
    <div className="w-full space-y-6 pb-6 sm:space-y-8">
      <div className="fp-pop flex flex-col items-center gap-6 rounded-3xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:p-6">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-3xl border border-border bg-muted">
          <ImageWithFallback
            src={item.image}
            alt={item.name}
            icon={ConciergeBell}
            label="Treatment"
            sizes="96px"
          />
        </div>

        <div className="flex-1 text-center sm:text-left space-y-1.5 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-foreground text-balance">
              {item.name}
            </h1>
            <Badge
              variant="secondary"
              className="mx-auto w-fit rounded-full border-none bg-primary/10 text-xs font-bold text-primary sm:mx-0"
            >
              Service
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2 max-w-xl">
            {item.description || "Book a time that suits you."}
          </p>
          <div className="flex flex-wrap justify-center sm:justify-start gap-x-5 gap-y-1.5 pt-3 border-t border-border text-xs font-bold text-muted-foreground/80">
            <div className="flex items-center gap-1 text-foreground">
              <ConciergeBell size={14} className="text-primary" />
              <span>{item.business.name}</span>
            </div>
            {item.duration && (
              <div className="flex items-center gap-1">
                <ClockIcon size={14} className="text-primary" />
                <span>{item.duration} mins</span>
              </div>
            )}
            <div className="flex items-center gap-1">
              <MapPinIcon size={14} className="text-primary" />
              <span className="truncate max-w-[180px]">
                {item.business.address}
              </span>
            </div>
          </div>
        </div>

        <div className="text-center sm:text-right border-t sm:border-t-0 sm:border-l border-border pt-4 sm:pt-0 sm:pl-6 shrink-0 min-w-[120px]">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            Price
          </p>
          <p className="text-2xl font-extrabold text-primary">
            <PriceTag
              price={Number(item.price)}
              originalPrice={item.originalPrice}
            />
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-8 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6 lg:col-span-2">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-lg tracking-tight">
                Pick a day
              </h3>
              {selectedDate && (
                <span className="text-xs text-primary font-bold bg-primary/10 px-3 py-1 rounded-full animate-in fade-in">
                  {getReadableSelectedDate()}
                </span>
              )}
            </div>

            <div className="relative flex w-full max-w-sm items-center rounded-full border border-border bg-background px-4 py-3 transition-all focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
              <Calendar className="text-muted-foreground size-5 mr-3 shrink-0" />
              <input
                type="date"
                value={selectedDate}
                min={todayString}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedSlot("");
                }}
                className="w-full cursor-pointer bg-transparent text-base font-semibold text-foreground outline-none sm:text-sm"
              />
            </div>
          </div>

          <BookingSlotsGrid
            fetchingHours={fetchingHours}
            isSelectedSpecialistOffDuty={isSelectedSpecialistOffDuty}
            calculatedSlots={calculatedSlots}
            selectedSlot={selectedSlot}
            setSelectedSlot={setSelectedSlot}
          />
        </div>

        <div className="space-y-6">
          <SpecialistSidebar
            selectedStaff={selectedStaff}
            setSelectedStaff={setSelectedStaff}
            setSelectedSlot={setSelectedSlot}
            evaluatedStaffRoster={evaluatedStaffRoster}
          />

          <div className="space-y-4 rounded-3xl border border-border bg-card p-5 shadow-sm">
            {isSelectedSpecialistOffDuty && (
              <div className="flex gap-2 text-xs text-destructive bg-destructive/5 p-3 rounded-xl border border-destructive/20 items-start">
                <Info size={16} className="shrink-0 mt-0.5" />
                <p className="font-medium leading-relaxed">
                  This team member is not working on this day. Please choose
                  someone else or another day.
                </p>
              </div>
            )}

            <div className="flex gap-2 text-xs text-muted-foreground bg-muted/60 p-3 rounded-xl border border-border/50 items-start">
              <Info size={16} className="text-primary shrink-0 mt-0.5" />
              <p className="font-medium leading-relaxed">
                {selectedSlot && !isSelectedSpecialistOffDuty
                  ? `${getReadableSelectedDate()} at ${formatSlotForDisplay(selectedSlot)}. Tap the button to go to checkout.`
                  : "Pick a day and a time to continue."}
              </p>
            </div>

            <Button
              onClick={handleAddToBasket}
              disabled={!selectedSlot || isSelectedSpecialistOffDuty}
              className="fp-press h-12 w-full cursor-pointer rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Continue to checkout
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
