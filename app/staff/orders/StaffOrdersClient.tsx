"use client";

import { toast } from "@/lib/toast";
import * as React from "react";
import {
  PackageSearch,
  Search,
  SlidersHorizontal,
  Loader2,
} from "lucide-react";

const STATUS_LABEL: Record<string, string> = {
  PENDING: "New",
  PROCESSING: "Preparing",
  SHIPPED: "On the way",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

interface UserPayload {
  firstName: string | null;
  lastName: string | null;
}

interface OrderShape {
  id: string;
  status: string;
  totalAmount: number | null;
  createdAt: Date;
  user: UserPayload | null;
  // Included optional parameter if your prisma model stores the receipt value directly
  receiptCode?: string | null;
}

interface StaffOrdersClientProps {
  initialOrders: OrderShape[];
}

export function StaffOrdersClient({ initialOrders }: StaffOrdersClientProps) {
  const [orders, setOrders] = React.useState<OrderShape[]>(initialOrders);
  const [search, setSearch] = React.useState<string>("");
  const [statusFilter, setStatusFilter] = React.useState<string>("ALL");
  const [updatingId, setUpdatingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error(
          "Failed to update execution phase state status context",
        );
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)),
      );
    } catch (error) {
      console.error("Order workflow transition failure node error:", error);
      toast.error(
        "We could not change this order. Please try again.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = React.useMemo(() => {
    return orders.filter((order) => {
      const matchStatus =
        statusFilter === "ALL" ||
        order.status.toUpperCase() === statusFilter.toUpperCase();

      const query = search.toLowerCase().trim();
      if (!query) return matchStatus;

      const fullName =
        `${order.user?.firstName || ""} ${order.user?.lastName || ""}`.toLowerCase();
      const matchId = order.id.toLowerCase();

      // Compute the display code context dynamically for real-time text filter match arrays
      const generatedDisplayCode =
        order.receiptCode || `FP-${order.id.slice(-6).toUpperCase()}`;
      const matchDisplayId = generatedDisplayCode.toLowerCase();

      return (
        matchStatus &&
        (fullName.includes(query) ||
          matchId.includes(query) ||
          matchDisplayId.includes(query))
      );
    });
  }, [orders, search, statusFilter]);

  return (
    <div className="space-y-6 w-full min-w-0">
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between border border-border bg-card p-3 rounded-3xl shadow-sm">
        <div className="relative flex h-12 items-center bg-background border border-border rounded-full px-4 w-full sm:flex-1 max-w-md focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
          <Search className="h-4 w-4 text-muted-foreground mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Search customers"
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setSearch(e.target.value)
            }
            className="bg-transparent text-base sm:text-sm text-foreground placeholder:text-muted-foreground outline-none w-full min-w-0"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
          <select
            value={statusFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setStatusFilter(e.target.value)
            }
            className="h-12 w-full sm:w-auto rounded-full border border-border bg-background px-4 text-base sm:text-sm font-semibold text-foreground outline-none focus:border-primary"
          >
            <option value="ALL">{"All orders"}</option>
            <option value="PENDING">{"New"}</option>
            <option value="PROCESSING">{"Preparing"}</option>
            <option value="DELIVERED">{"Delivered"}</option>
            <option value="CANCELLED">{"Cancelled"}</option>
          </select>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="fp-pop rounded-3xl border border-dashed border-primary/20 bg-primary/5 py-14 text-center">
          <PackageSearch className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-semibold text-muted-foreground">
            {
              "No orders found."
            }
          </p>
        </div>
      ) : (
        <ul className="grid w-full min-w-0 grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filteredOrders.map((order, i) => {
            const trackingCode =
              order.receiptCode || `FP-${order.id.slice(-6).toUpperCase()}`;
            const buyer = order.user?.firstName
              ? `${order.user.firstName} ${order.user.lastName || ""}`.trim()
              : "Walk-in customer";

            return (
              <li
                key={order.id}
                className="fp-reveal min-w-0 rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5"
                style={{ ["--i" as string]: Math.min(i, 8) }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-base font-bold text-foreground">
                      {buyer}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {trackingCode} ·{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-NG", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <p className="shrink-0 text-base font-black text-primary">
                    {"₦"}
                    {(order.totalAmount || 0).toLocaleString()}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold ${
                      order.status === "DELIVERED"
                        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
                        : order.status === "PROCESSING"
                          ? "border-blue-500/20 bg-blue-500/10 text-blue-600"
                          : order.status === "CANCELLED"
                            ? "border-red-500/20 bg-red-500/10 text-red-600"
                            : "border-zinc-500/20 bg-zinc-500/10 text-zinc-600"
                    }`}
                  >
                    {STATUS_LABEL[order.status] ?? order.status}
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      disabled={updatingId === order.id}
                      value={order.status}
                      onChange={(e) =>
                        handleStatusUpdate(order.id, e.target.value)
                      }
                      aria-label="Change order status"
                      className="h-11 rounded-full border border-border bg-background px-4 text-base font-semibold text-foreground outline-none disabled:opacity-50 sm:text-sm"
                    >
                      <option value="PENDING">New</option>
                      <option value="PROCESSING">Preparing</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                    {updatingId === order.id && (
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
