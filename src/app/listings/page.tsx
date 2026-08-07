import { Suspense } from "react";
import type { Prisma, PropertyType } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { FilterBar } from "@/components/filter-bar";
import { ListingCard } from "@/components/listing-card";
import { PROPERTY_TYPES } from "@/lib/property-type";

interface ListingsPageProps {
  searchParams: {
    area?: string;
    propertyType?: string;
    minRent?: string;
    maxRent?: string;
    sort?: string;
  };
}

export default async function ListingsPage({ searchParams }: ListingsPageProps) {
  const { area, propertyType, minRent, maxRent, sort = "newest" } = searchParams;

  const where: Prisma.ListingWhereInput = { status: "APPROVED" };
  if (area) where.area = area;
  if (PROPERTY_TYPES.some((p) => p.value === propertyType)) {
    where.propertyType = propertyType as PropertyType;
  }
  if (minRent || maxRent) {
    where.rentPerMonth = {
      ...(minRent ? { gte: Number(minRent) } : {}),
      ...(maxRent ? { lte: Number(maxRent) } : {}),
    };
  }

  const orderBy: Prisma.ListingOrderByWithRelationInput =
    sort === "price-asc" ? { rentPerMonth: "asc" } : sort === "price-desc" ? { rentPerMonth: "desc" } : { createdAt: "desc" };

  // Featured listings (paid, still active) are queried separately and shown
  // first, regardless of sort — that's the whole point of paying to feature.
  const now = new Date();
  const [featured, regular] = await Promise.all([
    prisma.listing.findMany({ where: { ...where, featuredUntil: { gt: now } }, orderBy }),
    prisma.listing.findMany({
      where: { ...where, OR: [{ featuredUntil: null }, { featuredUntil: { lte: now } }] },
      orderBy,
    }),
  ]);
  const listings = [...featured, ...regular];

  return (
    <div className="min-h-dvh">
      <div className="mx-auto max-w-6xl px-4 pb-6 pt-10 sm:px-6">
        <h1 className="font-heading text-3xl font-bold">Listings</h1>
        <p className="mt-1 text-muted-foreground">Rental houses and apartments across Nairobi.</p>
      </div>

      <div className="sticky top-16 z-20 border-y border-border bg-background/90 py-4 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Suspense>
            <FilterBar />
          </Suspense>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <p className="mb-6 text-sm text-muted-foreground">
          {listings.length} {listings.length === 1 ? "listing" : "listings"}
        </p>
        {listings.length === 0 ? (
          <p className="py-16 text-center text-muted-foreground">No listings match your filters yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
