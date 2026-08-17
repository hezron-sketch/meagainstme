import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";

export default async function AdminDashboardPage() {
  // Sequential, not Promise.all — DATABASE_URL's pgbouncer pool has connection_limit=1, so
  // concurrent queries just queue against each other and risk a pool-timeout under any
  // contention (see src/app/shop/page.tsx for the same fix and why).
  const orderCount = await prisma.order.count();
  const pendingCount = await prisma.order.count({ where: { status: "PENDING" } });
  const productCount = await prisma.product.count();
  const revenue = await prisma.order.aggregate({ _sum: { total: true } });

  const stats = [
    { label: "Orders", value: String(orderCount) },
    { label: "Pending", value: String(pendingCount) },
    { label: "Products", value: String(productCount) },
    { label: "Revenue", value: formatPrice(revenue._sum.total ?? 0) },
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
