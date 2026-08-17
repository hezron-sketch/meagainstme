"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma, type Category, type OrderStatus, type Subcategory } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { parseCsvRecords } from "@/lib/csv";
import { classifySubcategory, SUBCATEGORIES } from "@/lib/subcategory";
import { setShopComingSoon } from "@/lib/settings";
import { submitOrderToSupplier } from "@/lib/fulfillment";

export async function toggleShopComingSoon(formData: FormData) {
  requireAdmin();
  await setShopComingSoon(formData.get("shopComingSoon") === "on");
  revalidatePath("/admin/settings");
  revalidatePath("/shop");
}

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

// Re-attempts auto-submission to CJdropshipping after a failure (e.g. a product's cjVid
// was missing and has since been filled in, or CJ was briefly unreachable).
export async function retryFulfillment(orderId: string) {
  requireAdmin();
  await submitOrderToSupplier(orderId);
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
    subcategory: formData.get("subcategory") as Subcategory,
    variants: variants as Prisma.InputJsonValue,
    stock: Number(formData.get("stock")),
    popularity: Number(formData.get("popularity") ?? 0),
    supplierName: String(formData.get("supplierName")),
    supplierExternalId: String(formData.get("supplierExternalId")),
    cjVid: String(formData.get("cjVid") ?? "").trim() || null,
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

function splitSemicolons(value: string) {
  return value
    .split(";")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function productDataFromCsvRecord(record: Record<string, string>) {
  const name = record.name;
  const slug = record.slug;
  const description = record.description;
  const images = splitSemicolons(record.images ?? "");
  const price = Number(record.price);
  const stock = Number(record.stock || "0");

  if (!name || !slug || !description || images.length === 0) {
    return { error: "missing name, slug, description, or images" as const };
  }
  if (!Number.isFinite(price)) {
    return { error: "price is not a number" as const };
  }
  if (!Number.isFinite(stock)) {
    return { error: "stock is not a number" as const };
  }

  const sizes = splitSemicolons(record.sizes ?? "");
  const colors = splitSemicolons(record.colors ?? "");
  const variants =
    sizes.length || colors.length
      ? { ...(sizes.length ? { sizes } : {}), ...(colors.length ? { colors } : {}) }
      : Prisma.JsonNull;
  const compareAtPrice = record.compareAtPrice ? Number(record.compareAtPrice) : null;
  const costPrice = record.costPrice ? Number(record.costPrice) : null;

  return {
    data: {
      name,
      slug,
      description,
      price: Math.round(price),
      compareAtPrice: compareAtPrice !== null && Number.isFinite(compareAtPrice) ? Math.round(compareAtPrice) : null,
      costPrice: costPrice !== null && Number.isFinite(costPrice) ? Math.round(costPrice) : null,
      images,
      category: "ELECTRONICS" as Category,
      subcategory:
        SUBCATEGORIES.find((s) => s.value === record.subcategory?.toUpperCase())?.value ??
        classifySubcategory(name),
      variants: variants as Prisma.InputJsonValue,
      stock: Math.round(stock),
      popularity: record.popularity ? Math.round(Number(record.popularity)) || 0 : 0,
      supplierName: record.supplierName || "Unknown",
      supplierExternalId: record.supplierExternalId || slug,
      cjVid: record.cjVid?.trim() || null,
    },
  };
}

// Bulk product import from a CSV — e.g. output from a scraper or supplier
// spreadsheet. Matches existing products by slug (update) vs new ones
// (create), so re-importing an updated CSV is safe to repeat.
export async function importProductsCsv(formData: FormData) {
  requireAdmin();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    redirect(`/admin/products/import?error=${encodeURIComponent("No CSV file was uploaded.")}`);
  }

  const text = await (file as File).text();
  const records = parseCsvRecords(text);

  if (records.length === 0) {
    redirect(`/admin/products/import?error=${encodeURIComponent("CSV had no data rows.")}`);
  }

  let created = 0;
  let updated = 0;
  const errors: string[] = [];

  for (let i = 0; i < records.length; i++) {
    const result = productDataFromCsvRecord(records[i]);
    if ("error" in result) {
      errors.push(`Row ${i + 2}: ${result.error}`);
      continue;
    }
    const existing = await prisma.product.findUnique({ where: { slug: result.data.slug } });
    await prisma.product.upsert({
      where: { slug: result.data.slug },
      update: result.data,
      create: result.data,
    });
    if (existing) updated++;
    else created++;
  }

  revalidatePath("/admin/products");
  revalidatePath("/shop");

  const params = new URLSearchParams({
    created: String(created),
    updated: String(updated),
    errors: String(errors.length),
  });
  if (errors.length > 0) params.set("firstErrors", errors.slice(0, 5).join(" | "));

  redirect(`/admin/products/import?${params.toString()}`);
}
