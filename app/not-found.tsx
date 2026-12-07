import Link from "next/link";

export default function NotFound() {
  return (
    <main className="py-16 text-center">
      <h1 className="text-2xl font-bold tracking-tight">This page doesn&rsquo;t exist</h1>
      <p className="mt-2 text-muted">The product may have been deleted, or the link is wrong.</p>
      <Link href="/" className="mt-6 inline-block font-medium text-dye underline-offset-2 hover:underline">
        Back to products
      </Link>
    </main>
  );
}
