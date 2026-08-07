"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { FEATURE_FEE_KES, FEATURE_DURATION_DAYS } from "@/lib/site-config";

type Stage = "idle" | "paying" | "paid" | "failed";

export function FeatureListingButton({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [stage, setStage] = React.useState<Stage>("idle");
  const [paymentId, setPaymentId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function startStkPush(id: string) {
    const res = await fetch("/api/mpesa/stk-push", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featurePaymentId: id }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Could not start the M-Pesa payment.");
      setStage("failed");
      return;
    }
    setStage("paying");
  }

  async function handleClick() {
    setError(null);
    const res = await fetch(`/api/listings/${listingId}/feature`, { method: "POST" });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Could not start featuring this listing.");
      setStage("failed");
      return;
    }
    const { payment } = await res.json();
    setPaymentId(payment.id);
    await startStkPush(payment.id);
  }

  // Poll while waiting on the STK push result.
  React.useEffect(() => {
    if (stage !== "paying" || !paymentId) return;

    let cancelled = false;
    const startedAt = Date.now();

    const interval = setInterval(async () => {
      const res = await fetch(`/api/features/${paymentId}/status`);
      if (!res.ok || cancelled) return;
      const data = await res.json();

      if (data.status === "PAID") {
        clearInterval(interval);
        if (!cancelled) {
          setStage("paid");
          router.refresh();
        }
      } else if (data.status === "FAILED") {
        clearInterval(interval);
        if (!cancelled) {
          setError("The M-Pesa payment wasn't completed. You can try again.");
          setStage("failed");
        }
      } else if (Date.now() - startedAt > 90_000) {
        clearInterval(interval);
        if (!cancelled) {
          setError("We didn't hear back in time — check M-Pesa messages before retrying.");
          setStage("failed");
        }
      }
    }, 3000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [stage, paymentId, router]);

  if (stage === "paying") {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
        Check your phone for the M-Pesa prompt…
      </p>
    );
  }

  if (stage === "paid") {
    return (
      <p className="flex items-center gap-1.5 text-xs text-emerald-600">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
        Featured for the next {FEATURE_DURATION_DAYS} days
      </p>
    );
  }

  return (
    <div className="space-y-1">
      <Button size="sm" variant="outline" onClick={handleClick}>
        <Sparkles className="h-3.5 w-3.5" aria-hidden />
        Feature for {formatPrice(FEATURE_FEE_KES)}
      </Button>
      {stage === "failed" && error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
