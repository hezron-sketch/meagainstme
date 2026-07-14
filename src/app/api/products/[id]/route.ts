import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

// Accepts either the cuid or the slug so the same route backs both API
// consumers and the /shop/[slug] page.
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const product = await prisma.product.findFirst({
    where: { OR: [{ id: params.id }, { slug: params.id }] },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ product });
}
