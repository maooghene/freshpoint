"use client";

import { Store, Truck } from "lucide-react";

interface DeliveryMethodToggleProps {
  isDelivery: boolean;
  onChange: (isDelivery: boolean) => void;
}

export function DeliveryMethodToggle({
  isDelivery,
  onChange,
}: DeliveryMethodToggleProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        onClick={() => onChange(false)}
        aria-pressed={!isDelivery}
        className={`fp-press flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border p-4 text-sm font-bold transition-all ${!isDelivery ? "border-primary bg-primary/5 text-primary shadow-sm" : "border-border bg-card text-muted-foreground hover:bg-muted/40"}`}
      >
        <Store className="size-5" aria-hidden /> I will pick up
      </button>
      <button
        type="button"
        onClick={() => onChange(true)}
        aria-pressed={isDelivery}
        className={`fp-press flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border p-4 text-sm font-bold transition-all ${isDelivery ? "border-primary bg-primary/5 text-primary shadow-sm" : "border-border bg-card text-muted-foreground hover:bg-muted/40"}`}
      >
        <Truck className="size-5" aria-hidden /> Deliver to me
      </button>
    </div>
  );
}
