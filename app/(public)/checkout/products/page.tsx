// app/(public)/checkout/products/page.tsx
"use client";

import { PaymentPolicyNotice } from "@/components/checkout/PaymentPolicyNotice";
import { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, useUser } from "@clerk/nextjs";
import { useAppSelector, useAppDispatch } from "@/lib/store";
import {
  clearCart,
  refreshCartPrices,
  CartItem,
} from "@/lib/features/cartSlice";
import { toast } from "@/lib/toast";
import { Loader2, AlertTriangleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import dynamic from "next/dynamic";
import { useDeliveryFeeCalculation } from "@/hooks/useDeliveryFeeCalculation";
import { DeliveryMethodToggle } from "@/components/checkout/DeliveryMethodToggle";
import { DeliveryAddressField } from "@/components/checkout/DeliveryAddressField";
import { OrderSummaryCard } from "@/components/checkout/OrderSummaryCard";
import {
  LoadingState,
  PageContainer,
  PageHeader,
  PageShell,
} from "@/components/shell/page";
import { BackButton } from "@/components/shell/BackButton";

// Modular sub-components
import { CheckoutStockAlert } from "@/components/checkout/CheckoutStockAlert";
import { CheckoutContactField } from "@/components/checkout/CheckoutContactField";
import { CheckoutEmptyState } from "@/components/checkout/CheckoutEmptyState";
import { isValidNigerianPhone } from "@/components/checkout/CheckoutContactField";

const PaystackButton = dynamic(() => import("@/components/PaystackButton"), {
  ssr: false,
});

interface StockIssue {
  itemId: string;
  name: string;
  cartQty: number;
  available: number;
  exists: boolean;
}

type StockCheckStatus = "checking" | "ok" | "issues" | "error";

export default function ProductCheckoutPage() {
  return (
    <Suspense fallback={<LoadingState text="Loading checkout..." />}>
      <ProductCheckoutContent />
    </Suspense>
  );
}

function ProductCheckoutContent() {
  const router = useRouter();
  const { userId } = useAuth();
  const { user } = useUser();
  const dispatch = useAppDispatch();

  const {
    items,
    totalAmount: cartSubtotal,
    businessId,
  } = useAppSelector((state) => state.cart);

  const [isDelivery, setIsDelivery] = useState<boolean>(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [address, setAddress] = useState<string>("");
  const [customerPhone, setCustomerPhone] = useState<string>("");

  const [stockCheckStatus, setStockCheckStatus] =
    useState<StockCheckStatus>("checking");
  const [stockIssues, setStockIssues] = useState<StockIssue[]>([]);

  const {
    deliveryFee,
    estimatedDistance,
    calculatingFee,
    fallbackMessage,
    coordinates,
    outsideDeliveryZone,
  } = useDeliveryFeeCalculation(businessId ?? "", isDelivery, address || "");

  const currency = "₦";

  // Single mount effect: runs stock evaluation and historical profile pre-filling concurrently
  useEffect(() => {
    if (items.length === 0) return;
    let cancelled = false;

    async function checkStockAndProfile() {
      setStockCheckStatus("checking");
      const ids = Array.from(new Set(items.map((i: CartItem) => i.itemId)));

      try {
        // Run lookups in parallel to minimize load times
        const [stockRes, profileRes] = await Promise.all([
          fetch(
            `/api/items/stock-check?ids=${ids.map(encodeURIComponent).join(",")}`,
          ),
          fetch("/api/users/profile-phone"),
        ]);

        if (!stockRes.ok) throw new Error("Stock check request failed");

        // Set phone string directly if a previous record matches
        if (profileRes.ok) {
          const profileData = await profileRes.json();
          if (profileData.phone && !cancelled) {
            setCustomerPhone(profileData.phone);
          }
        }

        const data: {
          items: {
            itemId: string;
            stock: number;
            exists: boolean;
            price: number | null;
          }[];
        } = await stockRes.json();
        const stockByItemId = new Map(
          data.items.map((entry) => [entry.itemId, entry]),
        );

        // A sale may have started or ended since these items were added.
        const priceUpdates = (items as CartItem[])
          .map((cartItem) => ({
            itemId: cartItem.itemId,
            current: stockByItemId.get(cartItem.itemId)?.price ?? null,
            old: cartItem.price,
            variant: cartItem.variantId,
          }))
          .filter(
            (u) =>
              !u.variant &&
              typeof u.current === "number" &&
              Math.abs(u.current - u.old) > 0.009,
          );
        if (priceUpdates.length > 0 && !cancelled) {
          dispatch(
            refreshCartPrices(
              priceUpdates.map((u) => ({
                itemId: u.itemId,
                price: u.current as number,
              })),
            ),
          );
          toast.info("Some prices changed, so we updated your total.");
          return; // the cart change re-runs this check with fresh prices
        }

        const issues: StockIssue[] = [];
        for (const cartItem of items as CartItem[]) {
          const current = stockByItemId.get(cartItem.itemId);
          const available = current ? current.stock : 0;
          const exists = current ? current.exists : false;

          if (!exists || available < cartItem.quantity) {
            issues.push({
              itemId: cartItem.itemId,
              name: cartItem.name,
              cartQty: cartItem.quantity,
              available,
              exists,
            });
          }
        }

        if (cancelled) return;
        setStockIssues(issues);
        setStockCheckStatus(issues.length > 0 ? "issues" : "ok");
      } catch (error) {
        console.error("CHECKOUT_INITIALIZATION_ERROR:", error);
        if (!cancelled) setStockCheckStatus("error");
      }
    }

    checkStockAndProfile();
    return () => {
      cancelled = true;
    };
  }, [items]);

  if (items.length === 0) {
    return <CheckoutEmptyState />;
  }

  const absoluteFinalTotal = cartSubtotal + deliveryFee;
  const isFormValid =
    (!isDelivery ||
      (coordinates !== null && !calculatingFee && !outsideDeliveryZone)) &&
    isValidNigerianPhone(customerPhone);

  const handleSuccess = async (reference: any) => {
    try {
      const res = await fetch("/api/orders/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference,
          businessId,
          totalAmount: absoluteFinalTotal,
          isDelivery,
          deliveryAddress: isDelivery ? address.trim() : null,
          deliveryLatitude: isDelivery ? (coordinates?.latitude ?? null) : null,
          deliveryLongitude: isDelivery
            ? (coordinates?.longitude ?? null)
            : null,
          deliveryFee,
          customerPhone: customerPhone.trim(),
          items: items.map((i: CartItem) => ({
            itemId: i.itemId,
            quantity: i.quantity,
            price: i.price,
          })),
        }),
      });

      if (res.ok) {
        dispatch(clearCart());
        router.push(
          `/orders/success?reference=${encodeURIComponent(reference)}`,
        );
        dispatch(clearCart());
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(
          `${data.error || "Your order could not be confirmed."} Payment reference: ${reference}`,
          { duration: 0 },
        );
      }
    } catch (err) {
      console.error("ORDER_CONFIRMATION_FALLBACK_CATCH:", err);
      toast.error(
        `We could not confirm your order. Please contact support with this payment reference: ${reference}`,
        { duration: 0 },
      );
    }
  };

  function renderPayButton() {
    if (stockCheckStatus === "checking") {
      return (
        <Button
          disabled
          className="h-12 w-full rounded-full text-sm font-semibold opacity-60 flex items-center justify-center gap-2 bg-muted text-muted-foreground"
        >
          <Loader2 className="animate-spin h-4 w-4" />
          Checking stock...
        </Button>
      );
    }

    if (stockCheckStatus === "error") {
      return (
        <Button
          variant="destructive"
          onClick={() => {
            setStockCheckStatus("checking");
            router.refresh();
          }}
          className="h-12 w-full rounded-full text-sm font-semibold flex items-center justify-center gap-2"
        >
          <AlertTriangleIcon className="h-4 w-4" />
          We could not check stock. Tap to try again
        </Button>
      );
    }

    if (stockCheckStatus === "issues") {
      return <CheckoutStockAlert issues={stockIssues} />;
    }

    return (
      <div className="space-y-3">
        <PaymentPolicyNotice
          kind="order"
          accepted={termsAccepted}
          onChange={setTermsAccepted}
        />
        {termsAccepted ? (
          <PaystackButton
            amount={absoluteFinalTotal}
            email={
              user?.emailAddresses?.[0]?.emailAddress || "customer@example.com"
            }
            name={user?.fullName || "Customer"}
            metadata={{
              userId,
              businessId: businessId ?? "",
              orderType: "PRODUCT",
            }}
            onSuccess={handleSuccess}
            onClose={() => {}}
          />
        ) : (
          <Button
            disabled
            className="h-12 w-full rounded-full font-semibold bg-muted text-muted-foreground opacity-60 cursor-not-allowed select-none"
          >
            Tick the box above to pay
          </Button>
        )}
      </div>
    );
  }

  return (
    <PageShell>
      <PageContainer narrow className="max-w-lg space-y-6">
        <div>
          <BackButton fallbackHref="/cart">Back to cart</BackButton>
          <PageHeader
            eyebrow="Checkout"
            title="Check and pay"
            description="Choose how you want to get your order, then pay safely online."
          />
        </div>

        <DeliveryMethodToggle
          isDelivery={isDelivery}
          onChange={(val) => setIsDelivery(val)}
        />

        {isDelivery && (
          <DeliveryAddressField
            address={address}
            onChange={setAddress}
            calculatingFee={calculatingFee}
            estimatedDistance={estimatedDistance}
            fallbackMessage={fallbackMessage}
            outsideDeliveryZone={outsideDeliveryZone}
          />
        )}

        <CheckoutContactField
          value={customerPhone}
          onChange={setCustomerPhone}
          variant="order"
        />
        <OrderSummaryCard
          currency={currency}
          cartSubtotal={cartSubtotal}
          isDelivery={isDelivery}
          deliveryFee={deliveryFee}
          absoluteFinalTotal={absoluteFinalTotal}
          canPay={isFormValid}
          calculatingFee={calculatingFee}
          outsideDeliveryZone={outsideDeliveryZone}
          payButton={renderPayButton()}
        />
      </PageContainer>
    </PageShell>
  );
}
