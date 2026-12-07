import { defineConfig } from "drizzle-kit";

// Read DATABASE_URL from .env (built into Node.js 20.12+).
try {
  process.loadEnvFile(".env");
} catch {
  // No .env file: fall back to environment variables already set.
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./drizzle", // generated SQL migrations live here
  dbCredentials: { url: process.env.DATABASE_URL },
});
