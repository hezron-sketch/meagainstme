export const metadata = {
  title: "Returns & Warranty — Lolim",
  description: "Lolim's returns, warranty, and refund policy.",
};

export default function ReturnsPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="font-heading text-3xl font-bold">Returns & Warranty</h1>
      <p className="mt-2 text-muted-foreground">
        This is a starting template — review it against your actual supplier terms and local
        consumer protection rules before relying on it.
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="font-heading text-lg font-semibold text-foreground">Return window</h2>
          <p className="mt-2">
            You may request a return within <strong className="text-foreground">7 days</strong> of delivery if an
            item arrives damaged, defective, or materially different from what was ordered. Items must be unused,
            in their original packaging, with all accessories included.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-foreground">What isn&apos;t covered</h2>
          <p className="mt-2">
            Change-of-mind returns, physical damage caused after delivery, and normal wear are not covered. Items
            marked as final sale are not eligible for return.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-foreground">Warranty</h2>
          <p className="mt-2">
            Electronics carry the original manufacturer or supplier warranty where one applies. Warranty length and
            terms vary by product — check the product description, or contact us with your order ID and we&apos;ll
            confirm what applies to your item.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-foreground">How to request a return</h2>
          <p className="mt-2">
            Contact us with your order ID, a description of the issue, and photos of the item (and packaging, for
            damage-in-transit claims). We&apos;ll confirm whether it qualifies and arrange next steps.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-foreground">Refunds</h2>
          <p className="mt-2">
            Approved refunds are issued to the original payment method — M-Pesa refunds go to the phone number used
            at checkout. Cash-on-delivery orders are refunded via M-Pesa to a number you confirm with us. Refunds
            are processed after the returned item is received and inspected.
          </p>
        </section>
      </div>
    </div>
  );
}
