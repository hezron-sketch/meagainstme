"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";

import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/empty-state";
import { formatPrice } from "@/lib/format";

export function CartDrawer() {
  const { items, subtotal, itemCount, isOpen, close, updateQuantity, removeItem } = useCart();

  return (
    <Dialog.Root open={isOpen} onOpenChange={(next) => !next && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40 data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out" />
        <Dialog.Content
          className="bg-grain fixed right-0 top-0 z-50 flex h-dvh w-full max-w-md flex-col bg-card shadow-2xl data-[state=open]:animate-drawer-in data-[state=closed]:animate-drawer-out"
          aria-describedby={undefined}
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <Dialog.Title className="flex items-center gap-2 font-heading text-lg font-semibold">
              <ShoppingBag className="h-5 w-5" aria-hidden />
              Your Cart
              <span className="text-sm font-normal text-muted-foreground">({itemCount})</span>
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Close cart">
                <X className="h-5 w-5" />
              </Button>
            </Dialog.Close>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            {items.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title="Your cart is empty"
                description="Browse the shop and add something you like."
                action={
                  <Dialog.Close asChild>
                    <Link href="/shop">
                      <Button>Start shopping</Button>
                    </Link>
                  </Dialog.Close>
                }
              />
            ) : (
              <ul className="space-y-4">
                {items.map((item) => {
                  const key = `${item.productId}-${item.variant?.size ?? ""}-${item.variant?.color ?? ""}`;
                  return (
                    <li key={key} className="flex gap-3">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <Image src={item.image} alt={item.name} fill className="object-cover" sizes="80px" />
                      </div>
                      <div className="flex flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <Link href={`/shop/${item.slug}`} className="text-sm font-medium hover:underline">
                            {item.name}
                          </Link>
                          <button
                            onClick={() => removeItem(item.productId, item.variant)}
                            className="cursor-pointer text-muted-foreground hover:text-destructive"
                            aria-label={`Remove ${item.name} from cart`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        {(item.variant?.size || item.variant?.color) && (
                          <p className="text-xs text-muted-foreground">
                            {[item.variant?.color, item.variant?.size].filter(Boolean).join(" · ")}
                          </p>
                        )}
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center gap-1 rounded-lg border border-border">
                            <button
                              className="flex h-8 w-8 cursor-pointer items-center justify-center disabled:cursor-not-allowed disabled:opacity-40"
                              onClick={() => updateQuantity(item.productId, item.variant, item.quantity - 1)}
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-6 text-center text-sm">{item.quantity}</span>
                            <button
                              className="flex h-8 w-8 cursor-pointer items-center justify-center disabled:cursor-not-allowed disabled:opacity-40"
                              onClick={() => updateQuantity(item.productId, item.variant, item.quantity + 1)}
                              disabled={item.quantity >= item.stock}
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold">{formatPrice(item.lineTotal)}</span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {items.length > 0 && (
            <div className="border-t border-border px-5 py-4">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-semibold text-foreground">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Shipping and taxes calculated at checkout.</p>
              <Separator className="my-4" />
              <Dialog.Close asChild>
                <Link href="/checkout">
                  <Button className="w-full" size="lg">
                    Checkout
                  </Button>
                </Link>
              </Dialog.Close>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
