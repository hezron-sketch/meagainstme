import Link from "next/link";
import Image from "next/image";
import type { PropertyType } from "@prisma/client";
import { BedDouble, MapPin } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";
import { PROPERTY_TYPES, PROPERTY_TYPE_COLORS } from "@/lib/property-type";

const PROPERTY_TYPE_LABEL: Record<PropertyType, string> = Object.fromEntries(
  PROPERTY_TYPES.map((p) => [p.value, p.label]),
) as Record<PropertyType, string>;

export interface ListingCardItem {
  id: string;
  title: string;
  rentPerMonth: number;
  bedrooms: number;
  bathrooms: number;
  area: string;
  images: string[];
  propertyType: PropertyType;
  featuredUntil?: Date | null;
}

export function ListingCard({ listing }: { listing: ListingCardItem }) {
  const color = PROPERTY_TYPE_COLORS[listing.propertyType];
  const isFeatured = !!listing.featuredUntil && listing.featuredUntil > new Date();

  return (
    <Link href={`/listings/${listing.id}`} className="block">
      <Card className="group overflow-hidden border-border/60 transition-shadow hover:shadow-md">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted" style={{ backgroundColor: color.bg }}>
          {isFeatured && (
            <Badge className="absolute left-2.5 top-2.5 z-10">Featured</Badge>
          )}
          {listing.images[0] && (
            <Image
              src={listing.images[0]}
              alt={listing.title}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          )}
        </div>

        <CardContent className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: color.accent }}>
            <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color.accent }} />
            {PROPERTY_TYPE_LABEL[listing.propertyType]}
          </div>
          <h3 className="line-clamp-1 text-sm font-medium text-foreground/90">{listing.title}</h3>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {listing.area}
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <BedDouble className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {listing.bedrooms} bed · {listing.bathrooms} bath
          </div>
          <p className="pt-1 text-base font-semibold">
            {formatPrice(listing.rentPerMonth)} <span className="text-xs font-normal text-muted-foreground">/mo</span>
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
