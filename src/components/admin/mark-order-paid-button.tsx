"use client";

import { useTransition } from "react";

import { markOrderPaid } from "@/lib/admin-actions";
import { Button } from "@/components/ui/button";

export function MarkOrderPaidButton({ orderId }: { orderId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={() => startTransition(() => markOrderPaid(orderId))}
    >
      Mark paid
    </Button>
  );
}
