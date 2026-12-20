"use client";

import * as React from "react";
import { ProductItem } from "./types";
import { ItemCard } from "./ItemCard";

interface ProductsTableProps {
  products: ProductItem[];
  currency: string;
  onToggle: (id: string, type: "PRODUCT") => Promise<void>;
  onEdit: (item: ProductItem) => void;
  onDelete: (id: string, type: "PRODUCT") => Promise<void>;
}

export function ProductsTable({
  products,
  currency,
  onToggle,
  onEdit,
  onDelete,
}: ProductsTableProps) {
  if (products.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold tracking-tight text-foreground">
          Products
        </h2>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
          {products.length} {products.length === 1 ? "product" : "products"}
        </span>
      </div>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {products.map((product, i) => (
          <ItemCard
            key={product.id}
            kind="PRODUCT"
            item={product}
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
