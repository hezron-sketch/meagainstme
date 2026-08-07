// Fixed checklist shown on the listing form — kept as a plain string list
// (not a DB enum) so amenities stay easy to search/display without joins.
export const AMENITIES = [
  "Parking",
  "Water 24/7",
  "Backup generator",
  "Gated & secure",
  "Wifi ready",
  "Balcony",
  "Furnished",
  "Pet friendly",
  "Elevator",
  "Borehole water",
] as const;
