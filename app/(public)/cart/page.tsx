"use client";

import Image from "next/image";
import Link from "next/link";
import { useAppSelector, useAppDispatch } from "@/lib/store";
import {
  removeItemFromCart,
  updateItemQuantity,
  clearCart,
  CartItem,
} from "@/lib/features/cartSlice";
import { Button } from "@/components/ui/button";
import {
  EmptyState,
  PageContainer,
  PageHeader,
  PageShell,
  surface,
} from "@/components/shell/page";
import { step } from "@/components/landing/styles";
import {
  Trash2Icon,
  ShoppingBagIcon,
  PackageOpen,
  MinusIcon,
  PlusIcon,
  ArrowLeftIcon,
} from "lucide-react";

export default function CartPage() {
  const dispatch = useAppDispatch();
  const { items, totalAmount, totalQuantity } = useAppSelector(
    (state) => state.cart,
  );

  const currency = "₦";

  if (items.length === 0) {
    return (
      <PageShell>
        <PageContainer>
          <EmptyState
            icon={<PackageOpen className="size-6" aria-hidden />}
            title="Your cart is empty"
            text="Products you add will show up here. Find something you like from a nearby place."
            action={
              <Button asChild className="fp-press h-11 rounded-full px-6 font-semibold">
                <Link href="/explore">Find products</Link>
              </Button>
            }
          />
        </PageContainer>
      </PageShell>
    );
  }

  const stepper =
    "flex size-9 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <PageShell>
      <PageContainer className="space-y-6 sm:space-y-8">
        <div className="flex items-end justify-between gap-4">
          <PageHeader
            eyebrow="Cart"
            title="Your cart"
            description={`${totalQuantity} item${totalQuantity !== 1 ? "s" : ""} in your cart`}
          />
          <button
            type="button"
            onClick={() => dispatch(clearCart())}
            className="mb-1 cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            Clear cart
          </button>
        </div>

        <div className="flex flex-col items-start gap-6 lg:flex-row lg:gap-8">
          <ul className="w-full flex-1 space-y-3 sm:space-y-4">
            {items.map((item: CartItem, index: number) => (
              <li
                key={item.id}
                style={step("--i", index % 4)}
                className={`fp-reveal ${surface} flex flex-col gap-4 p-4 transition-colors hover:border-primary/30 sm:flex-row sm:items-center sm:gap-5 sm:p-5`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl border border-border/60 bg-muted sm:size-24">
                    <Image
                      src={item.image || "/placeholder-product.jpg"}
                      fill
                      sizes="96px"
                      className="object-cover"
                      alt={item.name}
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="line-clamp-2 text-base font-bold leading-snug tracking-tight">
                      {item.name}
                    </h3>
                    {item.variantLabel && (
                      <span className="inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                        {item.variantLabel}
                      </span>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {currency}
                      {Number(item.price).toLocaleString()} each
                    </p>
                    <p className="text-lg font-extrabold text-primary">
                      {currency}
                      {Number(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                  <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1">
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          updateItemQuantity({
                            itemId: item.itemId,
                            variantId: item.variantId ?? null,
                            quantity: item.quantity - 1,
                          }),
                        )
                      }
                      disabled={item.quantity <= 1}
                      className={stepper}
                      aria-label="Fewer"
                    >
                      <MinusIcon size={13} />
                    </button>
                    <span className="w-8 text-center text-sm font-bold" aria-live="polite">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          updateItemQuantity({
                            itemId: item.itemId,
                            variantId: item.variantId ?? null,
                            quantity: item.quantity + 1,
                          }),
                        )
                      }
                      className={stepper}
                      aria-label="More"
                    >
                      <PlusIcon size={13} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        removeItemFromCart({
                          itemId: item.itemId,
                          variantId: item.variantId ?? null,
                        }),
                      )
                    }
                    className="cursor-pointer rounded-full p-2.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2Icon size={18} />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <aside className="w-full shrink-0 lg:sticky lg:top-24 lg:w-80">
            <div className={`${surface} space-y-5 p-5 sm:p-6`}>
              <h2 className="text-lg font-extrabold tracking-tight">Summary</h2>

              <ul className="space-y-2.5">
                {items.map((item: CartItem) => (
                  <li key={item.id} className="flex justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate text-muted-foreground">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="shrink-0 font-semibold">
                      {currency}
                      {Number(item.price * item.quantity).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="font-bold">Total</span>
                <span className="text-xl font-extrabold text-primary">
                  {currency}
                  {Number(totalAmount).toLocaleString()}
                </span>
              </div>

              <Button
                asChild
                size="lg"
                className="fp-press h-12 w-full rounded-full text-base font-semibold shadow-sm"
              >
                <Link href="/checkout/products">
                  <ShoppingBagIcon className="mr-2 size-4" aria-hidden />
                  Go to checkout
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-10 w-full rounded-full font-semibold"
              >
                <Link href="/explore">
                  <ArrowLeftIcon className="mr-2 size-4" aria-hidden />
                  Keep shopping
                </Link>
              </Button>
            </div>
          </aside>
        </div>
      </PageContainer>
    </PageShell>
  );
}
