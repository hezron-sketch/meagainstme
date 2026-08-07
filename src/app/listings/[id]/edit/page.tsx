import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/admin-auth";
import { updateListing, deleteListing } from "@/lib/listing-actions";
import { ListingForm } from "@/components/listing-form";
import { Button } from "@/components/ui/button";

export default async function EditListingPage({ params }: { params: { id: string } }) {
  const listing = await prisma.listing.findUnique({ where: { id: params.id } });
  if (!listing) notFound();

  const session = await auth();
  const canEdit = isAdminAuthed() || session?.user?.id === listing.landlordId;
  if (!canEdit) redirect("/account");

  const updateWithId = updateListing.bind(null, listing.id);
  const deleteWithId = deleteListing.bind(null, listing.id);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">Edit listing</h1>
        <form action={deleteWithId}>
          <Button type="submit" variant="outline" size="sm">
            Delete
          </Button>
        </form>
      </div>
      <div className="mt-6">
        <ListingForm action={updateWithId} listing={listing} />
      </div>
    </div>
  );
}
