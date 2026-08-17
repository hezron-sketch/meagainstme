import { prisma } from "@/lib/prisma";
import { createCjOrder, getFreightOptions } from "@/lib/cj";
import type { OrderLineItem } from "@/lib/order-types";

interface ShippingAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

// The checkout form free-types "country" (defaulted to "Kenya") rather than collecting an
// ISO code, and this shop only serves Kenya + close neighbours today. Extend as needed —
// an unresolved country fails fulfillment loudly (see below) rather than guessing.
const COUNTRY_CODES: Record<string, string> = {
  kenya: "KE",
  uganda: "UG",
  tanzania: "TZ",
  rwanda: "RW",
};

function resolveCountryCode(country: string): string | null {
  return COUNTRY_CODES[country.trim().toLowerCase()] ?? null;
}

// Submits any CJ-mapped items in this order to CJdropshipping as an unpaid draft order
// (see lib/cj.ts — payType 3, nothing is charged automatically). Called right after a COD
// order is placed, or right after an M-Pesa payment is confirmed. Never throws — fulfillment
// failures are recorded on the order for the admin to see and retry, not surfaced to the buyer.
export async function submitOrderToSupplier(orderId: string): Promise<void> {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) return;

  const lineItems = order.lineItems as unknown as OrderLineItem[];
  const cjItems = lineItems.filter((item) => item.cjVid);

  if (cjItems.length === 0) {
    // Nothing here is CJ-sourced yet (or the catalog hasn't been mapped to CJ vids) —
    // not a failure, just nothing to submit.
    return;
  }

  try {
    const address = order.shippingAddress as unknown as ShippingAddress;
    const countryCode = resolveCountryCode(address.country);
    if (!countryCode) {
      throw new Error(`Unrecognized country "${address.country}" — add it to COUNTRY_CODES in lib/fulfillment.ts`);
    }

    const [firstItem] = cjItems;
    const freightOptions = await getFreightOptions({
      vid: firstItem.cjVid!,
      quantity: firstItem.quantity,
      endCountryCode: countryCode,
      zip: address.postalCode,
    });
    if (freightOptions.length === 0) {
      throw new Error("CJ returned no shipping options for this destination/product");
    }

    const result = await createCjOrder({
      orderNumber: order.id,
      items: cjItems.map((item) => ({ vid: item.cjVid!, quantity: item.quantity })),
      logisticName: freightOptions[0].logisticName,
      address: {
        countryCode,
        country: address.country,
        province: address.state,
        city: address.city,
        address: address.line1,
        address2: address.line2,
        zip: address.postalCode,
        customerName: order.customerName,
        phone: order.customerPhone,
        email: order.customerEmail,
      },
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { cjOrderId: result.orderId, fulfillmentError: null },
    });
  } catch (error) {
    await prisma.order.update({
      where: { id: order.id },
      data: { fulfillmentError: error instanceof Error ? error.message : "Unknown fulfillment error" },
    });
  }
}
