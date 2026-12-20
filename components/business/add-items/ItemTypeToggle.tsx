"use client";

import React from "react";
import { PackageIcon, ConciergeBellIcon } from "lucide-react";
import { ItemType } from "./index";

interface ItemTypeToggleProps {
  type: ItemType;
  setType: (type: ItemType) => void;
  loading: boolean;
}

export function ItemTypeToggle({
  type,
  setType,
  loading,
}: ItemTypeToggleProps): React.JSX.Element {
  return (
    <div role="tablist"
      aria-label="What are you adding?"
      className="mb-6 flex w-full gap-1 rounded-full border border-border bg-secondary/50 p-1 sm:w-fit">
      <button
        type="button"
        disabled={loading}
        role="tab"
        aria-selected={type === "SERVICE"}
        onClick={() => setType("SERVICE")}
        className={`flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold transition-all cursor-pointer sm:flex-none ${
          type === "SERVICE"
            ? "bg-card text-primary shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <ConciergeBellIcon size={16} /> Service
      </button>
      <button
        type="button"
        disabled={loading}
        role="tab"
        aria-selected={type === "PRODUCT"}
        onClick={() => setType("PRODUCT")}
        className={`flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold transition-all cursor-pointer sm:flex-none ${
          type === "PRODUCT"
            ? "bg-card text-primary shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <PackageIcon size={16} /> Product
      </button>
    </div>
  );
}
