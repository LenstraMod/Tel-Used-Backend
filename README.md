# Tel-Used Backend

REST API for Tel-Used, built with NestJS, Prisma 7 and PostgreSQL.

## Requirements

- Node.js 24
- pnpm (`npm install -g pnpm`)
- PostgreSQL, running locally on port 5432

## Quick setup

1. Install the dependencies:

   ```bash
   pnpm install
   ```

2. Create your `.env` file:

   ```bash
   cp .env.example .env
   ```

3. In `.env`, replace `YOUR_LOCAL_PASSWORD` with your PostgreSQL password:

   ```
   DATABASE_URL="postgresql://postgres:YOUR_LOCAL_PASSWORD@localhost:5432/telused"
   PORT=3000
   ```

   URL-encode symbols in the password (for example, `@` becomes `%40`).

4. Create the database and tables, then generate the Prisma Client:

   ```bash
   pnpm exec prisma migrate dev
   pnpm exec prisma generate
   ```

5. Start the server:

   ```bash
   pnpm run start:dev
   ```

   The API runs at http://localhost:3000.

## Libraries

`pnpm install` installs all of these.

| Library | Used for | Status |
|---|---|---|
| `@nestjs/config` | Loading `.env` | In use |
| `@prisma/client`, `@prisma/adapter-pg` | Database access | In use |
| `@nestjs/jwt` | Login tokens | Installed, not set up yet |
| `bcrypt` | Password hashing | Installed, not used yet |
| `class-validator`, `class-transformer` | Request validation | Installed, not enabled yet |
| `vitest` | Testing | In use |

These are already listed in `package.json`. To add them to a new Nest project instead:

```bash
pnpm add @nestjs/config @prisma/client@7 @prisma/adapter-pg@7 pg dotenv @nestjs/jwt bcrypt class-validator class-transformer
pnpm add -D prisma@7 @types/bcrypt
```

Keep the `@7` on the Prisma packages, or you may get Prisma 8. If pnpm reports `Ignored build scripts`, run `pnpm approve-builds`.

To enable validation, add this to `src/main.ts` before `app.listen`, and import `ValidationPipe` from `@nestjs/common`:

```ts
app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
```

Tests use Vitest, not Jest. Write `vi.fn()` where Jest examples use `jest.fn()`.

## Products API

| Method | URL | Login | Notes |
|---|---|---|---|
| GET | `/categories` | No | For the category dropdown |
| GET | `/products/mine` | Yes | The logged-in user's products |
| POST | `/products` | Yes | `multipart/form-data`, 1 to 5 `photos` |
| PATCH | `/products/:id` | Yes, owner only | Send only what changes. New `photos` replace all old ones |
| DELETE | `/products/:id` | Yes, owner only | Refused (409) if the product was already ordered |

Fields: `name`, `description`, `price`, `categoryId`, `city` (required), `subcategory`, `latitude`, `longitude`, `tags` (`a,b,c`).
Photos: JPG, PNG or WEBP, at most 2 MB each, saved in `uploads/` and served at `/uploads/<filename>`.

Login: send `Authorization: Bearer <token>`. The token is a JWT signed with `JWT_SECRET` (add it to `.env`) with `sub` set to the user id.
Until the login feature exists, get a test token with `node scripts/dev-token.mjs`.

### Browse and search

| Method | URL | Login | Notes |
|---|---|---|---|
| GET | `/products` | No | Home and Search. Returns `{ items, total, page, limit }`, available products only |
| GET | `/products/:id` | No | Returns `{ product, similar }`, with seller info |

Query parameters for `GET /products`, all optional:

| Parameter | Meaning |
|---|---|
| `q` | Keywords, matched in name, tags, subcategory and description |
| `sort` | `relevant` (default with `q`) or `newest` |
| `city`, `categoryId` | Location and category |
| `tags` | `a,b`: products with at least one of them |
| `minPrice`, `maxPrice` | Price range in rupiah |
| `uploadedFrom`, `uploadedTo` | Upload date, such as `2026-12-01` |
| `lat`, `lng`, `maxDistanceKm` | Distance filter, all three together |
| `page`, `limit` | Default 1 and 20, `limit` at most 50 |

## Demo data

With the server running on port 3000, this adds two local test accounts and five sample products:

```bash
node scripts/seed-demo.mjs
```

The accounts are listed at the top of the script. The photos come from the frontend repo; if yours is not at `../Tel-Used/Tel-Used-Front-End`, set `DEMO_PHOTOS` to its `src/assets` folder. Use it on your own machine only.

## Changing the database

1. Edit `prisma/schema.prisma`.
2. Create a migration and update the client:

   ```bash
   pnpm exec prisma migrate dev --name describe_your_change
   pnpm exec prisma generate
   ```

3. Commit the new folder in `prisma/migrations` together with the schema.

After pulling someone else's changes, run step 4 of the quick setup again.

## Good to know

- Do not commit `.env`.
- Do not edit `src/generated`. `prisma generate` overwrites it.
- Import the client from `../generated/prisma/client.js`, not from `@prisma/client`.
- The project uses ES modules, so relative imports end in `.js`.

## Adding a feature

```bash
pnpm exec nest g resource <name> --no-spec
```

To use the database in it, add `PrismaModule` to the module's `imports` and inject `PrismaService` in the service.

## Scripts

| Command | What it does |
|---|---|
| `pnpm run start:dev` | Run with auto-reload |
| `pnpm run build` | Build into `dist` |
| `pnpm run start:prod` | Run the built app |
| `pnpm run test` | Unit tests |
| `pnpm run test:e2e` | End-to-end tests |
| `pnpm run lint` | Lint the code |

## Cart and addresses API

All of these need login.

| Method | URL | Body | Notes |
|---|---|---|---|
| GET | `/cart` | | Grouped by seller: `{ stores: [{ seller, items }], totalItems }` |
| POST | `/cart` | `{ "productId": 1 }` | Refuses your own (400) and sold (409) products |
| DELETE | `/cart/:productId` | | Remove one product |
| DELETE | `/cart` | `{ "productIds": [1, 2] }` | Remove several |
| GET | `/addresses` | | Personal address first |
| POST | `/addresses` | address fields | The first address becomes the personal one |
| PUT | `/addresses/:id/personal` | | Mark as the personal address |

Address fields: `firstName`, `lastName`, `phone` (8 to 15 digits), `email`, `title`, `city`, `street`, `zipCode` (5 digits), and optionally `street2` and `isPersonal`.

## Notes For Profile
Yang mengerjakan login: token harus ditandatangani dengan JWT_SECRET dan berisi { sub: user.id }.
Semua anggota: tambahkan JWT_SECRET ke .env masing-masing, kalau tidak server gagal start.
"Nama" di tugas: database hanya punya username, jadi itu yang dipakai sebagai nama.
Foto: disimpan di folder uploads/ pada server. Untuk deploy nanti mungkin perlu dipindah ke penyimpanan cloud.
