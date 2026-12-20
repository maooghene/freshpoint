"use client";

import * as React from "react";
import { ServiceItem } from "./types";
import { ItemCard } from "./ItemCard";

interface ServicesTableProps {
  services: ServiceItem[];
  currency: string;
  onToggle: (id: string, type: "SERVICE") => Promise<void>;
  onEdit: (item: ServiceItem) => void;
  onDelete: (id: string, type: "SERVICE") => Promise<void>;
}

export function ServicesTable({
  services,
  currency,
  onToggle,
  onEdit,
  onDelete,
}: ServicesTableProps) {
  if (services.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-primary/20 bg-primary/5 px-6 py-12 text-center">
        <p className="text-base font-bold text-foreground">No services yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Use &quot;Add an item&quot; in the menu to add your first service.
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold tracking-tight text-foreground">
          Services
        </h2>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
          {services.length} {services.length === 1 ? "service" : "services"}
        </span>
      </div>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {services.map((service, i) => (
          <ItemCard
            key={service.id}
            kind="SERVICE"
            item={service}
            index={i}
            currency={currency}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </section>
  );
}
