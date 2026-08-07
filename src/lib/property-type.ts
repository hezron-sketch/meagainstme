import type { PropertyType } from "@prisma/client";

export const PROPERTY_TYPES: { value: PropertyType; label: string }[] = [
  { value: "BEDSITTER", label: "Bedsitter" },
  { value: "SINGLE_ROOM", label: "Single room" },
  { value: "STUDIO", label: "Studio" },
  { value: "ONE_BEDROOM", label: "1 Bedroom" },
  { value: "TWO_BEDROOM", label: "2 Bedroom" },
  { value: "THREE_BEDROOM", label: "3 Bedroom" },
  { value: "FOUR_PLUS_BEDROOM", label: "4+ Bedroom" },
  { value: "BUNGALOW", label: "Bungalow" },
  { value: "MAISONETTE", label: "Maisonette" },
  { value: "TOWNHOUSE", label: "Townhouse" },
];

/** One accent hue per property type — `bg` tints the card's image mat, `accent` colors the dot/label. Kept pastel so it reads as a hint, not a color block. */
export const PROPERTY_TYPE_COLORS: Record<PropertyType, { bg: string; accent: string }> = {
  BEDSITTER: { bg: "hsl(211 70% 55% / 0.18)", accent: "hsl(211 70% 45%)" },
  SINGLE_ROOM: { bg: "hsl(211 70% 55% / 0.18)", accent: "hsl(211 70% 45%)" },
  STUDIO: { bg: "hsl(262 60% 60% / 0.18)", accent: "hsl(262 60% 50%)" },
  ONE_BEDROOM: { bg: "hsl(160 55% 45% / 0.18)", accent: "hsl(160 55% 35%)" },
  TWO_BEDROOM: { bg: "hsl(38 85% 55% / 0.20)", accent: "hsl(32 80% 42%)" },
  THREE_BEDROOM: { bg: "hsl(330 65% 60% / 0.18)", accent: "hsl(330 60% 48%)" },
  FOUR_PLUS_BEDROOM: { bg: "hsl(0 65% 60% / 0.18)", accent: "hsl(0 60% 45%)" },
  BUNGALOW: { bg: "hsl(90 45% 50% / 0.18)", accent: "hsl(90 40% 35%)" },
  MAISONETTE: { bg: "hsl(280 55% 60% / 0.18)", accent: "hsl(280 50% 45%)" },
  TOWNHOUSE: { bg: "hsl(var(--muted))", accent: "hsl(var(--muted-foreground))" },
};
