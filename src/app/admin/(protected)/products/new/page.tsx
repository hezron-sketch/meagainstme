import { createProduct } from "@/lib/admin-actions";
import { ProductForm } from "@/components/admin/product-form";

export default function NewProductPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-heading text-2xl font-bold">New product</h1>
      <ProductForm action={createProduct} />
    </div>
  );
}
