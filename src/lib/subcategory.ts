import type { Subcategory } from "@prisma/client";

export const SUBCATEGORIES: { value: Subcategory; label: string }[] = [
  { value: "LAPTOPS", label: "Laptops" },
  { value: "AUDIO", label: "Audio" },
  { value: "WEARABLES", label: "Wearables" },
  { value: "PROJECTORS", label: "Projectors" },
  { value: "ACCESSORIES", label: "Accessories" },
  { value: "OTHER", label: "Other" },
];

/** One accent hue per subcategory — `bg` tints the card's image mat, `accent` colors the dot/label. Kept pastel so it reads as a hint, not a color block. */
export const SUBCATEGORY_COLORS: Record<Subcategory, { bg: string; accent: string }> = {
  LAPTOPS: { bg: "hsl(211 70% 55% / 0.18)", accent: "hsl(211 70% 45%)" },
  AUDIO: { bg: "hsl(262 60% 60% / 0.18)", accent: "hsl(262 60% 50%)" },
  WEARABLES: { bg: "hsl(330 65% 60% / 0.18)", accent: "hsl(330 60% 48%)" },
  PROJECTORS: { bg: "hsl(38 85% 55% / 0.20)", accent: "hsl(32 80% 42%)" },
  ACCESSORIES: { bg: "hsl(160 55% 45% / 0.18)", accent: "hsl(160 55% 35%)" },
  OTHER: { bg: "hsl(var(--muted))", accent: "hsl(var(--muted-foreground))" },
};

const KEYWORDS: [RegExp, Subcategory][] = [
  [/laptop|notebook|macbook|ultrabook|chromebook/i, "LAPTOPS"],
  [/headphone|earbud|earphone|speaker|soundbar/i, "AUDIO"],
  [/watch|smartwatch|fitness band|tracker/i, "WEARABLES"],
  [/projector/i, "PROJECTORS"],
];

/** Best-effort guess from a product name — used to pre-fill CSV imports and the one-off backfill. Admins can always override. */
export function classifySubcategory(name: string): Subcategory {
  for (const [pattern, subcategory] of KEYWORDS) {
    if (pattern.test(name)) return subcategory;
  }
  return "OTHER";
}
