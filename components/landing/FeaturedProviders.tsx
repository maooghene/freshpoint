import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { NearMeButton } from "@/components/NearMeButton";
import { formatDistance } from "@/lib/near-me";
import { getVisitorLocation } from "@/lib/visitor-location";
import { container, gutter } from "./styles";
import { SectionHeading } from "./SectionHeading";
import { getFeaturedProviders, type FeaturedProvider } from "./data";

/** Fewer than this and a swipe row looks empty, so the section is skipped. */
const MIN_PROVIDERS = 3;

export function ProviderRail({
  providers,
  nearYou = false,
}: {
  providers: FeaturedProvider[];
  nearYou?: boolean;
}): React.JSX.Element {
  return (
    <section aria-labelledby="providers-title" className="py-8 sm:py-12">
      <div className={`${container} ${gutter}`}>
        <SectionHeading
          id="providers-title"
          eyebrow={nearYou ? "Near you" : "Featured"}
          title={nearYou ? "Closest places to you" : "Places you can book today"}
          action={{ href: "/explore", label: "View all" }}
        />
        <NearMeButton active={nearYou} className="mt-4 items-start" />
      </div>

      <ul
        className={`${container} ${gutter} fp-reveal mt-5 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] sm:scroll-px-6 [&::-webkit-scrollbar]:hidden`}
      >
        {providers.map((p) => (
          <li key={p.id} className="w-[68%] max-w-[16rem] shrink-0 snap-start">
            <Link
              prefetch={false}
              href={`/explore/${p.slug}`}
              className="group fp-press flex flex-col gap-3 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted ring-1 ring-border">
                <Image
                  src={p.image}
                  alt={`${p.name} photo`}
                  fill
                  sizes="(min-width: 640px) 16rem, 68vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-2 left-2 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-semibold text-primary backdrop-blur">
                  {p.category}
                </span>
              </div>
              <div className="flex flex-col gap-0.5 px-0.5">
                <h3 className="truncate text-base font-bold tracking-tight">
                  {p.name}
                </h3>
                {p.address && (
                  <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
                    <MapPin className="size-3.5 shrink-0" aria-hidden />
                    <span className="truncate">{p.address}</span>
                  </p>
                )}
                {p.distanceKm != null && (
                  <p className="text-xs font-bold text-primary">
                    {formatDistance(p.distanceKm)}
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
    <section aria-hidden className="py-8 sm:py-12">
      <div className={`${container} ${gutter} flex flex-col gap-5`}>
        <div className="h-8 w-2/3 max-w-sm animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
        <div className="flex gap-4 overflow-hidden">
          {[0, 1, 2].map((i) => (
            <div key={i} className="w-[68%] max-w-[16rem] shrink-0">
              <div className="aspect-[4/3] animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
              <div className="mt-3 h-4 w-1/2 animate-pulse rounded bg-muted motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export async function FeaturedProviders(): Promise<React.JSX.Element | null> {
  const visitor = await getVisitorLocation();
  const providers = await getFeaturedProviders(8, visitor);
  if (providers.length < MIN_PROVIDERS) return null;
  return <ProviderRail providers={providers} nearYou={!!visitor} />;
}
