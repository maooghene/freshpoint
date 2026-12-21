"use client";

import * as React from "react";
import { PlusIcon, Trash2Icon } from "lucide-react";

export interface BusinessCategoryRow {
  id: string;
  label: string;
  value: string;
  isActive: boolean;
}

interface BusinessCategorySectionProps {
  categories: BusinessCategoryRow[];
  newLabel: string;
  newValue: string;
  setNewLabel: (val: string) => void;
  setNewValue: (val: string) => void;
  onAdd: () => Promise<void>;
  onToggle: (id: string, currentStatus: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  busy: boolean;
}

export function BusinessCategorySection({
  categories,
  newLabel,
  newValue,
  setNewLabel,
  setNewValue,
  onAdd,
  onToggle,
  onDelete,
  busy,
}: BusinessCategorySectionProps) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-foreground">Shop types</h2>
        <p className="text-sm text-muted-foreground">
          The kinds of shops people can pick when they register. The code (for
          example BARBER) is used in links.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          placeholder="Name, for example Barbershops"
          aria-label="Shop type name"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          className="h-12 w-full rounded-2xl border border-border bg-background px-4 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm sm:max-w-xs"
        />
        <input
          placeholder="Code, for example BARBER"
          aria-label="Shop type code"
          value={newValue}
          onChange={(e) => setNewValue(e.target.value)}
          className="h-12 w-full rounded-2xl border border-border bg-background px-4 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm sm:max-w-xs"
        />
        <button
          type="button"
          onClick={onAdd}
          disabled={busy}
          className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
        >
          <PlusIcon className="size-4" /> Add
        </button>
      </div>

      <div className="rounded-3xl border border-border bg-card overflow-hidden shadow-sm">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 border-b border-border last:border-b-0"
          >
            <div className="min-w-0">
              <p className="font-semibold text-sm text-foreground truncate">
                {cat.label}
              </p>
              <p className="text-xs text-muted-foreground font-mono">
                {cat.value}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => onToggle(cat.id, !cat.isActive)}
                className={`h-11 cursor-pointer text-sm font-bold px-4 rounded-full border ${
                  cat.isActive
                    ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                    : "bg-muted text-muted-foreground border-border"
                }`}
              >
                {cat.isActive ? "Showing" : "Hidden"}
              </button>
              <button
                aria-label="Delete"
                onClick={() => onDelete(cat.id)}
                className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-border text-muted-foreground hover:text-red-500 hover:border-red-500/30"
              >
                <Trash2Icon className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
