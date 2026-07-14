import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

// Minimal shared-secret auth: send the env-configured ADMIN_SECRET as the
// `x-admin-secret` header. Good enough for an internal tool, not a real
// auth system — replace before exposing this beyond trusted staff.
export async function GET(request: Request) {
  const secret = request.headers.get("x-admin-secret");
  if (!process.env.ADMIN_SECRET || secret !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ orders });
}
