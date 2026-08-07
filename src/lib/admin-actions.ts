"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

export async function approveListing(id: string) {
  requireAdmin();
  await prisma.listing.update({ where: { id }, data: { status: "APPROVED", rejectionReason: null } });
  revalidatePath("/admin/listings");
  revalidatePath("/listings");
}

export async function rejectListing(id: string, formData: FormData) {
  requireAdmin();
  const reason = String(formData.get("reason") ?? "") || null;
  await prisma.listing.update({ where: { id }, data: { status: "REJECTED", rejectionReason: reason } });
  revalidatePath("/admin/listings");
  revalidatePath("/listings");
}
