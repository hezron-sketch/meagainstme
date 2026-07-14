import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { ProductGallery } from "@/components/product-gallery";
import { ProductDetailActions } from "@/components/product-detail-actions";
import { formatPrice } from "@/lib/format";
import { DELIVERY_ESTIMATE } from "@/lib/site-config";
import type { ProductVariants } from "@/components/variant-picker";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const product = await prisma.product.findUnique({ where: { slug: params.slug } });
  if (!product) return {};

  const title = `${product.name} — Lolim`;
  const description = `${formatPrice(product.price)} — ${product.description}`;
  const image = product.images[0];

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: image ? [{ url: image }] : undefined,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await prisma.product.findUnique({ where: { slug: params.slug } });

  if (!product) notFound();

  const variants = product.variants as ProductVariants | null;
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={product.images} name={product.name} />

        <div className="space-y-6">
          <div>
            <h1 className="font-heading text-3xl font-bold">{product.name}</h1>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="text-2xl font-semibold">{formatPrice(product.price)}</span>
              {hasDiscount && (
                <span className="text-muted-foreground line-through">
                  {formatPrice(product.compareAtPrice!)}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm">
              {product.stock > 0 ? (
                <span className="text-emerald-600">
                  In stock{product.stock <= 10 ? ` — only ${product.stock} left` : ""}
                </span>
              ) : (
                <span className="text-destructive">Out of stock</span>
              )}
            </p>
          </div>

          <p className="leading-relaxed text-muted-foreground">{product.description}</p>

          <ProductDetailActions productId={product.id} stock={product.stock} variants={variants} />

          <p className="text-xs text-muted-foreground">Delivery: {DELIVERY_ESTIMATE}</p>
        </div>
      </div>
    </div>
  );
}
