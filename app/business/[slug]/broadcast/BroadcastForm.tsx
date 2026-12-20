"use client";

import { toast } from "@/lib/toast";
import { FormEvent, useState } from "react";
import { PageHeading, fieldClass } from "@/components/business/PageHeading";

export default function BroadcastForm({ businessId }: { businessId: string }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    setStatus("");
    setBusy(true);
    const form = new FormData(formEl);
    try {
      const response = await fetch(`/api/businesses/${businessId}/broadcast`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: form.get("title"), message: form.get("message") }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        toast.success("Your message has been sent.");
        formEl.reset();
      } else {
        const message = data.error || "We could not send your message.";
        setStatus(message);
        toast.error(message);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeading
        plain="Send a"
        accent="message"
        description="Write a short message and your customers will see it. Keep it clear and friendly."
      />
      <form onSubmit={submit} className="fp-rise space-y-4 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <input name="title" required minLength={3} placeholder="Title" className={fieldClass} />
        <textarea name="message" required minLength={5} placeholder="Your message" rows={5} className={fieldClass} />
        <button
          disabled={busy}
          className="fp-press h-12 w-full cursor-pointer rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
        >
          {busy ? "Please wait..." : "Send message"}
        </button>
        {status && <p role="alert" className="text-sm font-semibold text-destructive">{status}</p>}
      </form>
    </div>
  );
}
