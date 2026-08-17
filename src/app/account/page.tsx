import Image from "next/image";
import { BadgeCheck, User } from "lucide-react";

import { auth, signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/format";
import type { OrderStatus } from "@prisma/client";

interface OrderLineItem {
  name: string;
  quantity: number;
  price: number;
}

const statusVariant: Record<OrderStatus, "muted" | "success" | "destructive"> = {
  PENDING: "muted",
  FULFILLED: "success",
  CANCELLED: "destructive",
};

export default async function AccountPage() {
  const session = await auth();

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center sm:px-6">
        <User className="mx-auto h-10 w-10 text-muted-foreground" aria-hidden />
        <h1 className="mt-4 font-heading text-3xl font-bold">Sign in</h1>
        <p className="mt-2 text-muted-foreground">
          Sign in to see your order history and check out faster next time.
        </p>
        <form
          className="mt-8"
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/account" });
          }}
        >
          <Button type="submit" size="lg" className="w-full">
            Continue with Google
          </Button>
        </form>
      </div>
    );
  }

  // Sequential, not Promise.all — DATABASE_URL's pgbouncer pool has connection_limit=1, so
  // concurrent queries just queue against each other and risk a pool-timeout under any
  // contention (see src/app/shop/page.tsx for the same fix and why).
  const user = await prisma.user.findUniqueOrThrow({ where: { email: session.user.email! } });
  const orders = await prisma.order.findMany({
    where: { customerEmail: session.user.email! },
    orderBy: { createdAt: "desc" },
  });

  const totalSpent = orders.reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <h1 className="font-heading text-2xl font-bold">Your profile</h1>

      <Card className="mt-6">
        <CardContent className="flex items-center gap-4 p-6">
          {user.image ? (
            <Image
              src={user.image}
              alt=""
              width={64}
              height={64}
              className="rounded-full"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <User className="h-7 w-7 text-muted-foreground" aria-hidden />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-heading text-lg font-semibold">{user.name}</p>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <span className="truncate">{user.email}</span>
              {user.emailVerified && (
                <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" aria-label="Verified" />
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Member since {user.createdAt.toLocaleDateString()}
            </p>
          </div>
        </CardContent>

        <Separator />

        <CardContent className="flex items-center justify-between p-6 py-4">
          <div className="flex gap-6 text-sm">
            <div>
              <p className="font-semibold">{orders.length}</p>
              <p className="text-xs text-muted-foreground">Orders</p>
            </div>
            <div>
              <p className="font-semibold">{formatPrice(totalSpent)}</p>
              <p className="text-xs text-muted-foreground">Total spent</p>
            </div>
          </div>

          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <Button type="submit" variant="outline" size="sm">
              Sign out
            </Button>
          </form>
        </CardContent>
      </Card>

      <h2 className="mt-10 font-heading text-lg font-semibold">Your orders</h2>
      {orders.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">No orders yet.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {orders.map((order) => (
            <li key={order.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-mono text-xs text-muted-foreground">{order.id}</span>
                <Badge variant={statusVariant[order.status]}>{order.status.toLowerCase()}</Badge>
              </div>
              <ul className="mt-2 space-y-1 text-sm">
                {(order.lineItems as unknown as OrderLineItem[]).map((item, index) => (
                  <li key={index} className="flex justify-between text-muted-foreground">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span>{formatPrice(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex justify-between text-sm font-semibold">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
