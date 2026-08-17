// CJdropshipping Open API v2 client — https://developers.cjdropshipping.com
// Auth: POST apiKey -> accessToken (expiry varies by account, returned as accessTokenExpiryDate
// — CJ's docs say ~15 days but a live test came back with ~6 months), sent back as CJ-Access-Token header.

const BASE_URL = "https://developers.cjdropshipping.com/api2.0/v1";

// ponytail: module-level cache, lost on cold start/restart — harmless, just means an extra
// auth call after a cold start. Move to a persisted store (DB row) if CJ's auth-call rate
// limit ever becomes a problem.
let cachedToken: { accessToken: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.accessToken;

  const apiKey = process.env.CJ_API_KEY;
  if (!apiKey) throw new Error("CJ_API_KEY is not configured");

  const res = await fetch(`${BASE_URL}/authentication/getAccessToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ apiKey }),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.data?.accessToken) {
    throw new Error(`CJ auth failed: ${body?.message ?? res.status}`);
  }

  // Trust the expiry CJ actually returns rather than a hardcoded guess; refresh a day early.
  const expiryMs = Date.parse(body.data.accessTokenExpiryDate);
  cachedToken = {
    accessToken: body.data.accessToken,
    expiresAt: (Number.isFinite(expiryMs) ? expiryMs : Date.now() + 14 * 24 * 60 * 60 * 1000) - 24 * 60 * 60 * 1000,
  };
  return cachedToken.accessToken;
}

async function cjFetch(path: string, body: Record<string, unknown>) {
  const token = await getAccessToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "CJ-Access-Token": token },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || json?.result === false) {
    throw new Error(`CJ ${path} failed: ${json?.message ?? res.status}`);
  }
  return json;
}

export interface CjFreightOption {
  logisticName: string;
  logisticPrice: number;
  logisticAging: string;
}

// Only quotes freight for one vid/quantity — good enough for the common case (an order's CJ
// items ship together on one product's route). Multi-supplier-route orders would need a
// per-item quote; skipped since createOrderV2 only accepts one logisticName per order anyway.
export async function getFreightOptions(params: {
  vid: string;
  quantity: number;
  endCountryCode: string;
  zip?: string;
}): Promise<CjFreightOption[]> {
  const json = await cjFetch("/logistic/freightCalculate", {
    startCountryCode: "CN",
    endCountryCode: params.endCountryCode,
    vid: params.vid,
    quantity: params.quantity,
    zip: params.zip,
  });
  return (json?.data ?? []) as CjFreightOption[];
}

export interface CjOrderItem {
  vid: string;
  quantity: number;
}

export interface CjShippingAddress {
  countryCode: string;
  country: string;
  province: string;
  city: string;
  address: string;
  address2?: string;
  zip?: string;
  customerName: string;
  phone?: string;
  email?: string;
}

export interface CjCreateOrderResult {
  orderId: string;
  orderNumber: string;
  orderStatus: string;
}

// payType 3 = create as an unpaid draft in CJ, no money moves. The site owner reviews and
// pays in the CJ dashboard — see the conversation for why this isn't auto-pay (payType 2).
export async function createCjOrder(params: {
  orderNumber: string;
  items: CjOrderItem[];
  logisticName: string;
  address: CjShippingAddress;
}): Promise<CjCreateOrderResult> {
  const json = await cjFetch("/shopping/order/createOrderV2", {
    orderNumber: params.orderNumber,
    fromCountryCode: "CN",
    logisticName: params.logisticName,
    payType: 3,
    products: params.items.map((item) => ({ vid: item.vid, quantity: item.quantity })),
    shippingCountryCode: params.address.countryCode,
    shippingCountry: params.address.country,
    shippingProvince: params.address.province,
    shippingCity: params.address.city,
    shippingAddress: params.address.address,
    shippingAddress2: params.address.address2,
    shippingZip: params.address.zip,
    shippingCustomerName: params.address.customerName,
    shippingPhone: params.address.phone,
    email: params.address.email,
  });
  return json.data as CjCreateOrderResult;
}
