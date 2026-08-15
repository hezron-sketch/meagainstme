"use client";

import { useTransition } from "react";

import { deleteProduct } from "@/lib/admin-actions";
import { Button } from "@/components/ui/button";

export function DeleteProductButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="ghost"
      size="sm"
      className="text-destructive hover:text-destructive"
      disabled={isPending}
      onClick={() => {
        if (confirm("Delete this product? This can't be undone.")) {
          startTransition(() => deleteProduct(id));
        }
      }}
    >
      Delete
    </Button>
  );
}
