"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createProduct, updateProduct } from "@/app/actions";
import { CATEGORIES, type FormState, type ProductInput } from "@/lib/constants";

type Props = {
  /** Pass a product to edit it. Leave empty to create a new one. */
  product?: { id: number } & ProductInput;
};

const field =
  "mt-1.5 block w-full rounded-lg border border-line bg-white px-3 py-2.5 text-ink shadow-xs outline-none transition-colors placeholder:text-muted/60 focus:border-dye focus:ring-3 focus:ring-dye/20 aria-invalid:border-madder aria-invalid:focus:ring-madder/20";

export function ProductForm({ product }: Props) {
  const action = product ? updateProduct.bind(null, product.id) : createProduct;
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});

  // After a failed save, show what the person typed; otherwise the saved product.
  const v = state.values ?? product;
  const err = state.errors ?? {};

  return (
    <form action={formAction} className="space-y-6" noValidate>
      {state.message && (
        <p role="alert" className="rounded-lg border border-madder/30 bg-madder/5 px-4 py-3 text-sm text-madder">
          {state.message}
        </p>
      )}

      <div>
        <label htmlFor="name" className="font-semibold">
          Product name
        </label>
        <input
          id="name"
          name="name"
          defaultValue={v?.name}
          required
          maxLength={120}
          placeholder="e.g. Cotton Panjabi, sky blue"
          aria-invalid={!!err.name}
          aria-describedby={err.name ? "name-error" : undefined}
          className={field}
        />
        <FieldError id="name-error" message={err.name} />
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <div>
          <label htmlFor="category" className="font-semibold">
            Category
          </label>
          <select
            id="category"
            name="category"
            defaultValue={v?.category ?? ""}
            required
            aria-invalid={!!err.category}
            aria-describedby={err.category ? "category-error" : undefined}
            className={field}
          >
            <option value="" disabled>
              Choose one
            </option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <FieldError id="category-error" message={err.category} />
        </div>

        <div>
          <label htmlFor="price" className="font-semibold">
            Price (৳)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            defaultValue={v?.price}
            required
            placeholder="0"
            aria-invalid={!!err.price}
            aria-describedby={err.price ? "price-error" : undefined}
            className={`${field} tabular-nums`}
          />
          <FieldError id="price-error" message={err.price} />
        </div>

        <div>
          <label htmlFor="stock" className="font-semibold">
            Units in stock
          </label>
          <input
            id="stock"
            name="stock"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            defaultValue={v?.stock ?? "0"}
            required
            aria-invalid={!!err.stock}
            aria-describedby={err.stock ? "stock-error" : undefined}
            className={`${field} tabular-nums`}
          />
          <FieldError id="stock-error" message={err.stock} />
        </div>
      </div>

      <div>
        <label htmlFor="description" className="font-semibold">
          Description <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          maxLength={1000}
          defaultValue={v?.description}
          placeholder="Fabric, fit, sizes available…"
          aria-invalid={!!err.description}
          aria-describedby={err.description ? "description-error" : undefined}
          className={field}
        />
        <FieldError id="description-error" message={err.description} />
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-dye px-5 py-2.5 font-semibold text-white transition-colors hover:bg-dye-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dye disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? "Saving…" : product ? "Save changes" : "Add product"}
        </button>
        <Link
          href="/"
          className="rounded-lg px-4 py-2.5 font-medium text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dye"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-sm text-madder">
      {message}
    </p>
  );
}
