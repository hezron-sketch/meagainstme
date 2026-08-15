"use client";

import { useTransition } from "react";
import type { OrderStatus } from "@prisma/client";

import { updateOrderStatus } from "@/lib/admin-actions";

const STATUSES: OrderStatus[] = ["PENDING", "FULFILLED", "CANCELLED"];

export function OrderStatusSelect({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const [isPending, startTransition] = useTransition();

  return (
    <select
      defaultValue={status}
      disabled={isPending}
      onChange={(event) => {
        const next = event.target.value as OrderStatus;
        startTransition(() => updateOrderStatus(orderId, next));
      }}
      className="h-9 cursor-pointer rounded-lg border border-border bg-background px-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
    >
      {STATUSES.map((value) => (
        <option key={value} value={value}>
          {value}
        </option>
      ))}
    </select>
  );
}
