import { cn } from "@/lib/utils";

// ponytail: noise via an inline SVG feTurbulence data URI — no image asset, no JS,
// just CSS. Swap the two radial-gradient stops if the brand accent ever changes.
const NOISE_URL =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

// Three brand hues blended into one blob — teal (primary), blue (secondary),
// lime — the same trio used for buttons/badges, just softened and blurred.
export function GrainyBlob({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div
        className="absolute -right-1/4 -top-1/5 h-[90%] w-[70%] rounded-full blur-3xl"
        style={{ background: "radial-gradient(closest-side, hsl(160 70% 45% / 0.6), transparent 70%)" }}
      />
      <div
        className="absolute right-[5%] top-[28%] h-[70%] w-[55%] rounded-full blur-3xl"
        style={{ background: "radial-gradient(closest-side, hsl(211 80% 55% / 0.55), transparent 70%)" }}
      />
      <div
        className="absolute -right-1/3 bottom-[-15%] h-[75%] w-[65%] rounded-full blur-3xl"
        style={{ background: "radial-gradient(closest-side, hsl(88 82% 48% / 0.5), transparent 70%)" }}
      />
      <div
        className="absolute inset-0 opacity-[0.14] mix-blend-overlay"
        style={{ backgroundImage: NOISE_URL }}
      />
    </div>
  );
}
