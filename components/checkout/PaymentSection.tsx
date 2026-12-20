// components/checkout/PaymentSection.tsx
"use client";

import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Loader2, CreditCard } from "lucide-react";

const PaystackBtn = dynamic(() => import("@/components/PaystackButton"), {
  ssr: false,
  loading: () => (
    <Button
      disabled
      className="h-12 w-full rounded-full text-base font-semibold flex items-center justify-center gap-2"
    >
      <Loader2 className="animate-spin h-5 w-5" />
      Loading payment...
    </Button>
  ),
});

interface PaymentSectionProps {
  paying: boolean;
  price: number;
  email: string;
  name: string;
  metadata: {
    itemId: string;
    date: string | null;
    time: string | null;
    businessId: string | null;
    userId: string | null;
    staffId?: string;
  };
  onSuccess: (reference: string) => void;
  onClose: () => void;
}

export function PaymentSection({
  paying,
  price,
  email,
  name,
  metadata,
  onSuccess,
  onClose,
}: PaymentSectionProps) {
  return (
    <div className="relative">
      {paying ? (
        <Button
          disabled
          className="h-12 w-full rounded-full text-base font-semibold flex items-center justify-center gap-2"
        >
          <Loader2 className="animate-spin h-5 w-5" />
          Confirming your booking...
        </Button>
      ) : (
        <PaystackBtn
          amount={price}
          email={email}
          name={name}
          metadata={{
            ...metadata,
            date: metadata.date ?? undefined,
            time: metadata.time ?? undefined,
            businessId: metadata.businessId ?? undefined,
            userId: metadata.userId ?? undefined,
          }}
          onSuccess={onSuccess}
          onClose={onClose}
        />
      )}
    </div>
  );
}
