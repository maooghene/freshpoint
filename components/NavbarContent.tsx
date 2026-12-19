// components/NavbarContent.tsx
"use client";

import * as React from "react";
import Link from "next/link";
import { FreshpointLogo } from "@/components/icons/FreshpointLogo";
import { useNavbarRouting } from "./navbar/useNavbarRouting";
import { NavbarActions } from "./navbar/NavbarActions";

export function NavbarContent() {
  const {
    isCurrentlyInBusinessDashboard,
    businessId,
    hasBusinessAccess,
    merchantDashboardHref,
    portalLabel,
  } = useNavbarRouting();

  return (
    <nav className="sticky top-0 z-40 w-full px-4 sm:px-6 border-b border-border bg-background h-14 lg:h-16 flex items-center select-none">
      <div className="max-w-7xl w-full mx-auto flex justify-between items-center gap-4">
        {/* LOGO CONTAINER LINK */}
        <Link
          href={
            isCurrentlyInBusinessDashboard && businessId
              ? `/business/${businessId}`
              : "/"
          }
          className="flex items-center gap-2 shrink-0"
        >
          <FreshpointLogo size={36} />
          {isCurrentlyInBusinessDashboard && (
            <span className="text-xs px-1.5 py-0.5 bg-primary/10 rounded text-muted-foreground font-mono">
              Biz
            </span>
          )}
        </Link>

        {/* ACTIONS & AUTHENTICATION SECTOR */}
        <NavbarActions
          isCurrentlyInBusinessDashboard={isCurrentlyInBusinessDashboard}
          businessId={businessId}
          // 🌟 FIXED: Coerced directly here to guarantee a strict primitive boolean type to NavbarActions
          hasBusinessAccess={!!hasBusinessAccess}
          merchantDashboardHref={merchantDashboardHref}
        />
      </div>
    </nav>
  );
}
