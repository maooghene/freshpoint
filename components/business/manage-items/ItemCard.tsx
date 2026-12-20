"use client";

import * as React from "react";
import Image from "next/image";
import {
  PackageIcon,
  ConciergeBell,
  Clock,
  ChevronDownIcon,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { isSaleActive } from "@/lib/pricing";
import { ItemActions } from "./ItemActions";
import type { ProductItem, ServiceItem } from "./types";

type Props =
  | {
      kind: "SERVICE";
      item: ServiceItem;
      currency: string;
      index: number;
      onToggle: (id: string, type: "SERVICE") => Promise<void>;
      onEdit: (item: ServiceItem) => void;
      onDelete: (id: string, type: "SERVICE") => Promise<void>;
    }
  | {
      kind: "PRODUCT";
      item: ProductItem;
      currency: string;
      index: number;
      onToggle: (id: string, type: "PRODUCT") => Promise<void>;
      onEdit: (item: ProductItem) => void;
      onDelete: (id: string, type: "PRODUCT") => Promise<void>;
    };

export function ItemCard(props: Props) {
  const { kind, item, currency, index } = props;
  const [open, setOpen] = React.useState(false);
  const product = kind === "PRODUCT" ? (item as ProductItem) : null;
  const variants = product?.variants ?? [];
  const hasVariants = variants.length > 0;
  const onSale = isSaleActive(item);

  const toggle = () =>
    kind === "SERVICE"
      ? props.onToggle(item.id, "SERVICE")
      : props.onToggle(item.id, "PRODUCT");

  return (
    <li
      className="fp-reveal rounded-3xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
      style={{ ["--i" as string]: Math.min(index, 8) }}
    >
      <div className="flex items-start gap-3">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl border border-border/50 bg-muted/40 flex items-center justify-center">
          {item.image ? (
            <Image
              fill
              src={item.image}
              alt={item.name}
              className="object-cover"
              sizes="64px"
            />
          ) : kind === "SERVICE" ? (
            <ConciergeBell className="size-6 text-primary/50" />
          ) : (
            <PackageIcon className="size-6 text-primary/50" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate text-base font-bold text-foreground">
              {item.name}
            </p>
            <div className="-mr-1 -mt-1 shrink-0">
              <ItemActions
                onEdit={() =>
                  kind === "SERVICE"
                    ? props.onEdit(item as ServiceItem)
                    : props.onEdit(item as ProductItem)
                }
                onDelete={() =>
                  void toast.promise(
                    kind === "SERVICE"
                      ? props.onDelete(item.id, "SERVICE")
                      : props.onDelete(item.id, "PRODUCT"),
                    {
                      pending: "Deleting...",
                      success: "Item deleted",
                      error: "Could not delete this item",
                    },
                  )
                }
              />
            </div>
          </div>
          <p className="line-clamp-1 text-sm text-muted-foreground">
            {item.description || "No description yet."}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-base font-black text-primary">
              {currency}
              {item.price.toLocaleString()}
            </span>
            {onSale && (
              <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-bold text-destructive">
                Sale {currency}
                {item.salePrice?.toLocaleString()}
              </span>
            )}
            <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
              {kind === "SERVICE" ? (
                <>
                  <Clock className="size-3.5" />
                  {(item as ServiceItem).duration} mins
                </>
              ) : (
                <>
                  <PackageIcon className="size-3.5" />
                  {product?.stock ?? 0} in stock
                </>
              )}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
        <button
          type="button"
          onClick={() =>
            void toast.promise(toggle(), {
              pending: "Saving...",
              success: item.isActive ? "Item hidden" : "Item is now live",
              error: "Could not save",
            })
          }
          aria-pressed={item.isActive}
          title={item.isActive ? "Tap to hide this item" : "Tap to show this item"}
          className={`inline-flex h-9 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-4 text-xs font-bold transition-colors ${
            item.isActive
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600"
              : "border-border bg-muted/40 text-muted-foreground"
          }`}
        >
          <span
            className={`size-2 rounded-full ${item.isActive ? "bg-emerald-500" : "bg-muted-foreground/40"}`}
          />
          {item.isActive ? "Live" : "Hidden"}
        </button>

        {hasVariants && (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="inline-flex h-9 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-3 text-xs font-semibold text-muted-foreground hover:bg-secondary"
          >
            Sizes and colours
            <ChevronDownIcon
              className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </div>

      {hasVariants && open && (
        <div className="mt-3 flex flex-wrap gap-2 rounded-2xl bg-secondary/40 p-3">
          {variants.map((v) => (
            <div
              key={v.id}
              className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium"
            >
              {v.size && <span className="font-bold">Size {v.size}</span>}
              {v.color && (
                <span className="text-muted-foreground">{v.color}</span>
              )}
              <span className="border-l border-border pl-2 font-bold">
                {v.stock} left
              </span>
            </div>
          ))}
        </div>
      )}
    </li>
  );
}
