import { Skeleton } from "@/components/ui/skeleton";

export default function ShopLoading() {
  return (
    <div className="min-h-dvh">
      <div className="mx-auto max-w-6xl px-4 pb-6 pt-10 sm:px-6">
        <Skeleton className="mb-2 h-9 w-40" />
        <Skeleton className="h-5 w-64" />
      </div>
      <div className="border-y border-border py-4">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Skeleton className="h-9 w-full max-w-md" />
        </div>
      </div>
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-6">
        {Array.from({ length: 2 }).map((_, section) => (
          <div key={section}>
            <Skeleton className="mb-4 h-6 w-32" />
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="space-y-3">
                  <Skeleton className="aspect-[4/5] w-full rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
