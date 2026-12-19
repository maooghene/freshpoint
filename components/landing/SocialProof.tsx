import * as React from "react";
import Link from "next/link";
import { Lock, ShieldCheck, Star } from "lucide-react";
import { container, gutter } from "./styles";
import { SectionHeading } from "./SectionHeading";
import { getSocialProof, type LandingReview, type LandingStats } from "./data";

// Statements about how the product works. Numbers and quotes below come only
// from the database; nothing on this page is made up.
const TRUST_POINTS = [
  {
    icon: ShieldCheck,
    title: "Approved providers",
    body: "Businesses are reviewed before they appear on FreshPoint.",
  },
  {
    icon: Lock,
    title: "Secure payments",
    body: "Pay online through Paystack, with your booking confirmed right away.",
  },
  {
    icon: Star,
    title: "Reviews from customers",
    body: "People rate the providers they book, so you can choose with confidence.",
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
      label: stats.providerCount === 1 ? "approved provider" : "approved providers",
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
    <section aria-labelledby="trust-title" className="py-10 sm:py-14">
      <div className={`${container} ${gutter} flex flex-col gap-8`}>
        <SectionHeading
          id="trust-title"
          eyebrow="Why FreshPoint"
          title="Book with confidence"
        />

        {figures.length > 0 && (
          <ul className="fp-reveal grid grid-cols-2 gap-3">
            {figures.map((f) => (
              <li
                key={f.label}
                className="flex flex-col gap-1 rounded-3xl bg-primary px-5 py-5 text-primary-foreground"
              >
                <p className="text-4xl font-extrabold tracking-tight">
                  {f.value}
                </p>
                <p className="text-sm leading-snug text-primary-foreground/85">
                  {f.label}
                </p>
              </li>
            ))}
          </ul>
        )}

        {reviews.length > 0 && (
          <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
            {reviews.map((r) => (
              <li
                key={r.id}
                className="fp-reveal flex flex-col gap-3 rounded-3xl border border-border bg-card p-5"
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
                <blockquote className="text-base leading-relaxed">
                  {r.text}
                </blockquote>
                <p className="mt-auto text-sm text-muted-foreground">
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
          {TRUST_POINTS.map(({ icon: Icon, title, body }) => (
            <li
              key={title}
              className="fp-reveal flex gap-4 rounded-3xl border border-border bg-card p-5"
            >
              <span
                aria-hidden
                className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary"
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

export async function SocialProof(): Promise<React.JSX.Element> {
  const { stats, reviews } = await getSocialProof();
  return <SocialProofView stats={stats} reviews={reviews} />;
}
