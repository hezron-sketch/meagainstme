import { Check, X } from "lucide-react";

const FEATURES = [
  "Genuine, quality-checked products",
  "M-Pesa and cash on delivery",
  "Nairobi delivery in 1–2 days",
  "7-day returns",
  "No showroom markup",
];

export function ComparisonTable() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
          Why Choose Lolim?
        </h2>
        <p className="mt-2 text-muted-foreground">Quality you can see, feel, and trust.</p>

        <div className="mt-10 overflow-hidden rounded-xl border border-border">
          <div className="grid grid-cols-[1fr_auto_auto] bg-muted text-sm font-semibold">
            <div className="p-4 text-left">Feature</div>
            <div className="w-28 border-x-2 border-primary bg-card p-4 sm:w-36">LOLIM</div>
            <div className="w-28 p-4 text-muted-foreground sm:w-36">Other sellers</div>
          </div>

          {FEATURES.map((feature, i) => (
            <div
              key={feature}
              className={`grid grid-cols-[1fr_auto_auto] items-center text-sm ${
                i !== FEATURES.length - 1 ? "border-b border-border" : ""
              }`}
            >
              <div className="p-4 text-left">{feature}</div>
              <div className="flex w-28 justify-center border-x-2 border-primary bg-card p-4 sm:w-36">
                <Check className="h-4 w-4" style={{ color: "hsl(var(--deal-foreground))" }} />
              </div>
              <div className="flex w-28 justify-center p-4 sm:w-36">
                <X className="h-4 w-4 text-destructive" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
