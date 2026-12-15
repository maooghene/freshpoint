// app/api/bookings/confirm/route.ts
import { rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { z } from "zod";
import { parseJsonBody, text, idSchema, phoneSchema } from "@/lib/validation";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { calculateFees } from "@/lib/fees";
import { checkSplit } from "@/lib/payouts";
import { BookingStatus } from "@prisma/client";
import { getPaystackTransaction, refundPaystackPayment } from "@/lib/paystack";
import {
  getPlatformRules,
  countRecentBookings,
  dailyBookingLimitMessage,
  MAINTENANCE_MESSAGE,
} from "@/lib/platform-rules";
import { isStaffOffDuty, generateUniqueQueueCode } from "./helpers";
import { queueBookingReminders } from "@/utils/reminders";
import { resolveCommissionRate } from "@/lib/subscription-tiers";
import { zonedWallTimeToUtc } from "@/lib/timezone";
import {
  isWithinBusinessHours,
  isWithinBookingWindow,
} from "@/lib/booking-rules";
import { validateServingCapacity } from "@/lib/booking-validator";
import { runSerializableWithRetry } from "@/lib/with-serializable-retry";
import { notifyBusinessNewBooking } from "@/lib/notify-business";
import { getEffectivePrice, SALE_END_GRACE_MS } from "@/lib/pricing";

interface PaystackWebhookData {
  status: string;
  reference: string;
  amount: number;
  metadata?: {
    userId?: string;
    itemId?: string;
    businessId?: string;
    date?: string;
    time?: string;
    staffId?: string;
  };
}

class BookingRejected extends Error {}

export async function POST(request: NextRequest) {
  {
    const limited = await rateLimit(request, RATE_LIMITS.payment);
    if (limited) return limited;
  }
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = await parseJsonBody(
      request,
      z.object({
        reference: text(100),
        businessId: idSchema.optional(),
        itemId: idSchema.optional(),
        date: text(40).optional(),
        time: text(40).optional(),
        staffId: idSchema.optional(),
        customerPhone: phoneSchema.optional(),
      }),
    );
    if (!parsed.ok) return parsed.response;
    const {
      reference,
      businessId: bodyBusinessId,
      itemId: bodyItemId,
      date: bodyDate,
      time: bodyTime,
      staffId: bodyStaffId,
      customerPhone, // Extracted from client fetch body
    } = parsed.data;

    if (!reference) {
      return NextResponse.json(
        { error: "Missing payment reference" },
        { status: 400 },
      );
    }

    // 🚀 FIXED: This used to call verifyPaystackPayment() (boolean only) and
    // then make a SECOND, hand-rolled fetch to re-fetch the transaction data
    // — and that second fetch had a broken template literal
    // (`https://paystack.co{encodeURIComponent(reference)}`, missing the `$`
    // and the correct API path), which threw on every request and caused
    // every booking confirmation to fail with a 500 in production, even
    // though the customer's payment had already gone through successfully.
    // One correct call now does both the verification and the data fetch.
    const payment = (await getPaystackTransaction(
      reference,
    )) as PaystackWebhookData | null;

    if (!payment) {
      return NextResponse.json(
        { error: "Payment verification failed" },
        { status: 400 },
      );
    }

    if (payment.status !== "success") {
      return NextResponse.json({ error: "Payment was not successful" }, { status: 400 });
    }

    const metadata = payment.metadata;

    const resolvedUserId = metadata?.userId;
    const resolvedItemId = metadata?.itemId || bodyItemId;
    const resolvedBusinessId = metadata?.businessId || bodyBusinessId;
    const resolvedDate = metadata?.date || bodyDate;
    const resolvedTime = metadata?.time || bodyTime;
    const resolvedStaffId = metadata?.staffId || bodyStaffId || null;

    if (
      !resolvedUserId ||
      !resolvedItemId ||
      !resolvedBusinessId ||
      !resolvedDate ||
      !resolvedTime
    ) {
      return NextResponse.json(
        {
          error: "Missing or incomplete payment metadata",
        },
        { status: 400 },
      );
    }

    // The payment must belong to the signed-in user. Checked before anything
    // that can refund, so nobody can trigger a refund of someone else's payment.
    if (resolvedUserId !== clerkId) {
      return NextResponse.json(
        { error: "Payment does not belong to this user" },
        { status: 403 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: resolvedUserId },
    });
    if (!user) {
      return NextResponse.json(
        {
          error: "User identity profile not found in database logs",
          clerkId: resolvedUserId,
        },
        { status: 400 },
      );
    }

    const activePhone = customerPhone ? String(customerPhone).trim() : null;

    // Idempotency: if this payment already produced a booking, return it.
    // This must run before any refund path, otherwise refreshing the confirm
    // page could refund a booking that was already confirmed.
    const existingBooking = await prisma.booking.findUnique({
      where: { paymentReference: reference },
    });
    if (existingBooking) {
      if (existingBooking.userId !== user.id) {
        return NextResponse.json(
          { error: "Payment reference belongs to another user" },
          { status: 403 },
        );
      }
      return NextResponse.json({
        success: true,
        bookingId: existingBooking.id,
      });
    }

    // From here on the payment is captured and no booking exists. Any
    // rejection must refund, or the customer is charged for nothing.
    const rejectWithRefund = async (
      reason: string,
      clientError: string,
      status: number,
      extra: Record<string, unknown> = {},
    ) => {
      const refund = await refundPaystackPayment(
        reference,
        `Auto-refund: ${reason}`,
      );
      if (!refund.success) {
        console.error(
          "❌ CRITICAL: Refund failed after booking rejection. Reference:",
          reference,
          "Reason:",
          reason,
        );
      }
      return NextResponse.json(
        { error: clientError, refunded: refund.success, ...extra },
        { status },
      );
    };

    const split = await checkSplit(resolvedBusinessId, payment);
    if (split === "wrong") {
      return NextResponse.json(
        { error: "This payment was not made to this business. Please contact support." },
        { status: 400 },
      );
    }
    if (split === "missing") {
      return rejectWithRefund(
        "payment was not split to the business",
        "This business could not receive your payment, so the booking was not made.",
        409,
      );
    }

    // Admin rules from Global Settings. The checkout screen warns first; this
    // is the backstop, and it refunds because the payment is already captured.
    const platformRules = await getPlatformRules();
    if (platformRules.maintenanceModeActive) {
      return rejectWithRefund(
        "platform in maintenance mode",
        MAINTENANCE_MESSAGE,
        503,
      );
    }
    if (
      (await countRecentBookings(user.id)) >= platformRules.maxDailyBookingsPerUser
    ) {
      return rejectWithRefund(
        "daily booking limit reached",
        dailyBookingLimitMessage(platformRules.maxDailyBookingsPerUser),
        429,
      );
    }

    // Single fetch — includes schedules for hours-check AND the fields we
    // need for commission calculation (commissionRate, subscriptionTier).
    const business = await prisma.business.findUnique({
      where: { id: resolvedBusinessId },
      include: { schedules: true },
    });
    if (!business) {
      return rejectWithRefund(
        `business ${resolvedBusinessId} not found`,
        "Business not found",
        404,
      );
    }

    const item = await prisma.item.findUnique({
      where: { id: resolvedItemId },
      select: {
        price: true,
        salePrice: true,
        saleStartsAt: true,
        saleEndsAt: true,
        duration: true,
        businessId: true,
      },
    });
    if (!item) {
      return rejectWithRefund(
        `item ${resolvedItemId} not found`,
        "Item not found for booking",
        400,
      );
    }
    if (item.businessId !== resolvedBusinessId) {
      return rejectWithRefund(
        `item ${resolvedItemId} does not belong to business ${resolvedBusinessId}`,
        "Service does not belong to the selected business",
        400,
      );
    }

    const startTime = zonedWallTimeToUtc(
      resolvedDate,
      resolvedTime,
      business.timezone,
    );
    if (isNaN(startTime.getTime())) {
      return rejectWithRefund(
        `invalid date or time (${resolvedDate} ${resolvedTime})`,
        "Invalid date or time parameter received",
        400,
        { value: { resolvedDate, resolvedTime } },
      );
    }

    const durationMinutes = item.duration || 30;
    const endTime = new Date(startTime.getTime() + durationMinutes * 60000);

    const hoursCheck = isWithinBusinessHours(
      resolvedDate,
      startTime,
      endTime,
      business.schedules,
      business.timezone,
    );
    if (!hoursCheck.isOpen) {
      return rejectWithRefund(
        hoursCheck.reason || "outside business hours",
        hoursCheck.reason || "The business is closed at the selected time.",
        409,
      );
    }

    const windowCheck = isWithinBookingWindow(
      startTime,
      business.minNoticeHours,
      business.maxAheadDays,
    );
    if (!windowCheck.isValid) {
      return rejectWithRefund(
        windowCheck.reason || "outside booking window",
        windowCheck.reason || "The selected time is outside the booking window.",
        409,
      );
    }

    if (resolvedStaffId && resolvedStaffId !== "any") {
      const scheduleStatus = await isStaffOffDuty(
        resolvedStaffId,
        resolvedDate,
      );
      if (scheduleStatus.isOff) {
        // Payment is already captured at this point. A customer picking a
        // specific off-duty staff member is a real rejection, not a data
        // error — refund immediately rather than leaving a captured charge
        // with no booking behind it.
        return rejectWithRefund(
          `staff off duty (${scheduleStatus.dayName})`,
          "Staff member is off duty on the selected day.",
          422,
          { code: "STAFF_OFF_DUTY", day: scheduleStatus.dayName },
        );
      }
    }

    const servicePrice = payment.amount / 100;
    const expectedPrice = getEffectivePrice(item, new Date(), SALE_END_GRACE_MS);
    if (Math.abs(servicePrice - expectedPrice) > 0.01) {
      return rejectWithRefund(
        `amount mismatch: charged ${servicePrice}, service price ${expectedPrice}`,
        "Payment amount does not match the service price",
        400,
      );
    }
    const commissionRate = resolveCommissionRate(
      business.commissionRate,
      business.subscriptionTier,
    );
    const fees = calculateFees(servicePrice, commissionRate);
    const uniqueQueueCode = await generateUniqueQueueCode();

    try {
      const booking = await runSerializableWithRetry(async (tx) => {
        const check = await validateServingCapacity({
          db: tx,
          businessId: resolvedBusinessId,
          staffId: resolvedStaffId || "any",
          dateString: resolvedDate,
          startTime,
          durationMinutes,
        });

        if (!check.isValid) {
          throw new BookingRejected(
            check.reason || "This time slot is unavailable.",
          );
        }

        return tx.booking.create({
          data: {
            startTime,
            endTime,
            status: BookingStatus.PENDING,
            locationType: "IN_SHOP",
            businessId: resolvedBusinessId,
            userId: user.id,
            paymentReference: reference,
            paymentStatus: "paid",
            totalAmount: servicePrice,
            queueCode: uniqueQueueCode,
            freshpointFee: fees.freshpointFee,
            providerPayout: fees.providerPayout,
            freshpointNet: fees.freshpointNet,
            staffId: check.assignedStaffId ?? undefined,
            customerPhone: activePhone, // Snapshotted directly into service record rows
            items: {
              create: [{ itemId: resolvedItemId, price: servicePrice }],
            },
          },
        });
      });

      await queueBookingReminders(booking.id);

      // 🔔 Fire-and-forget business notification (email + web push). Never
      // awaited before the response, errors swallowed so a notification
      // failure can never break the customer's booking confirmation.
      notifyBusinessNewBooking({
        businessId: resolvedBusinessId,
        queueCode: booking.queueCode ?? uniqueQueueCode,
        bookingId: booking.id,
        customerName:
          `${user.firstName || "A customer"} ${user.lastName || ""}`.trim(),
        totalAmount: servicePrice,
        startTime: booking.startTime,
      }).catch((err: unknown) => console.error("Booking notify failed:", err));

      return NextResponse.json({ success: true, bookingId: booking.id });
    } catch (err) {
      if (err instanceof BookingRejected) {
        // Payment was already captured by Paystack before this validation
        // ran inside the transaction. A rejection here — fully booked, no
        // staff available, data drift, etc. — means we're holding money for
        // a booking that will never exist. Refund immediately rather than
        // relying on a webhook or manual reconciliation to catch it later.
        const refund = await refundPaystackPayment(
          reference,
          `Auto-refund: booking rejected — ${err.message}`,
        );
        if (!refund.success) {
          // Refund itself failing is the critical case — this is now an
          // orphaned charge with no booking and no automatic reversal.
          // Log loudly so it surfaces in monitoring/alerts.
          console.error(
            "❌ CRITICAL: Refund failed after booking rejection. Reference:",
            reference,
            "Reason:",
            err.message,
          );
        }
        return NextResponse.json(
          { error: err.message, refunded: refund.success },
          { status: 409 },
        );
      }
      throw err;
    }
  } catch (error: unknown) {
    console.error("❌ Booking confirmation handler exception:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: "Failed to confirm booking", message: errorMessage },
      { status: 500 },
    );
  }
}
