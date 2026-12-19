import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { container, gutter } from "./styles";
import { SectionHeading } from "./SectionHeading";
import { getFeaturedProviders, type FeaturedProvider } from "./data";

/** Fewer than this and a swipe row looks empty, so the section is skipped. */
const MIN_PROVIDERS = 3;

export function ProviderRail({
  providers,
}: {
  providers: FeaturedProvider[];
}): React.JSX.Element {
  return (
    <section aria-labelledby="providers-title" className="py-10 sm:py-14">
      <div className={`${container} ${gutter}`}>
        <SectionHeading
          id="providers-title"
          eyebrow="Featured"
          title="Providers to book today"
          action={{ href: "/explore", label: "View all" }}
        />
      </div>

      <ul
        className={`${container} ${gutter} fp-reveal mt-5 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto overscroll-x-contain pb-2 sm:scroll-px-6`}
      >
        {providers.map((p) => (
          <li key={p.id} className="w-[78%] max-w-[19rem] shrink-0 snap-start">
            <Link
              href={`/explore/${p.slug}`}
              className="group fp-press flex flex-col gap-3 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                <Image
                  src={p.image}
                  alt={`${p.name} photo`}
                  fill
                  sizes="(min-width: 640px) 19rem, 78vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-col gap-1 px-0.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  {p.category}
                </p>
                <h3 className="truncate text-lg font-bold tracking-tight">
                  {p.name}
                </h3>
                {p.address && (
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="size-4 shrink-0" aria-hidden />
                    <span className="truncate">{p.address}</span>
                  </p>
                )}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ProviderRailSkeleton(): React.JSX.Element {
  return (
    <section aria-hidden className="py-10 sm:py-14">
      <div className={`${container} ${gutter} flex flex-col gap-5`}>
        <div className="h-9 w-2/3 max-w-sm animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
        <div className="flex gap-4 overflow-hidden">
          {[0, 1, 2].map((i) => (
            <div key={i} className="w-[78%] max-w-[19rem] shrink-0">
              <div className="aspect-[4/3] animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
              <div className="mt-3 h-5 w-1/2 animate-pulse rounded bg-muted motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export async function FeaturedProviders(): Promise<React.JSX.Element | null> {
  const providers = await getFeaturedProviders();
  if (providers.length < MIN_PROVIDERS) return null;
  return <ProviderRail providers={providers} />;
}
