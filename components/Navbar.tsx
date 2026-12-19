// components/Navbar.tsx
"use client";

import * as React from "react";
import { Suspense } from "react";
import { FreshpointLogo } from "@/components/icons/FreshpointLogo";
import { usePathname } from "next/navigation";

import { NavbarContent } from "./NavbarContent";

export default function Navbar() {
  const pathname = usePathname();

  // Hide global navbar on any business pages
  if (pathname?.startsWith("/business")) return null;

  return (
    <Suspense
      fallback={
        <nav className="sticky top-0 z-40 w-full px-4 sm:px-6 border-b border-border bg-background h-14 lg:h-16 flex items-center select-none">
          <div className="max-w-7xl w-full mx-auto flex justify-between items-center">
            <div className="flex items-center animate-pulse">
              <FreshpointLogo size={36} />
            </div>
            <div className="w-24 h-8 bg-muted rounded-xl animate-pulse" />
          </div>
        </nav>
      }
    >
      <NavbarContent />
    </Suspense>
  );
}
