// Edit these directly — no env var needed for delivery copy since it's just text,
// not a secret. WhatsApp number is opt-in via env since it's account-specific.
export const DELIVERY_ESTIMATE = "Nairobi: 1–2 business days. Rest of Kenya: 2–5 business days.";

export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

// Kenya standard VAT rate. Added on top of catalog prices at checkout — only
// charge this if you're actually VAT-registered with KRA.
export const VAT_RATE = 0.16;

// Flat delivery fee, in whole KES, added at checkout regardless of cart size.
export const DELIVERY_FEE = 300;
