"use client";

import { useTransition } from "react";
import { deleteProduct } from "@/app/actions";

export function DeleteButton({ id, name }: { id: number; name: string }) {
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!window.confirm(`Delete "${name}"? This can't be undone.`)) return;
    startTransition(async () => {
      const result = await deleteProduct(id);
      if (result.error) window.alert(result.error);
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-label={`Delete ${name}`}
      className="rounded-md px-3 py-1.5 text-sm font-medium text-madder hover:bg-madder/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-madder disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
