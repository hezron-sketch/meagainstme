import { NextResponse } from "next/server";
import type { Prisma, PaymentMethod } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { readCart, clearCart } from "@/lib/cart";
import { VAT_RATE, DELIVERY_FEE } from "@/lib/site-config";
import { submitOrderToSupplier } from "@/lib/fulfillment";

interface ShippingAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const customerEmail = body?.customerEmail as string | undefined;
  const customerName = body?.customerName as string | undefined;
  const customerPhone = body?.customerPhone as string | undefined;
  const shippingAddress = body?.shippingAddress as ShippingAddress | undefined;
  const paymentMethod = (body?.paymentMethod as PaymentMethod | undefined) ?? "MPESA";

  if (!customerEmail || !customerName || !customerPhone || !shippingAddress?.line1) {
    return NextResponse.json({ error: "Missing required order fields" }, { status: 400 });
  }

  const lines = readCart();
  if (lines.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  // Recompute prices/names from the database rather than trusting the
  // client, so the order snapshot can't be tampered with in the request body.
  const products = await prisma.product.findMany({
    where: { id: { in: lines.map((line) => line.productId) } },
  });
  const productById = new Map(products.map((product) => [product.id, product]));

  const lineItems = lines
    .map((line) => {
      const product = productById.get(line.productId);
      if (!product) return null;
      const quantity = Math.min(line.quantity, product.stock);
      if (quantity <= 0) return null;
      return {
        productId: product.id,
        name: product.name,
        slug: product.slug,
        image: product.images[0] ?? "",
        price: product.price,
        quantity,
        variant: line.variant ?? null,
        supplierName: product.supplierName,
        supplierExternalId: product.supplierExternalId,
        cjVid: product.cjVid,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  if (lineItems.length === 0) {
    return NextResponse.json({ error: "Cart items are no longer available" }, { status: 400 });
  }

  const subtotal = lineItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const vatAmount = Math.round(subtotal * VAT_RATE);
  const deliveryFee = DELIVERY_FEE;
  const total = subtotal + vatAmount + deliveryFee;

  const order = await prisma.order.create({
    data: {
      customerEmail,
      customerName,
      customerPhone,
      shippingAddress: shippingAddress as unknown as Prisma.InputJsonValue,
      lineItems: lineItems as unknown as Prisma.InputJsonValue,
      total,
      vatAmount,
      deliveryFee,
      paymentMethod,
    },
  });

  clearCart();

  // COD has no payment callback to hang this off of — sourcing has to start now so the
  // item is in hand by delivery time. M-Pesa orders submit from the callback route instead,
  // once payment actually clears.
  if (paymentMethod === "COD") {
    await submitOrderToSupplier(order.id);
  }

  return NextResponse.json({ order }, { status: 201 });
}
