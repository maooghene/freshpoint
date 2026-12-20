import * as React from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { PAID_PLANS_ENABLED } from "@/lib/launch-config";
import { TRIAL_DAYS } from "@/lib/subscription-tiers";
import { container, gutter, step } from "./styles";
import { SectionHeading } from "./SectionHeading";

interface Faq {
  q: string;
  a: React.ReactNode;
}

const contactLink = (
  <Link
    href="/contact"
    className="font-semibold text-primary underline underline-offset-4"
  >
    contact us
  </Link>
);

// Answers match what the app really does (and the help text already inside the
// app's support pages). The cost answer follows the PAID_PLANS_ENABLED switch.
const FAQS: Faq[] = [
  {
    q: "How do I book?",
    a: "Search for a place, choose a service and a time, then pay online. You get a confirmation once your payment goes through.",
  },
  {
    q: "Can I buy products, and not only book services?",
    a: "Yes. Many businesses sell products too. You can choose delivery to your address, or pick the product up yourself.",
  },
  {
    q: "Where can I see my bookings and orders?",
    a: "Open Orders in your account menu to see each order and its status, from confirmed to delivered.",
  },
  {
    q: "How do I cancel or change a booking?",
    a: (
      <>
        {contactLink} with your booking reference, or speak to the business
        directly. Please do it as early as you can.
      </>
    ),
  },
  {
    q: "I paid but did not get a confirmation. What do I do?",
    a: (
      <>
        Please {contactLink} and send your payment reference, plus the email or
        phone number you used at checkout. We will look into it right away.
      </>
    ),
  },
  {
    q: "How do I put my business on FreshPoint?",
    a: "Click Register your business and fill in your details. Our team checks them before your business goes live. Then you add your services and products, set your opening hours and start taking bookings.",
  },
  {
    q: "How much does it cost to join?",
    a: PAID_PLANS_ENABLED
      ? `You can start free on the Starter plan. Growth and Pro have extra tools, and you get a ${TRIAL_DAYS}-day free trial of them with no card needed. You can see the plans inside your dashboard.`
      : "It is free to join, with no monthly fee. FreshPoint takes no commission right now. Only the Paystack payment fee comes out of what you earn.",
  },
  {
    q: "How do I get paid?",
    a: "Customers pay online through Paystack. Once your bank details are set up in your dashboard, your share of each payment goes straight to your bank account.",
  },
];

/** Questions and answers. Plain <details> elements: they work with the keyboard and with no JavaScript. */
export function FaqSection(): React.JSX.Element {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="scroll-mt-28 py-8 sm:py-12"
    >
      <div className={`${container} ${gutter} flex flex-col gap-6`}>
        <SectionHeading
          id="faq-title"
          eyebrow="Questions"
          title="Questions people ask"
        />

        <div className="flex max-w-3xl flex-col gap-2.5">
          {FAQS.map(({ q, a }, i) => (
            <details
              key={q}
              style={step("--i", Math.min(i, 3))}
              className="fp-reveal group rounded-2xl border border-border bg-card transition-colors open:border-primary/30 open:shadow-sm"
            >
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-4 py-3 text-[0.95rem] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-5 [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown
                  aria-hidden
                  className="size-4 shrink-0 text-primary transition-transform duration-300 group-open:rotate-180"
                />
              </summary>
              <div className="fp-faq-body px-4 pb-4 text-sm leading-relaxed text-muted-foreground sm:px-5 sm:text-[0.95rem]">
                {a}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
