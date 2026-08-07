import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { ListingForm } from "@/components/listing-form";
import { createListing } from "@/lib/listing-actions";

export default async function NewListingPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/account?callbackUrl=/listings/new");
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="font-heading text-2xl font-bold">Post a listing</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Your listing goes live once an admin reviews and approves it — usually within a day.
      </p>
      <div className="mt-6">
        <ListingForm action={createListing} />
      </div>
    </div>
  );
}
