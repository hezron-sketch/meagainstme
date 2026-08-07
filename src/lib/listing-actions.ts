"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { isAdminAuthed } from "@/lib/admin-auth";
import { listingDataFromForm } from "@/lib/listing-data";

export async function createListing(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/account");

  await prisma.listing.create({
    data: { ...listingDataFromForm(formData), landlordId: session.user.id },
  });

  revalidatePath("/account");
  redirect("/account");
}

async function requireListingAccess(id: string) {
  const listing = await prisma.listing.findUnique({ where: { id } });
  if (!listing) redirect("/account");

  if (isAdminAuthed()) return { listing, isAdmin: true as const };

  const session = await auth();
  if (session?.user?.id !== listing.landlordId) redirect("/account");
  return { listing, isAdmin: false as const };
}

export async function updateListing(id: string, formData: FormData) {
  const { isAdmin } = await requireListingAccess(id);

  await prisma.listing.update({ where: { id }, data: listingDataFromForm(formData) });

  revalidatePath("/listings");
  revalidatePath(`/listings/${id}`);
  revalidatePath("/account");
  redirect(isAdmin ? "/admin/listings" : "/account");
}

export async function deleteListing(id: string) {
  const { isAdmin } = await requireListingAccess(id);

  await prisma.listing.delete({ where: { id } });

  revalidatePath("/listings");
  revalidatePath("/account");
  if (isAdmin) revalidatePath("/admin/listings");
  redirect(isAdmin ? "/admin/listings" : "/account");
}
