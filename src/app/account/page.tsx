import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, User } from "lucide-react";

import { auth, signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/format";
import { FeatureListingButton } from "@/components/feature-listing-button";
import type { ListingStatus } from "@prisma/client";

const STATUS_VARIANT: Record<ListingStatus, "muted" | "success" | "destructive"> = {
  PENDING: "muted",
  APPROVED: "success",
  REJECTED: "destructive",
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: { callbackUrl?: string };
}) {
  const session = await auth();

  if (!session?.user) {
    const callbackUrl = searchParams.callbackUrl || "/account";
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center sm:px-6">
        <User className="mx-auto h-10 w-10 text-muted-foreground" aria-hidden />
        <h1 className="mt-4 font-heading text-3xl font-bold">Sign in</h1>
        <p className="mt-2 text-muted-foreground">
          Sign in to post a listing, track its approval, and manage viewing bookings.
        </p>
        <form
          className="mt-8"
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: callbackUrl });
          }}
        >
          <Button type="submit" size="lg" className="w-full">
            Continue with Google
          </Button>
        </form>
      </div>
    );
  }

  const [user, listings] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { email: session.user.email! } }),
    prisma.listing.findMany({
      where: { landlordId: session.user.id },
      orderBy: { createdAt: "desc" },
      include: { bookings: { orderBy: { createdAt: "desc" } } },
    }),
  ]);

  const totalBookings = listings.reduce((sum, listing) => sum + listing.bookings.length, 0);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <h1 className="font-heading text-2xl font-bold">Your profile</h1>

      <Card className="mt-6">
        <CardContent className="flex items-center gap-4 p-6">
          {user.image ? (
            <Image src={user.image} alt="" width={64} height={64} className="rounded-full" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <User className="h-7 w-7 text-muted-foreground" aria-hidden />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-heading text-lg font-semibold">{user.name}</p>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <span className="truncate">{user.email}</span>
              {user.emailVerified && (
                <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" aria-label="Verified" />
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Member since {user.createdAt.toLocaleDateString()}
            </p>
          </div>
        </CardContent>

        <Separator />

        <CardContent className="flex items-center justify-between p-6 py-4">
          <div className="flex gap-6 text-sm">
            <div>
              <p className="font-semibold">{listings.length}</p>
              <p className="text-xs text-muted-foreground">Listings</p>
            </div>
            <div>
              <p className="font-semibold">{totalBookings}</p>
              <p className="text-xs text-muted-foreground">Viewing bookings</p>
            </div>
          </div>

          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <Button type="submit" variant="outline" size="sm">
              Sign out
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="font-heading text-lg font-semibold">Your listings</h2>
        <Link href="/listings/new">
          <Button size="sm">Post a listing</Button>
        </Link>
      </div>

      {listings.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">You haven&apos;t posted a listing yet.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {listings.map((listing) => (
            <li key={listing.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-sm">
                <Link href={`/listings/${listing.id}`} className="font-medium hover:underline">
                  {listing.title}
                </Link>
                <Badge variant={STATUS_VARIANT[listing.status]}>{listing.status.toLowerCase()}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {listing.area} · {formatPrice(listing.rentPerMonth)}/mo
              </p>
              {listing.status === "REJECTED" && listing.rejectionReason && (
                <p className="mt-1 text-xs text-destructive">Reason: {listing.rejectionReason}</p>
              )}

              {listing.status === "APPROVED" && (
                <div className="mt-3 border-t border-border pt-3">
                  {listing.featuredUntil && listing.featuredUntil > new Date() ? (
                    <p className="text-xs text-emerald-600">
                      Featured until {listing.featuredUntil.toLocaleDateString()}
                    </p>
                  ) : (
                    <FeatureListingButton listingId={listing.id} />
                  )}
                </div>
              )}

              {listing.bookings.length > 0 && (
                <div className="mt-3 space-y-1.5 border-t border-border pt-3">
                  <p className="text-xs font-medium text-muted-foreground">Viewing bookings</p>
                  {listing.bookings.map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between text-xs">
                      <span>
                        {booking.tenantName} — {booking.tenantPhone}
                      </span>
                      <Badge
                        variant={
                          booking.status === "PAID" ? "success" : booking.status === "FAILED" ? "destructive" : "muted"
                        }
                      >
                        {booking.status.toLowerCase()}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3 flex justify-end">
                <Link href={`/listings/${listing.id}/edit`}>
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
