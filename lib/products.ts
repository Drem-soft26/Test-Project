import { io } from "next/cache";
import { desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { products, type Product } from "@/db/schema";

export type { Product };

// READ: all products, newest changes first, optionally filtered by a search term.
export async function getProducts(search?: string): Promise<Product[]> {
  // Tells Next.js this is live data: don't bake it into the static build.
  await io();

  const term = search?.trim();
  return db
    .select()
    .from(products)
    .where(
      term
        ? or(ilike(products.name, `%${term}%`), ilike(products.category, `%${term}%`))
        : undefined,
    )
    .orderBy(desc(products.updatedAt));
}

// READ: one product by id.
export async function getProduct(id: number): Promise<Product | null> {
  await io();
  const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return product ?? null;
}
