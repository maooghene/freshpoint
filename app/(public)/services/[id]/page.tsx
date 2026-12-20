"use client";

import { PriceTag } from "@/components/PriceTag";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import {
  BackLink,
  EmptyState,
  LoadingState,
  PageContainer,
  PageShell,
} from "@/components/shell/page";
import { step } from "@/components/landing/styles";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  CalendarCheck,
  Clock,
  CreditCard,
  Store,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";

// Aligned cleanly with your central Prisma Item configuration setup
interface UnifiedItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  originalPrice?: number | null;
  type: "SERVICE" | "PRODUCT";
  image: string | null;
  duration: number | null;
  businessId: string;
  business?: {
    name: string;
    slug: string;
  };
}

export default function ServicePage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params?.id === "string" ? params.id : undefined;

  const [service, setService] = useState<UnifiedItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchServiceDetails = async () => {
      try {
        if (!id) {
          setError("Invalid structural service link");
          setLoading(false);
          return;
        }

        // Targets your central multi-tenant unified inventory route
        const res = await fetch(`/api/items/${id}`, {
          method: "GET",
          cache: "no-store",
        });

        const text = await res.text();

        if (!res.ok) {
          throw new Error(text || "Failed to fetch workspace treatment spec");
        }

        const data: UnifiedItem = JSON.parse(text);
        setService(data);
      } catch (err) {
        console.error("Fetch execution error:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load treatment specs",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchServiceDetails();
  }, [id]);

  if (loading) return <LoadingState text="Loading service..." />;

  if (error || !service) {
    return (
      <PageShell>
        <PageContainer>
          <EmptyState
            icon={<Store className="size-6" aria-hidden />}
            title="We could not find this service"
            text="It may have been removed, or the link is old."
            action={
              <Button
                onClick={() => router.push("/explore")}
                variant="outline"
                className="rounded-full"
              >
                <ArrowLeft className="mr-2 size-4" /> See all places
              </Button>
            }
          />
        </PageContainer>
      </PageShell>
    );
  }

  const nextSteps = [
    { icon: CalendarCheck, title: "Pick a time", text: "Choose a day and time that suits you." },
    { icon: CreditCard, title: "Pay online", text: "Pay safely. You get a confirmation." },
    { icon: MapPin, title: "Show up", text: "Go to the place at your time." },
  ];

  return (
    <PageShell>
      <PageContainer>
        <BackLink
          href={service.business ? `/explore/${service.business.slug}` : "/explore"}
        >
          {service.business ? service.business.name : "All places"}
        </BackLink>

        <div className="grid items-start gap-6 md:grid-cols-2 md:gap-10">
          <div className="fp-pop relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border bg-muted shadow-sm">
            <ImageWithFallback
              src={service.image}
              alt={service.name}
              icon={Activity}
              label="Service"
              sizes="(min-width: 768px) 50vw, 100vw"
            />
          </div>

          <div className="flex flex-col gap-5">
            <div className="space-y-3">
              {service.business && (
                <Link
                  href={`/explore/${service.business.slug}`}
                  style={step("--d", 0)}
                  className="fp-rise inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary"
                >
                  <Store className="size-3.5" aria-hidden />
                  {service.business.name}
                </Link>
              )}
              <h1
                style={step("--d", 1)}
                className="fp-rise text-3xl font-extrabold tracking-tight text-balance sm:text-4xl"
              >
                {service.name}
              </h1>
              <p
                style={step("--d", 2)}
                className="fp-rise text-2xl font-extrabold text-primary"
              >
                <PriceTag
                  price={service.price}
                  originalPrice={service.originalPrice}
                />
              </p>
              {service.duration && (
                <p className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-semibold">
                  <Clock className="size-3.5" aria-hidden />
                  About {service.duration} minutes
                </p>
              )}
            </div>

            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {service.description ||
                "The provider has not added a description yet."}
            </p>

            <Button
              asChild
              size="lg"
              className="fp-press h-12 w-full rounded-full text-base font-semibold shadow-sm sm:w-fit sm:px-10"
            >
              <Link href={`/book/${service.id}`}>Book now</Link>
            </Button>

            <ul className="grid gap-3 rounded-3xl border border-border bg-card p-4 shadow-sm sm:grid-cols-3">
              {nextSteps.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-start gap-3 sm:flex-col">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-emerald-500 text-primary-foreground">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{title}</span>
                    <span className="block text-xs text-muted-foreground">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </PageContainer>
    </PageShell>
  );
}
