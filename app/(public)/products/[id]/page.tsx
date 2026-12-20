"use client";

import { PRODUCT_VARIANTS_ENABLED } from "@/lib/launch-config";

import { PriceTag } from "@/components/PriceTag";
import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { toast } from "@/lib/toast";
import { useAppDispatch } from "@/lib/store";
import { addItemToCart } from "@/lib/features/cartSlice";
import { Button } from "@/components/ui/button";
import {
  EmptyState,
  LoadingState,
  PageContainer,
  PageShell,
} from "@/components/shell/page";
import { BackButton } from "@/components/shell/BackButton";
import { step } from "@/components/landing/styles";
import { Plus, Minus, ShoppingCart, ArrowLeft, Box } from "lucide-react";

const LOW_STOCK_THRESHOLD = 5;
const STOCK_POLL_INTERVAL_MS = 15000;

interface FreshpointItemVariant {
  id: string;
  size: string | null;
  color: string | null;
  price: number | null;
  stock: number;
}

interface FreshpointItemProduct {
  id: string;
  name: string;
  description: string | null;
  price: number;
  originalPrice?: number | null;
  image: string | null;
  businessId: string;
  stock: number | null;
  variants: FreshpointItemVariant[];
}

function variantLabel(v: FreshpointItemVariant): string {
  return [v.size, v.color].filter(Boolean).join(" / ") || "Option";
}

export default function ProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [product, setProduct] = useState<FreshpointItemProduct | null>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    null,
  );

  // Tracks whether this is the first load (shows spinner) vs a background
  // poll refresh (silent — no spinner flash while the user is browsing).
  const hasLoadedOnce = useRef(false);

  const productId = params?.id;

  const fetchProductDetails = useCallback(async () => {
    if (!productId) return;

    try {
      if (!hasLoadedOnce.current) setLoading(true);

      const res = await fetch(`/api/items/${productId}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Product data unavailable");

      const data = await res.json();
      setProduct(data);

      // Default to the first available variant once, on first load only —
      // don't clobber the user's active selection on background polls.
      if (
        !hasLoadedOnce.current &&
        Array.isArray(data.variants) &&
        data.variants.length > 0
      ) {
        const firstInStock =
          data.variants.find((v: FreshpointItemVariant) => v.stock > 0) ||
          data.variants[0];
        setSelectedVariantId(firstInStock.id);
      }

      setQty((currentQty) => {
        const stockCeiling =
          Array.isArray(data.variants) && data.variants.length > 0
            ? undefined // resolved below once selectedVariant is known
            : data.stock;
        if (typeof stockCeiling === "number" && stockCeiling > 0) {
          return Math.min(currentQty, stockCeiling);
        }
        return currentQty;
      });
    } catch (err) {
      console.error("FAILED TO FETCH PRODUCT SPECIFICATIONS:", err);
      if (!hasLoadedOnce.current) setProduct(null);
    } finally {
      hasLoadedOnce.current = true;
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    if (!params?.id) return;

    hasLoadedOnce.current = false;
    void fetchProductDetails();

    const intervalId = setInterval(() => {
      void fetchProductDetails();
    }, STOCK_POLL_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [params?.id, fetchProductDetails]);

  const hasVariants =
    PRODUCT_VARIANTS_ENABLED && !!product && product.variants.length > 0;
  const selectedVariant =
    hasVariants && product
      ? (product.variants.find((v) => v.id === selectedVariantId) ?? null)
      : null;

  // Effective price/stock: falls back to base product values when there
  // are no variants, or when a variant's price override is null.
  const effectivePrice = selectedVariant?.price ?? product?.price ?? 0;
  const effectiveStock = hasVariants
    ? (selectedVariant?.stock ?? 0)
    : (product?.stock ?? null);

  const isOutOfStock = hasVariants
    ? !selectedVariant || selectedVariant.stock <= 0
    : product?.stock !== null && (product?.stock ?? 0) <= 0;

  const isAtMaxQty =
    typeof effectiveStock === "number" && effectiveStock !== null
      ? qty >= effectiveStock
      : false;

  useEffect(() => {
    // Clamp quantity down whenever the selected variant changes to
    // something with less stock than the currently chosen qty.
    if (typeof effectiveStock === "number" && effectiveStock > 0) {
      setQty((q) => Math.min(q, effectiveStock));
    }
  }, [effectiveStock]);

  /** Validates and adds the current selection to the cart. Returns false if it could not. */
  const addCurrentItemToCart = (): boolean => {
    if (!product || isOutOfStock) return false;

    if (hasVariants && !selectedVariant) {
      toast.error("Please choose an option first.");
      return false;
    }

    dispatch(
      addItemToCart({
        businessId: product.businessId,
        item: {
          id: `${product.id}-${selectedVariant?.id ?? "base"}-${Date.now()}`,
          itemId: product.id,
          name: selectedVariant
            ? `${product.name} (${variantLabel(selectedVariant)})`
            : product.name,
          price: effectivePrice,
          quantity: qty,
          priceAtAdd: effectivePrice,
          image: product.image || null,
          variantId: selectedVariant?.id ?? null,
          variantLabel: selectedVariant ? variantLabel(selectedVariant) : null,
          maxStock: effectiveStock,
        },
      }),
    );

    return true;
  };

  const handleBuyNow = () => {
    if (!addCurrentItemToCart()) return;
    router.push("/checkout/products");
  };

  const handleAddToCart = () => {
    if (!product || !addCurrentItemToCart()) return;

    // The customer stays on the product page and can keep browsing. The toast
    // confirms the add and offers a direct jump to checkout (or the cart).
    toast.success(
      <div className="flex items-center justify-between gap-3">
        <span>
          {qty} × {product.name}
          {selectedVariant ? ` (${variantLabel(selectedVariant)})` : ""} added
          to cart
        </span>
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/checkout/products")}
            className="text-xs font-bold underline underline-offset-2"
          >
            Checkout
          </button>
          <button
            type="button"
            onClick={() => router.push("/cart")}
            className="text-xs font-semibold underline underline-offset-2 opacity-80"
          >
            View cart
          </button>
        </div>
      </div>,
    );

    // Reset quantity back to 1 so the next add starts fresh.
    setQty(1);
  };

  if (loading) return <LoadingState text="Loading product..." />;

  if (!product) {
    return (
      <PageShell>
        <PageContainer>
          <EmptyState
            icon={<Box className="size-6" aria-hidden />}
            title="We could not find this product"
            text="It may have been removed, or the link is old."
            action={
              <Button
                onClick={() => router.back()}
                variant="outline"
                className="rounded-full"
              >
                <ArrowLeft className="mr-2 size-4" /> Go back
              </Button>
            }
          />
        </PageContainer>
      </PageShell>
    );
  }

  const stepper =
    "flex size-10 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <PageShell>
      <PageContainer>
        <div className="flex items-center justify-between">
          <BackButton>Back</BackButton>
          <Link
            href="/cart"
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
          >
            <ShoppingCart className="size-4" aria-hidden />
            View cart
          </Link>
        </div>

        <div className="grid items-start gap-6 md:grid-cols-2 md:gap-10">
          <div className="fp-pop relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-3xl border border-border bg-muted shadow-sm md:mx-0 md:max-w-none">
            <Image
              src={product.image || "/placeholder-product.jpg"}
              alt={product.name}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
              priority
            />
          </div>

          <div className="flex flex-col gap-5">
            <div className="space-y-3">
              <h1
                style={step("--d", 1)}
                className="fp-rise text-3xl font-extrabold leading-tight tracking-tight text-balance sm:text-4xl"
              >
                {product.name}
              </h1>
              <p
                style={step("--d", 2)}
                className="fp-rise text-2xl font-extrabold text-primary"
              >
                <PriceTag
                  price={effectivePrice}
                  originalPrice={
                    selectedVariant?.price != null
                      ? null
                      : product?.originalPrice
                  }
                />
              </p>
              {typeof effectiveStock === "number" &&
                (effectiveStock <= 0 ? (
                  <span className="inline-block rounded-full bg-red-500/10 px-3 py-1 text-xs font-bold text-red-600 dark:text-red-400">
                    Out of stock
                  </span>
                ) : effectiveStock <= LOW_STOCK_THRESHOLD ? (
                  <span className="inline-block rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-400">
                    Only {effectiveStock} left
                  </span>
                ) : (
                  <span className="inline-block rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    In stock
                  </span>
                ))}
            </div>

            <p className="border-y border-border py-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {product.description ||
                "The seller has not added a description yet."}
            </p>

            {hasVariants && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Choose an option
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => {
                    const isSelected = v.id === selectedVariantId;
                    const isSoldOut = v.stock <= 0;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariantId(v.id)}
                        disabled={isSoldOut}
                        aria-pressed={isSelected}
                        className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-foreground hover:border-primary/50"
                        }`}
                      >
                        {variantLabel(v)}
                        {isSoldOut && " (sold out)"}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {!isOutOfStock && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  How many?
                </p>
                <div className="flex w-fit items-center gap-2 rounded-full border border-border bg-card p-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className={stepper}
                    disabled={qty <= 1}
                    aria-label="Fewer"
                  >
                    <Minus size={14} />
                  </button>
                  <span
                    className="w-10 text-center text-sm font-bold"
                    aria-live="polite"
                  >
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) =>
                        typeof effectiveStock === "number"
                          ? Math.min(effectiveStock, q + 1)
                          : q + 1,
                      )
                    }
                    className={stepper}
                    disabled={isAtMaxQty}
                    aria-label="More"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                {isAtMaxQty && (
                  <p className="text-xs font-medium text-muted-foreground">
                    That is all we have in stock.
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <Button
                onClick={handleBuyNow}
                size="lg"
                disabled={isOutOfStock || (hasVariants && !selectedVariant)}
                className="fp-press h-12 w-full cursor-pointer rounded-full text-base font-semibold shadow-sm disabled:cursor-not-allowed sm:w-auto sm:px-10"
              >
                {isOutOfStock ? "Out of stock" : "Buy now"}
              </Button>
              <Button
                onClick={handleAddToCart}
                size="lg"
                variant="outline"
                disabled={isOutOfStock || (hasVariants && !selectedVariant)}
                className="fp-press h-12 w-full cursor-pointer gap-2 rounded-full text-base font-semibold disabled:cursor-not-allowed sm:w-auto sm:px-8"
              >
                <ShoppingCart className="size-5" aria-hidden />
                Add to cart
              </Button>
            </div>
          </div>
        </div>
      </PageContainer>
    </PageShell>
  );
}
