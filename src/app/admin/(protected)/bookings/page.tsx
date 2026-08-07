import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

export default async function AdminBookingsPage() {
  const [bookings, featurePayments] = await Promise.all([
    prisma.viewingBooking.findMany({
      orderBy: { createdAt: "desc" },
      include: { listing: { select: { title: true, id: true } } },
    }),
    prisma.featurePayment.findMany({
      orderBy: { createdAt: "desc" },
      include: { listing: { select: { title: true, id: true, landlordPhone: true } } },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h1 className="font-heading text-2xl font-bold">Feature payments</h1>
        {featurePayments.length === 0 ? (
          <p className="text-muted-foreground">No feature payments yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted text-left text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Landlord phone</th>
                  <th className="px-4 py-3 font-medium">Listing</th>
                  <th className="px-4 py-3 font-medium">Fee</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {featurePayments.map((payment) => (
                  <tr key={payment.id}>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                      {payment.createdAt.toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{payment.listing.landlordPhone}</td>
                    <td className="px-4 py-3 text-muted-foreground">{payment.listing.title}</td>
                    <td className="px-4 py-3 font-medium">{formatPrice(payment.amount)}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          payment.status === "PAID"
                            ? "success"
                            : payment.status === "FAILED"
                              ? "destructive"
                              : "muted"
                        }
                      >
                        {payment.status}
                      </Badge>
                      {payment.mpesaReceiptNumber && (
                        <p className="mt-1 font-mono text-xs text-muted-foreground">{payment.mpesaReceiptNumber}</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="font-heading text-2xl font-bold">Viewing bookings</h2>

        {bookings.length === 0 ? (
          <p className="text-muted-foreground">No bookings yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted text-left text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Tenant</th>
                  <th className="px-4 py-3 font-medium">Listing</th>
                  <th className="px-4 py-3 font-medium">Fee</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                      {booking.createdAt.toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{booking.tenantName}</div>
                      <div className="text-muted-foreground">{booking.tenantPhone}</div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{booking.listing.title}</td>
                    <td className="px-4 py-3 font-medium">{formatPrice(booking.amount)}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          booking.status === "PAID" ? "success" : booking.status === "FAILED" ? "destructive" : "muted"
                        }
                      >
                        {booking.status}
                      </Badge>
                      {booking.mpesaReceiptNumber && (
                        <p className="mt-1 font-mono text-xs text-muted-foreground">{booking.mpesaReceiptNumber}</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
