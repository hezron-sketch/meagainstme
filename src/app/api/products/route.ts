import { NextResponse, type NextRequest } from "next/server";
import type { Prisma, Subcategory } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { SUBCATEGORIES } from "@/lib/subcategory";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const subcategory = searchParams.get("subcategory");
  const sort = searchParams.get("sort") ?? "newest";
  const search = searchParams.get("search");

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

  const products = await prisma.product.findMany({ where, orderBy });
  return NextResponse.json({ products });
}
