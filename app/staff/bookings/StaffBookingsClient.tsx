"use client";

import { toast } from "@/lib/toast";
import * as React from "react";
import {
  CalendarCheck2,
  Clock,
  MapPin,
  User,
  Search,
  SlidersHorizontal,
  Loader2,
} from "lucide-react";

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Waiting",
  CONFIRMED: "Confirmed",
  COMPLETED: "Done",
  NO_SHOW: "Did not come",
  CANCELLED: "Cancelled",
};

interface UserPayload {
  firstName: string | null;
  lastName: string | null;
  email: string;
}

interface BookingShape {
  id: string;
  status: string;
  totalAmount: number | null;
  createdAt: Date;
  startTime: Date | null;
  user: UserPayload | null;
}

interface StaffBookingsClientProps {
  initialBookings: BookingShape[];
}

export function StaffBookingsClient({
  initialBookings,
}: StaffBookingsClientProps) {
  const [bookings, setBookings] =
    React.useState<BookingShape[]>(initialBookings);
  const [search, setSearch] = React.useState<string>("");
  const [statusFilter, setStatusFilter] = React.useState<string>("ALL");
  const [updatingId, setUpdatingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setBookings(initialBookings);
  }, [initialBookings]);

  const handleStatusUpdate = async (bookingId: string, newStatus: string) => {
    setUpdatingId(bookingId);
    try {
      const response = await fetch("/api/businesses/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // MATCHING BACKEND PAYLOAD: Note the capitalized BookingId key
        body: JSON.stringify({ BookingId: bookingId, status: newStatus }),
      });

      if (!response.ok) {
        throw new Error(
          "Failed to transition booking tracking parameter state",
        );
      }

      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b)),
      );
    } catch (error) {
      console.error(
        "Booking dispatch process pipeline exception error:",
        error,
      );
      toast.error(
        "We could not change this booking. Please try again.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredBookings = React.useMemo(() => {
    return bookings.filter((booking) => {
      const matchStatus =
        statusFilter === "ALL" ||
        booking.status.toUpperCase() === statusFilter.toUpperCase();

      const query = search.toLowerCase().trim();
      if (!query) return matchStatus;

      const fullName =
        `${booking.user?.firstName || ""} ${booking.user?.lastName || ""}`.toLowerCase();
      const matchEmail = (booking.user?.email || "").toLowerCase();
      const matchId = booking.id.toLowerCase();

      return (
        matchStatus &&
        (fullName.includes(query) ||
          matchEmail.includes(query) ||
          matchId.includes(query))
      );
    });
  }, [bookings, search, statusFilter]);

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
            <option value="ALL">{"All bookings"}</option>
            <option value="PENDING">{"Waiting"}</option>
            <option value="CONFIRMED">{"Confirmed"}</option>
            <option value="COMPLETED">{"Done"}</option>
            <option value="NO_SHOW">{"Did not come"}</option>
            <option value="CANCELLED">{"Cancelled"}</option>
          </select>
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <div className="fp-pop rounded-3xl border border-dashed border-primary/20 bg-primary/5 py-14 text-center">
          <CalendarCheck2 className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-semibold text-muted-foreground">
            {
              "No bookings found."
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full min-w-0">
          {filteredBookings.map((booking) => (
            <div
              key={booking.id}
              className="fp-reveal relative flex flex-col justify-between p-4 sm:p-5 border border-border bg-card rounded-3xl shadow-sm min-w-0 group hover:shadow-md transition-all duration-200"
            >
              <div className="space-y-4 w-full min-w-0">
                <div className="flex items-start gap-3 border-b border-border/60 pb-3">
                  <div className="size-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-base text-foreground truncate">
                      {booking.user?.firstName} {booking.user?.lastName}
                    </h3>
                    <p className="text-xs text-muted-foreground truncate">
                      {booking.user?.email}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="text-foreground">
                      {new Date(
                        booking.startTime || booking.createdAt,
                      ).toLocaleDateString("en-NG", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <span>{"At the shop"}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-border/40 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 w-full">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${
                      booking.status === "COMPLETED"
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                        : booking.status === "CONFIRMED"
                          ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                          : booking.status === "CANCELLED"
                            ? "bg-red-500/10 text-red-600 border-red-500/20"
                            : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                    }`}
                  >
                    {STATUS_LABEL[booking.status] ?? booking.status}
                  </span>
                  <span className="text-base font-black text-primary">
                    {"₦"}
                    {(booking.totalAmount || 0).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-auto">
                  <select
                    disabled={updatingId === booking.id}
                    value={booking.status}
                    onChange={(e) =>
                      handleStatusUpdate(booking.id, e.target.value)
                    }
                    className="h-11 rounded-full border border-border bg-background px-4 text-base sm:text-sm font-semibold text-foreground outline-none disabled:opacity-50"
                  >
                    <option value="PENDING">Waiting</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="COMPLETED">Done</option>
                    <option value="NO_SHOW">Did not come</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                  {updatingId === booking.id && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
