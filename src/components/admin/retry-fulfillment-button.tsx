"use client";

import { useTransition } from "react";

import { retryFulfillment } from "@/lib/admin-actions";
import { Button } from "@/components/ui/button";

export function RetryFulfillmentButton({ orderId }: { orderId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={() => startTransition(() => retryFulfillment(orderId))}
    >
      Retry
    </Button>
  );
}
