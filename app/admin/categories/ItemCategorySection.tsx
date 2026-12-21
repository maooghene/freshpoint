"use client";

import * as React from "react";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { CategoryScope } from "@prisma/client";

export interface ItemCategoryRow {
  id: string;
  name: string;
  scope: CategoryScope;
  isActive: boolean;
}

interface ItemCategorySectionProps {
  categories: ItemCategoryRow[];
  newName: string;
  newScope: CategoryScope;
  setNewName: (val: string) => void;
  setNewScope: (scope: CategoryScope) => void;
  onAdd: () => Promise<void>;
  onToggle: (id: string, currentStatus: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  busy: boolean;
}

export function ItemCategorySection({
  categories,
  newName,
  newScope,
  setNewName,
  setNewScope,
  onAdd,
  onToggle,
  onDelete,
  busy,
}: ItemCategorySectionProps) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-foreground">
          Item and service groups
        </h2>
        <p className="text-sm text-muted-foreground">
          Groups shops use to organise what they sell.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          placeholder="Name, for example Skincare"
          aria-label="Group name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="h-12 w-full rounded-2xl border border-border bg-background px-4 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm sm:max-w-xs"
        />
        <select
          value={newScope}
          onChange={(e) => setNewScope(e.target.value as CategoryScope)}
          aria-label="What it is for"
          className="h-12 w-full rounded-2xl border border-border bg-background px-4 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm sm:max-w-[180px]"
        >
          <option value="BOTH">Both</option>
          <option value="PRODUCT">Product only</option>
          <option value="SERVICE">Service only</option>
        </select>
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
                {cat.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {cat.scope === "BOTH"
                  ? "Products and services"
                  : cat.scope === "PRODUCT"
                    ? "Products only"
                    : "Services only"}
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
