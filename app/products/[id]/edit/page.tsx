import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/products";
import { ProductForm } from "@/components/ProductForm";

export const metadata: Metadata = { title: "Edit product" };

export default function EditProductPage({ params }: PageProps<"/products/[id]/edit">) {
  return (
    <main className="max-w-2xl">
      <Link href="/" className="text-sm font-medium text-dye underline-offset-2 hover:underline">
        Back to products
      </Link>
      <h1 className="mt-3 text-2xl font-bold tracking-tight">Edit product</h1>
      <div className="mt-6 rounded-xl border border-line bg-white p-5 sm:p-7">
        <Suspense fallback={<FormSkeleton />}>
          <EditForm params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function EditForm({ params }: Pick<PageProps<"/products/[id]/edit">, "params">) {
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId < 1) notFound();

  const product = await getProduct(productId);
  if (!product) notFound();

  return (
    <ProductForm
      product={{
        id: product.id,
        name: product.name,
        category: product.category,
        price: String(product.price),
        stock: String(product.stock),
        description: product.description ?? "",
      }}
    />
  );
}

function FormSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-label="Loading product">
      <div className="h-16 rounded-lg bg-line/60" />
      <div className="grid gap-6 sm:grid-cols-3">
        <div className="h-16 rounded-lg bg-line/60" />
        <div className="h-16 rounded-lg bg-line/60" />
        <div className="h-16 rounded-lg bg-line/60" />
      </div>
      <div className="h-28 rounded-lg bg-line/60" />
    </div>
  );
}
