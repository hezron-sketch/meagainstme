import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Prisma, Subcategory } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { FilterBar } from "@/components/filter-bar";
import { ProductGrid } from "@/components/product-grid";
import { ShopComingSoon } from "@/components/shop-coming-soon";
import { Button } from "@/components/ui/button";
import { SUBCATEGORIES } from "@/lib/subcategory";
import { getSiteSettings } from "@/lib/settings";

const PER_CATEGORY_LIMIT = 10;

interface ShopPageProps {
  searchParams: { category?: string; subcategory?: string; sort?: string; search?: string };
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const settings = await getSiteSettings();
  if (settings.shopComingSoon) {
    return <ShopComingSoon />;
  }

  const { category, subcategory, sort = "newest", search } = searchParams;

  const where: Prisma.ProductWhereInput = {};
  if (category === "ELECTRONICS" || category === "CLOTHING" || category === "BEAUTY") {
    where.category = category;
  }
  if (SUBCATEGORIES.some((s) => s.value === subcategory)) {
    where.subcategory = subcategory as Subcategory;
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

  // With no subcategory or search narrowing the results, browsing the full flat
  // list gets messy fast — group by subcategory instead, capped with a "View more".
  const grouped = !subcategory && !search;

  // Sequential, not Promise.all — the DB connects through a pgbouncer transaction-mode pooler
  // (see DATABASE_URL's connection_limit=1), which only hands out one connection at a time per
  // Prisma client. Firing these concurrently just means 3 of the 4 queries sit queued waiting
  // for the 4th to finish anyway, and under any pool contention that queueing was enough to
  // blow past the timeout and fail the whole page. Sequential is no slower in practice and
  // doesn't self-inflict connection-pool pressure against an already-constrained free-tier pool.
  const visibleSections = grouped
    ? await (async () => {
        const sections = [];
        for (const { value, label } of SUBCATEGORIES) {
          const items = await prisma.product.findMany({
            where: { ...where, subcategory: value },
            orderBy,
            take: PER_CATEGORY_LIMIT + 1,
          });
          const params = new URLSearchParams();
          if (category) params.set("category", category);
          if (sort !== "newest") params.set("sort", sort);
          params.set("subcategory", value);
          sections.push({
            value,
            label,
            products: items.slice(0, PER_CATEGORY_LIMIT),
            hasMore: items.length > PER_CATEGORY_LIMIT,
            viewMoreHref: `/shop?${params.toString()}`,
          });
        }
        return sections.filter((s) => s.products.length > 0);
      })()
    : null;

  const products = grouped ? [] : await prisma.product.findMany({ where, orderBy });

  return (
    <div className="min-h-dvh">
      <div className="mx-auto max-w-6xl px-4 pb-6 pt-10 sm:px-6">
        <h1 className="font-heading text-4xl font-semibold">Shop</h1>
        <p className="mt-1 text-muted-foreground">Electronics, shipped fast.</p>
      </div>

      <div className="sticky top-16 z-20 border-y border-border bg-background/90 py-4 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Suspense>
            <FilterBar />
          </Suspense>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {visibleSections ? (
          visibleSections.length === 0 ? (
            <ProductGrid products={[]} />
          ) : (
            <div className="space-y-12">
              {visibleSections.map((section) => (
                <section key={section.value}>
                  <div className="mb-4 flex items-baseline justify-between gap-4">
                    <h2 className="text-xl font-semibold">{section.label}</h2>
                    {section.hasMore && (
                      <Link href={section.viewMoreHref}>
                        <Button variant="ghost" size="sm">
                          View more <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    )}
                  </div>
                  <ProductGrid products={section.products} />
                </section>
              ))}
            </div>
          )
        ) : (
          <>
            <p className="mb-6 text-sm text-muted-foreground">
              {products.length} {products.length === 1 ? "product" : "products"}
            </p>
            <ProductGrid products={products} />
          </>
        )}
      </div>
    </div>
  );
}
