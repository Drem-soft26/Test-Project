import { Suspense } from "react";
import Link from "next/link";
import Form from "next/form";
import { getProducts, type Product } from "@/lib/products";
import { formatTaka, LOW_STOCK } from "@/lib/constants";
import { DeleteButton } from "@/components/DeleteButton";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Products</h1>
        <Link
          href="/products/new"
          className="rounded-lg bg-dye px-4 py-2.5 font-semibold text-white transition-colors hover:bg-dye-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dye"
        >
          Add product
        </Link>
      </div>

      {/* Data from PostgreSQL streams in here; the header above is sent instantly. */}
      <Suspense fallback={<ListSkeleton />}>
        <Inventory searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Inventory({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const notice = typeof params.notice === "string" ? params.notice : "";

  const products = await getProducts(q);
  const low = products.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK).length;
  const out = products.filter((p) => p.stock === 0).length;

  return (
    <>
      {notice === "added" && <Notice>Product added.</Notice>}
      {notice === "updated" && <Notice>Changes saved.</Notice>}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Form action="/" className="flex w-full max-w-md gap-2" role="search">
          <label htmlFor="q" className="sr-only">
            Search products
          </label>
          <input
            key={q} // reset the box when the URL's search term changes
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search by name or category"
            className="min-w-0 flex-1 rounded-lg border border-line bg-white px-3 py-2.5 outline-none transition-colors placeholder:text-muted/60 focus:border-dye focus:ring-3 focus:ring-dye/20"
          />
          <button
            type="submit"
            className="rounded-lg border border-line bg-white px-4 py-2.5 font-medium hover:border-dye/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dye"
          >
            Search
          </button>
        </Form>

        <p className="text-sm text-muted" aria-live="polite">
          {q ? (
            <>
              {products.length} {products.length === 1 ? "match" : "matches"} for &ldquo;{q}&rdquo;.{" "}
              <Link href="/" className="font-medium text-dye underline-offset-2 hover:underline">
                Clear search
              </Link>
            </>
          ) : (
            <Summary total={products.length} low={low} out={out} />
          )}
        </p>
      </div>

      {products.length === 0 ? (
        <EmptyState searching={!!q} q={q} />
      ) : (
        <div className="mt-4 overflow-hidden rounded-xl border border-line bg-white">
          <div className="hidden grid-cols-[minmax(0,1fr)_7rem_11rem_9.5rem] gap-x-6 border-b border-line px-5 py-2.5 text-sm text-muted sm:grid">
            <span>Product</span>
            <span className="text-right">Price</span>
            <span>Stock</span>
            <span className="sr-only">Actions</span>
          </div>
          <ul className="divide-y divide-line">
            {products.map((p) => (
              <ProductRow key={p.id} product={p} />
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

function ProductRow({ product: p }: { product: Product }) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_7rem_11rem_9.5rem] sm:items-center sm:px-5">
      <div className="min-w-0">
        <p className="font-semibold sm:truncate">{p.name}</p>
        <p className="mt-1 flex min-w-0 items-center gap-2 text-sm text-muted">
          <span className="shrink-0 rounded border border-line px-1.5 py-px text-xs font-medium text-ink/80">
            {p.category}
          </span>
          {p.description && <span className="truncate">{p.description}</span>}
        </p>
      </div>

      <p className="text-right font-semibold">{formatTaka(p.price)}</p>

      <StockMeter stock={p.stock} />

      <div className="-mr-2 flex items-center justify-end gap-1">
        <Link
          href={`/products/${p.id}/edit`}
          aria-label={`Edit ${p.name}`}
          className="rounded-md px-3 py-1.5 text-sm font-medium text-dye hover:bg-dye/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dye"
        >
          Edit
        </Link>
        <DeleteButton id={p.id} name={p.name} />
      </div>
    </li>
  );
}

function StockMeter({ stock }: { stock: number }) {
  // The bar fills up at 25 units; beyond that it's simply "plenty".
  const pct = Math.min(stock / 25, 1) * 100;
  const status =
    stock === 0
      ? { label: "Out of stock", text: "text-madder", bar: "bg-madder" }
      : stock <= LOW_STOCK
        ? { label: "Running low", text: "text-marigold-ink", bar: "bg-marigold" }
        : { label: "In stock", text: "text-leaf", bar: "bg-leaf" };

  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className={`font-medium ${status.text}`}>{status.label}</span>
        <span className="font-semibold tabular-nums">{stock}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div className={`h-full rounded-full ${status.bar}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Summary({ total, low, out }: { total: number; low: number; out: number }) {
  if (total === 0) return null;
  const parts = [];
  if (low) parts.push(`${low} running low`);
  if (out) parts.push(`${out} out of stock`);
  return (
    <>
      {total} {total === 1 ? "product" : "products"}
      {parts.length ? `, ${parts.join(", ")}.` : ", all in stock."}
    </>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="status"
      className="mt-6 flex items-center justify-between gap-4 rounded-lg border border-leaf/30 bg-leaf/8 px-4 py-3 text-sm font-medium text-leaf"
    >
      <span>{children}</span>
      <Link href="/" className="rounded px-1 text-leaf/80 hover:text-leaf" aria-label="Dismiss message">
        Dismiss
      </Link>
    </div>
  );
}

function EmptyState({ searching, q }: { searching: boolean; q: string }) {
  return (
    <div className="mt-4 rounded-xl border border-dashed border-line bg-white px-6 py-14 text-center">
      {searching ? (
        <>
          <p className="font-semibold">Nothing matches &ldquo;{q}&rdquo;.</p>
          <p className="mt-1 text-muted">Try a different name or category.</p>
          <Link href="/" className="mt-5 inline-block font-medium text-dye underline-offset-2 hover:underline">
            Show all products
          </Link>
        </>
      ) : (
        <>
          <p className="font-semibold">No products yet.</p>
          <p className="mt-1 text-muted">Add your first product to start tracking stock.</p>
          <Link
            href="/products/new"
            className="mt-5 inline-block rounded-lg bg-dye px-4 py-2.5 font-semibold text-white hover:bg-dye-dark"
          >
            Add product
          </Link>
        </>
      )}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="mt-6 animate-pulse" aria-label="Loading products">
      <div className="h-11 max-w-md rounded-lg bg-line/70" />
      <div className="mt-4 divide-y divide-line rounded-xl border border-line bg-white">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-6 px-5 py-5">
            <div className="h-4 flex-1 rounded bg-line/70" />
            <div className="h-4 w-20 rounded bg-line/70" />
            <div className="hidden h-4 w-40 rounded bg-line/70 sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}
