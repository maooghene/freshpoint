"use client";

import * as React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  MapPin,
  Users,
  LocateFixed,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import type { RegisterState } from "./actions";
import { toast } from "@/lib/toast";

interface FormLocationCapacityFieldsProps {
  isPending: boolean;
  state: RegisterState;
}

export function FormLocationCapacityFields({
  isPending,
  state,
}: FormLocationCapacityFieldsProps): React.JSX.Element {
  const [latValue, setLatValue] = React.useState<string>("");
  const [lngValue, setLngValue] = React.useState<string>("");
  const [address, setAddress] = React.useState<string>("");
  const [locating, setLocating] = React.useState(false);
  const [locationCaptured, setLocationCaptured] = React.useState(false);
  const [locationError, setLocationError] = React.useState<string | null>(null);

  // 🚀 FIXED: This used to be a fake "simulate pin drop" that jittered a
  // small random offset around a hardcoded Lagos coordinate (6.5244,
  // 3.3792), regardless of the shop's real location. Every business
  // created through this form ended up with wrong coordinates because of
  // it. Now it captures the owner's actual GPS position via the browser —
  // the owner should tap this while physically standing at their shop.
  const handleCaptureLocation = (): void => {
    if (!("geolocation" in navigator)) {
      setLocationError("Your browser doesn't support location access.");
      return;
    }

    setLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatValue(position.coords.latitude.toFixed(6));
        setLngValue(position.coords.longitude.toFixed(6));
        setLocationCaptured(true);
        setLocating(false);
        toast.success("Location saved!");
      },
      (error) => {
        setLocating(false);
        setLocationCaptured(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError(
            "Location is blocked. Allow location in your browser settings, then try again.",
          );
        } else {
          setLocationError("We could not get your location. Please try again.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  };

  return (
    <div className="space-y-5">
      {/* Hidden coordinates inputs for the backend — empty until the owner
          actually captures a real location, so the server can tell the
          difference between "not set" and a real 0,0 or Lagos default. */}
      <input type="hidden" name="latitude" value={latValue} />
      <input type="hidden" name="longitude" value={lngValue} />

      {/* Physical Address */}
      <div className="space-y-1.5">
        <Label
          htmlFor="address"
          className="flex items-center gap-2 text-sm text-foreground font-semibold"
        >
          <MapPin className="h-4 w-4 text-muted-foreground" />
          {"Shop address"}
        </Label>
        <Input
          id="address"
          name="address"
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Example: Felele, Ibadan"
          disabled={isPending}
          required
          className="h-12 rounded-2xl px-4 text-base sm:text-sm"
        />
        {state.errors?.address && (
          <p className="text-xs font-semibold text-destructive mt-0.5">
            {state.errors.address}
          </p>
        )}
      </div>

      {/* Real GPS capture — replaces the old fake pin-drop simulator */}
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={handleCaptureLocation}
          disabled={isPending || locating}
          className="w-full flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary/15 border border-primary/20 rounded-full px-4 h-12 text-sm font-semibold text-primary transition-colors disabled:opacity-60 cursor-pointer"
        >
          {locating ? (
            <>
              <Loader2 className="animate-spin w-4 h-4" /> Finding your location...
            </>
          ) : locationCaptured ? (
            <>
              <CheckCircle2 className="w-4 h-4" /> Location saved. Tap to check again
            </>
          ) : (
            <>
              <LocateFixed className="w-4 h-4" /> Use my location
            </>
          )}
        </button>
        <p className="text-xs text-muted-foreground">
          This marks your shop on the map, so customers can find you and delivery fees are right. Tap it only when you are at your shop.
        </p>
        {locationError && (
          <p className="text-xs font-semibold text-destructive mt-0.5">
            {locationError}
          </p>
        )}
        {!locationCaptured && !locationError && (
          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
            Needed. We cannot open your shop without your location.
          </p>
        )}
      </div>

      {/* 🚀 LAYMAN-FRIENDLY WORKFORCE CAPACITY INPUT */}
      <div className="space-y-1.5 w-full sm:max-w-[75%]">
        <Label
          htmlFor="sittingCapacity"
          className="flex items-center gap-2 text-sm text-foreground font-semibold"
        >
          <Users className="h-4 w-4 text-muted-foreground" />
          {"How many customers can you serve at once?"}
        </Label>
        <Input
          id="sittingCapacity"
          name="sittingCapacity" // 👈 Keeps database compatibility perfectly safe!
          type="number"
          min="1"
          defaultValue="1"
          disabled={isPending}
          required
          className="h-12 rounded-2xl px-4 text-base sm:text-sm font-medium"
        />
        {state.errors?.sittingCapacity && (
          <p className="text-xs font-semibold text-destructive mt-0.5">
            {state.errors.sittingCapacity}
          </p>
        )}
        <p className="text-xs text-muted-foreground font-medium leading-relaxed mt-1 bg-secondary/20 p-3 rounded-2xl border border-border/40 whitespace-normal break-words">
          {
            "Example: if you have 4 barbers and 4 chairs, type 4. This stops too many people booking the same time."
          }
        </p>
      </div>
    </div>
  );
}
