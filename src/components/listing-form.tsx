"use client";

import type { Listing } from "@prisma/client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PhotoUploader } from "@/components/photo-uploader";
import { PROPERTY_TYPES } from "@/lib/property-type";
import { NAIROBI_AREAS } from "@/lib/nairobi";
import { AMENITIES } from "@/lib/amenities";

interface ListingFormProps {
  action: (formData: FormData) => void;
  listing?: Listing;
}

export function ListingForm({ action, listing }: ListingFormProps) {
  return (
    <form action={action} className="max-w-2xl space-y-4">
      <Input name="title" label="Title" defaultValue={listing?.title} required />

      <div className="space-y-1.5">
        <label htmlFor="description" className="text-sm font-medium">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          defaultValue={listing?.description}
          required
          rows={4}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="propertyType" className="text-sm font-medium">
          Property type
        </label>
        <select
          id="propertyType"
          name="propertyType"
          defaultValue={listing?.propertyType ?? "ONE_BEDROOM"}
          className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {PROPERTY_TYPES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          name="bedrooms"
          type="number"
          min="0"
          label="Bedrooms"
          defaultValue={listing?.bedrooms ?? 1}
          required
        />
        <Input
          name="bathrooms"
          type="number"
          min="0"
          label="Bathrooms"
          defaultValue={listing?.bathrooms ?? 1}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          name="rentPerMonth"
          type="number"
          step="1"
          min="0"
          label="Rent per month (KES)"
          defaultValue={listing?.rentPerMonth}
          required
        />
        <Input
          name="depositAmount"
          type="number"
          step="1"
          min="0"
          label="Deposit (optional, KES)"
          defaultValue={listing?.depositAmount ?? undefined}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="area" className="text-sm font-medium">
          Area
        </label>
        <select
          id="area"
          name="area"
          defaultValue={listing?.area ?? NAIROBI_AREAS[0]}
          className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {NAIROBI_AREAS.map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </select>
      </div>

      <Input
        name="address"
        label="Estate / road (optional)"
        placeholder="e.g. Riverside Drive"
        defaultValue={listing?.address ?? undefined}
      />

      <div className="space-y-1.5">
        <p className="text-sm font-medium">Amenities</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {AMENITIES.map((amenity) => (
            <label key={amenity} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="amenities"
                value={amenity}
                defaultChecked={listing?.amenities.includes(amenity)}
                className="h-4 w-4"
              />
              {amenity}
            </label>
          ))}
        </div>
      </div>

      <Input
        name="landlordPhone"
        type="tel"
        label="Your phone (WhatsApp contact for tenants)"
        placeholder="07XX XXX XXX"
        defaultValue={listing?.landlordPhone}
        required
      />

      <PhotoUploader name="images" defaultImages={listing?.images ?? []} />

      <Button type="submit" size="lg">
        {listing ? "Save changes" : "Submit listing for review"}
      </Button>
    </form>
  );
}
