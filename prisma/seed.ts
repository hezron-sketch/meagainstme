import { PrismaClient, Category, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

// ponytail: picsum placeholders keyed by seed name so images stay stable across
// reseeds. Swap for real supplier photography before launch.
const img = (seed: string) => `https://picsum.photos/seed/lolim-${seed}/900/1100`;

const products = [
  {
    name: "Aurora Wireless ANC Headphones",
    slug: "aurora-wireless-anc-headphones",
    description:
      "Over-ear wireless headphones with active noise cancellation, 40-hour battery life, and a plush memory-foam fit for all-day listening.",
    price: 18500,
    compareAtPrice: 24999,
    images: [img("headphones-1"), img("headphones-2")],
    category: Category.ELECTRONICS,
    variants: { colors: ["Midnight Black", "Arctic White"] },
    stock: 42,
    popularity: 87,
    supplierName: "SoundForge Audio",
    supplierExternalId: "SF-AUD-2201",
  },
  {
    name: "Pulse Smartwatch Series 3",
    slug: "pulse-smartwatch-series-3",
    description:
      "Aluminum-cased smartwatch with always-on display, heart-rate and sleep tracking, and 6-day battery life.",
    price: 25000,
    compareAtPrice: null,
    images: [img("smartwatch-1"), img("smartwatch-2")],
    category: Category.ELECTRONICS,
    variants: { colors: ["Graphite", "Rose Gold", "Sky Blue"] },
    stock: 30,
    popularity: 95,
    supplierName: "Chronotech Wearables",
    supplierExternalId: "CT-WEAR-1180",
  },
  {
    name: "Beam Portable Projector Mini",
    slug: "beam-portable-projector-mini",
    description:
      "Pocket-sized 1080p projector with built-in battery, autofocus, and Wi-Fi casting for movie nights anywhere.",
    price: 11500,
    compareAtPrice: 13900,
    images: [img("projector-1"), img("projector-2")],
    category: Category.ELECTRONICS,
    variants: Prisma.JsonNull,
    stock: 18,
    popularity: 61,
    supplierName: "Nova Optics",
    supplierExternalId: "NO-PRJ-0093",
  },
];

async function main() {
  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: product,
      create: product,
    });
  }
  console.log(`Seeded ${products.length} products.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
