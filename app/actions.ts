"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { products, type NewProduct } from "@/db/schema";
import { CATEGORIES, type FormState, type ProductInput } from "@/lib/constants";

const DB_ERROR =
  "Couldn't reach the database. Check that PostgreSQL is running and DATABASE_URL in .env is correct.";

// Server-side validation. Never trust the browser: these checks run on every save.
function validate(formData: FormData) {
  const values: ProductInput = {
    name: String(formData.get("name") ?? "").trim(),
    category: String(formData.get("category") ?? ""),
    price: String(formData.get("price") ?? "").trim(),
    stock: String(formData.get("stock") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
  };
  const errors: FormState["errors"] = {};

  if (!values.name) errors.name = "Enter a product name.";
  else if (values.name.length > 120) errors.name = "Keep the name under 120 characters.";

  if (!(CATEGORIES as readonly string[]).includes(values.category))
    errors.category = "Choose a category.";

  const price = Number(values.price);
  if (values.price === "" || !Number.isFinite(price) || price < 0)
    errors.price = "Enter a price of 0 or more.";
  else if (price > 99_999_999) errors.price = "Price is too large.";

  const stock = Number(values.stock);
  if (values.stock === "" || !Number.isInteger(stock) || stock < 0)
    errors.stock = "Enter a whole number of 0 or more.";
  else if (stock > 1_000_000) errors.stock = "Stock is too large.";

  if (values.description.length > 1000)
    errors.description = "Keep the description under 1,000 characters.";

  const data: NewProduct = {
    name: values.name,
    category: values.category,
    price: Math.round(price * 100) / 100,
    stock,
    description: values.description || null,
  };
  return { values, errors, data };
}

function isValidId(id: unknown): id is number {
  return typeof id === "number" && Number.isInteger(id) && id > 0;
}

// CREATE
export async function createProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const { values, errors, data } = validate(formData);
  if (Object.keys(errors).length > 0) return { errors, values };

  try {
    await db.insert(products).values(data);
  } catch (err) {
    console.error("createProduct failed:", err);
    return { values, message: DB_ERROR };
  }

  revalidatePath("/");
  redirect("/?notice=added");
}

// UPDATE
export async function updateProduct(
  id: number,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!isValidId(id)) return { message: "This product doesn't exist." };

  const { values, errors, data } = validate(formData);
  if (Object.keys(errors).length > 0) return { errors, values };

  try {
    // updatedAt is set automatically by $onUpdate in db/schema.ts
    const updated = await db
      .update(products)
      .set(data)
      .where(eq(products.id, id))
      .returning({ id: products.id });

    if (updated.length === 0) {
      return { values, message: "This product was deleted, so the changes can't be saved." };
    }
  } catch (err) {
    console.error("updateProduct failed:", err);
    return { values, message: DB_ERROR };
  }

  revalidatePath("/");
  redirect("/?notice=updated");
}

// DELETE
export async function deleteProduct(id: number): Promise<{ error?: string }> {
  if (!isValidId(id)) return { error: "This product doesn't exist." };

  try {
    await db.delete(products).where(eq(products.id, id));
  } catch (err) {
    console.error("deleteProduct failed:", err);
    return { error: DB_ERROR };
  }

  revalidatePath("/");
  return {};
}
