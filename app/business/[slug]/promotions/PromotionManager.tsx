"use client";

import { toast } from "@/lib/toast";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeading, fieldClass } from "@/components/business/PageHeading";

interface ActivePromotion {
  id: string;
  title: string;
  details: string | null;
  endsAt: string;
}

const DURATIONS: { label: string; hours: number }[] = [
  { label: "6 hours", hours: 6 },
  { label: "24 hours", hours: 24 },
  { label: "3 days", hours: 72 },
  { label: "7 days", hours: 168 },
  { label: "14 days", hours: 336 },
  { label: "30 days", hours: 720 },
];

export default function PromotionManager({
  businessId,
  active,
}: {
  businessId: string;
  active: ActivePromotion | null;
}) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const hours = Number(form.get("hours"));
    try {
      const response = await fetch(`/api/businesses/${businessId}/promotion`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.get("title"),
          details: form.get("details"),
          endsAt: new Date(Date.now() + hours * 3600 * 1000).toISOString(),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message = data.error || "We could not start the offer.";
        setStatus(message);
        toast.error(message);
        return;
      }
      toast.success("Your offer has started. Customers can see it now.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function end() {
    if (!window.confirm("End this offer now? Customers will stop seeing it.")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/businesses/${businessId}/promotion`, { method: "DELETE" });
      if (res.ok) toast.success("Offer ended.");
      else toast.error("We could not end the offer. Please try again.");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (active) {
    return (
      <div className="space-y-5">
        <PageHeading plain="Your offer is" accent="running" description="Customers can see it on your shop page right now." />
        <div className="fp-pop space-y-4 rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-5 shadow-sm sm:p-6">
        <div>
          <p className="text-lg font-bold">{active.title}</p>
          {active.details && (
            <p className="mt-1 text-sm text-muted-foreground whitespace-pre-line">
              {active.details}
            </p>
          )}
          <p className="mt-3 text-sm">
            Ends {new Date(active.endsAt).toLocaleString()}. Customers see a
            countdown on your shop page and cannot close it.
          </p>
        </div>
        <button
          onClick={end}
          disabled={busy}
          className="fp-press h-11 cursor-pointer rounded-full border border-border bg-card px-6 text-sm font-bold hover:bg-muted disabled:opacity-60"
        >
          End offer now
        </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
    <PageHeading plain="Start an" accent="offer" description="A banner with a live countdown shows at the top of your shop page until the offer ends. Only one offer can run at a time." />
    <form onSubmit={start} className="fp-rise space-y-4 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <input
        name="title"
        required
        minLength={3}
        maxLength={80}
        placeholder="Example: 20% off all haircuts"
        className={fieldClass}
      />
      <textarea
        name="details"
        maxLength={300}
        rows={3}
        placeholder="More details (optional): who can get it and how"
        className={fieldClass}
      />
      <label className="block text-sm font-semibold">
        How long should it run?
        <select
          name="hours"
          defaultValue={72}
          className={`${fieldClass} mt-1`}
        >
          {DURATIONS.map((d) => (
            <option key={d.hours} value={d.hours}>
              {d.label}
            </option>
          ))}
        </select>
      </label>
      <button
        disabled={busy}
        className="fp-press h-12 w-full cursor-pointer rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
      >
        {busy ? "Please wait..." : "Start offer"}
      </button>
      {status && <p role="alert" className="text-sm font-semibold text-destructive">{status}</p>}
    </form>
    </div>
  );
}
