"use client";

import * as React from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { VIEWING_FEE_KES } from "@/lib/site-config";

type Stage = "form" | "paying" | "paid" | "failed";

export function BookingForm({ listingId }: { listingId: string }) {
  const [stage, setStage] = React.useState<Stage>("form");
  const [bookingId, setBookingId] = React.useState<string | null>(null);
  const [phone, setPhone] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function startStkPush(id: string) {
    const res = await fetch("/api/mpesa/stk-push", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId: id }),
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
    const tenantPhone = String(form.get("tenantPhone"));
    setPhone(tenantPhone);

    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        listingId,
        tenantName: form.get("tenantName"),
        tenantPhone,
      }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Something went wrong booking a viewing.");
      setIsSubmitting(false);
      return;
    }

    const { booking } = await res.json();
    setBookingId(booking.id);
    await startStkPush(booking.id);
    setIsSubmitting(false);
  }

  // Poll the booking while we're waiting on the STK push result.
  React.useEffect(() => {
    if (stage !== "paying" || !bookingId) return;

    let cancelled = false;
    const startedAt = Date.now();

    const interval = setInterval(async () => {
      const res = await fetch(`/api/bookings/${bookingId}/status`);
      if (!res.ok || cancelled) return;
      const data = await res.json();

      if (data.status === "PAID") {
        clearInterval(interval);
        if (!cancelled) setStage("paid");
      } else if (data.status === "FAILED") {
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
  }, [stage, bookingId]);

  if (stage === "paying") {
    return (
      <div className="rounded-xl border border-border p-6 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" aria-hidden />
        <p className="mt-3 font-medium">Check your phone</p>
        <p className="mt-1 text-sm text-muted-foreground">
          We sent an M-Pesa prompt to <span className="font-medium text-foreground">{phone}</span>. Enter your PIN
          to complete the {formatPrice(VIEWING_FEE_KES)} viewing fee.
        </p>
      </div>
    );
  }

  if (stage === "paid") {
    return (
      <div className="rounded-xl border border-border p-6 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" aria-hidden />
        <p className="mt-3 font-medium">Viewing booked</p>
        <p className="mt-1 text-sm text-muted-foreground">
          The landlord will be in touch at {phone} to arrange a time — or message them on WhatsApp above.
        </p>
      </div>
    );
  }

  if (stage === "failed") {
    return (
      <div className="rounded-xl border border-border p-6 text-center">
        <p className="font-medium">Payment not completed</p>
        <p className="mt-1 text-sm text-muted-foreground">{error}</p>
        <div className="mt-4 flex justify-center gap-3">
          <Button
            size="sm"
            onClick={() => {
              setError(null);
              if (bookingId) {
                setStage("paying");
                startStkPush(bookingId);
              } else {
                setStage("form");
              }
            }}
          >
            Try again
          </Button>
          <Button size="sm" variant="outline" onClick={() => setStage("form")}>
            Edit details
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-border p-4">
      <div>
        <p className="font-medium">Book a viewing</p>
        <p className="text-sm text-muted-foreground">
          Pay a {formatPrice(VIEWING_FEE_KES)} viewing fee via M-Pesa and the landlord will arrange a time with you.
        </p>
      </div>
      <Input name="tenantName" label="Full name" required autoComplete="name" />
      <Input
        name="tenantPhone"
        type="tel"
        label="M-Pesa phone number"
        placeholder="07XX XXX XXX"
        required
        autoComplete="tel"
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Sending M-Pesa prompt…" : `Pay ${formatPrice(VIEWING_FEE_KES)} to book a viewing`}
      </Button>
    </form>
  );
}
