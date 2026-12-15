"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/lib/toast";

export default function PayoutForm({
  businessId,
  hasAccount,
}: {
  businessId: string;
  hasAccount: boolean;
}) {
  const router = useRouter();
  const url = `/api/businesses/${businessId}/payout-account`;
  const [banks, setBanks] = useState<{ name: string; code: string }[]>([]);
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(url)
      .then((res) => res.json())
      .then((data) => setBanks(data.banks ?? []))
      .catch(() => setError("Could not load the list of banks. Refresh the page."));
  }, [url]);

  // The first press shows the account name; the second saves it.
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bankCode, accountNumber, confirm: Boolean(accountName) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
      } else if (data.saved) {
        toast.success("Payout account saved.");
        setAccountName("");
        setAccountNumber("");
        router.refresh();
      } else {
        setAccountName(data.accountName);
      }
    } catch {
      setError("We could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-border bg-card p-5">
      <h2 className="font-bold text-foreground">
        {hasAccount ? "Change account" : "Add your account"}
      </h2>
      <select
        required
        aria-label="Bank"
        value={bankCode}
        onChange={(e) => {
          setBankCode(e.target.value);
          setAccountName("");
        }}
        className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground"
      >
        <option value="">Choose your bank</option>
        {banks.map((bank, i) => (
          <option key={`${bank.code}-${i}`} value={bank.code}>
            {bank.name}
          </option>
        ))}
      </select>
      <Input
        required
        aria-label="Account number"
        inputMode="numeric"
        pattern="\d{10}"
        maxLength={10}
        placeholder="10-digit account number"
        value={accountNumber}
        onChange={(e) => {
          setAccountNumber(e.target.value.replace(/\D/g, ""));
          setAccountName("");
        }}
        className="h-11 rounded-xl"
      />
      {accountName && (
        <p className="text-sm text-foreground">
          Account name: <strong>{accountName}</strong>. Press save if this is correct.
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy} className="h-11 w-full rounded-xl font-bold">
        {busy ? "Please wait..." : accountName ? "Save account" : "Check account"}
      </Button>
    </form>
  );
}
