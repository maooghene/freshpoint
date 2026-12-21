"use client";

import { X, Calendar, Clock, Receipt, User } from "lucide-react";
import { Button } from "./ui/button";

interface BookingDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingData: {
    id: string;
    queueCode: string | null;
    startTime: string;
    totalAmount: number | null;
    status: string;
    isVerifiedByStaff: boolean;
    staffName: string | null;
    business: { name: string } | null;
    items: { item: { name: string } }[];
  };
}

export default function BookingDetailsModal({
  isOpen,
  onClose,
  bookingData,
}: BookingDetailsModalProps) {
  if (!isOpen) return null;

  const formattedDate = new Date(bookingData.startTime).toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      month: "short",
      day: "numeric",
    },
  );

  const formattedTime = new Date(bookingData.startTime).toLocaleTimeString(
    "en-US",
    {
      hour: "2-digit",
      minute: "2-digit",
    },
  );

  const primaryItemName = bookingData.items?.[0]?.item?.name || "Service";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Booking details"
        className="relative max-h-[92vh] w-full max-w-sm overflow-y-auto rounded-3xl border border-border bg-background p-6 shadow-2xl animate-in zoom-in-95 duration-200"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 cursor-pointer rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="size-5" />
        </button>

        <div className="text-center pb-4 border-b border-muted/60">
          <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
            {bookingData.business?.name || "Business"}
          </p>
          <h2 className="text-xl font-extrabold mt-1 tracking-tight text-foreground">
            {primaryItemName}
          </h2>
          <p className="text-xs text-muted-foreground font-medium mt-1 flex items-center justify-center gap-1">
            <User className="size-3" /> with{" "}
            {bookingData.staffName || "anyone available"}
          </p>
        </div>

        <div className="my-6 p-4 rounded-2xl bg-muted/50 border border-dashed border-border flex flex-col items-center justify-center text-center">
          <span className="text-xs font-medium text-muted-foreground mb-1">
            Show this code when you arrive. The shop will check it.
          </span>
          <h3 className="text-4xl font-extrabold tracking-wider font-mono text-primary">
            {bookingData.queueCode || "FP-TBD"}
          </h3>
        </div>

        <div className="space-y-3 text-sm border-b pb-4 mb-4">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <Calendar className="size-4" /> Date
            </span>
            <span className="font-semibold text-foreground">
              {formattedDate}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <Clock className="size-4" /> Time
            </span>
            <span className="font-semibold text-foreground">
              {formattedTime}
            </span>
          </div>
          <div className="flex items-center justify-between pt-1 text-base font-bold text-foreground">
            <span className="flex items-center gap-1.5 font-medium text-muted-foreground text-sm">
              <Receipt className="size-4" /> Paid
            </span>
            <span>₦{(bookingData.totalAmount || 0).toLocaleString()}</span>
          </div>
        </div>

        <div className="space-y-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="h-11 w-full cursor-pointer rounded-full font-semibold"
          >
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
