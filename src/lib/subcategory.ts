import type { Subcategory } from "@prisma/client";

// LAPTOPS is intentionally excluded — CJdropshipping (our fulfillment supplier) doesn't stock
// laptops, so the catalog no longer carries them. The enum value stays valid in the DB/Prisma
// schema for old data; classifySubcategory below still tags it if a laptop ever gets imported.
export const SUBCATEGORIES: { value: Subcategory; label: string }[] = [
  { value: "AUDIO", label: "Audio" },
  { value: "WEARABLES", label: "Wearables" },
  { value: "PROJECTORS", label: "Projectors" },
  { value: "ACCESSORIES", label: "Accessories" },
  { value: "SKINCARE", label: "Skincare" },
  { value: "MAKEUP", label: "Makeup" },
  { value: "HAIRCARE", label: "Haircare" },
  { value: "FRAGRANCE", label: "Fragrance" },
  { value: "OTHER", label: "Other" },
];

/** Product card image mat per subcategory — pastel tints sourced from backmarket.com's own
 * product tiles (see globals.css), which rotate colors per listing rather than using one flat
 * background. Values are CSS vars with light/dark variants, same pattern as --primary. */
export const SUBCATEGORY_COLORS: Record<Subcategory, string> = {
  LAPTOPS: "hsl(var(--muted))",
  AUDIO: "hsl(var(--subcat-audio-bg))",
  WEARABLES: "hsl(var(--subcat-wearables-bg))",
  PROJECTORS: "hsl(var(--subcat-projectors-bg))",
  ACCESSORIES: "hsl(var(--subcat-accessories-bg))",
  SKINCARE: "hsl(var(--subcat-skincare-bg))",
  MAKEUP: "hsl(var(--subcat-makeup-bg))",
  HAIRCARE: "hsl(var(--subcat-haircare-bg))",
  FRAGRANCE: "hsl(var(--subcat-fragrance-bg))",
  OTHER: "hsl(var(--muted))",
};

const KEYWORDS: [RegExp, Subcategory][] = [
  [/laptop|notebook|macbook|ultrabook|chromebook/i, "LAPTOPS"],
  [/headphone|earbud|earphone|speaker|soundbar/i, "AUDIO"],
  [/watch|smartwatch|fitness band|tracker/i, "WEARABLES"],
  [/projector/i, "PROJECTORS"],
  [/lotion|cream|serum|moistur|sunscreen|spf/i, "SKINCARE"],
  [/lipstick|lip gloss|mascara|eyeliner|foundation|makeup|blush|eyeshadow/i, "MAKEUP"],
  [/shampoo|conditioner|hair oil|wig|braid/i, "HAIRCARE"],
  [/perfume|cologne|fragrance|body spray|eau de/i, "FRAGRANCE"],
];

/** Best-effort guess from a product name — used to pre-fill CSV imports and the one-off backfill. Admins can always override. */
export function classifySubcategory(name: string): Subcategory {
  for (const [pattern, subcategory] of KEYWORDS) {
    if (pattern.test(name)) return subcategory;
  }
  return "OTHER";
}
