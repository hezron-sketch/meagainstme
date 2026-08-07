// Edit these directly — no env var needed since it's just text, not a secret.
// WhatsApp number is opt-in via env since it's account-specific.
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

// Fixed fee (whole KES) charged via M-Pesa to book a viewing. Not
// admin-configurable — add a settings toggle only if this actually needs to vary.
export const VIEWING_FEE_KES = 200;

// Fixed fee (whole KES) a landlord pays via M-Pesa to feature their own listing
// for FEATURE_DURATION_DAYS. This is the platform's revenue mechanism.
export const FEATURE_FEE_KES = 500;
export const FEATURE_DURATION_DAYS = 7;
