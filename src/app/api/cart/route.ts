import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { readCart, writeCart, upsertLine, type CartVariant } from "@/lib/cart";

async function buildCartResponse() {
  const lines = readCart();
  if (lines.length === 0) {
    return { items: [], subtotal: 0, itemCount: 0 };
  }

  const products = await prisma.product.findMany({
    where: { id: { in: lines.map((line) => line.productId) } },
  });
  const productById = new Map(products.map((product) => [product.id, product]));

  const items = lines
    .map((line) => {
      const product = productById.get(line.productId);
      if (!product) return null;
      const quantity = Math.min(line.quantity, product.stock);
      if (quantity <= 0) return null;
      return {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0] ?? "",
        price: product.price,
        quantity,
        stock: product.stock,
        variant: line.variant,
        lineTotal: product.price * quantity,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return { items, subtotal, itemCount };
}

export async function GET() {
  return NextResponse.json(await buildCartResponse());
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const productId = body?.productId as string | undefined;
  const quantity = body?.quantity as number | undefined;
  const variant = body?.variant as CartVariant | undefined;

  if (!productId || typeof quantity !== "number") {
    return NextResponse.json({ error: "productId and quantity are required" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const clampedQuantity = Math.max(0, Math.min(quantity, product.stock));
  const lines = upsertLine(readCart(), { productId, quantity: clampedQuantity, variant });
  writeCart(lines);

  return NextResponse.json(await buildCartResponse());
}
