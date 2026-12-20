// components/business/orders/BusinessOrderCard.tsx
"use client";

import React from "react";
import { PackageIcon, Loader2, MapPin, Truck, Store } from "lucide-react";
import { ContactActionBar } from "@/components/business/ContactActionBar";

type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "New",
  PROCESSING: "Preparing",
  SHIPPED: "On the way",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const ACTION_LABEL: Record<OrderStatus, string> = {
  PENDING: "Mark as new",
  PROCESSING: "Start preparing",
  SHIPPED: "Mark as sent out",
  DELIVERED: "Mark as delivered",
  CANCELLED: "Cancel order",
};

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  item: { name: string; image: string | null };
}

interface BusinessOrderCardProps {
  order: {
    id: string;
    code: string;
    status: OrderStatus;
    totalAmount: number;
    createdAt: string;
    customerPhone: string | null;
    isDelivery: boolean;
    deliveryAddress: string | null;
    deliveryFee: number;
    user: { firstName: string | null; lastName: string | null; email: string };
    items: OrderItem[];
  };
  statusStyles: Record<OrderStatus, string>;
  statusTransitions: Record<OrderStatus, OrderStatus[]>;
  updatingId: string | null;
  onStatusUpdate: (orderId: string, status: OrderStatus) => Promise<void>;
  index?: number;
}

export function BusinessOrderCard({
  order,
  statusStyles,
  statusTransitions,
  updatingId,
  onStatusUpdate,
  index = 0,
}: BusinessOrderCardProps) {
  const formattedDate = new Date(order.createdAt).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const name =
    `${order.user.firstName ?? ""} ${order.user.lastName ?? ""}`.trim() ||
    "Customer";
  const next = statusTransitions[order.status];
  const busy = updatingId === order.id;

  return (
    <div
      className="fp-reveal rounded-3xl border border-border bg-card p-4 sm:p-5 shadow-sm transition-shadow hover:shadow-md space-y-4"
      style={{ ["--i" as string]: Math.min(index, 8) }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-muted px-2.5 py-1 font-mono text-xs font-bold text-foreground">
              {order.code ? order.code : `#${order.id.slice(-8).toUpperCase()}`}
            </span>
            <span
              className={`rounded-full border px-2.5 py-1 text-xs font-bold ${statusStyles[order.status]}`}
            >
              {ORDER_STATUS_LABEL[order.status]}
            </span>
          </div>
          <p className="truncate text-base font-bold text-foreground">{name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {order.user.email}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-lg font-black text-primary">
            ₦{Number(order.totalAmount).toLocaleString()}
          </p>
          <p
            className="text-xs text-muted-foreground"
            suppressHydrationWarning
          >
            {formattedDate}
          </p>
          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground">
            {order.isDelivery ? (
              <Truck className="size-3.5" />
            ) : (
              <Store className="size-3.5" />
            )}
            {order.isDelivery ? "Delivery" : "Pickup"}
          </span>
        </div>
      </div>

      <div className="max-w-xs">
        <ContactActionBar phone={order.customerPhone} label="Customer" />
      </div>

      <ul className="space-y-2 rounded-2xl bg-secondary/40 p-3">
        {order.items.map((orderItem) => (
          <li
            key={orderItem.id}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span className="flex min-w-0 items-center gap-2">
              <PackageIcon className="size-4 shrink-0 text-muted-foreground" />
              <span className="truncate font-medium text-foreground">
                {orderItem.item.name}
              </span>
              <span className="shrink-0 text-muted-foreground">
                × {orderItem.quantity}
              </span>
            </span>
            <span className="shrink-0 font-bold text-foreground">
              ₦{Number(orderItem.price * orderItem.quantity).toLocaleString()}
            </span>
          </li>
        ))}
      </ul>

      <div className="space-y-1 text-sm">
        <div className="flex justify-between text-muted-foreground">
          <span>Items</span>
          <span>
            ₦
            {Number(
              order.totalAmount - (order.isDelivery ? order.deliveryFee : 0),
            ).toLocaleString()}
          </span>
        </div>
        {order.isDelivery && (
          <div className="flex justify-between text-muted-foreground">
            <span>Delivery fee</span>
            <span>₦{Number(order.deliveryFee).toLocaleString()}</span>
          </div>
        )}
        <div className="flex justify-between border-t border-border pt-2 font-bold text-foreground">
          <span>Total</span>
          <span>₦{Number(order.totalAmount).toLocaleString()}</span>
        </div>
        {order.isDelivery && order.deliveryAddress && (
          <p className="flex items-start gap-1.5 pt-1 text-xs text-muted-foreground">
            <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <span>{order.deliveryAddress}</span>
          </p>
        )}
      </div>

      {next.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
          {next.map((newStatus) => (
            <button
              key={newStatus}
              onClick={() => onStatusUpdate(order.id, newStatus)}
              disabled={busy}
              className={`flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50 ${statusStyles[newStatus]}`}
            >
              {busy && <Loader2 className="size-3.5 animate-spin" />}
              {ACTION_LABEL[newStatus]}
            </button>
          ))}
        </div>
      ) : (
        <div className="border-t border-border pt-4">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-bold ${statusStyles[order.status]}`}
          >
            {order.status === "DELIVERED" ? "✓ Delivered" : "✗ Cancelled"}
          </span>
        </div>
      )}
    </div>
  );
}
