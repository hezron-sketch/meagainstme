import { importProductsCsv } from "@/lib/admin-actions";
import { Button } from "@/components/ui/button";

interface ImportSearchParams {
  created?: string;
  updated?: string;
  errors?: string;
  firstErrors?: string;
  error?: string;
}

export default function ImportProductsPage({ searchParams }: { searchParams: ImportSearchParams }) {
  const hasResult = searchParams.created !== undefined || Boolean(searchParams.error);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Import products</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Upload a CSV — from a scraper, spreadsheet, or supplier export. Products are matched by{" "}
          <code className="font-mono text-xs">slug</code>: an existing slug updates that product, a new
          one creates it, so re-uploading an updated CSV is safe. Multi-value cells (images, sizes,
          colors) separate values with <code className="font-mono text-xs">;</code> since{" "}
          <code className="font-mono text-xs">,</code> is already the CSV delimiter.
        </p>
        <a
          href="/api/admin/products/csv-template"
          className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
        >
          Download CSV template
        </a>
      </div>

      {hasResult && (
        <div className="rounded-lg border border-border bg-card p-4 text-sm">
          {searchParams.error ? (
            <p className="text-destructive">{searchParams.error}</p>
          ) : (
            <>
              <p>
                <span className="font-medium text-foreground">{searchParams.created}</span> created,{" "}
                <span className="font-medium text-foreground">{searchParams.updated}</span> updated,{" "}
                <span className="font-medium text-foreground">{searchParams.errors}</span> skipped.
              </p>
              {searchParams.firstErrors && (
                <p className="mt-2 text-destructive">{searchParams.firstErrors}</p>
              )}
            </>
          )}
        </div>
      )}

      <form action={importProductsCsv} className="space-y-4">
        <input
          type="file"
          name="file"
          accept=".csv,text/csv"
          required
          className="block w-full cursor-pointer text-sm text-muted-foreground file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-foreground"
        />
        <Button type="submit">Import CSV</Button>
      </form>
    </div>
  );
}
