"use client";

import React from "react";
import { ORDER_STATUS_LABEL } from "./BusinessOrderCard";

type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

interface OrderStatusStatsProps {
  orders: Array<{ status: OrderStatus }>;
}

const statuses: OrderStatus[] = [
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export function OrderStatusStats({ orders }: OrderStatusStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {statuses.map((status, i) => {
        const count = orders.filter((o) => o.status === status).length;
        return (
          <div
            key={status}
            className="fp-rise rounded-3xl border border-border bg-card p-4 shadow-sm"
            style={{ ["--d" as string]: i }}
          >
            <p className="text-xs font-semibold text-muted-foreground">
              {ORDER_STATUS_LABEL[status]}
            </p>
            <p className="mt-1 text-2xl font-black text-foreground">{count}</p>
          </div>
        );
      })}
    </div>
  );
}
