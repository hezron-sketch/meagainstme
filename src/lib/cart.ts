import "server-only";
import { cookies } from "next/headers";

const CART_COOKIE = "lolim_cart";

export interface CartVariant {
  size?: string;
  color?: string;
}

export interface CartLine {
  productId: string;
  quantity: number;
  variant?: CartVariant;
}

function lineKey(line: Pick<CartLine, "productId" | "variant">) {
  return `${line.productId}:${line.variant?.size ?? ""}:${line.variant?.color ?? ""}`;
}

export function readCart(): CartLine[] {
  const raw = cookies().get(CART_COOKIE)?.value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeCart(lines: CartLine[]) {
  cookies().set(CART_COOKIE, JSON.stringify(lines), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function clearCart() {
  cookies().delete(CART_COOKIE);
}

/** Sets the quantity for a line (matched by product + variant). quantity <= 0 removes it. */
export function upsertLine(lines: CartLine[], line: CartLine): CartLine[] {
  const key = lineKey(line);
  if (line.quantity <= 0) {
    return lines.filter((existing) => lineKey(existing) !== key);
  }
  const exists = lines.some((existing) => lineKey(existing) === key);
  if (exists) {
    return lines.map((existing) =>
      lineKey(existing) === key ? { ...existing, quantity: line.quantity } : existing,
    );
  }
  return [...lines, line];
}
