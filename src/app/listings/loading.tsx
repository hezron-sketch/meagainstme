import { Skeleton } from "@/components/ui/skeleton";

export default function ListingsLoading() {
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
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="space-y-3">
              <Skeleton className="aspect-[4/3] w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
