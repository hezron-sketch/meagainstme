"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Banknote, Loader2, PackageOpen, Smartphone } from "lucide-react";

import { useCart } from "@/components/cart-provider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";
import { DELIVERY_ESTIMATE, DELIVERY_FEE, VAT_RATE } from "@/lib/site-config";
import { cn } from "@/lib/utils";

type Stage = "form" | "paying" | "failed";
type PaymentMethod = "MPESA" | "COD";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, isLoading, refresh } = useCart();
  const vatAmount = Math.round(subtotal * VAT_RATE);
  const total = subtotal + vatAmount + DELIVERY_FEE;
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [stage, setStage] = React.useState<Stage>("form");
  const [orderId, setOrderId] = React.useState<string | null>(null);
  const [phone, setPhone] = React.useState("");
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>("MPESA");

  async function startStkPush(id: string) {
    const res = await fetch("/api/mpesa/stk-push", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: id }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Could not start the M-Pesa payment.");
      setStage("failed");
      return;
    }
    setStage("paying");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const form = new FormData(event.currentTarget);
    const customerPhone = String(form.get("customerPhone"));
    setPhone(customerPhone);

    const payload = {
      customerName: form.get("customerName"),
      customerEmail: form.get("customerEmail"),
      customerPhone,
      paymentMethod,
      shippingAddress: {
        line1: form.get("line1"),
        line2: form.get("line2") || undefined,
        city: form.get("city"),
        state: form.get("state"),
        postalCode: form.get("postalCode"),
        country: form.get("country"),
      },
    };

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Something went wrong placing your order.");
      setIsSubmitting(false);
      return;
    }

    const { order } = await res.json();
    await refresh(); // cart cookie was cleared server-side; sync header count
    setOrderId(order.id);

    if (paymentMethod === "COD") {
      setIsSubmitting(false);
      router.push(`/checkout/success?order=${order.id}`);
      return;
    }

    await startStkPush(order.id);
    setIsSubmitting(false);
  }

  // Poll the order while we're waiting on the STK push result.
  React.useEffect(() => {
    if (stage !== "paying" || !orderId) return;

    let cancelled = false;
    const startedAt = Date.now();

    const interval = setInterval(async () => {
      const res = await fetch(`/api/orders/${orderId}/status`);
      if (!res.ok || cancelled) return;
      const data = await res.json();

      if (data.paymentStatus === "PAID") {
        clearInterval(interval);
        router.push(`/checkout/success?order=${orderId}`);
      } else if (data.paymentStatus === "FAILED") {
        clearInterval(interval);
        if (!cancelled) {
          setError("The M-Pesa payment wasn't completed. You can try again.");
          setStage("failed");
        }
      } else if (Date.now() - startedAt > 90_000) {
        clearInterval(interval);
        if (!cancelled) {
          setError(
            "We didn't hear back in time. If you already entered your PIN, this can take a minute to confirm.",
          );
          setStage("failed");
        }
      }
    }, 3000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [stage, orderId, router]);

  if (isLoading && stage === "form") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="mt-6 h-64 w-full" />
      </div>
    );
  }

  if (stage === "form" && !isSubmitting && items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <EmptyState
          icon={PackageOpen}
          title="Your cart is empty"
          description="Add something to your cart before checking out."
          action={
            <Link href="/shop">
              <Button>Browse the shop</Button>
            </Link>
          }
        />
      </div>
    );
  }

  if (stage === "paying") {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center sm:px-6">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" aria-hidden />
        <h1 className="mt-6 font-heading text-2xl font-bold">Check your phone</h1>
        <p className="mt-2 text-muted-foreground">
          We sent an M-Pesa prompt to <span className="font-medium text-foreground">{phone}</span>. Enter your
          PIN to complete the payment.
        </p>
      </div>
    );
  }

  if (stage === "failed") {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center sm:px-6">
        <h1 className="font-heading text-2xl font-bold">Payment not completed</h1>
        <p className="mt-2 text-muted-foreground">{error}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button
            onClick={() => {
              setError(null);
              setStage("paying");
              if (orderId) startStkPush(orderId);
            }}
          >
            Try again
          </Button>
          <Button variant="outline" onClick={() => setStage("form")}>
            Edit details
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="font-heading text-3xl font-bold">Checkout</h1>

      <div className="mt-8 grid gap-10 sm:grid-cols-5">
        <form onSubmit={handleSubmit} className="space-y-4 sm:col-span-3">
          <Input name="customerName" label="Full name" required autoComplete="name" />
          <Input name="customerEmail" type="email" label="Email" required autoComplete="email" />
          <Input
            name="customerPhone"
            type="tel"
            label={paymentMethod === "MPESA" ? "M-Pesa phone number" : "Phone number"}
            placeholder="07XX XXX XXX"
            required
            autoComplete="tel"
          />
          <Input name="line1" label="Address" required autoComplete="address-line1" />
          <Input name="line2" label="Apt, suite, etc. (optional)" autoComplete="address-line2" />
          <div className="grid grid-cols-2 gap-4">
            <Input name="city" label="City" required autoComplete="address-level2" />
            <Input name="state" label="County" required autoComplete="address-level1" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input name="postalCode" label="Postal code" required autoComplete="postal-code" />
            <Input name="country" label="Country" defaultValue="Kenya" required autoComplete="country-name" />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Payment method</p>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod("MPESA")}
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-4 py-3 text-left transition-colors",
                  paymentMethod === "MPESA" ? "border-primary bg-primary/5" : "border-border hover:border-foreground",
                )}
              >
                <Smartphone
                  className={cn("h-5 w-5", paymentMethod === "MPESA" ? "text-primary" : "text-muted-foreground")}
                  aria-hidden
                />
                <span className="text-sm font-medium">M-Pesa</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("COD")}
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-4 py-3 text-left transition-colors",
                  paymentMethod === "COD" ? "border-primary bg-primary/5" : "border-border hover:border-foreground",
                )}
              >
                <Banknote
                  className={cn("h-5 w-5", paymentMethod === "COD" ? "text-primary" : "text-muted-foreground")}
                  aria-hidden
                />
                <span className="text-sm font-medium">Cash on delivery</span>
              </button>
              <div
                className="flex items-center justify-between rounded-lg border border-border px-4 py-3 opacity-60"
                aria-disabled
              >
                <span className="text-sm font-medium text-muted-foreground">Cards</span>
                <span className="text-xs text-muted-foreground">Soon</span>
              </div>
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting
              ? paymentMethod === "MPESA"
                ? "Sending M-Pesa prompt…"
                : "Placing order…"
              : paymentMethod === "MPESA"
                ? `Pay ${formatPrice(total)} with M-Pesa`
                : `Place order — pay ${formatPrice(total)} on delivery`}
          </Button>
          <p className="text-xs text-muted-foreground">
            {paymentMethod === "MPESA"
              ? "You'll get a prompt on your phone to enter your M-Pesa PIN."
              : "Have the exact amount ready for the delivery rider."}
          </p>
        </form>

        <div className="sm:col-span-2">
          <div className="bg-grain rounded-xl border border-border bg-card p-4">
            <h2 className="font-heading font-semibold">Order summary</h2>
            <ul className="mt-4 space-y-3">
              {items.map((item) => (
                <li key={item.productId} className="flex items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image src={item.image} alt={item.name} fill className="object-cover" sizes="56px" />
                  </div>
                  <div className="flex-1 text-sm">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-muted-foreground">Qty {item.quantity}</p>
                  </div>
                  <span className="text-sm font-medium">{formatPrice(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <Separator className="my-4" />
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>VAT (16%)</span>
                <span>{formatPrice(vatAmount)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery</span>
                <span>{formatPrice(DELIVERY_FEE)}</span>
              </div>
              <div className="flex justify-between font-semibold text-foreground">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Delivery: {DELIVERY_ESTIMATE}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
