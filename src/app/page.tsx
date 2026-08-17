import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { GrainyBlob } from "@/components/grainy-blob";
import { CornerBrackets } from "@/components/corner-brackets";
import { ProductGrid } from "@/components/product-grid";
import { HeroCarousel } from "@/components/hero-carousel";
import { CustomerReviews } from "@/components/customer-reviews";
import { ComparisonTable } from "@/components/comparison-table";

const FEATURED_LIMIT = 4;

// Curated for the homepage carousel: beauty/cosmetics picks plus a couple of affordable
// tech accessories that skew toward women and young Nairobi shoppers. Kept as an explicit
// slug list (rather than a query) since "who this appeals to" isn't a field in the schema —
// swap in a real targeting rule if the catalog grows one.
const HERO_PRODUCT_SLUGS = [
  "velvet-matte-liquid-lipstick-trio",
  "smart-bracelet-fitness-tracker-waterproof-heart-rate-blood-pressure-fi-0c8bce",
  "bloom-eau-de-parfum",
  "round-led-vanity-mirror",
  "glowdrip-vitamin-c-face-serum",
  "soothing-daily-face-cream",
  "mini-bluetooth-speaker-wireless-1215c5",
];

export default async function HomePage() {
  const [heroProductsUnordered, featured] = await Promise.all([
    prisma.product.findMany({ where: { slug: { in: HERO_PRODUCT_SLUGS }, stock: { gt: 0 } } }),
    prisma.product.findMany({
      where: { stock: { gt: 0 } },
      orderBy: [{ popularity: "desc" }, { createdAt: "desc" }],
      take: FEATURED_LIMIT,
    }),
  ]);
  const bySlug = new Map(heroProductsUnordered.map((p) => [p.slug, p]));
  const heroProducts = HERO_PRODUCT_SLUGS.map((slug) => bySlug.get(slug)).filter(
    (p): p is NonNullable<typeof p> => !!p,
  );

  return (
    <>
      {heroProducts.length > 0 ? (
        <HeroCarousel products={heroProducts} />
      ) : (
        <section className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 text-center sm:px-6">
          <GrainyBlob />
          <div className="relative mx-auto max-w-4xl px-8 py-10 sm:px-14 sm:py-14">
            <CornerBrackets />
            <p className="text-sm font-medium text-primary">Localhost Limited</p>
            <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight sm:text-6xl">
              Everyday tech,
              <br />
              without the markup.
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
              Lolim sources electronics directly from vetted suppliers and ships them straight to
              you — no showroom, no middleman, no fuss.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/shop">
                <Button size="lg">
                  Shop all products <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold">Featured picks</h2>
            <Link href="/shop">
              <Button variant="ghost" size="sm">
                Shop all <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <ProductGrid products={featured} />
        </section>
      )}

      <CustomerReviews />
      <ComparisonTable />
    </>
  );
}
