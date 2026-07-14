"use client";

import * as React from "react";

export interface CartVariant {
  size?: string;
  color?: string;
}

export interface CartItemView {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  stock: number;
  variant?: CartVariant;
  lineTotal: number;
}

interface CartResponse {
  items: CartItemView[];
  subtotal: number;
  itemCount: number;
}

interface CartContextValue extends CartResponse {
  isOpen: boolean;
  isLoading: boolean;
  open: () => void;
  close: () => void;
  refresh: () => Promise<void>;
  addToCart: (productId: string, quantity?: number, variant?: CartVariant) => Promise<void>;
  updateQuantity: (productId: string, variant: CartVariant | undefined, quantity: number) => Promise<void>;
  removeItem: (productId: string, variant?: CartVariant) => Promise<void>;
}

const CartContext = React.createContext<CartContextValue | null>(null);

function sameVariant(a?: CartVariant, b?: CartVariant) {
  return (a?.size ?? "") === (b?.size ?? "") && (a?.color ?? "") === (b?.color ?? "");
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = React.useState<CartResponse>({ items: [], subtotal: 0, itemCount: 0 });
  const [isOpen, setIsOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);

  const refresh = React.useCallback(async () => {
    const res = await fetch("/api/cart");
    if (res.ok) setCart(await res.json());
    setIsLoading(false);
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  const postLine = React.useCallback(
    async (productId: string, quantity: number, variant?: CartVariant) => {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity, variant }),
      });
      if (res.ok) setCart(await res.json());
    },
    [],
  );

  const addToCart = React.useCallback(
    async (productId: string, quantity = 1, variant?: CartVariant) => {
      const existing = cart.items.find(
        (item) => item.productId === productId && sameVariant(item.variant, variant),
      );
      await postLine(productId, (existing?.quantity ?? 0) + quantity, variant);
      setIsOpen(true);
    },
    [cart.items, postLine],
  );

  const updateQuantity = React.useCallback(
    async (productId: string, variant: CartVariant | undefined, quantity: number) => {
      await postLine(productId, quantity, variant);
    },
    [postLine],
  );

  const removeItem = React.useCallback(
    async (productId: string, variant?: CartVariant) => {
      await postLine(productId, 0, variant);
    },
    [postLine],
  );

  const value: CartContextValue = {
    ...cart,
    isOpen,
    isLoading,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    refresh,
    addToCart,
    updateQuantity,
    removeItem,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = React.useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
