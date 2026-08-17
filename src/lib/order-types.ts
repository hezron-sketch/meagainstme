// Shape of each entry in Order.lineItems (JSON) — snapshotted at checkout so it survives
// later edits/deletes to the Product row. Consumers that only need a subset (e.g. the
// success page) can keep their own narrower local interface; this is the full shape.
export interface OrderLineItem {
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  quantity: number;
  variant: unknown;
  supplierName: string;
  supplierExternalId: string;
  cjVid: string | null;
}
