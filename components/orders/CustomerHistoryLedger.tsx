"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Package, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OrderCard } from "./OrderCard";
import { EmptyState } from "@/components/shell/page";
import { step } from "@/components/landing/styles";

interface HistoryItem {
  id: string;
  itemId: string;
  quantity: number;
  price: number;
  name: string;
  image: string | null;
}

interface HistoryOrder {
  id: string;
  code: string;
  status: string;
  totalAmount: number;
  isDelivery: boolean;
  deliveryAddress: string | null;
  deliveryFee: number;
  businessId: string;
  createdAt: string;
  business: {
    name: string;
    phone: string | null;
    address: string | null;
  };
  items: HistoryItem[];
}

interface CustomerHistoryLedgerProps {
  initialOrders: HistoryOrder[];
}

export default function CustomerHistoryLedger({
  initialOrders,
}: CustomerHistoryLedgerProps) {
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredOrders = initialOrders.filter((order) => {
    const rawSearch = searchQuery.trim().toLowerCase();
    if (!rawSearch) return true;

    const searchTokens = rawSearch.split(/\s+/);
    const orderDate = new Date(order.createdAt);

    const numericYear = String(orderDate.getFullYear());
    const monthIndex = orderDate.getMonth();
    const numericDay = String(orderDate.getDate());
    const paddedDay = numericDay.padStart(2, "0");

    const monthsLong = [
      "january",
      "february",
      "march",
      "april",
      "may",
      "june",
      "july",
      "august",
      "september",
      "october",
      "november",
      "december",
    ];
    const monthsShort = [
      "jan",
      "feb",
      "mar",
      "apr",
      "may",
      "jun",
      "jul",
      "aug",
      "sep",
      "oct",
      "nov",
      "dec",
    ];

    const fullMonthName = monthsLong[monthIndex] || "";
    const shortMonthName = monthsShort[monthIndex] || "";

    const fullDayName = orderDate
      .toLocaleDateString("en-US", { weekday: "long" })
      .toLowerCase();
    const shortDayName = orderDate
      .toLocaleDateString("en-US", { weekday: "short" })
      .toLowerCase();

    const vendorName = order.business.name.toLowerCase();
    const paystackId = order.id.toLowerCase();
    const shortCode = order.code ? order.code.toLowerCase() : "";

    return searchTokens.every((token) => {
      const isPureNumber = /^\d+$/.test(token);

      const vendorMatches = vendorName.includes(token);
      const idMatches =
        !isPureNumber || token.length >= 4 ? paystackId.includes(token) : false;
      const codeMatches =
        !isPureNumber || token.length >= 4 ? shortCode.includes(token) : false;

      const monthLongMatches = fullMonthName.includes(token);
      const monthShortMatches = shortMonthName.includes(token);
      const yearMatches = numericYear === token;
      const dayNumberMatches = numericDay === token || paddedDay === token;
      const weekdayLongMatches = fullDayName.includes(token);
      const weekdayShortMatches = shortDayName.includes(token);

      return (
        vendorMatches ||
        idMatches ||
        codeMatches ||
        monthLongMatches ||
        monthShortMatches ||
        yearMatches ||
        dayNumberMatches ||
        weekdayLongMatches ||
        weekdayShortMatches
      );
    });
  });

  if (initialOrders.length === 0) {
    return (
      <EmptyState
        icon={<Package className="size-6" aria-hidden />}
        title="No orders yet"
        text="When you buy a product, your order and receipt will show here."
        action={
          <Button
            asChild
            className="fp-press h-11 rounded-full px-6 font-semibold"
          >
            <Link href="/explore">Find products</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="relative">
        <label htmlFor="order-search" className="sr-only">
          Search your orders
        </label>
        <Search
          aria-hidden
          className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          id="order-search"
          type="search"
          value={searchQuery}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setSearchQuery(e.target.value)
          }
          placeholder="Search by shop, month or day"
          className="h-12 w-full rounded-full border border-border bg-card pl-11 pr-4 text-base text-foreground shadow-sm placeholder:text-muted-foreground transition-all focus:border-primary/40 focus:outline-none focus:ring-4 focus:ring-primary/10 sm:text-sm"
        />
      </div>

      {filteredOrders.length === 0 ? (
        <p className="py-8 text-center text-sm font-medium text-muted-foreground">
          No orders match your search.
        </p>
      ) : (
        <ul className="space-y-4">
          {filteredOrders.map((order, index) => (
            <li
              key={order.id}
              style={step("--i", index % 4)}
              className="fp-reveal"
            >
              <OrderCard order={order} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
