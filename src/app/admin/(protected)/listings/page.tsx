import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { approveListing, rejectListing } from "@/lib/admin-actions";
import { deleteListing } from "@/lib/listing-actions";

const STATUS_VARIANT = {
  PENDING: "muted",
  APPROVED: "success",
  REJECTED: "destructive",
} as const;

export default async function AdminListingsPage() {
  const listings = await prisma.listing.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: { landlord: { select: { name: true, email: true } } },
  });

  return (
    <div className="space-y-4">
      <h1 className="font-heading text-2xl font-bold">Listings</h1>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Landlord</th>
              <th className="px-4 py-3 font-medium">Area</th>
              <th className="px-4 py-3 font-medium">Rent</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {listings.map((listing) => (
              <tr key={listing.id}>
                <td className="px-4 py-3 font-medium">
                  <Link href={`/listings/${listing.id}`} className="hover:underline">
                    {listing.title}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  <div>{listing.landlord.name}</div>
                  <div className="text-xs">{listing.landlord.email}</div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{listing.area}</td>
                <td className="px-4 py-3">{formatPrice(listing.rentPerMonth)}/mo</td>
                <td className="px-4 py-3">
                  <Badge variant={STATUS_VARIANT[listing.status]}>{listing.status.toLowerCase()}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap justify-end gap-2">
                    {listing.status !== "APPROVED" && (
                      <form action={approveListing.bind(null, listing.id)}>
                        <Button type="submit" size="sm">
                          Approve
                        </Button>
                      </form>
                    )}
                    {listing.status !== "REJECTED" && (
                      <form action={rejectListing.bind(null, listing.id)} className="flex gap-1">
                        <input
                          type="text"
                          name="reason"
                          placeholder="Reason (optional)"
                          className="h-9 w-36 rounded-lg border border-border bg-background px-2 text-xs"
                        />
                        <Button type="submit" size="sm" variant="outline">
                          Reject
                        </Button>
                      </form>
                    )}
                    <Link href={`/listings/${listing.id}/edit`}>
                      <Button variant="outline" size="sm">
                        Edit
                      </Button>
                    </Link>
                    <form action={deleteListing.bind(null, listing.id)}>
                      <Button type="submit" size="sm" variant="outline">
                        Delete
                      </Button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
