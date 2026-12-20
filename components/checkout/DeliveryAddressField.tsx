"use client";
import { Loader2, MapPin, AlertCircle, XCircle } from "lucide-react";

interface DeliveryAddressFieldProps {
  address: string;
  onChange: (address: string) => void;
  calculatingFee: boolean;
  estimatedDistance: number;
  fallbackMessage: string | null;
  outsideDeliveryZone: boolean;
}

export function DeliveryAddressField({
  address,
  onChange,
  calculatingFee,
  estimatedDistance,
  fallbackMessage,
  outsideDeliveryZone,
}: DeliveryAddressFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor="delivery-address" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
        Delivery address
      </label>
      <input
        id="delivery-address"
        type="text"
        value={address}
        onChange={(e) => onChange(e.target.value)}
        placeholder="House number, street and area"
        className="h-11 w-full rounded-xl border border-border bg-card px-4 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 sm:text-sm"
      />
      {calculatingFee && (
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Loader2 className="animate-spin w-3 h-3 text-primary" /> Working out
          the delivery fee...
        </p>
      )}
      {estimatedDistance > 0 && !calculatingFee && !outsideDeliveryZone && (
        <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
          <MapPin className="w-3 h-3" /> About {estimatedDistance} km from the
          shop.
        </p>
      )}
      {fallbackMessage && !calculatingFee && (
        <p
          className={`text-xs font-medium flex items-center gap-1 ${
            outsideDeliveryZone ? "text-destructive" : "text-amber-500"
          }`}
        >
          {outsideDeliveryZone ? (
            <XCircle className="w-3 h-3" />
          ) : (
            <AlertCircle className="w-3 h-3" />
          )}
          {fallbackMessage}
        </p>
      )}
    </div>
  );
}
