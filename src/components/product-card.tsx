"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Subcategory } from "@prisma/client";
import { Check, Loader2, ShoppingCart } from "lucide-react";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart-provider";
import { formatPrice } from "@/lib/format";
import { SUBCATEGORIES, SUBCATEGORY_COLORS } from "@/lib/subcategory";
import { cn } from "@/lib/utils";

const SUBCATEGORY_LABEL: Record<Subcategory, string> = Object.fromEntries(
  SUBCATEGORIES.map((s) => [s.value, s.label]),
) as Record<Subcategory, string>;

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

export function ProductCard({ product }: { product: ProductListItem }) {
  const { addToCart } = useCart();
  const [status, setStatus] = React.useState<"idle" | "adding" | "added">("idle");
  const outOfStock = product.stock <= 0;
  const onSale = !!product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPct = onSale
    ? Math.round((1 - product.price / product.compareAtPrice!) * 100)
    : 0;
  const color = SUBCATEGORY_COLORS[product.subcategory];

  async function handleAddToCart(event: React.MouseEvent) {
    event.preventDefault();
    if (outOfStock || status !== "idle") return;
    setStatus("adding");
    await addToCart(product.id, 1);
    setStatus("added");
    setTimeout(() => setStatus("idle"), 1800);
  }

  return (
    <Card
      className="group overflow-hidden border-border/60 transition-shadow hover:shadow-md"
      style={{ backgroundColor: color.bg }}
    >
      <Link href={`/shop/${product.slug}`} className="block p-2.5 pb-0">
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-card">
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
            <Badge className="absolute left-2.5 top-2.5">-{discountPct}%</Badge>
          )}

          {outOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/70">
              <Badge variant="muted">Out of stock</Badge>
            </div>
          )}
        </div>

        <CardContent className="space-y-1 px-0 pb-1 pt-3">
          <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: color.accent }}>
            <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color.accent }} />
            {SUBCATEGORY_LABEL[product.subcategory]}
          </div>
          <h3 className="line-clamp-1 text-sm text-foreground/90">{product.name}</h3>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-semibold">{formatPrice(product.price)}</span>
            {onSale && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.compareAtPrice!)}
              </span>
            )}
          </div>
        </CardContent>
      </Link>

      <CardFooter className="px-2.5 pb-2.5 pt-0">
        <Button
          className="w-full bg-background"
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
      </CardFooter>
    </Card>
  );
}
