import { PrismaClient, Category, Subcategory, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

// Sourced from real CJdropshipping listings (via product/list + product/query on the
// CJ Open API v2, using CJ_API_KEY) rather than stock-photo placeholders — every image
// below is a genuine CJ product photo, and cjVid is a real variant id so these are
// actually fulfillable, not just decorative.
const products = [
  {
    name: "GlowDrip Vitamin C Face Serum",
    slug: "glowdrip-vitamin-c-face-serum",
    description:
      "5-in-1 facial serum with vitamin C, vitamin E, hyaluronic acid, and collagen — brightens and hydrates with daily use.",
    price: 1800,
    compareAtPrice: 2400,
    images: [
      "https://cj-product-center.oss-accelerate.aliyuncs.com/supplier/1688/1e90bf60-0a1a-4be8-8cce-0610209d0b0c.jpg",
      "https://cf.cjdropshipping.com/fd5b46b2-9109-4214-ac1a-6c51a2f4d9d9.jpg",
    ],
    category: Category.BEAUTY,
    subcategory: Subcategory.SKINCARE,
    variants: Prisma.JsonNull,
    stock: 60,
    popularity: 70,
    supplierName: "CJdropshipping",
    supplierExternalId: "CJMB3068809",
    cjVid: "2089260192970350594",
  },
  {
    name: "Velvet Matte Liquid Lipstick Trio",
    slug: "velvet-matte-liquid-lipstick-trio",
    description: "Vintage-finish matte liquid lipstick, highly pigmented and long-wearing.",
    price: 1200,
    compareAtPrice: null,
    images: [
      "https://oss-cf.cjdropshipping.com/product/2026/08/17/06/295dbbb6-7926-4fe9-8af1-f4a473c3cd0c_trans.jpeg",
      "https://oss-cf.cjdropshipping.com/product/2026/08/17/06/037724ad-0f98-45fb-a349-f8cd979b5944_trans.jpeg",
    ],
    category: Category.BEAUTY,
    subcategory: Subcategory.MAKEUP,
    variants: Prisma.JsonNull,
    stock: 80,
    popularity: 78,
    supplierName: "CJdropshipping",
    supplierExternalId: "CJYD3068284",
    cjVid: "2608170630391602800",
  },
  {
    name: "Soothing Daily Face Cream",
    slug: "soothing-daily-face-cream",
    description: "Lightweight, fast-absorbing daily moisturizer that calms and hydrates skin.",
    price: 1500,
    compareAtPrice: 1900,
    images: [
      "https://cf.cjdropshipping.com/8b32add9-bfd1-496c-b95c-6f1837e476f6.jpg",
      "https://cf.cjdropshipping.com/8271587c-2eaa-4906-9be5-ad0fa262e1ac.jpg",
    ],
    category: Category.BEAUTY,
    subcategory: Subcategory.SKINCARE,
    variants: Prisma.JsonNull,
    stock: 55,
    popularity: 65,
    supplierName: "CJdropshipping",
    supplierExternalId: "CJMB3068300",
    cjVid: "2089237985670385666",
  },
  {
    name: "Bloom Eau de Parfum",
    slug: "bloom-eau-de-parfum",
    description: "Warm vanilla, caramel, and musk eau de parfum — long-lasting, 30ml.",
    price: 3200,
    compareAtPrice: 3900,
    images: [
      "https://cf.cjdropshipping.com/6404e7a2-a50a-472f-b58f-84323217a2e9.jpg",
      "https://cf.cjdropshipping.com/cc20bf17-1215-4112-8699-4c3cb498a380.jpg",
    ],
    category: Category.BEAUTY,
    subcategory: Subcategory.FRAGRANCE,
    variants: Prisma.JsonNull,
    stock: 35,
    popularity: 72,
    supplierName: "CJdropshipping",
    supplierExternalId: "CJJY3067559",
    cjVid: "2089200024282767361",
  },
  {
    name: "Round LED Vanity Mirror",
    slug: "round-led-vanity-mirror",
    description: "Round cosmetic mirror with built-in LED lamp — even, flattering light for makeup and content.",
    price: 2600,
    compareAtPrice: 3400,
    images: [
      "https://oss-cf.cjdropshipping.com/product/2026/08/17/08/f38d62a3-2135-41f0-9ba6-235b192a4f5d_trans.jpeg",
      "https://oss-cf.cjdropshipping.com/product/2026/08/17/08/9e9cec77-47f4-40f0-85c6-981138218a0d_trans.jpeg",
    ],
    category: Category.ELECTRONICS,
    subcategory: Subcategory.ACCESSORIES,
    variants: Prisma.JsonNull,
    stock: 65,
    popularity: 74,
    supplierName: "CJdropshipping",
    supplierExternalId: "CJJT3069033",
    cjVid: "2608170840421617302",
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

  // Drop the old stock-photo placeholder products entirely — real CJ-sourced
  // equivalents (audio/wearables/projectors) already exist in the catalog.
  await prisma.product.deleteMany({
    where: {
      slug: {
        in: [
          "aurora-wireless-anc-headphones",
          "pulse-smartwatch-series-3",
          "beam-portable-projector-mini",
          "silk-argan-hair-growth-oil",
          "selfie-ring-light-with-phone-clip",
        ],
      },
    },
  });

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
