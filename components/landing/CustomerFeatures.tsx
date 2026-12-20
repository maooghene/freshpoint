import * as React from "react";
import {
  CalendarClock,
  ConciergeBell,
  CreditCard,
  LifeBuoy,
  PackageCheck,
  Truck,
} from "lucide-react";
import { container, gutter, iconTile, step } from "./styles";
import { SectionHeading } from "./SectionHeading";

// Every line here is something the app really does (checked against the
// booking, checkout, orders and support code).
const FEATURES = [
  {
    icon: ConciergeBell,
    title: "Services and products",
    body: "Book a service, or buy a product, from the same place.",
  },
  {
    icon: CalendarClock,
    title: "Pick your time",
    body: "Choose a day and time that suits you. No need to call anyone.",
  },
  {
    icon: Truck,
    title: "Delivery or pick-up",
    body: "Buying a product? Get it brought to you, or go and pick it up.",
  },
  {
    icon: CreditCard,
    title: "Pay safely online",
    body: "Pay with Paystack, so there is no need to carry cash.",
  },
  {
    icon: PackageCheck,
    title: "Track your orders",
    body: "See your order status in your account, from confirmed to delivered.",
  },
  {
    icon: LifeBuoy,
    title: "Help when you need it",
    body: "Something went wrong? Send us your booking or payment reference and we will look into it.",
  },
] as const;

export function CustomerFeatures(): React.JSX.Element {
  return (
    <section aria-labelledby="features-title" className="py-8 sm:py-12">
      <div className={`${container} ${gutter} flex flex-col gap-6`}>
        <SectionHeading
          id="features-title"
          eyebrow="For customers"
          title="Everything you need to book"
          description="No long calls and no stress. Here is what you can do on FreshPoint."
        />

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          {FEATURES.map(({ icon: Icon, title, body }, i) => (
            <li
              key={title}
              style={step("--i", i % 3)}
              className="fp-reveal group flex items-start gap-4 rounded-3xl border border-border bg-card p-4 transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10 sm:p-5"
            >
              <span
                aria-hidden
                className={`${iconTile} size-11 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3`}
              >
                <Icon className="size-5" />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="text-base font-bold tracking-tight">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
