import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/format";

interface OrderLineItem {
  name: string;
  quantity: number;
  price: number;
}

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: { order?: string };
}) {
  const order = searchParams.order
    ? await prisma.order.findUnique({ where: { id: searchParams.order } })
    : null;

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
      <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden />
      <h1 className="mt-4 font-heading text-3xl font-bold">Order confirmed</h1>
      <p className="mt-2 text-muted-foreground">
        {order
          ? `Thanks, ${order.customerName.split(" ")[0]} — we've got your order and will be in touch at ${order.customerEmail}.`
          : "Thanks for your order — you'll receive a confirmation shortly."}
      </p>

      {order && (
        <div className="mt-8 rounded-xl border border-border p-6 text-left">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Order</p>
          <p className="font-mono text-sm">{order.id}</p>
          <Separator className="my-4" />
          <ul className="space-y-2 text-sm">
            {(order.lineItems as unknown as OrderLineItem[]).map((item, index) => (
              <li key={index} className="flex justify-between">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <Separator className="my-4" />
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>{formatPrice(order.total - order.vatAmount - order.deliveryFee)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>VAT (16%)</span>
              <span>{formatPrice(order.vatAmount)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Delivery</span>
              <span>{formatPrice(order.deliveryFee)}</span>
            </div>
            <div className="flex justify-between font-semibold text-foreground">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
          {order.mpesaReceiptNumber && (
            <p className="mt-4 text-xs text-muted-foreground">
              M-Pesa receipt: <span className="font-mono">{order.mpesaReceiptNumber}</span>
            </p>
          )}
          {order.paymentMethod === "COD" && (
            <p className="mt-4 text-xs text-muted-foreground">
              Pay {formatPrice(order.total)} in cash when your order arrives.
            </p>
          )}
        </div>
      )}

      <Link href="/shop">
        <Button className="mt-8">Continue shopping</Button>
      </Link>
    </div>
  );
}
