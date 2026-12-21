"use client";

import * as React from "react";
import { ShoppingBag, Loader2 } from "lucide-react";
import { toast } from "@/lib/toast";
import { ClientOrderDataShape } from "./StaffDashboardClient";

interface OrdersListProps {
  orders: ClientOrderDataShape[];
  search: string;
}

export function SharedStoreOrdersList({ orders, search }: OrdersListProps) {
  const [updatingId, setUpdatingId] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    const query = search.toLowerCase().trim();
    if (!query) return orders;

    return orders.filter((o) => {
      const fullName =
        `${o.user?.firstName || ""} ${o.user?.lastName || ""}`.toLowerCase();
      const matchId = o.id.toLowerCase();
      return fullName.includes(query) || matchId.includes(query);
    });
  }, [orders, search]);

  const handleOrderStatusTransition = async (
    orderId: string,
    targetStatus: string,
  ) => {
    setUpdatingId(orderId);
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: targetStatus }),
      });

      const data = await response.json();
      if (!response.ok || data.error) {
        toast.error(data.error || "We could not update this order.");
        return;
      }

      toast.success("Order updated.");
      window.location.reload();
    } catch (err: unknown) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (filtered.length === 0) {
    return (
      <div className="fp-pop flex flex-col items-center justify-center border border-dashed border-primary/20 rounded-3xl p-12 text-center bg-primary/5">
        <ShoppingBag className="h-8 w-8 text-muted-foreground/60 mb-3" />
        <p className="text-sm font-bold text-foreground">
          {"No orders found."}
        </p>
      </div>
    );
  }

  return (
    <ul className="grid w-full min-w-0 grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
      {filtered.map((order, i) => {
        const isUpdating = updatingId === order.id;
        const name =
          `${order.user?.firstName ?? ""} ${order.user?.lastName ?? ""}`.trim() ||
          "Customer";

        return (
          <li
            key={order.id}
            className="fp-reveal min-w-0 rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5"
            style={{ ["--i" as string]: Math.min(i, 8) }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-base font-bold text-foreground">
                  {name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {`FP-${order.id.slice(-6).toUpperCase()}`}
                </p>
              </div>
              <p className="shrink-0 text-base font-black text-primary">
                {"₦"}
                {(order.totalAmount || 0).toLocaleString()}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3">
              <span className="text-xs font-semibold text-muted-foreground">
                Status
              </span>
              {isUpdating ? (
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
              ) : (
                <select
                  value={order.status}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                    handleOrderStatusTransition(order.id, e.target.value)
                  }
                  aria-label="Change order status"
                  className={`h-11 cursor-pointer rounded-full border bg-background px-4 text-base font-semibold outline-none sm:text-sm ${
                    order.status === "DELIVERED"
                      ? "border-primary/20 bg-primary/10 text-primary"
                      : order.status === "PROCESSING"
                        ? "border-border bg-foreground/5 text-foreground"
                        : "border-border bg-muted text-muted-foreground"
                  }`}
                >
                  <option value="PENDING">{"New"}</option>
                  <option value="PROCESSING">{"Preparing"}</option>
                  <option value="DELIVERED">{"Delivered"}</option>
                  <option value="CANCELLED">{"Cancelled"}</option>
                </select>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
