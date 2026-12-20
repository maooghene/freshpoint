"use client";

import * as React from "react";
import { PaystackButton } from "react-paystack";

interface PaystackMetadata {
  itemId?: string;
  dateTime?: string;
  businessId?: string | null;
  userId?: string | null;
  [key: string]: unknown;
}

interface PaystackSuccessResponse {
  reference: string;
  trans: string;
  status: string;
  message: string;
}

interface CheckoutStatus {
  blocked?: boolean;
  message?: string;
  split?: { subaccount: string; commissionRate: number };
}

interface PaystackButtonProps {
  amount: number;
  email: string;
  name?: string;
  onSuccess: (reference: string) => void;
  onClose?: () => void;
  metadata?: PaystackMetadata;
}

export default function PaystackBtn({
  amount,
  email,
  name = "Customer",
  onSuccess,
  onClose,
  metadata = {},
}: PaystackButtonProps) {
  const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY!;

  // Ask the server whether this customer may pay right now (maintenance mode
  // or the daily booking limit) before showing the Pay button, so nobody is
  // charged for something that would be rejected. The confirm routes check the
  // same rules again as a backstop.
  const kind = metadata.orderType === "PRODUCT" ? "order" : "booking";
  const [blockedMessage, setBlockedMessage] = React.useState<string | null>(
    null,
  );
  // The Pay button waits for this check, so a payment can never start without
  // knowing which business account receives it.
  const [status, setStatus] = React.useState<CheckoutStatus | null>(null);
  const [failed, setFailed] = React.useState(false);
  const businessId = metadata.businessId ?? "";
  React.useEffect(() => {
    let alive = true;
    setStatus(null);
    setFailed(false);
    const query = new URLSearchParams({ kind, businessId });
    fetch(`/api/platform/checkout-status?${query}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: CheckoutStatus) => {
        if (!alive) return;
        setStatus(data);
        setBlockedMessage(data.blocked ? (data.message ?? "") : null);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [kind, businessId]);

  // With no commission the business pays Paystack's fee. With commission,
  // the platform takes its cut and pays the fee out of it.
  const split = status?.split;
  const splitProps = !split
    ? {}
    : split.commissionRate > 0
      ? {
          subaccount: split.subaccount,
          bearer: "account" as const,
          transaction_charge: Math.round(amount * split.commissionRate) * 100,
        }
      : { subaccount: split.subaccount, bearer: "subaccount" as const };

  const componentProps = {
    ...splitProps,
    publicKey,
    email,
    amount: amount * 100,
    metadata: {
      ...metadata,
      custom_fields: [
        {
          display_name: "Customer Name",
          variable_name: "customer_name",
          value: name,
        },
      ],
    },
    text: "Pay Now",
    onSuccess: (response: PaystackSuccessResponse) => {
      console.log("PAYSTACK SDK onSuccess FIRED:", response);
      onSuccess(response.reference);
    },
    onClose: () => {
      console.log("PAYSTACK SDK onClose FIRED");
      onClose?.();
    },
  };

  console.log("PAYSTACK BUTTON PROPS:", {
    publicKey,
    email,
    amount: componentProps.amount,
    metadata: componentProps.metadata,
  });

  if (blockedMessage) {
    return (
      <div className="w-full rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-center text-sm font-semibold text-amber-700 dark:text-amber-400">
        {blockedMessage}
      </div>
    );
  }

  if (!status) {
    return (
      <p className="w-full py-4 text-center text-sm font-semibold text-muted-foreground">
        {failed ? "Could not load payment. Please refresh the page." : "Preparing payment..."}
      </p>
    );
  }

  return (
    <PaystackButton
      {...componentProps}
      className="fp-press h-12 w-full cursor-pointer rounded-full bg-primary text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
    />
  );
}
