"use client";

import * as React from "react";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarRange, ClipboardList, Search } from "lucide-react";

import { MetricsGrid } from "./MetricsGrid";
import { PersonalBookingsList } from "./PersonalBookingsList";
import { SharedStoreOrdersList } from "./SharedStoreOrdersList";

export interface DashboardUserPayload {
  firstName: string | null;
  lastName: string | null;
  email: string;
}

export interface ClientBookingDataShape {
  id: string;
  businessId: string;
  staffId: string | null;
  status: string;
  totalAmount: number | null;
  createdAt: Date;
  startTime?: Date | null;
  user: DashboardUserPayload | null;
}

export interface ClientOrderDataShape {
  id: string;
  businessId: string;
  status: string;
  totalAmount: number | null;
  createdAt: Date;
  user: DashboardUserPayload | null;
}

interface StaffDashboardClientProps {
  staffId: string;
  initialBookings: ClientBookingDataShape[];
  initialOrders: ClientOrderDataShape[];
}

export function StaffDashboardClient({
  staffId,
  initialBookings,
  initialOrders,
}: StaffDashboardClientProps) {
  const [search, setSearch] = useState<string>("");

  return (
    <div className="space-y-8 w-full min-w-0 block">
      {/* Dynamic Performance Matrix Tiers */}
      <MetricsGrid bookings={initialBookings} orders={initialOrders} />

      {/* Primary Workforce Data Console Tabs */}
      <Tabs defaultValue="bookings" className="w-full min-w-0 space-y-6 block">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 min-w-0">
          <TabsList className="bg-muted/60 p-1 rounded-full h-12 w-full md:w-auto grid grid-cols-2 max-w-sm">
            <TabsTrigger
              value="bookings"
              className="rounded-full text-sm font-bold gap-2"
            >
              <CalendarRange className="h-3.5 w-3.5 shrink-0" />
              {"My bookings"}
            </TabsTrigger>
            <TabsTrigger
              value="orders"
              className="rounded-full text-sm font-bold gap-2"
            >
              <ClipboardList className="h-3.5 w-3.5 shrink-0" />
              {"Shop orders"}
            </TabsTrigger>
          </TabsList>

          {/* Interactive Live Context Filtering Core */}
          <div className="relative flex h-12 items-center bg-card border border-border rounded-full px-4 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 w-full md:w-72 shrink-0">
            <Search className="h-4 w-4 text-muted-foreground mr-2 shrink-0" />
            <input
              type="text"
              placeholder="Search by customer name"
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearch(e.target.value)
              }
              className="bg-transparent text-base sm:text-sm text-foreground placeholder:text-muted-foreground outline-none w-full min-w-0"
            />
          </div>
        </div>

        <TabsContent
          value="bookings"
          className="outline-none focus:ring-0 mt-0 block"
        >
          <PersonalBookingsList bookings={initialBookings} search={search} />
        </TabsContent>

        <TabsContent
          value="orders"
          className="outline-none focus:ring-0 mt-0 block"
        >
          <SharedStoreOrdersList orders={initialOrders} search={search} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
