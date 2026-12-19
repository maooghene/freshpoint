import * as React from "react";
import Image from "next/image";
import { CalendarCheck, ShoppingBag, Users, Wallet } from "lucide-react";
import { ListBusinessLink } from "./ListBusinessLink";
import { btnPrimary, container, gutter, iconTile } from "./styles";
import { SectionHeading } from "./SectionHeading";

const TILE =
  "fp-reveal flex flex-col gap-3 rounded-3xl border border-border bg-card p-5";

/**
 * For business owners. A bento grid: one tall photo tile and three feature
 * tiles. Stacks to one column on phones.
 */
export function OwnerBento(): React.JSX.Element {
  return (
    <section
      id="for-owners"
      aria-labelledby="owners-title"
      className="scroll-mt-28 py-8 sm:py-12"
    >
      <div className={`${container} ${gutter} flex flex-col gap-6`}>
        <SectionHeading
          id="owners-title"
          eyebrow="For business owners"
          title="Run your business from one place"
          description="Open your shop on FreshPoint in minutes. Manage bookings, staff, products and payments from one dashboard."
        />

        <div className="grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {/* Tall photo tile */}
          <div className="fp-reveal relative isolate flex min-h-[18rem] flex-col justify-end overflow-hidden rounded-3xl bg-muted md:col-span-2 lg:col-span-1 lg:row-span-2">
            <Image
              src="/landing/owners-stylist.webp"
              alt="A stylist working with a client in a salon"
              fill
              sizes="(min-width: 1024px) 33vw, 100vw"
              className="-z-10 object-cover"
            />
            <div className="bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 pt-24 text-white">
              <span
                aria-hidden
                className="mb-3 flex size-10 items-center justify-center rounded-2xl bg-white/15"
              >
                <CalendarCheck className="size-5" />
              </span>
              <h3 className="text-lg font-bold tracking-tight">
                Online bookings
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-white/90">
                Customers can book any time, day or night. You see every
                appointment in one calendar.
              </p>
            </div>
          </div>

          <div className={TILE}>
            <span aria-hidden className={`${iconTile} size-10`}>
              <Users className="size-5" />
            </span>
            <h3 className="text-base font-bold tracking-tight">
              Staff and time-table
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Add your team and set their working hours. No more double
              bookings.
            </p>
          </div>

          <div className={TILE}>
            <span aria-hidden className={`${iconTile} size-10`}>
              <ShoppingBag className="size-5" />
            </span>
            <h3 className="text-base font-bold tracking-tight">
              Sell your products too
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Sell products next to your services. Offer delivery or pick-up.
            </p>
          </div>

          <div className={`${TILE} md:col-span-2`}>
            <span aria-hidden className={`${iconTile} size-10`}>
              <Wallet className="size-5" />
            </span>
            <h3 className="text-base font-bold tracking-tight">
              Get paid online
            </h3>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Customers pay through Paystack. You can see your money and
              payouts in your dashboard.
            </p>
          </div>
        </div>

        <div className="fp-reveal">
          <ListBusinessLink className={`${btnPrimary} w-full sm:w-auto`}>
            Register your business
          </ListBusinessLink>
        </div>
      </div>
    </section>
  );
}
