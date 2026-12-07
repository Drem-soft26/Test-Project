import type { Metadata } from "next";
import Link from "next/link";
import { ProductForm } from "@/components/ProductForm";

export const metadata: Metadata = { title: "Add product" };

export default function NewProductPage() {
  return (
    <main className="max-w-2xl">
      <Link href="/" className="text-sm font-medium text-dye underline-offset-2 hover:underline">
        Back to products
      </Link>
      <h1 className="mt-3 text-2xl font-bold tracking-tight">Add product</h1>
      <div className="mt-6 rounded-xl border border-line bg-white p-5 sm:p-7">
        <ProductForm />
      </div>
    </main>
  );
}
