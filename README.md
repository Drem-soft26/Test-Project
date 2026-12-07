# Stockroom: Next.js + Tailwind + PostgreSQL + Drizzle CRUD

দোকানের প্রোডাক্ট ম্যানেজ করার একটা ছোট ওয়েব অ্যাপ। এখানে প্রোডাক্ট **Create (যোগ), Read (দেখা ও সার্চ), Update (এডিট), Delete (মুছে ফেলা)** করা যায়।

| টুল | ভার্সন |
|---|---|
| Next.js (App Router, Server Actions) | 16.4 |
| React | 19 |
| Tailwind CSS | 4.3 |
| Drizzle ORM + drizzle-kit | 0.45 / 0.31 (সর্বশেষ stable) |
| PostgreSQL (`pg` ড্রাইভার) | 14 বা নতুন |
| TypeScript | 5 |

---

## চালানোর ধাপ

### ১. যা লাগবে
- **Node.js 20.12 বা নতুন** (22 LTS ভালো)। `node -v` দিয়ে চেক করুন
- **PostgreSQL**: নিচের যেকোনো একটা উপায়ে
  - **A)** কম্পিউটারে ইনস্টল করা PostgreSQL (Windows-এ pgAdmin সহ ইনস্টলার), অথবা
  - **B)** Docker: `docker compose up -d` চালালেই PostgreSQL 18 চালু হয়ে যাবে

### ২. প্যাকেজ ইনস্টল
```bash
npm install
```

### ৩. `.env` ফাইল বানান
```bash
# Mac / Linux
cp .env.example .env

# Windows (Command Prompt)
copy .env.example .env
```
`.env` খুলে আপনার PostgreSQL-এর পাসওয়ার্ড বসান:
```
DATABASE_URL=postgres://postgres:আপনার_পাসওয়ার্ড@localhost:5432/nextcrud
```
> Docker ব্যবহার করলে কিছু বদলাতে হবে না, পাসওয়ার্ড `postgres`।

### ৪. ডাটাবেস, টেবিল আর স্যাম্পল ডাটা
```bash
npm run db:setup   # nextcrud ডাটাবেস বানায় + Drizzle migration চালিয়ে টেবিল বানায়
npm run db:seed    # (ঐচ্ছিক) ৬টা স্যাম্পল প্রোডাক্ট যোগ করে
```

### ৫. অ্যাপ চালু করুন
```bash
npm run dev
```
ব্রাউজারে খুলুন: **http://localhost:3000**

### Production build
```bash
npm run build
npm start
```

---

## Drizzle কমান্ড

| কমান্ড | কী করে |
|---|---|
| `npm run db:setup` | ডাটাবেস না থাকলে বানায়, তারপর সব migration চালায় |
| `npm run db:generate` | `db/schema.ts` বদলালে নতুন SQL migration ফাইল বানায় (`drizzle/` ফোল্ডারে) |
| `npm run db:migrate` | বাকি থাকা migration ডাটাবেসে চালায় |
| `npm run db:push` | migration ফাইল ছাড়াই schema সরাসরি ডাটাবেসে বসায় (শুধু দ্রুত টেস্টের জন্য) |
| `npm run db:studio` | **Drizzle Studio** খোলে: ব্রাউজারে টেবিলের ডাটা দেখা ও এডিট করা যায় |
| `npm run db:seed` | টেবিল খালি থাকলে স্যাম্পল ডাটা যোগ করে |

### নতুন কলাম যোগ করার নিয়ম (যেমন `size`)
1. `db/schema.ts`-এ কলাম যোগ করুন: `size: varchar("size", { length: 10 }),`
2. `npm run db:generate`: নতুন migration ফাইল তৈরি হবে
3. `npm run db:migrate`: ডাটাবেসে কলাম যোগ হবে
4. `app/actions.ts`-এর `validate()`-এ ফিল্ডটা পড়ুন, আর `components/ProductForm.tsx`-এ ইনপুট দিন

TypeScript টাইপ (`Product`, `NewProduct`) schema থেকে নিজে থেকেই আপডেট হয়।

---

## ফোল্ডার স্ট্রাকচার

```
db/
  schema.ts                  ← products টেবিল (TypeScript-এ), টাইপ এখান থেকে আসে
  index.ts                   ← Drizzle + PostgreSQL connection
drizzle/                     ← drizzle-kit-এর বানানো SQL migration (মুছবেন না)
drizzle.config.ts            ← drizzle-kit সেটিংস
app/
  page.tsx                   ← READ: প্রোডাক্ট লিস্ট, সার্চ, স্টক স্ট্যাটাস
  actions.ts                 ← CREATE / UPDATE / DELETE (Server Actions + ভ্যালিডেশন)
  products/new/page.tsx      ← নতুন প্রোডাক্ট যোগের পেজ
  products/[id]/edit/page.tsx← এডিট পেজ
  layout.tsx, globals.css    ← হেডার, ফন্ট, রঙ (Tailwind theme)
  not-found.tsx              ← ভুল লিংক বা মুছে ফেলা প্রোডাক্টের পেজ
components/
  ProductForm.tsx            ← যোগ ও এডিট দুই কাজেই একই ফর্ম
  DeleteButton.tsx           ← কনফার্ম করে ডিলিট
lib/
  products.ts                ← READ কোয়েরি
  constants.ts               ← ক্যাটাগরি, লো-স্টক লিমিট, ৳ ফরম্যাট
scripts/
  create-db.ts               ← ডাটাবেস বানানোর স্ক্রিপ্ট
  seed.ts                    ← স্যাম্পল ডাটা
docker-compose.yml           ← (ঐচ্ছিক) Docker-এ PostgreSQL
```

## কোন কাজে কোন Drizzle কোড

| কাজ | ফাইল | Drizzle কোড |
|---|---|---|
| Create | `app/actions.ts` → `createProduct` | `db.insert(products).values(data)` |
| Read | `lib/products.ts` → `getProducts` | `db.select().from(products).where(ilike(...)).orderBy(desc(...))` |
| Update | `app/actions.ts` → `updateProduct` | `db.update(products).set(data).where(eq(products.id, id))` |
| Delete | `app/actions.ts` → `deleteProduct` | `db.delete(products).where(eq(products.id, id))` |

Drizzle সব ভ্যালু প্যারামিটার হিসেবে পাঠায়, তাই **SQL injection** থেকে নিরাপদ। ফর্মের সব ডাটা সার্ভারেও চেক করা হয় (নাম খালি কিনা, দাম ঋণাত্মক কিনা ইত্যাদি)। `updated_at` কলাম প্রতিবার এডিটে নিজে থেকেই আপডেট হয় (`$onUpdate`)।

---

## সমস্যা হলে

| এরর | সমাধান |
|---|---|
| `ECONNREFUSED 127.0.0.1:5432` | PostgreSQL চালু নেই। Windows-এ Services থেকে `postgresql` চালু করুন, অথবা `docker compose up -d` |
| `password authentication failed` | `.env`-এ পাসওয়ার্ড ভুল |
| `DATABASE_URL is not set` | `.env` ফাইল বানানো হয়নি (ধাপ ৩) |
| `relation "products" does not exist` | `npm run db:setup` চালানো হয়নি (ধাপ ৪) |
| `relation "products" already exists` | আগের (Drizzle ছাড়া) ভার্সনের টেবিল রয়ে গেছে। pgAdmin বা psql-এ `DROP TABLE products;` চালিয়ে আবার `npm run db:setup` দিন |
| `npm install`-এর পরে "4 moderate vulnerabilities" | এটা drizzle-kit-এর ভেতরের একটা পুরনো esbuild প্যাকেজের সতর্কবার্তা। drizzle-kit শুধু ডেভেলপমেন্টে চলে, ওয়েবসাইটে যায় না। `npm audit fix --force` **চালাবেন না**, এতে drizzle-kit অনেক পুরনো ভার্সনে নেমে যাবে |
| পোর্ট 3000 ব্যস্ত | `npm run dev -- -p 3001` |

## নিজের মতো বদলাতে চাইলে
- **ক্যাটাগরি**: `lib/constants.ts` → `CATEGORIES`
- **কত ইউনিটে "Running low" দেখাবে**: `lib/constants.ts` → `LOW_STOCK`
- **রঙ**: `app/globals.css` → `@theme`
