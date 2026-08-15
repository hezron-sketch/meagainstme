"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { VariantPicker, type ProductVariants } from "@/components/variant-picker";
import { useCart } from "@/components/cart-provider";

interface ProductDetailActionsProps {
  productId: string;
  stock: number;
  variants: ProductVariants | null;
}

export function ProductDetailActions({ productId, stock, variants }: ProductDetailActionsProps) {
  const router = useRouter();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = React.useState(1);
  const [selectedSize, setSelectedSize] = React.useState(variants?.sizes?.[0]);
  const [selectedColor, setSelectedColor] = React.useState(variants?.colors?.[0]);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const outOfStock = stock <= 0;
  const variant =
    selectedSize || selectedColor ? { size: selectedSize, color: selectedColor } : undefined;

  async function handleAdd() {
    setIsSubmitting(true);
    await addToCart(productId, quantity, variant);
    setIsSubmitting(false);
  }

  async function handleBuyNow() {
    setIsSubmitting(true);
    await addToCart(productId, quantity, variant);
    setIsSubmitting(false);
    router.push("/checkout");
  }

  return (
    <div className="space-y-6">
      {variants && <VariantPicker
        variants={variants}
        selectedSize={selectedSize}
        selectedColor={selectedColor}
        onSelectSize={setSelectedSize}
        onSelectColor={setSelectedColor}
      />}

      <div className="space-y-2">
        <p className="text-sm font-medium">Quantity</p>
        <div className="inline-flex items-center rounded-lg border border-border">
          <button
            className="flex h-10 w-10 cursor-pointer items-center justify-center disabled:cursor-not-allowed disabled:opacity-40"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center text-sm">{quantity}</span>
          <button
            className="flex h-10 w-10 cursor-pointer items-center justify-center disabled:cursor-not-allowed disabled:opacity-40"
            onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
            disabled={quantity >= stock}
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          size="lg"
          variant="outline"
          className="flex-1"
          disabled={outOfStock || isSubmitting}
          onClick={handleAdd}
        >
          Add to Cart
        </Button>
        <Button size="lg" className="flex-1" disabled={outOfStock || isSubmitting} onClick={handleBuyNow}>
          {outOfStock ? "Out of Stock" : "Buy Now"}
        </Button>
      </div>
    </div>
  );
}
