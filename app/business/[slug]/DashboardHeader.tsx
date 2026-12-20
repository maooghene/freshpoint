import * as React from "react";
import { step } from "@/components/landing/styles";

interface DashboardHeaderProps {
  ownerName: string;
}

export default function DashboardHeader({ ownerName }: DashboardHeaderProps) {
  // ownerName arrives as ", Mao" (or "" when we do not know the name).
  const firstName = ownerName.replace(/^,\s*/, "");
  return (
    <header className="flex min-w-0 flex-col gap-2">
      <h1
        style={step("--d", 0)}
        className="fp-rise text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl"
      >
        Welcome back
        {firstName && (
          <>
            ,{" "}
            <span className="inline-block max-w-full break-words bg-gradient-to-r from-primary to-emerald-500 bg-clip-text pb-[0.1em] text-transparent">
              {firstName}
            </span>
          </>
        )}
      </h1>
      <p
        style={step("--d", 1)}
        className="fp-rise text-sm leading-relaxed text-muted-foreground sm:text-base"
      >
        See how your business is doing today.
      </p>
    </header>
  );
}
