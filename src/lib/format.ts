const currency = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  maximumFractionDigits: 0,
});

/** Product/order prices are whole KES — M-Pesa doesn't support fractional shillings. */
export function formatPrice(kes: number) {
  return currency.format(kes);
}
