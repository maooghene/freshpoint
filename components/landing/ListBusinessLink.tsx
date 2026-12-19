"use client";

import * as React from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";

/**
 * "List your business" link. Sends signed-in users straight to
 * /register-business and signed-out visitors to /sign-up, exactly like the
 * invite in the top Banner does today.
 */
export function ListBusinessLink({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}): React.JSX.Element {
  const { user } = useUser();
  return (
    <Link href={user ? "/register-business" : "/sign-up"} className={className}>
      {children}
    </Link>
  );
}
