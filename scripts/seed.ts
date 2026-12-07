// Adds sample products so the list isn't empty on first run.
// Only runs when the table is empty.  Usage: npm run db:seed
import { count } from "drizzle-orm";
import { db } from "../db";
import { products, type NewProduct } from "../db/schema";

const samples: NewProduct[] = [
  { name: "Cotton Panjabi, sky blue", category: "Panjabi", price: 1850, stock: 14, description: "Soft summer cotton, regular fit. Sizes M to XXL." },
  { name: "Jamdani saree, off-white", category: "Saree", price: 7800, stock: 3, description: "Handwoven Jamdani with silver zari border." },
  { name: "Oxford shirt, white", category: "Shirt", price: 1450, stock: 22, description: "Long sleeve, button-down collar." },
  { name: 'Graphic T-shirt, "Dhaka"', category: "T-shirt", price: 650, stock: 0, description: "100% combed cotton, 180 GSM." },
  { name: "Embroidered kurti, maroon", category: "Kurti", price: 1650, stock: 5, description: "Hand embroidery on the yoke, side slits." },
  { name: "Slim jeans, dark wash", category: "Jeans", price: 2200, stock: 11, description: "Stretch denim, 32 inch inseam." },
];

async function main() {
  const [{ total }] = await db.select({ total: count() }).from(products);

  if (total > 0) {
    console.log(`Skipped sample data: table already has ${total} products.`);
  } else {
    await db.insert(products).values(samples);
    console.log(`Added ${samples.length} sample products.`);
  }
}

main()
  .catch((err) => {
    console.error(err.message ?? err);
    console.error("Did you run `npm run db:setup` first?");
    process.exitCode = 1;
  })
  .finally(() => db.$client.end());
