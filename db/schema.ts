import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

// The products table, written in TypeScript.
// Change this file, then run `npm run db:generate` and `npm run db:migrate`.
export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    category: varchar("category", { length: 40 }).notNull(),
    price: numeric("price", { precision: 10, scale: 2, mode: "number" }).notNull(),
    stock: integer("stock").notNull().default(0),
    description: text("description"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()), // Drizzle sets this automatically on every update
  },
  (t) => [
    index("products_updated_at_idx").on(t.updatedAt.desc()),
    check("products_price_check", sql`${t.price} >= 0`),
    check("products_stock_check", sql`${t.stock} >= 0`),
  ],
);

// Types inferred from the table, so they always match the database.
export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
