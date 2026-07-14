"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma, type Category, type OrderStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  requireAdmin();
  await prisma.order.update({ where: { id: orderId }, data: { status } });
  revalidatePath("/admin/orders");
}

// For Cash on Delivery orders — M-Pesa flips paymentStatus via the Safaricom
// callback automatically; COD has no callback, so an operator confirms cash
// was collected manually.
export async function markOrderPaid(orderId: string) {
  requireAdmin();
  await prisma.order.update({ where: { id: orderId }, data: { paymentStatus: "PAID" } });
  revalidatePath("/admin/orders");
}

function splitList(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function productDataFromForm(formData: FormData) {
  const sizes = splitList(formData.get("sizes"));
  const colors = splitList(formData.get("colors"));
  const variants =
    sizes.length || colors.length
      ? { ...(sizes.length ? { sizes } : {}), ...(colors.length ? { colors } : {}) }
      : Prisma.JsonNull;

  const compareAtPrice = formData.get("compareAtPrice");
  const costPrice = formData.get("costPrice");

  return {
    name: String(formData.get("name")),
    slug: String(formData.get("slug")),
    description: String(formData.get("description")),
    price: Math.round(Number(formData.get("price"))),
    compareAtPrice: compareAtPrice ? Math.round(Number(compareAtPrice)) : null,
    costPrice: costPrice ? Math.round(Number(costPrice)) : null,
    images: splitList(formData.get("images")),
    category: formData.get("category") as Category,
    variants: variants as Prisma.InputJsonValue,
    stock: Number(formData.get("stock")),
    popularity: Number(formData.get("popularity") ?? 0),
    supplierName: String(formData.get("supplierName")),
    supplierExternalId: String(formData.get("supplierExternalId")),
  };
}

export async function createProduct(formData: FormData) {
  requireAdmin();
  await prisma.product.create({ data: productDataFromForm(formData) });
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  redirect("/admin/products");
}

export async function updateProduct(id: string, formData: FormData) {
  requireAdmin();
  await prisma.product.update({ where: { id }, data: productDataFromForm(formData) });
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  redirect("/admin/products");
}

export async function deleteProduct(id: string) {
  requireAdmin();
  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/products");
  revalidatePath("/shop");
}
