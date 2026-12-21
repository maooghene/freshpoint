"use client";
import { toast } from "@/lib/toast";
import * as React from "react";
import { useState } from "react";
import { CheckIcon, Loader2 } from "lucide-react";
import type { SubscriptionTier } from "@prisma/client";
import { downgradeToStarter } from "./actions";

interface SubscriptionTierCardProps {
  businessId: string;
  slug: string;
  tier: SubscriptionTier;
  label: string;
  price: string;
  commissionRate: number;
  features: string[];
  isCurrent: boolean;
  /** True while this business is running a free trial of its current plan. */
  isOnTrial?: boolean;
  /** True when this business can still start its one free trial. */
  trialAvailable?: boolean;
  trialDays?: number;
  /** Short value note shown under the feature list (e.g. break-even). */
  note?: string;
  staffOptions?: { id: string; name: string }[];
  locationOptions?: { id: string; name: string; isPrimary: boolean }[];
}

export default function SubscriptionTierCard({
  businessId,
  slug,
  tier,
  label,
  price,
  commissionRate,
  features,
  isCurrent,
  isOnTrial = false,
  trialAvailable = false,
  trialDays = 14,
  note,
  staffOptions = [],
  locationOptions = [],
}: SubscriptionTierCardProps) {
  const [isPending, setIsPending] = useState(false);
  const [showDowngradeChoices, setShowDowngradeChoices] = useState(false);
  const [keptStaffIds, setKeptStaffIds] = useState<string[]>(
    staffOptions.slice(0, 1).map(({ id }) => id),
  );
  const [keptLocationIds, setKeptLocationIds] = useState<string[]>(
    locationOptions
      .filter(({ isPrimary }) => isPrimary)
      .slice(0, 1)
      .map(({ id }) => id),
  );

  const handleClick = () => {
    if (tier === "STARTER") {
      setShowDowngradeChoices(true);
      return;
    }
    void runPlanChange();
  };

  const runPlanChange = async () => {
    if ((isCurrent && !isOnTrial) || isPending) return;
    setIsPending(true);
    try {
      const res = await fetch("/api/subscriptions/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId, tier, slug }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || "Could not start subscription checkout.");
        setIsPending(false);
        return;
      }
      const data: { authorizationUrl: string } = await res.json();
      window.location.href = data.authorizationUrl;
      return;
    } catch (err) {
      console.error("SUBSCRIPTION_ACTION_ERROR:", err);
      toast.error("Something went wrong. Please try again.");
      setIsPending(false);
    }
  };

  const startTrial = async () => {
    if (isPending || tier === "STARTER") return;
    setIsPending(true);
    try {
      const res = await fetch("/api/subscriptions/trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId, tier }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Could not start your free trial.");
        setIsPending(false);
        return;
      }
      window.location.reload();
    } catch (err) {
      console.error("SUBSCRIPTION_TRIAL_ERROR:", err);
      toast.error("Something went wrong. Please try again.");
      setIsPending(false);
    }
  };

  const requestDowngrade = async (timing: "now" | "period_end") => {
    if (isCurrent || isPending) return;
    setIsPending(true);

    try {
      if (tier === "STARTER") {
        const result = await downgradeToStarter(businessId, slug, timing, {
          staffIds: keptStaffIds,
          locationIds: keptLocationIds,
        });
        if (!result.success) {
          toast.error(result.error || "Downgrade failed. Please try again.");
        } else {
          setShowDowngradeChoices(false);
          toast.success(
            timing === "now"
              ? "Your plan has been changed to Starter."
              : "Done. Your paid plan stays active until it expires, then moves to Starter.",
          );
        }
      } else {
        const res = await fetch("/api/subscriptions/initiate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ businessId, tier, slug }),
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          toast.error(data.error || "Could not start subscription checkout.");
          setIsPending(false);
          return;
        }

        const data: { authorizationUrl: string } = await res.json();
        window.location.href = data.authorizationUrl;
        // Intentionally leave isPending=true here — we're navigating away,
        // so no need to reset it before the redirect happens.
        return;
      }
    } catch (err) {
      console.error("SUBSCRIPTION_ACTION_ERROR:", err);
      toast.error("Something went wrong. Please try again.");
    }

    setIsPending(false);
  };

  return (
    <div
      className={`relative rounded-3xl border p-6 flex flex-col justify-between bg-card transition-all duration-200 ${
        isCurrent
          ? "border-primary shadow-lg ring-1 ring-primary/20"
          : "border-border/60 hover:border-border shadow-sm"
      }`}
    >
      {isCurrent && (
        <span className="absolute -top-3 left-6 inline-flex items-center rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground tracking-wide">
          {isOnTrial ? "Free Trial" : "Current Plan"}
        </span>
      )}

      <div className="mb-6">
        <h2 className="text-xl font-extrabold tracking-tight text-foreground">
          {label}
        </h2>
        <div className="mt-4 flex items-baseline gap-1">
          <span className="text-3xl font-extrabold tracking-tight text-foreground">
            {price}
          </span>
          {tier !== "STARTER" && (
            <span className="text-sm font-medium text-muted-foreground">
              /month
            </span>
          )}
        </div>
        <p className="mt-2 text-xs font-semibold text-muted-foreground">
          {(commissionRate * 100).toFixed(0)}% Platform Commission
        </p>
      </div>

      <ul className="space-y-3.5 flex-1 mb-8">
        {features.map((feature, idx) => (
          <li
            key={idx}
            className="flex items-start gap-3 text-sm text-foreground/80 leading-snug"
          >
            <CheckIcon className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {note && (
        <p className="mb-6 -mt-4 rounded-xl bg-muted/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
          {note}
        </p>
      )}

      {showDowngradeChoices && tier === "STARTER" && !isCurrent ? (
        <div className="space-y-3">
          {staffOptions.length > 1 && (
            <fieldset className="rounded-2xl border border-border p-3">
              <legend className="px-1 text-xs font-bold">
                Choose 1 team member to keep
              </legend>
              {staffOptions.map((staff) => (
                <label
                  key={staff.id}
                  className="flex items-center gap-2 py-1.5 text-sm"
                >
                  <input
                    type="radio"
                    name="downgradeStaff"
                    checked={keptStaffIds[0] === staff.id}
                    onChange={() => setKeptStaffIds([staff.id])}
                  />
                  {staff.name}
                </label>
              ))}
            </fieldset>
          )}
          {locationOptions.length > 1 && (
            <fieldset className="rounded-2xl border border-border p-3">
              <legend className="px-1 text-xs font-bold">
                Choose 1 location to keep
              </legend>
              {locationOptions.map((location) => (
                <label
                  key={location.id}
                  className="flex items-center gap-2 py-1.5 text-sm"
                >
                  <input
                    type="radio"
                    name="downgradeLocation"
                    checked={keptLocationIds[0] === location.id}
                    onChange={() => setKeptLocationIds([location.id])}
                  />
                  {location.name}
                  {location.isPrimary ? " (Primary)" : ""}
                </label>
              ))}
            </fieldset>
          )}
          <button
            type="button"
            onClick={() => void requestDowngrade("now")}
            disabled={isPending}
            className="w-full h-12 px-5 rounded-full font-bold text-sm bg-primary text-primary-foreground"
          >
            Downgrade now
          </button>
          <button
            type="button"
            onClick={() => void requestDowngrade("period_end")}
            disabled={isPending}
            className="w-full h-12 px-5 rounded-full font-bold text-sm border border-border"
          >
            Keep paid plan until expiry
          </button>
          <button
            type="button"
            onClick={() => setShowDowngradeChoices(false)}
            className="w-full text-sm text-muted-foreground py-2"
          >
            Cancel
          </button>
        </div>
      ) : isCurrent && isOnTrial && tier !== "STARTER" ? (
        <button
          type="button"
          onClick={() => void runPlanChange()}
          disabled={isPending}
          className="w-full h-12 px-5 rounded-full font-bold text-sm bg-primary text-primary-foreground flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {isPending ? "Please wait..." : `Subscribe to keep ${label}`}
        </button>
      ) : !isCurrent && tier !== "STARTER" && trialAvailable ? (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => void startTrial()}
            disabled={isPending}
            className="w-full h-12 px-5 rounded-full font-bold text-sm bg-primary text-primary-foreground shadow-md shadow-primary/10 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {isPending ? "Please wait..." : `Start ${trialDays}-day free trial`}
          </button>
          <button
            type="button"
            onClick={() => void runPlanChange()}
            disabled={isPending}
            className="w-full text-sm font-semibold text-muted-foreground underline underline-offset-4 py-2 disabled:opacity-60"
          >
            or subscribe now
          </button>
          <p className="text-center text-xs text-muted-foreground">
            No card needed to try it.
          </p>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          disabled={isCurrent || isPending}
          className={`w-full h-12 px-5 rounded-full font-bold text-sm tracking-tight transition-all duration-200 flex items-center justify-center gap-2 ${
            isCurrent
              ? "bg-muted text-muted-foreground cursor-not-allowed border border-border/40"
              : "bg-primary text-primary-foreground hover:bg-primary/95 shadow-md shadow-primary/10 active:scale-[0.98]"
          }`}
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {isCurrent
            ? "Active"
            : isPending
              ? "Please wait..."
              : tier === "STARTER"
                ? "Switch to Starter"
                : "Subscribe"}
        </button>
      )}
    </div>
  );
}
