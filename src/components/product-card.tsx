"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Check, Loader2, ShoppingCart } from "lucide-react";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart-provider";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface ProductListItem {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  images: string[];
  stock: number;
}

export function ProductCard({ product }: { product: ProductListItem }) {
  const { addToCart } = useCart();
  const [status, setStatus] = React.useState<"idle" | "adding" | "added">("idle");
  const outOfStock = product.stock <= 0;

  async function handleAddToCart(event: React.MouseEvent) {
    event.preventDefault();
    if (outOfStock || status !== "idle") return;
    setStatus("adding");
    await addToCart(product.id, 1);
    setStatus("added");
    setTimeout(() => setStatus("idle"), 1800);
  }

  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-lg">
      <Link href={`/shop/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-muted">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className={cn(
              "object-cover transition-opacity duration-300",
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
              className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          )}

          {outOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/70">
              <Badge variant="muted">Out of stock</Badge>
            </div>
          )}
        </div>

        <CardContent className="space-y-1.5">
          <h3 className="line-clamp-1 text-sm font-medium">{product.name}</h3>
          <div className="flex items-baseline gap-2">
            <span className="font-semibold">{formatPrice(product.price)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>
        </CardContent>
      </Link>

      <CardFooter>
        <Button
          className="w-full"
          size="sm"
          variant={status === "added" ? "secondary" : "default"}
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
