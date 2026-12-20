"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Home,
  Store,
  ShoppingBag,
  MapPin,
  ArrowUpRight,
  MessageSquare,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReviewModal } from "./ReviewModal";
import { ImageWithFallback } from "@/components/ImageWithFallback";

interface HistoryItem {
  id: string;
  itemId: string;
  quantity: number;
  price: number;
  name: string;
  image: string | null;
}

interface OrderCardProps {
  order: {
    id: string;
    code: string;
    status: string;
    totalAmount: number;
    isDelivery: boolean;
    deliveryAddress: string | null;
    businessId: string;
    createdAt: string;
    business: { name: string };
    items: HistoryItem[];
  };
}

export function OrderCard({ order }: OrderCardProps) {
  const currency = "₦";
  const [modalOpen, setModalOpen] = useState(false);
  const [activeReviewItem, setActiveReviewItem] = useState<HistoryItem | null>(
    null,
  );

  const formattedDate = new Date(order.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const isFulfilled =
    order.status.toUpperCase() === "COMPLETED" ||
    order.status.toUpperCase() === "DELIVERED";
  const isProcessing =
    order.status.toUpperCase() === "PROCESSING" ||
    order.status.toUpperCase() === "PENDING" ||
    order.status.toUpperCase() === "SHIPPED";

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/30 px-5 py-4">
        <div className="flex items-center gap-3 text-xs text-muted-foreground font-medium">
          <span className="flex items-center gap-1" suppressHydrationWarning>
            <Calendar className="w-3.5 h-3.5" /> {formattedDate}
          </span>
          <span className="text-border">•</span>
          <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 font-mono text-sm font-bold text-primary">
            {order.code
              ? order.code
              : `ID: #${order.id.slice(-8).toUpperCase()}`}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {order.isDelivery ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
              <Home className="size-3" aria-hidden /> Delivery
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-2.5 py-1 text-xs font-bold text-secondary-foreground">
              <Store className="size-3" aria-hidden /> Pick up
            </span>
          )}
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold capitalize ${isFulfilled ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" : isProcessing ? "bg-amber-500/10 text-amber-600 border-amber-500/20" : "bg-muted text-muted-foreground border-border"}`}
          >
            {order.status.toLowerCase().replace(/_/g, " ")}
          </span>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1">
              <ShoppingBag className="size-3" aria-hidden /> Sold by
            </p>
            <h4 className="font-bold text-foreground tracking-tight">
              {order.business.name}
            </h4>
          </div>
          {order.isDelivery && order.deliveryAddress && (
            <div className="space-y-1 text-left sm:text-right max-w-xs">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex sm:justify-end items-center gap-1">
                <MapPin className="size-3" aria-hidden /> Delivering to
              </p>
              <p className="text-xs text-muted-foreground font-medium truncate">
                {order.deliveryAddress}
              </p>
            </div>
          )}
        </div>

        <div className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/80 bg-background/40">
          {order.items.map((lineItem) => (
            <div
              key={lineItem.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 gap-3 text-sm"
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                  <ImageWithFallback
                    src={lineItem.image}
                    alt={lineItem.name}
                    icon={Package}
                    label=""
                    sizes="48px"
                  />
                </div>
                <div className="min-w-0">
                  <span className="font-bold text-foreground truncate block max-w-[200px] sm:max-w-sm">
                    {lineItem.name}
                  </span>
                  <span className="text-xs text-muted-foreground font-medium">
                    {currency}
                    {lineItem.price.toLocaleString()} × {lineItem.quantity}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-2 sm:pt-0 shrink-0">
                <span className="font-extrabold text-foreground">
                  {currency}
                  {(lineItem.price * lineItem.quantity).toLocaleString()}
                </span>
                {isFulfilled && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveReviewItem(lineItem);
                      setModalOpen(true);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-primary/10 bg-primary/5 px-3.5 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-primary/15"
                  >
                    <MessageSquare className="size-3.5" aria-hidden /> Rate this item
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-border/40 flex items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase text-muted-foreground block">
              Total paid
            </span>
            <span className="text-lg font-extrabold text-primary">
              {currency}
              {order.totalAmount.toLocaleString()}
            </span>
          </div>
          <Button
            asChild
            variant="outline"
            className="fp-press h-10 rounded-full border-border bg-card px-4 text-sm font-semibold"
          >
            <Link
              href={`/orders/success?reference=${encodeURIComponent(order.code || order.id)}`}
              className="flex items-center gap-1"
            >
              See receipt <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          </Button>
        </div>
      </div>

      <ReviewModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        orderId={order.id}
        businessId={order.businessId}
        item={activeReviewItem}
      />
    </div>
  );
}
