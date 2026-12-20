import * as React from "react";
import { ClipboardList, Landmark, PlusCircle, Users } from "lucide-react";
import { PAID_PLANS_ENABLED } from "@/lib/launch-config";
import { TRIAL_DAYS } from "@/lib/subscription-tiers";
import { ListBusinessLink } from "./ListBusinessLink";
import { btnPrimary, container, gutter, iconTile, step } from "./styles";
import { SectionHeading } from "./SectionHeading";

const STEPS = [
  {
    icon: ClipboardList,
    title: "Register",
    body: "Tell us your business name, address and what you offer. Our team checks your details before you go live.",
  },
  {
    icon: PlusCircle,
    title: "Add what you sell",
    body: "Add your services and products with prices and photos, and how long each service takes.",
  },
  {
    icon: Users,
    title: "Set hours and team",
    body: "Choose the days and times you are open, and invite your staff by email.",
  },
  {
    icon: Landmark,
    title: "Get bookings, get paid",
    body: "Customers book and pay online. Your share goes straight to your bank account.",
  },
] as const;

/**
 * How a business owner gets started, plus what it costs. The cost text follows
 * the same master switch the app uses (PAID_PLANS_ENABLED), so this page never
 * promises "no commission" or "free trial" when the app says otherwise.
 */
export function OwnerSteps(): React.JSX.Element {
  const costTitle = PAID_PLANS_ENABLED ? "Start free" : "Free to join";
  const costBody = PAID_PLANS_ENABLED
    ? `Begin on the free Starter plan and move up to Growth or Pro when you want more tools. You get a ${TRIAL_DAYS}-day free trial of the paid plans, with no card needed.`
    : "There is no monthly fee, and FreshPoint takes no commission right now. Only the Paystack payment fee comes out of what you earn.";

  return (
    <section aria-labelledby="owner-steps-title" className="py-8 sm:py-12">
      <div className={`${container} ${gutter} flex flex-col gap-6`}>
        <SectionHeading
          id="owner-steps-title"
          eyebrow="Get started"
          title="Open your business in 4 steps"
        />

        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <li
              key={title}
              style={step("--i", i % 4)}
              className="fp-reveal group relative flex flex-col gap-3 overflow-hidden rounded-3xl border border-border bg-card p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -top-2 right-4 select-none text-6xl font-black leading-none text-primary/10"
              >
                {i + 1}
              </span>
              <span aria-hidden className={`${iconTile} size-11`}>
                <Icon className="size-5" />
              </span>
              <div className="flex flex-col gap-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Step {i + 1}
                </p>
                <h3 className="text-base font-bold tracking-tight">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {body}
                </p>
              </div>
            </li>
          ))}
        </ol>

        {/* What it costs */}
        <div
          style={step("--i", 0)}
          className="fp-reveal relative isolate flex flex-col gap-4 overflow-hidden rounded-3xl border border-border bg-card p-5 sm:p-6 md:flex-row md:items-center md:justify-between"
        >
          <span
            aria-hidden
            className="absolute -bottom-12 -left-8 -z-10 size-44 rounded-full bg-emerald-500/15 blur-3xl"
          />
          <div className="flex max-w-2xl flex-col gap-1.5">
            <h3 className="text-lg font-bold tracking-tight">{costTitle}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
              {costBody}
            </p>
          </div>
          <ListBusinessLink className={`${btnPrimary} w-full shrink-0 md:w-auto`}>
            Register your business
          </ListBusinessLink>
        </div>
      </div>
    </section>
  );
}
