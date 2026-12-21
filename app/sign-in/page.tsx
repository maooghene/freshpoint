// app/sign-in/page.tsx
import * as React from "react";
import { SignIn } from "@clerk/nextjs";

export default function SignInPage(): React.JSX.Element {
  return (
    <div className="relative flex min-h-dvh w-full items-start justify-center overflow-hidden bg-background px-4 py-8 sm:items-center sm:py-16">
      <div className="pointer-events-none absolute left-1/2 top-1/4 -z-10 size-96 -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" />
      <SignIn
        appearance={{
          variables: { colorPrimary: "#4B2E83", borderRadius: "1rem" },
          elements: {
            card: "shadow-xl rounded-3xl border border-border",
            formButtonPrimary: "rounded-full normal-case font-bold",
          },
        }}
        routing="hash" fallbackRedirectUrl="/" signUpUrl="/sign-up" />
    </div>
  );
}
