import * as React from "react";
import { CalendarCheck, CreditCard, Search } from "lucide-react";
import { container, gutter } from "./styles";
import { SectionHeading } from "./SectionHeading";

const STEPS = [
  {
    icon: Search,
    title: "Find a provider",
    body: "Browse approved salons, spas, clinics and barbershops, or search for the service you need.",
  },
  {
    icon: CalendarCheck,
    title: "Pick a time",
    body: "Choose a service, a specialist and a slot that suits you. No calls, no waiting for replies.",
  },
  {
    icon: CreditCard,
    title: "Pay and show up",
    body: "Pay securely online, get your confirmation and arrive ready.",
  },
] as const;

export function HowItWorksSteps(): React.JSX.Element {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-title"
      className="scroll-mt-28 py-10 sm:py-14"
    >
      <div className={`${container} ${gutter} flex flex-col gap-8`}>
        <SectionHeading
          id="how-title"
          eyebrow="How it works"
          title="From search to chair in three steps"
        />

        <ol className="grid gap-3 md:grid-cols-3 md:gap-4">
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <li
              key={title}
              className="fp-reveal flex gap-4 rounded-3xl border border-border bg-card p-5 md:flex-col md:gap-5"
            >
              <div className="flex shrink-0 items-start gap-3">
                <span
                  aria-hidden
                  className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"
                >
                  <Icon className="size-6" />
                </span>
              </div>
              <div className="flex flex-col gap-1.5">
                <p className="text-sm font-semibold text-primary">
                  Step {i + 1}
                </p>
                <h3 className="text-lg font-bold tracking-tight">{title}</h3>
                <p className="text-base leading-relaxed text-muted-foreground">
                  {body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
