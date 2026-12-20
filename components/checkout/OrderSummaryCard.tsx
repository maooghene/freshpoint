"use client";
import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
interface OrderSummaryCardProps {
  currency: string;
  cartSubtotal: number;
  isDelivery: boolean;
  deliveryFee: number;
  absoluteFinalTotal: number;
  canPay: boolean;
  calculatingFee: boolean;
  outsideDeliveryZone: boolean;
  payButton: ReactNode;
}
export function OrderSummaryCard({
  currency,
  cartSubtotal,
  isDelivery,
  deliveryFee,
  absoluteFinalTotal,
  canPay,
  calculatingFee,
  outsideDeliveryZone,
  payButton,
}: OrderSummaryCardProps) {
  function getDisabledMessage(): string {
    if (calculatingFee) return "Working out delivery fee...";
    if (outsideDeliveryZone) return "Too far for delivery. Choose pick up.";
    return "Add your delivery address to pay";
  }

  return (
    <div className="rounded-3xl border border-border bg-card p-5 space-y-4 shadow-sm">
      <div className="space-y-2 text-sm font-medium text-muted-foreground pb-3 border-b border-dashed border-border">
        <div className="flex justify-between items-center">
          <span>Items</span>
          <span className="text-foreground font-bold">
            {currency}
            {Number(cartSubtotal).toLocaleString()}
          </span>
        </div>
        {isDelivery && (
          <div className="flex justify-between items-center">
            <span>Delivery fee</span>
            <span className="text-primary font-bold">
              {currency}
              {Number(deliveryFee).toLocaleString()}
            </span>
          </div>
        )}
      </div>
      <div className="flex justify-between items-center text-sm">
        <span className="font-bold text-muted-foreground">
          Total to pay
        </span>
        <span className="font-black text-xl text-primary">
          {currency}
          {Number(absoluteFinalTotal).toLocaleString()}
        </span>
      </div>
      {!canPay ? (
        <Button
          disabled
          className="h-12 w-full rounded-full text-sm font-semibold opacity-60 bg-muted text-muted-foreground"
        >
          {getDisabledMessage()}
        </Button>
      ) : (
        payButton
      )}
    </div>
  );
}
