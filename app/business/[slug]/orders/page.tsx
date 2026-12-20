// app/business/[slug]/orders/page.tsx

"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import {
  PackageIcon,
  Loader2,
  RefreshCwIcon,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { OrderStatusStats } from "@/components/business/orders/OrderStatusStats";
import { BusinessOrderCard } from "@/components/business/orders/BusinessOrderCard";

type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  item: { name: string; image: string | null; price: number };
}

interface Order {
  id: string;
  code: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  customerPhone: string | null; // Appended for emergency dispatch tracking
  isDelivery: boolean;
  deliveryAddress: string | null;
  deliveryFee: number;
  user: { firstName: string | null; lastName: string | null; email: string };
  items: OrderItem[];
}


const statusStyles: Record<OrderStatus, string> = {
  PENDING:
    "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
  PROCESSING:
    "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  SHIPPED:
    "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
  DELIVERED:
    "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  CANCELLED: "bg-red-500/10 text-red-500 border-red-500/20",
};

const statusTransitions: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: [],
};

export default function BusinessOrdersPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [fulfillmentFilter, setFulfillmentFilter] = useState<
    "all" | "delivery" | "pickup"
  >("all");

  // 🚀 FIXED RESOLUTION: Moved inner pipeline logic into the hook wrapper closure
  // to avoid cascading synchronous render traps completely
  useEffect(() => {
    if (!slug) return;

    let isMounted = true;

    async function loadStorefrontData() {
      try {
        if (isMounted) setLoading(true);

        const bizRes = await fetch(`/api/businesses/slug/${slug}`);
        if (!bizRes.ok) throw new Error("Business missing");
        const bizData = await bizRes.json();

        if (isMounted) setBusinessId(bizData.id);

        const res = await fetch(`/api/orders?businessId=${bizData.id}`);
        if (!res.ok) throw new Error("Orders mismatch");
        const data = await res.json();

        if (isMounted) {
          setOrders(data.orders || []);
        }
      } catch (err: unknown) {
        console.error("Data pipeline load exception:", err);
        if (isMounted) toast.error("Could not load your orders");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadStorefrontData();

    return () => {
      isMounted = false; // Prevents updating state on unmounted components
    };
  }, [slug]);

  // Handle manual dashboard user-triggered refreshes safely outside initial render cycles
  const handleManualRefresh = async () => {
    if (!businessId) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/orders?businessId=${businessId}`);
      if (!res.ok) throw new Error("Refresh failed");
      const d = await res.json();
      setOrders(d.orders || []);
      toast.success("Orders updated.");
    } catch {
      toast.error("Could not refresh your orders");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (
    orderId: string,
    newStatus: OrderStatus,
  ) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) throw new Error("Failed validation change");

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)),
      );
      toast.success("Order updated");
    } catch (err: unknown) {
      toast.error("Could not update this order");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="animate-spin w-7 h-7 text-primary" />
        <span className="text-sm font-medium">Loading your orders...</span>
      </div>
    );
  }

  const filteredOrders = orders.filter((o) => {
    if (fulfillmentFilter === "delivery") return o.isDelivery;
    if (fulfillmentFilter === "pickup") return !o.isDelivery;
    return true;
  });

  const filters: { key: "all" | "delivery" | "pickup"; label: string }[] = [
    { key: "all", label: "All" },
    { key: "delivery", label: "Delivery" },
    { key: "pickup", label: "Pickup" },
  ];

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto pb-24">
      <div className="flex items-start justify-between gap-4 fp-rise">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Your{" "}
            <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
              orders
            </span>
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            See what customers bought and update each order as you go.
          </p>
        </div>
        <button
          onClick={handleManualRefresh}
          className="flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 text-xs font-bold text-foreground transition-colors hover:bg-secondary"
        >
          <RefreshCwIcon className="size-3.5" /> Refresh
        </button>
      </div>

      <OrderStatusStats orders={orders} />

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-primary/20 bg-primary/5 px-6 py-16 text-center">
          <PackageIcon className="mx-auto mb-3 size-10 text-primary/50" />
          <h3 className="text-base font-bold text-foreground">No orders yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            When a customer buys a product, the order will show here.
          </p>
        </div>
      ) : (
        <>
          <div className="flex gap-2" role="tablist" aria-label="Filter orders">
            {filters.map((f) => (
              <button
                key={f.key}
                role="tab"
                aria-selected={fulfillmentFilter === f.key}
                onClick={() => setFulfillmentFilter(f.key)}
                className={`h-9 cursor-pointer rounded-full px-4 text-xs font-bold transition-colors ${
                  fulfillmentFilter === f.key
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No orders in this group.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {filteredOrders.map((order, i) => (
                <BusinessOrderCard
                  key={order.id}
                  index={i}
                  order={order}
                  statusStyles={statusStyles}
                  statusTransitions={statusTransitions}
                  updatingId={updatingId}
                  onStatusUpdate={handleStatusUpdate}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
