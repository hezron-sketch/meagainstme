"use client";

import * as React from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

import { PROPERTY_TYPES } from "@/lib/property-type";
import { NAIROBI_AREAS } from "@/lib/nairobi";

const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Rent: Low to High" },
  { value: "price-desc", label: "Rent: High to Low" },
];

export function FilterBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const sort = searchParams.get("sort") ?? "newest";
  const propertyType = searchParams.get("propertyType");
  const area = searchParams.get("area") ?? "";
  const [minRent, setMinRent] = React.useState(searchParams.get("minRent") ?? "");
  const [maxRent, setMaxRent] = React.useState(searchParams.get("maxRent") ?? "");

  function updateParams(next: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  // Debounce rent inputs so we don't push a route change on every keystroke.
  React.useEffect(() => {
    const currentMin = searchParams.get("minRent") ?? "";
    const currentMax = searchParams.get("maxRent") ?? "";
    if (minRent === currentMin && maxRent === currentMax) return;
    const timeout = setTimeout(
      () => updateParams({ minRent: minRent || null, maxRent: maxRent || null }),
      350,
    );
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minRent, maxRent]);

  return (
    <div className="flex flex-col gap-4">
      <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => updateParams({ propertyType: null })}
          aria-pressed={!propertyType}
          className={`h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium transition-colors ${
            !propertyType
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
          }`}
        >
          All
        </button>
        {PROPERTY_TYPES.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => updateParams({ propertyType: propertyType === option.value ? null : option.value })}
            aria-pressed={propertyType === option.value}
            className={`h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium transition-colors ${
              propertyType === option.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={area}
          onChange={(event) => updateParams({ area: event.target.value || null })}
          aria-label="Filter by area"
          className="h-10 cursor-pointer rounded-lg border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">All areas</option>
          {NAIROBI_AREAS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        <input
          type="number"
          min="0"
          value={minRent}
          onChange={(event) => setMinRent(event.target.value)}
          placeholder="Min rent"
          aria-label="Minimum rent"
          className="h-10 w-28 rounded-lg border border-border bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <input
          type="number"
          min="0"
          value={maxRent}
          onChange={(event) => setMaxRent(event.target.value)}
          placeholder="Max rent"
          aria-label="Maximum rent"
          className="h-10 w-28 rounded-lg border border-border bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />

        <select
          value={sort}
          onChange={(event) => updateParams({ sort: event.target.value })}
          aria-label="Sort listings"
          className="h-10 cursor-pointer rounded-lg border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {SORTS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
