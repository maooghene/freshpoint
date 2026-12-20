"use client";

import * as React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ClockIcon,
  CalendarCheck,
  ChevronDown,
  ChevronUp,
  Activity,
  ConciergeBell,
} from "lucide-react";
import { BusinessReviewList } from "@/components/BusinessReviewList";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { step } from "@/components/landing/styles";

interface ServiceItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  originalPrice?: number | null;
  duration: number | null;
  image: string | null;
}

interface ServiceCatalogGridProps {
  services: ServiceItem[];
}

/**
 * Glovo-menu-style service rows: a roomy photo on the left, name, short
 * description and duration in the middle, price and a "Book" button on the
 * right. One full-width row per service on phones, two columns from tablet up.
 */
export function ServiceCatalogGrid({ services }: ServiceCatalogGridProps) {
  const router = useRouter();
  const [expandedReviews, setExpandedReviews] = useState<
    Record<string, boolean>
  >({});

  const toggleReviewsExpansion = (
    id: string,
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    e.stopPropagation();
    setExpandedReviews((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (services.length === 0) {
    return (
      <div className="text-center py-10 border border-dashed border-border rounded-xl bg-muted/30">
        <ConciergeBell className="mx-auto w-8 h-8 text-muted-foreground/40 mb-2" />
        <h3 className="text-sm font-bold text-foreground mb-0.5">
          No services yet
        </h3>
        <p className="text-xs text-muted-foreground font-medium">
          This place has not added any services.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-4 items-start">
      {services.map((service, index) => {
        const isReviewsOpen = !!expandedReviews[service.id];
        const discount =
          typeof service.originalPrice === "number" &&
          service.originalPrice > service.price
            ? Math.round(
                ((service.originalPrice - service.price) /
                  service.originalPrice) *
                  100,
              )
            : null;
        const open = () => router.push(`/book/${service.id}`);

        return (
          <div
            key={service.id}
            role="link"
            tabIndex={0}
            onClick={open}
            onKeyDown={(e) => {
              if (e.key === "Enter") open();
            }}
            style={step("--i", index % 4)}
            className="fp-reveal group cursor-pointer rounded-3xl border border-border bg-card p-3 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:p-3.5"
          >
            <div className="flex gap-3">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-muted sm:h-28 sm:w-28">
                <ImageWithFallback
                  src={service.image}
                  alt={service.name}
                  icon={Activity}
                  label="Service"
                  sizes="112px"
                />
                {discount !== null && (
                  <span className="absolute left-1 top-1 rounded-md bg-destructive px-1.5 py-0.5 text-[10px] font-black text-white shadow-sm">
                    -{discount}%
                  </span>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col">
                <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-foreground">
                  {service.name}
                </h3>
                <p className="mt-0.5 line-clamp-2 text-xs font-medium leading-snug text-muted-foreground">
                  {service.description || "Tap to see times and book."}
                </p>

                <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                  <div className="flex min-w-0 flex-col">
                    <span className="text-base font-extrabold leading-tight text-primary">
                      ₦{service.price.toLocaleString()}
                    </span>
                    {discount !== null && (
                      <span className="text-xs font-medium text-muted-foreground line-through">
                        ₦{service.originalPrice?.toLocaleString()}
                      </span>
                    )}
                    {service.duration && (
                      <span className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                        <ClockIcon className="h-3 w-3 shrink-0" />
                        {service.duration} min
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      open();
                    }}
                    className="fp-press inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                  >
                    <CalendarCheck className="h-3.5 w-3.5" />
                    Book
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => toggleReviewsExpansion(service.id, e)}
              className="mt-2 flex w-full items-center justify-between border-t border-border/50 pt-1.5 text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <span>See reviews</span>
              {isReviewsOpen ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>

            {isReviewsOpen && (
              <div
                className="mt-1 cursor-default"
                onClick={(e: React.MouseEvent<HTMLDivElement>) =>
                  e.stopPropagation()
                }
              >
                <BusinessReviewList itemId={service.id} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
