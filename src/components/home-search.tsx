"use client";

import { useRouter } from "next/navigation";

import { NAIROBI_AREAS } from "@/lib/nairobi";
import { PROPERTY_TYPES } from "@/lib/property-type";
import { Button } from "@/components/ui/button";

export function HomeSearch() {
  const router = useRouter();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    const area = form.get("area");
    const propertyType = form.get("propertyType");
    if (area) params.set("area", String(area));
    if (propertyType) params.set("propertyType", String(propertyType));
    router.push(`/listings?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 rounded-xl border border-border bg-card/80 p-2 backdrop-blur sm:flex-row"
    >
      <select
        name="area"
        defaultValue=""
        aria-label="Area"
        className="h-11 flex-1 rounded-lg border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option value="">Any area</option>
        {NAIROBI_AREAS.map((area) => (
          <option key={area} value={area}>
            {area}
          </option>
        ))}
      </select>
      <select
        name="propertyType"
        defaultValue=""
        aria-label="Property type"
        className="h-11 flex-1 rounded-lg border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option value="">Any type</option>
        {PROPERTY_TYPES.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Button type="submit" size="lg">
        Search
      </Button>
    </form>
  );
}
