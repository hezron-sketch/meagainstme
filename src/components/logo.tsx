import { cn } from "@/lib/utils";

/** Wide-tracked, uppercase wordmark (OPPO-style expanded lettering) — the one
 * place that controls how "Lolim" looks everywhere it appears as a logo. */
export function Logo({ className }: { className?: string }) {
  return <span className={cn("font-heading font-bold uppercase tracking-[0.2em]", className)}>Lolim</span>;
}
