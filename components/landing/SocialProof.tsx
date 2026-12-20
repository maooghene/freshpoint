import * as React from "react";
import Link from "next/link";
import { Lock, ShieldCheck, Star } from "lucide-react";
import { container, gutter, iconTile, step } from "./styles";
import { SectionHeading } from "./SectionHeading";
import { getSocialProof, type LandingReview, type LandingStats } from "./data";

// Statements about how the product works. Numbers and quotes below come only
// from the database; nothing on this page is made up.
const TRUST_POINTS = [
  {
    icon: ShieldCheck,
    title: "Real local providers",
    body: "We review every business before it shows up on FreshPoint.",
  },
  {
    icon: Lock,
    title: "Safe online payment",
    body: "Pay with Paystack. Your booking is confirmed straight away.",
  },
  {
    icon: Star,
    title: "Real reviews",
    body: "Customers rate the places they book, so you know what to expect.",
  },
] as const;

export function SocialProofView({
  stats,
  reviews,
}: {
  stats: LandingStats;
  reviews: LandingReview[];
}): React.JSX.Element {
  const figures: { value: string; label: string }[] = [];
  if (stats.providerCount > 0) {
    figures.push({
      value: stats.providerCount.toLocaleString("en-NG"),
      label: stats.providerCount === 1 ? "provider on FreshPoint" : "providers on FreshPoint",
    });
  }
  // An average over a handful of ratings says little, so wait for a few more.
  if (stats.ratingAverage != null && stats.ratingCount >= 5) {
    figures.push({
      value: stats.ratingAverage.toFixed(1),
      label: `average rating from ${stats.ratingCount.toLocaleString("en-NG")} reviews`,
    });
  }

  return (
    <section aria-labelledby="trust-title" className="py-8 sm:py-12">
      <div className={`${container} ${gutter} flex flex-col gap-6`}>
        <SectionHeading
          id="trust-title"
          eyebrow="Why FreshPoint"
          title="Book with peace of mind"
        />

        {figures.length > 0 && (
          <ul className="fp-reveal grid grid-cols-2 gap-3">
            {figures.map((f) => (
              <li
                key={f.label}
                className="relative isolate flex flex-col gap-1 overflow-hidden rounded-3xl bg-primary px-5 py-5 text-primary-foreground"
              >
                <span
                  aria-hidden
                  className="absolute -right-6 -bottom-8 -z-10 size-28 rounded-full bg-emerald-400/30 blur-2xl"
                />
                <p className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {f.value}
                </p>
                <p className="text-[13px] leading-snug text-primary-foreground/85">
                  {f.label}
                </p>
              </li>
            ))}
          </ul>
        )}

        {reviews.length > 0 && (
          <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
            {reviews.map((r, i) => (
              <li
                key={r.id}
                style={step("--i", i)}
                className="fp-reveal flex flex-col gap-3 rounded-3xl border border-border bg-card p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10"
              >
                <p
                  className="flex gap-0.5 text-amber-600 dark:text-amber-400"
                  role="img"
                  aria-label={`${r.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      aria-hidden
                      className={`size-4 ${i < r.rating ? "fill-current" : "opacity-25"}`}
                    />
                  ))}
                </p>
                <blockquote className="text-sm leading-relaxed sm:text-[0.95rem]">
                  {r.text}
                </blockquote>
                <p className="mt-auto text-[13px] text-muted-foreground">
                  {r.author} on{" "}
                  <Link
                    href={`/explore/${r.businessSlug}`}
                    className="font-semibold text-foreground underline-offset-4 hover:underline"
                  >
                    {r.businessName}
                  </Link>
                </p>
              </li>
            ))}
          </ul>
        )}

        <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
          {TRUST_POINTS.map(({ icon: Icon, title, body }, i) => (
            <li
              key={title}
              style={step("--i", i)}
              className="fp-reveal flex gap-4 rounded-3xl border border-border bg-card p-4 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10"
            >
              <span aria-hidden className={`${iconTile} size-10`}>
                <Icon className="size-[1.1rem]" />
              </span>
              <div className="flex flex-col gap-0.5">
                <h3 className="text-[0.95rem] font-bold tracking-tight">
                  {title}
                </h3>
                <p className="text-[13px] leading-relaxed text-muted-foreground">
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

export async function SocialProof(): Promise<React.JSX.Element> {
  const { stats, reviews } = await getSocialProof();
  return <SocialProofView stats={stats} reviews={reviews} />;
}
