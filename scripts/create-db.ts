// Creates the database named in DATABASE_URL if it doesn't exist yet.
// Runs automatically as part of `npm run db:setup`.
import { Client } from "pg";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
    process.exit(1);
  }

  const target = new URL(url);
  const dbName = decodeURIComponent(target.pathname.slice(1));

  // Connect to the built-in "postgres" database to check for ours.
  const adminUrl = new URL(url);
  adminUrl.pathname = "/postgres";
  const admin = new Client({ connectionString: adminUrl.toString() });

  try {
    await admin.connect();
  } catch (err) {
    console.error(`Couldn't connect to PostgreSQL at ${target.host}: ${(err as Error).message}`);
    console.error("Check that PostgreSQL is running and the user/password in .env are correct.");
    process.exit(1);
  }

  const { rowCount } = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [dbName]);
  if (rowCount === 0) {
    await admin.query(`CREATE DATABASE "${dbName.replace(/"/g, '""')}"`);
    console.log(`Created database "${dbName}".`);
  } else {
    console.log(`Database "${dbName}" already exists.`);
  }
  await admin.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
