// Shared by server and client code. Keep database imports out of this file.

export const CATEGORIES = [
  "Panjabi",
  "Saree",
  "Shirt",
  "T-shirt",
  "Kurti",
  "Jeans",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

/** At or below this many units, an item counts as running low. */
export const LOW_STOCK = 5;

export type ProductInput = {
  name: string;
  category: string;
  price: string;
  stock: string;
  description: string;
};

export type FormState = {
  errors?: Partial<Record<keyof ProductInput, string>>;
  message?: string;
  values?: ProductInput;
};

/** 1850 -> "৳1,850", 2150.5 -> "৳2,150.50" */
export function formatTaka(value: number | string) {
  const n = Number(value);
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(n);
}
