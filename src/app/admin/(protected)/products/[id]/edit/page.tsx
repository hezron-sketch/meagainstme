import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { updateProduct } from "@/lib/admin-actions";
import { ProductForm } from "@/components/admin/product-form";

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({ where: { id: params.id } });
  if (!product) notFound();

  const boundAction = updateProduct.bind(null, product.id);

  return (
    <div className="space-y-4">
      <h1 className="font-heading text-2xl font-bold">Edit product</h1>
      <ProductForm action={boundAction} product={product} />
    </div>
  );
}
