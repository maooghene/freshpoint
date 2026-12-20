// components/checkout/CheckoutContactField.tsx
"use client";

import { useState } from "react";
import { PhoneIcon, AlertCircleIcon } from "lucide-react";
import { Input } from "@/components/ui/input";

interface CheckoutContactFieldProps {
  value: string;
  onChange: (val: string) => void;
  variant: "booking" | "order";
}

// Exported so parent checkout pages can validate before allowing payment.
export function isValidNigerianPhone(raw: string): boolean {
  const digitsOnly = raw.replace(/[\s-]/g, "");

  // Local format: 0XXXXXXXXXX (exactly 11 digits, starts with 0)
  if (/^0\d{10}$/.test(digitsOnly)) {
    return true;
  }

  // International format: +234XXXXXXXXXX or 234XXXXXXXXXX (234 + 10 digits)
  if (/^(\+?234)\d{10}$/.test(digitsOnly)) {
    return true;
  }

  return false;
}

const HELPER_TEXT: Record<"booking" | "order", string> = {
  booking: "The business will use it to reach you about your booking.",
  order: "The seller or rider will use it to reach you about your order.",
};

export function CheckoutContactField({
  value,
  onChange,
  variant,
}: CheckoutContactFieldProps) {
  const [touched, setTouched] = useState(false);

  const isValid = isValidNigerianPhone(value);
  const showError = touched && value.length > 0 && !isValid;

  return (
    <div className="space-y-2 animate-in fade-in duration-200">
      <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
        <PhoneIcon className="size-3 text-primary" />
        Your phone number
      </label>
      <Input
        type="tel"
        placeholder="e.g. 08031234567 or +234..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => setTouched(true)}
        maxLength={14}
        className={`h-11 rounded-xl border-border bg-card text-base font-medium focus-visible:ring-primary sm:text-sm ${
          showError ? "border-destructive focus-visible:ring-destructive" : ""
        }`}
      />
      {showError ? (
        <p className="text-xs text-destructive font-medium pl-1 flex items-center gap-1">
          <AlertCircleIcon className="size-3" />
          Enter a Nigerian number with 11 digits, like 08031234567.
        </p>
      ) : (
        <p className="text-xs text-muted-foreground font-medium pl-1">
          {HELPER_TEXT[variant]}
        </p>
      )}
    </div>
  );
}
