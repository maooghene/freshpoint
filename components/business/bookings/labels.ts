import type { BookingStatus } from "./types";

// Plain-English names for booking statuses (the stored values do not change).
export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  PENDING: "Waiting",
  CONFIRMED: "Confirmed",
  COMPLETED: "Done",
  NO_SHOW: "Did not come",
  CANCELLED: "Cancelled",
};
