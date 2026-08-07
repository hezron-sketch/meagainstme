import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BedDouble, Bath, MapPin, MessageCircle } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { ListingGallery } from "@/components/listing-gallery";
import { BookingForm } from "@/components/booking-form";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";
import { PROPERTY_TYPES } from "@/lib/property-type";

const PROPERTY_TYPE_LABEL = Object.fromEntries(PROPERTY_TYPES.map((p) => [p.value, p.label]));

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const listing = await prisma.listing.findUnique({ where: { id: params.id } });
  if (!listing) return {};

  const title = `${listing.title} — Lolim`;
  const description = `${formatPrice(listing.rentPerMonth)}/mo in ${listing.area} — ${listing.description}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: listing.images[0] ? [{ url: listing.images[0] }] : undefined,
      type: "website",
    },
  };
}

export default async function ListingPage({ params }: { params: { id: string } }) {
  const listing = await prisma.listing.findUnique({ where: { id: params.id } });

  if (!listing || listing.status !== "APPROVED") notFound();

  const isFeatured = !!listing.featuredUntil && listing.featuredUntil > new Date();

  const whatsappHref = `https://wa.me/${listing.landlordPhone}?text=${encodeURIComponent(
    `Hi, I'm interested in "${listing.title}" in ${listing.area}.`,
  )}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-2">
        <ListingGallery images={listing.images} name={listing.title} />

        <div className="space-y-6">
          <div>
            {isFeatured && <Badge className="mb-2">Featured</Badge>}
            <h1 className="font-heading text-3xl font-bold">{listing.title}</h1>
            <div className="mt-2 flex items-center gap-1.5 text-muted-foreground">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden />
              {listing.area}
              {listing.address && ` — ${listing.address}`}
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-semibold">{formatPrice(listing.rentPerMonth)}</span>
              <span className="text-sm text-muted-foreground">/mo</span>
            </div>
            {listing.depositAmount && (
              <p className="mt-1 text-sm text-muted-foreground">
                Deposit: {formatPrice(listing.depositAmount)}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-4 text-sm">
            <span className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5">
              {PROPERTY_TYPE_LABEL[listing.propertyType]}
            </span>
            <span className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5">
              <BedDouble className="h-4 w-4" aria-hidden /> {listing.bedrooms} bed
            </span>
            <span className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5">
              <Bath className="h-4 w-4" aria-hidden /> {listing.bathrooms} bath
            </span>
          </div>

          <p className="leading-relaxed text-muted-foreground">{listing.description}</p>

          {listing.amenities.length > 0 && (
            <div>
              <p className="text-sm font-medium">Amenities</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {listing.amenities.map((amenity) => (
                  <span key={amenity} className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          )}

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 text-sm font-medium text-white transition-transform hover:scale-[1.01]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            Chat with landlord on WhatsApp
          </a>

          <BookingForm listingId={listing.id} />
        </div>
      </div>
    </div>
  );
}
