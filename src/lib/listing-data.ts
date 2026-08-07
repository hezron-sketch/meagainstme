import type { PropertyType } from "@prisma/client";

function splitList(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export function listingDataFromForm(formData: FormData) {
  const depositAmount = formData.get("depositAmount");

  return {
    title: String(formData.get("title")),
    description: String(formData.get("description")),
    propertyType: formData.get("propertyType") as PropertyType,
    bedrooms: Number(formData.get("bedrooms")),
    bathrooms: Number(formData.get("bathrooms")),
    rentPerMonth: Math.round(Number(formData.get("rentPerMonth"))),
    depositAmount: depositAmount ? Math.round(Number(depositAmount)) : null,
    area: String(formData.get("area")),
    address: String(formData.get("address") || "") || null,
    amenities: formData.getAll("amenities").map(String),
    landlordPhone: String(formData.get("landlordPhone")),
    images: splitList(formData.get("images")),
  };
}
