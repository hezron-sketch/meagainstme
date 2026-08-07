import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";

export default async function AdminDashboardPage() {
  const [listingCount, pendingCount, bookingRevenue, featureRevenue] = await Promise.all([
    prisma.listing.count(),
    prisma.listing.count({ where: { status: "PENDING" } }),
    prisma.viewingBooking.aggregate({ where: { status: "PAID" }, _sum: { amount: true } }),
    prisma.featurePayment.aggregate({ where: { status: "PAID" }, _sum: { amount: true } }),
  ]);

  const totalRevenue = (bookingRevenue._sum.amount ?? 0) + (featureRevenue._sum.amount ?? 0);

  const stats = [
    { label: "Listings", value: String(listingCount) },
    { label: "Pending review", value: String(pendingCount) },
    { label: "Feature revenue", value: formatPrice(featureRevenue._sum.amount ?? 0) },
    { label: "Total revenue", value: formatPrice(totalRevenue) },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">{stat.label}</p>
          <p className="mt-1 text-2xl font-semibold">{stat.value}</p>
        </div>
      ))}
    </div>
  );
}
