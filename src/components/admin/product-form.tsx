import type { Product } from "@prisma/client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SUBCATEGORIES } from "@/lib/subcategory";

interface ProductFormProps {
  action: (formData: FormData) => void;
  product?: Product;
}

export function ProductForm({ action, product }: ProductFormProps) {
  const variants = product?.variants as { sizes?: string[]; colors?: string[] } | null;

  return (
    <form action={action} className="max-w-2xl space-y-4">
      <Input name="name" label="Name" defaultValue={product?.name} required />
      <Input name="slug" label="Slug" defaultValue={product?.slug} required />

      <div className="space-y-1.5">
        <label htmlFor="description" className="text-sm font-medium">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          defaultValue={product?.description}
          required
          rows={3}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          name="price"
          type="number"
          step="1"
          min="0"
          label="Price (KES)"
          defaultValue={product?.price}
          required
        />
        <Input
          name="compareAtPrice"
          type="number"
          step="1"
          min="0"
          label="Compare-at price (optional, KES)"
          defaultValue={product?.compareAtPrice ?? undefined}
        />
      </div>

      <Input
        name="costPrice"
        type="number"
        step="1"
        min="0"
        label="Cost price (optional, KES) — what you pay the supplier, for margin tracking only"
        defaultValue={product?.costPrice ?? undefined}
      />

      <div className="space-y-1.5">
        <label htmlFor="category" className="text-sm font-medium">
          Category
        </label>
        <select
          id="category"
          name="category"
          defaultValue={product?.category ?? "ELECTRONICS"}
          className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="ELECTRONICS">Electronics</option>
          <option value="BEAUTY">Beauty</option>
          <option value="CLOTHING">Clothing</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="subcategory" className="text-sm font-medium">
          Subcategory
        </label>
        <select
          id="subcategory"
          name="subcategory"
          defaultValue={product?.subcategory ?? "OTHER"}
          className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {SUBCATEGORIES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <Input
        name="images"
        label="Image URLs (comma-separated)"
        defaultValue={product?.images.join(", ")}
        required
      />

      <div className="grid grid-cols-2 gap-4">
        <Input name="sizes" label="Sizes (comma-separated, optional)" defaultValue={variants?.sizes?.join(", ")} />
        <Input name="colors" label="Colors (comma-separated, optional)" defaultValue={variants?.colors?.join(", ")} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input name="stock" type="number" min="0" label="Stock" defaultValue={product?.stock ?? 0} required />
        <Input name="popularity" type="number" min="0" label="Popularity" defaultValue={product?.popularity ?? 0} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input name="supplierName" label="Supplier name" defaultValue={product?.supplierName} required />
        <Input
          name="supplierExternalId"
          label="Supplier external ID"
          defaultValue={product?.supplierExternalId}
          required
        />
      </div>

      <Input
        name="cjVid"
        label="CJdropshipping variant ID (optional) — set this to auto-submit orders for fulfillment"
        defaultValue={product?.cjVid ?? undefined}
      />

      <Button type="submit" size="lg">
        {product ? "Save changes" : "Create product"}
      </Button>
    </form>
  );
}
