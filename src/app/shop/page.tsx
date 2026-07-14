import { Suspense } from "react";
import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { FilterBar } from "@/components/filter-bar";
import { ProductGrid } from "@/components/product-grid";

interface ShopPageProps {
  searchParams: { category?: string; sort?: string; search?: string };
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const { category, sort = "newest", search } = searchParams;

  const where: Prisma.ProductWhereInput = {};
  if (category === "ELECTRONICS" || category === "CLOTHING") {
    where.category = category;
  }
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sort === "price-asc"
      ? { price: "asc" }
      : sort === "price-desc"
        ? { price: "desc" }
        : sort === "popularity"
          ? { popularity: "desc" }
          : { createdAt: "desc" };

  const products = await prisma.product.findMany({ where, orderBy });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold">Shop</h1>
        <p className="mt-1 text-muted-foreground">Electronics, shipped fast.</p>
      </div>

      <div className="mb-8">
        <Suspense>
          <FilterBar />
        </Suspense>
      </div>

      <ProductGrid products={products} />
    </div>
  );
}
