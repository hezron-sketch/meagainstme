"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Subcategory } from "@prisma/client";
import { Check, Loader2, ShoppingCart } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart-provider";
import { formatPrice } from "@/lib/format";
import { SUBCATEGORY_COLORS } from "@/lib/subcategory";
import { cn } from "@/lib/utils";

export interface ProductListItem {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  images: string[];
  stock: number;
  subcategory: Subcategory;
}

// Structure follows backmarket.com's "deal" card pattern (their promotional carousels, e.g.
// "Shop our best deals") rather than their plain category-grid cards: an elevated white card
// (rounded-xl, a faint shadow — their exact 12px radius / rgba(17,15,21,.05) shadow, not a hard
// border) with a green "deal" badge + green price shown only when actually on sale, and a
// separate outline "Add to cart" button below the card rather than inside it.
// Kept from the earlier pass: no per-card category chip (redundant with the section heading),
// and the Add to Cart button itself — Back Market's own deal cards do have one here too, so this
// is no longer a deviation from their pattern.
export function ProductCard({ product }: { product: ProductListItem }) {
  const { addToCart } = useCart();
  const [status, setStatus] = React.useState<"idle" | "adding" | "added">("idle");
  const outOfStock = product.stock <= 0;
  const onSale = !!product.compareAtPrice && product.compareAtPrice > product.price;
  const cardBg = SUBCATEGORY_COLORS[product.subcategory];

  async function handleAddToCart(event: React.MouseEvent) {
    event.preventDefault();
    if (outOfStock || status !== "idle") return;
    setStatus("adding");
    await addToCart(product.id, 1);
    setStatus("added");
    setTimeout(() => setStatus("idle"), 1800);
  }

  return (
    <div className="group">
      <Link
        href={`/shop/${product.slug}`}
        className="block overflow-hidden rounded-xl bg-card shadow-[0_2px_4px_0_rgba(17,15,21,0.05)]"
      >
        <div className="relative aspect-square overflow-hidden" style={{ backgroundColor: cardBg }}>
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className={cn(
              "object-cover transition-all duration-300 group-hover:scale-[1.03]",
              product.images[1] && "group-hover:opacity-0",
            )}
          />
          {product.images[1] && (
            <Image
              src={product.images[1]}
              alt=""
              aria-hidden
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover opacity-0 transition-opacity duration-300 group-hover:scale-[1.03] group-hover:opacity-100"
            />
          )}

          {onSale && !outOfStock && (
            <span
              className="absolute left-2.5 top-2.5 rounded px-1.5 py-0.5 text-xs font-semibold"
              style={{ backgroundColor: "hsl(var(--deal-bg))", color: "hsl(var(--deal-foreground))" }}
            >
              Sale
            </span>
          )}

          {outOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/70">
              <Badge variant="muted">Out of stock</Badge>
            </div>
          )}
        </div>

        <div className="space-y-1 p-3">
          <h3 className="line-clamp-1 text-sm text-foreground/90">{product.name}</h3>
          <div>
            <span
              className="text-lg font-semibold"
              style={onSale ? { color: "hsl(var(--deal-foreground))" } : undefined}
            >
              {formatPrice(product.price)}
            </span>
            {onSale && (
              <span className="ml-2 text-xs text-muted-foreground line-through">
                {formatPrice(product.compareAtPrice!)}
              </span>
            )}
          </div>
        </div>
      </Link>

      <Button
        className="mt-2 w-full rounded-md"
        size="sm"
        variant={status === "added" ? "secondary" : "outline"}
        disabled={outOfStock || status !== "idle"}
        onClick={handleAddToCart}
      >
        {status === "adding" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Adding
          </>
        ) : status === "added" ? (
          <>
            <Check className="h-4 w-4" /> Added
          </>
        ) : (
          <>
            <ShoppingCart className="h-4 w-4" /> {outOfStock ? "Out of stock" : "Add to Cart"}
          </>
        )}
      </Button>
    </div>
  );
}
