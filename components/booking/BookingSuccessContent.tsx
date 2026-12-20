// components/booking/BookingSuccessContent.tsx
"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import axios, { AxiosError } from "axios";
import { Button } from "@/components/ui/button";
import {
  CheckCircle,
  Calendar,
  ArrowRight,
  Loader2,
  Store,
  ConciergeBell,
  User,
} from "lucide-react";
import { PageContainer, PageShell } from "@/components/shell/page";
import Link from "next/link";

interface SuccessBookingDetails {
  id: string;
  startTime: string;
  totalAmount: number | null;
  paymentStatus: string | null;
  staffName: string | null;
  business: {
    name: string;
  };
  item: {
    name: string;
  };
}

interface ApiErrorResponse {
  message: string;
}

export function BookingSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { getToken } = useAuth();

  const reference = searchParams?.get("reference");

  const [bookingDetails, setBookingDetails] =
    useState<SuccessBookingDetails | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchConfirmedBooking = async () => {
      if (!reference) return;

      try {
        setLoading(true);
        const token = await getToken();

        const res = await axios.get<SuccessBookingDetails>(
          `/api/bookings/reference/${reference}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        setBookingDetails(res.data);
      } catch (err) {
        const axiosError = err as AxiosError<ApiErrorResponse>;
        console.error("FAILED TO FETCH COMPLETED BOOKING RECORDS:", axiosError);
      } finally {
        setLoading(false);
      }
    };

    fetchConfirmedBooking();
  }, [reference, getToken]);

  const rows = bookingDetails
    ? [
        { icon: Store, label: "Place", value: bookingDetails.business.name },
        {
          icon: ConciergeBell,
          label: "Service",
          value: bookingDetails.item.name,
        },
        {
          icon: User,
          label: "With",
          value: bookingDetails.staffName || "Anyone available",
        },
        {
          icon: Calendar,
          label: "When",
          value: new Date(bookingDetails.startTime).toLocaleString(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
          }),
        },
      ]
    : [];

  return (
    <PageShell>
      <PageContainer narrow className="max-w-md space-y-6 text-center">
        <div className="fp-pop mx-auto flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-emerald-500 text-primary-foreground shadow-md">
          <CheckCircle className="size-9" aria-hidden />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Booking confirmed
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Thank you. Your payment went through and your time is booked.
          </p>
        </div>

        {loading && (
          <div role="status" className="flex justify-center py-6">
            <Loader2 className="size-6 animate-spin text-primary motion-reduce:animate-none" />
          </div>
        )}

        {!loading && bookingDetails && (
          <ul className="space-y-1 rounded-3xl border border-border bg-card p-3 text-left shadow-sm">
            {rows.map(({ icon: Icon, label, value }) => (
              <li
                key={label}
                className="flex items-center gap-3 rounded-2xl px-3 py-3"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {label}
                  </span>
                  <span className="block text-sm font-semibold">{value}</span>
                </span>
              </li>
            ))}
          </ul>
        )}

        {reference && !bookingDetails && !loading && (
          <div className="rounded-3xl border border-border bg-card p-5 text-left shadow-sm">
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Payment reference
            </p>
            <p className="break-all font-mono text-xs">{reference}</p>
          </div>
        )}

        <div className="space-y-3">
          <Button
            asChild
            size="lg"
            className="fp-press h-12 w-full rounded-full text-base font-semibold shadow-sm"
          >
            <Link href="/bookings">
              See my bookings
              <ArrowRight className="ml-2 size-4" aria-hidden />
            </Link>
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => router.push("/explore")}
            className="h-12 w-full cursor-pointer rounded-full font-semibold"
          >
            Find more places
          </Button>
        </div>
      </PageContainer>
    </PageShell>
  );
}
