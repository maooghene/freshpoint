import * as React from "react";
import { CalendarCheck, CreditCard, Search } from "lucide-react";
import { container, gutter, iconTile, step } from "./styles";
import { SectionHeading } from "./SectionHeading";

const STEPS = [
  {
    icon: Search,
    title: "Find a place",
    body: "Search for a salon, spa, barber or clinic near you.",
  },
  {
    icon: CalendarCheck,
    title: "Pick your time",
    body: "Choose the service, the person and the time. No need to call anyone.",
  },
  {
    icon: CreditCard,
    title: "Pay and go",
    body: "Pay safely online. You get your booking confirmation straight away.",
  },
] as const;

export function HowItWorksSteps(): React.JSX.Element {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-title"
      className="scroll-mt-28 py-8 sm:py-12"
    >
      <div className={`${container} ${gutter} flex flex-col gap-6`}>
        <SectionHeading
          id="how-title"
          eyebrow="How it works"
          title="Book in 3 easy steps"
        />

        <ol className="grid gap-3 md:grid-cols-3 md:gap-4">
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <li
              key={title}
              style={step("--i", i)}
              className="fp-reveal relative flex items-start gap-4 overflow-hidden rounded-3xl border border-border bg-card p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10 md:flex-col md:gap-5 md:p-6"
            >
              {/* Big faint number in the corner. Decorative. */}
              <span
                aria-hidden
                className="pointer-events-none absolute -top-2 right-4 select-none text-6xl font-black leading-none text-primary/10 md:text-7xl"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span aria-hidden className={`${iconTile} size-11`}>
                <Icon className="size-5" />
              </span>
              <div className="flex flex-col gap-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Step {i + 1}
                </p>
                <h3 className="text-lg font-bold tracking-tight">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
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
