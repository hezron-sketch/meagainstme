"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Subcategory } from "@prisma/client";
import { ArrowRight, Truck, Smartphone, ShieldCheck, BadgeCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { SUBCATEGORY_COLORS, SUBCATEGORIES } from "@/lib/subcategory";
import { DELIVERY_ESTIMATE } from "@/lib/site-config";

export interface HeroCarouselProduct {
  slug: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  subcategory: Subcategory;
}

const ROTATE_MS = 5000;

// Scalloped/zigzag "price sticker" outline — 16 teeth alternating between a 50%
// and 42% radius, computed once as a clip-path polygon rather than an SVG asset.
const STICKER_CLIP_PATH =
  "polygon(50.00% 0.00%, 58.19% 8.81%, 69.13% 3.81%, 73.33% 15.08%, 85.36% 14.64%, 84.92% 26.67%, 96.19% 30.87%, 91.19% 41.81%, 100.00% 50.00%, 91.19% 58.19%, 96.19% 69.13%, 84.92% 73.33%, 85.36% 85.36%, 73.33% 84.92%, 69.13% 96.19%, 58.19% 91.19%, 50.00% 100.00%, 41.81% 91.19%, 30.87% 96.19%, 26.67% 84.92%, 14.64% 85.36%, 15.08% 73.33%, 3.81% 69.13%, 8.81% 58.19%, 0.00% 50.00%, 8.81% 41.81%, 3.81% 30.87%, 15.08% 26.67%, 14.64% 14.64%, 26.67% 15.08%, 30.87% 3.81%, 41.81% 8.81%)";

const PERKS = [
  { icon: Truck, label: `Nairobi delivery in ${DELIVERY_ESTIMATE.split(":")[1].split(".")[0].trim()}` },
  { icon: Smartphone, label: "Pay by M-Pesa or on delivery" },
  { icon: ShieldCheck, label: "7-day returns" },
  { icon: BadgeCheck, label: "Genuine products" },
];

export function HeroCarousel({ products }: { products: HeroCarouselProduct[] }) {
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (paused || products.length <= 1) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % products.length), ROTATE_MS);
    return () => clearInterval(timer);
  }, [paused, products.length]);

  const product = products[index];
  if (!product) return null;

  const subcategoryLabel = SUBCATEGORIES.find((s) => s.value === product.subcategory)?.label;

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="overflow-hidden transition-colors duration-500"
      style={{ backgroundColor: SUBCATEGORY_COLORS[product.subcategory] }}
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2">
        <div key={`${product.slug}-text`}>
          {subcategoryLabel && (
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              {subcategoryLabel}
            </p>
          )}
          <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight sm:text-5xl">
            {product.name}
          </h1>
          <p className="mt-4 max-w-md text-muted-foreground">{product.description}</p>
          <div className="mt-7">
            <Link href={`/shop/${product.slug}`}>
              <Button size="lg">
                Shop now <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PERKS.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-sm">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-background/80">
                  <Icon className="h-4 w-4 text-primary" />
                </span>
                {label}
              </div>
            ))}
          </div>
        </div>

        <div key={`${product.slug}-image`} className="relative mx-auto aspect-square w-full max-w-md">
          <div className="relative h-full w-full overflow-hidden rounded-2xl bg-background/40">
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 448px, 90vw"
              className="object-cover"
              priority
            />
          </div>
          <div
            className="absolute -bottom-5 -right-2 flex h-24 w-24 flex-col items-center justify-center bg-primary text-center text-primary-foreground shadow-lg sm:h-28 sm:w-28"
            style={{ clipPath: STICKER_CLIP_PATH }}
          >
            <span className="text-[10px] font-medium uppercase tracking-wide opacity-80">Price</span>
            <span className="text-sm font-bold sm:text-base">{formatPrice(product.price)}</span>
          </div>
        </div>
      </div>

      {products.length > 1 && (
        <div className="flex justify-center gap-2 pb-8">
          {products.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              aria-label={`Show ${p.name}`}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${
                i === index ? "w-6 bg-primary" : "w-2 bg-primary/25 hover:bg-primary/40"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
