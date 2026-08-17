import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import { OrderStatusSelect } from "@/components/admin/order-status-select";
import { MarkOrderPaidButton } from "@/components/admin/mark-order-paid-button";
import { RetryFulfillmentButton } from "@/components/admin/retry-fulfillment-button";
import { Badge } from "@/components/ui/badge";
import type { OrderLineItem } from "@/lib/order-types";

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  MPESA: "M-Pesa",
  COD: "Cash on delivery",
  CARD: "Card",
};

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-4">
      <h1 className="font-heading text-2xl font-bold">Orders</h1>

      {orders.length === 0 ? (
        <p className="text-muted-foreground">No orders yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Items</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Fulfillment</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((order) => {
                const lineItems = order.lineItems as unknown as OrderLineItem[];
                return (
                  <tr key={order.id}>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                      {order.createdAt.toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{order.customerName}</div>
                      <div className="text-muted-foreground">{order.customerEmail}</div>
                      <div className="text-muted-foreground">{order.customerPhone}</div>
                    </td>
                    <td className="max-w-xs px-4 py-3 text-muted-foreground">
                      {lineItems.map((item) => `${item.name} ×${item.quantity}`).join(", ")}
                    </td>
                    <td className="px-4 py-3 font-medium">{formatPrice(order.total)}</td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-muted-foreground">
                        {PAYMENT_METHOD_LABEL[order.paymentMethod] ?? order.paymentMethod}
                      </p>
                      <Badge
                        variant={
                          order.paymentStatus === "PAID"
                            ? "success"
                            : order.paymentStatus === "FAILED"
                              ? "destructive"
                              : "muted"
                        }
                      >
                        {order.paymentStatus}
                      </Badge>
                      {order.mpesaReceiptNumber && (
                        <p className="mt-1 font-mono text-xs text-muted-foreground">
                          {order.mpesaReceiptNumber}
                        </p>
                      )}
                      {order.paymentMethod === "COD" && order.paymentStatus !== "PAID" && (
                        <div className="mt-1">
                          <MarkOrderPaidButton orderId={order.id} />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {order.cjOrderId ? (
                        <>
                          <Badge variant="success">Submitted</Badge>
                          <p className="mt-1 font-mono text-xs text-muted-foreground">{order.cjOrderId}</p>
                        </>
                      ) : order.fulfillmentError ? (
                        <>
                          <Badge variant="destructive">Failed</Badge>
                          <p className="mt-1 max-w-[16rem] text-xs text-muted-foreground">{order.fulfillmentError}</p>
                          <div className="mt-1">
                            <RetryFulfillmentButton orderId={order.id} />
                          </div>
                        </>
                      ) : lineItems.some((item) => item.cjVid) ? (
                        <Badge variant="muted">Pending payment</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">Not CJ-sourced</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusSelect orderId={order.id} status={order.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
