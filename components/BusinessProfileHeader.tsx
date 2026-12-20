"use client";

import * as React from "react";
import { useState } from "react";
import {
  MailIcon,
  MapPinIcon,
  StarIcon,
  MessageSquareIcon,
  PenLineIcon,
  XIcon,
  Store,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BusinessReviewList } from "@/components/BusinessReviewList";
import BusinessReviewForm from "@/components/BusinessReviewForm";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { useUser } from "@clerk/nextjs";

interface BusinessHeaderProps {
  id: string;
  name: string;
  image: string | null;
  description: string | null;
  rating: number | string;
  reviewCount: number;
  categories: string[] | null;
  address: string;
  email: string;
}

export function BusinessProfileHeader({
  id,
  name,
  image,
  description,
  rating,
  reviewCount,
  categories,
  address,
  email,
}: BusinessHeaderProps) {
  const { user } = useUser();
  const [showVenueReviews, setShowVenueReviews] = useState<boolean>(false);
  const [showWriteForm, setShowWriteForm] = useState<boolean>(false);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  const handleFormSuccess = () => {
    setShowWriteForm(false);
    setRefreshKey((prev: number) => prev + 1);
    setShowVenueReviews(true);
  };

  return (
    <div className="mb-10 space-y-6 sm:mb-14">
      <div className="fp-pop overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        {/* Colour banner in the FreshPoint indigo-to-green */}
        <div
          aria-hidden
          className="relative h-28 bg-gradient-to-r from-primary to-emerald-500 sm:h-40"
        >
          <div className="fp-drift absolute -right-10 -top-16 size-48 rounded-full bg-white/15 blur-2xl" />
          <div className="absolute -bottom-12 left-1/4 size-40 rounded-full bg-black/10 blur-2xl" />
        </div>

        <div className="px-5 pb-6 sm:px-8 sm:pb-8">
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-16 sm:flex-row sm:items-start sm:gap-6">
            <div className="relative size-24 shrink-0 overflow-hidden rounded-3xl border-4 border-card bg-muted shadow-md sm:size-32">
              <ImageWithFallback
                src={image}
                alt={name}
                icon={Store}
                label="Business"
                sizes="(max-width: 640px) 96px, 128px"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-2 sm:pt-[4.5rem]">
              <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-4xl">
                {name}
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="flex w-fit items-center gap-1 border-emerald-500/20 bg-emerald-500/10 px-3 font-bold text-emerald-700 dark:text-emerald-400">
                  <StarIcon className="size-3 fill-current" aria-hidden />
                  {rating}
                  <span className="font-medium">
                    ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </Badge>
                {categories && categories.length > 0 ? (
                  categories.map((category, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="rounded-full px-3 text-[11px] font-semibold capitalize"
                    >
                      {category.toLowerCase()}
                    </Badge>
                  ))
                ) : (
                  <Badge
                    variant="outline"
                    className="rounded-full border-dashed px-3 text-[11px] font-semibold text-muted-foreground"
                  >
                    Local provider
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <p className="mt-5 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description || "This provider has not added a description yet."}
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-2xl bg-muted/50 px-4 py-3">
              <MapPinIcon className="size-4 shrink-0 text-primary" aria-hidden />
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Where
                </p>
                <p className="truncate text-sm font-semibold">{address}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-muted/50 px-4 py-3">
              <MailIcon className="size-4 shrink-0 text-primary" aria-hidden />
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Email
                </p>
                <p className="truncate text-sm font-semibold">{email}</p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() => setShowVenueReviews(!showVenueReviews)}
              variant="outline"
              className="fp-press h-10 cursor-pointer gap-2 rounded-full px-4 text-sm font-semibold"
            >
              <MessageSquareIcon className="size-4" aria-hidden />
              {showVenueReviews ? "Hide reviews" : "Read reviews"}
            </Button>
            {user && (
              <Button
                type="button"
                onClick={() => setShowWriteForm(true)}
                className="fp-press h-10 cursor-pointer gap-2 rounded-full px-4 text-sm font-semibold"
              >
                <PenLineIcon className="size-4" aria-hidden />
                Write a review
              </Button>
            )}
          </div>
        </div>
      </div>

      {showWriteForm && (
        <BusinessReviewForm
          businessId={id}
          businessName={name}
          onSuccess={handleFormSuccess}
          onClose={() => setShowWriteForm(false)}
        />
      )}

      {showVenueReviews && (
        <div className="relative rounded-3xl border border-border bg-card p-5 shadow-sm animate-in fade-in slide-in-from-top-4 duration-200 sm:p-6">
          <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
            <div>
              <h3 className="flex items-center gap-1.5 text-lg font-bold tracking-tight">
                <StarIcon className="size-4 fill-current text-emerald-500" aria-hidden />
                What customers say
              </h3>
              <p className="text-xs text-muted-foreground">
                Reviews from people who booked or bought here.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowVenueReviews(false)}
              aria-label="Close reviews"
              className="cursor-pointer rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <XIcon className="size-4" />
            </button>
          </div>

          <BusinessReviewList
            itemId={id}
            mode="BUSINESS"
            refreshKey={refreshKey}
          />
        </div>
      )}
    </div>
  );
}
