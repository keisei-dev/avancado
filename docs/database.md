# Database Guide

How our database works and how to use it. Read this before you write any code
that touches data. For general setup (Node, Git, branches), see
[SETUP.md](./SETUP.md).

If something here is wrong or unclear, ask the database owner.

---

## 1. Overview

| Item                | Value                                                                       |
| ------------------- | --------------------------------------------------------------------------- |
| Database            | PostgreSQL on Supabase (one shared database for the whole team)             |
| ORM                 | Prisma 7 (stable, **not** the Prisma 8 release candidate)                   |
| Schema (source)     | `prisma/schema.prisma`: 17 enums and 24 tables                              |
| Migrations          | `prisma/migrations/` (committed to Git)                                     |
| Prisma CLI config   | `prisma7.config.ts` (loads `.env.local`, uses `DIRECT_URL`)                 |
| Generated client    | `src/generated/prisma` (**git-ignored**, created by `npm install`)          |
| Client you import   | `src/lib/prisma/client.ts`                                                  |
| Data model overview | Scope document, section 11 (ERD and table list)                             |
| Seed scripts        | `prisma/seed/` (`npm run db:seed`, `npm run db:seed:demo`, `db:demo:reset`) |

Supabase Auth owns passwords and logins. Our `User` table only stores profile
data, and `User.id` is the same value as the Supabase Auth user id.

---

## 2. Environment variables

Put real values only in `.env.local` (never commit it, never paste it in chat,
issues, or PRs). The same variables must be set in Vercel's project settings,
except the `SEED_` one.

| Variable                        | Used for                                                            |
| ------------------------------- | ------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase project URL (Auth and Storage)                             |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase public key (`sb_publishable_...`)                          |
| `DATABASE_URL`                  | Transaction pooler, port **6543**. The app uses it at runtime.      |
| `DIRECT_URL`                    | Session pooler, port **5432**. Prisma migrations use it (CLI only). |
| `SEED_MEMBER_EMAILS`            | Only for running the demo seed: login emails of the 5 team members  |

`SEED_MEMBER_EMAILS` is one line, comma separated:

```bash
SEED_MEMBER_EMAILS="joy=...,eunjeong=...,togo=...,keisei=...,makoto=..."
```

It lives in `.env.local` so real email addresses are not committed to Git.
`SEED_MAYA_AUTH_ID` and `SEED_ADMIN_AUTH_ID` are no longer used. You can delete
them.

The database password must **not** contain `/ ? @ # :` or other special
characters. They break the connection string. Use letters and numbers only.

---

## 3. First-time setup (every teammate)

```bash
git checkout dev
git pull --no-rebase origin dev
npm install        # also runs `prisma generate` (postinstall)
```

`npm install` creates the Prisma client in `src/generated/prisma`. That folder is
not in Git, so run `npm install` again after every `git pull` that changes
`prisma/schema.prisma`.

You do **not** need to run any migration yourself. The database owner applies
migrations to the shared database before the PR is merged.

---

## 4. Using the database in code

```ts
import { prisma } from "@/lib/prisma/client";

const pets = await prisma.pet.findMany({ where: { ownerId: user.id } });
```

Rules:

- **Server only.** Use Prisma in Server Components, Server Actions, and Route
  Handlers. `src/lib/prisma/client.ts` imports `server-only`, so importing it
  from a Client Component fails on purpose.
- **Wrap in `<Suspense>`.** Cache Components is on, so a Server Component that
  reads the database must be wrapped in `<Suspense>` (see SETUP.md).
- **Do not query tables with `supabase-js`.** Row Level Security is on for every
  table and there are no policies, so `supabase.from("Pet").select()` returns an
  empty result without any error. Use `supabase-js` only for Auth and Storage.
- Use the logged-in user's id from `supabase.auth.getClaims()` (see SETUP.md).
  Never trust a user id sent from the browser.

### 4.1 Things that are different from a normal table

| Topic                     | What to know                                                                                                                                 |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `Pet.birthDate`           | Optional date. Age is **calculated** from it, never stored.                                                                                  |
| `Pet.species`             | Enum: `DOG` or `CAT`.                                                                                                                        |
| `Pet.isVaccinated`        | The owner's own answer ("Vaccinated" / "Not yet"). It is **not** calculated from `PetVaccine` rows.                                          |
| `Pet.status`              | `ACTIVE` or `ARCHIVED` (hidden by the owner). Lists of pets must filter `status: "ACTIVE"`. Old sitter requests still link to archived pets. |
| `SitterRequest` pets      | `petId` is the main pet. **All** pets of the request (1 to 3, the main pet included) are rows in `SitterRequestPet`.                         |
| `SittingReport.summary`   | `String[]`. An **empty array means "not generated yet"** (Prisma lists cannot be NULL).                                                      |
| `CommunityPost.likeCount` | A copy of the number of `PostLike` rows. Change it **in the same `prisma.$transaction`** as every `PostLike` insert or delete.               |
| `Place.location`          | PostGIS point. Prisma cannot write it, so `prisma.place.create()` does not work. Use raw SQL (example below).                                |
| `updatedAt` columns       | Set by Prisma Client, not by the database. Raw SQL inserts and updates must set `"updatedAt"` themselves (use `now()`).                      |
| Soft delete               | Prefer `HIDDEN` / `CANCELLED` / `ARCHIVED` statuses over deleting rows.                                                                      |
| `AdminActionLog`          | Every admin moderation or verification decision must write one row.                                                                          |
| IDs                       | Rows get a UUID from the database (`gen_random_uuid()`). Only `User.id` has no default: pass the Supabase Auth user id.                      |

### 4.2 Profile fields (`User`)

These columns are used by My Profile (Community and Experience tabs) and Edit
Profile. All of them are optional.

| Column                | UI label                 | What to know                                                                         |
| --------------------- | ------------------------ | ------------------------------------------------------------------------------------ |
| `areaName`            | Location                 | Neighbourhood only, for example `Kitsilano`. Never a street address.                 |
| `bio`                 | Bio                      | Free text. Validate **max 300 characters** in the app.                               |
| `sittingExperience`   | Experience (description) | Free text in the user's own words. Validate **max 500 characters** in the app.       |
| `careSpecies`         | Cares for (Dogs / Cats)  | `Species[]`. An **empty array means "not set"**. Search with `{ has: "CAT" }`.       |
| `certificateName`     | Certificate              | Optional, for example `Pet First Aid`.                                               |
| `certificateIssuedBy` | Certificate issuer       | Optional, for example `St. John Ambulance`. Show only when `certificateName` is set. |

Character limits are checked in the app, not in the database, so a UI change
does not need a migration.

**Calculated, not stored** (do not add columns for these):

| UI label       | How to calculate                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------ |
| Completed sits | Count `SitterApply` rows of this user with status `ACCEPTED` whose request has status `DONE`.    |
| Sitter rating  | Average `Review.rating` where `revieweeId` is this user and status is `ACTIVE`. Show "New" if 0. |
| Review count   | Count of those same reviews.                                                                     |

Example (a starting point, test it when you build it):

```ts
const [completedSits, reviewStats] = await Promise.all([
  prisma.sitterApply.count({
    where: {
      applicantId: userId,
      status: "ACCEPTED",
      request: { status: "DONE" },
    },
  }),
  prisma.review.aggregate({
    where: { revieweeId: userId, status: "ACTIVE" },
    _avg: { rating: true },
    _count: true,
  }),
]);
```

### 4.3 Creating a `Place` with raw SQL

An example, test it when you build it:

```ts
await prisma.$executeRaw`
  INSERT INTO "Place" ("categoryId", "name", "address", "latitude", "longitude", "location", "updatedAt")
  VALUES (${categoryId}::uuid, ${name}, ${address}, ${lat}, ${lng},
          extensions.ST_SetSRID(extensions.ST_MakePoint(${lng}, ${lat}), 4326)::geography, now())
`;
```

`ST_MakePoint` takes **longitude first**, then latitude.

---

## 5. Rules enforced by the database

Prisma cannot express these, so they are written as SQL in the first migration.
If you break one, the database rejects the write.

| Table          | Rule                                                                         |
| -------------- | ---------------------------------------------------------------------------- |
| `SitterApply`  | One application per sitter per request; at most one `ACCEPTED` per request   |
| `Review`       | `rating` is 1 to 5; one review per reviewer per request                      |
| `Report`       | Exactly one target column (post, request, review, place, user) is filled     |
| `Conversation` | Exactly one of `sitterRequestId` / `postId` is filled; one thread per person |
| `PostLike`     | One like per user per post (composite primary key)                           |
| `Place`        | GiST index on `location` for nearby search                                   |

Rules enforced in code (not by the database) are listed in the scope document,
section 11 (for example: request status flow, "an owner cannot apply to their own
request", reviews only after `DONE`).

---

## 6. Row Level Security (RLS)

- RLS is **enabled on all tables**, with **no policies**.
- Supabase exposes tables in the `public` schema through a REST API that works
  with the public key. With RLS on and no policies, that API cannot read or write
  our tables. This protects data such as phone numbers and ID verification info.
- Prisma connects as the `postgres` role, which is not blocked by RLS.
- **Every new table must enable RLS in the same migration:**

```sql
ALTER TABLE "NewTable" ENABLE ROW LEVEL SECURITY;
```

- If we ever need live updates (for example Supabase Realtime for Messages), we
  will add a specific policy for that table. Ask the database owner first.

---

## 7. Changing the schema (migrations)

There is only **one shared database**, so a migration changes it for everyone.
**Ask the database owner before you change the schema.** The database owner
writes and applies migrations.

### Why we do not use `prisma migrate dev` right now

`migrate dev` first replays every migration in an empty "shadow database". The
shadow database does not have Supabase's own schemas (such as `storage`), so a
migration that touches `storage.buckets` fails there with `P3006`. Because one
of our migrations does this, we write migrations by hand and apply them with
`migrate deploy`, which skips the shadow database.

### Steps (database owner)

1. Create a branch from `dev`.
2. Edit `prisma/schema.prisma`, then run `npx prisma format` and
   `npx prisma validate`.
3. Create a folder `prisma/migrations/<YYYYMMDDHHMMSS>_short_description/`.
   The timestamp must be **later** than every existing folder, because migrations
   run in name order.
4. Write `migration.sql` in that folder by hand. Add `ENABLE ROW LEVEL SECURITY`
   for every new table.
5. Apply it to the shared database:

   ```bash
   npx prisma migrate deploy
   npx prisma migrate status    # must say "Database schema is up to date"
   npx prisma generate          # deploy does not update the client
   ```

6. Check that the schema and the database match:

   ```bash
   npx prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script
   ```

   It must say `This is an empty migration`.

7. Commit `prisma/schema.prisma` **and** the new migration folder, then open a
   PR into `dev`.

After the PR is merged, teammates run `git pull --no-rebase origin dev` and
`npm install`.

**Never:**

- run `npx prisma migrate reset` (it deletes all data in the shared database),
- run `npx prisma db push` (it changes tables without a migration file),
- edit or delete a migration that was already applied (add a new migration
  instead),
- put Supabase Storage or Auth setup (`storage.*`, `auth.*`) in a Prisma
  migration. Create buckets and storage policies in the Supabase dashboard,
- type a migration name if `migrate dev` asks for one when you did not change the
  schema. Press `Ctrl + C` and run the `migrate diff` command above to see why.

---

## 8. Seed data

| Command                               | What it does                                                                 |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| `npm run db:seed`                     | Essential data only (the 8 place categories). Safe for any environment.      |
| `npm run db:seed:demo`                | Sample data for development (includes `db:seed`).                            |
| `npm run db:demo:reset -- --yes`      | Empties **every** app table, then runs `db:seed:demo`. Used before a demo.   |
| `npm run db:seed:demo:clear -- --yes` | Removes the `@seed.avancado.test` users and their data, and the demo places. |

Without `--yes`, `db:demo:reset` and `db:seed:demo:clear` only explain what they
would do.

The demo data is **already in the shared database**. Teammates do not need to
run these commands. Only the database owner runs them. Ask before you do.

All seed commands are safe to run again: rows have stable ids (made by
`seedUuid()`), so a second run updates the same rows instead of creating
duplicates. Dates in the demo data are relative to the day you run the seed
("today +/- N days"), and a re-run refreshes them. Open sitter requests start in
the future, so run the seed again shortly before a demo.

`db:demo:reset` also deletes test data and real sign-ups (every row except the
migration history). It does **not** touch Supabase Auth users or Storage files.

### What is in the demo data

- 17 users (7 can log in) with profile fields; 10 are verified (approved ID check), 7 are not
- 17 pets (health logs for Sunny and Luna)
- 40 sitter requests: 18 current (10 open, 3 matched, 4 done, 1 cancelled) and
  22 completed sittings in the past, with 57 applications and 30 reviews.
  3 requests have 2 pets.
- 16 community posts (3 lost pets, 2 found) with 68 likes
- 30 map places in 8 categories
- 11 chats with 23 messages, 3 reports and 10 notifications

Profile texts, pets, posts and chats are made up for the demo. "Completed sits"
and the sitter rating are calculated from the seeded requests and reviews.
Photos are Unsplash links, except 2 places whose photos are in the
`place-photos` bucket (do not delete that folder).

### Demo accounts

| User                                | Email                                  | Can log in?                                    |
| ----------------------------------- | -------------------------------------- | ---------------------------------------------- |
| Maya                                | `maya@seed.avancado.test`              | Yes. Sample member with 2 pets.                |
| Admin                               | `admin@seed.avancado.test`             | Yes. Role `ADMIN`.                             |
| Joy, Eunjeong, Togo, Keisei, Makoto | Their own email (`SEED_MEMBER_EMAILS`) | Yes. Each has pets, posts, requests and chats. |
| Others (Daniel, Ava, ...)           | `<name>@seed.avancado.test`            | No. They only exist in the database.           |

The 7 login accounts must exist in Supabase > Authentication > Users **before**
the seed runs. The seed finds each account's id by email in `auth.users`, so
`User.id` always matches the Auth id. If one is missing, the seed stops and says
which one. To add a login account, create it in the dashboard with **Auto
Confirm User** checked.

Passwords are **not** in the repository and the seed never changes them. Members
use the password they set themselves. A forgotten password can be reset with
"Forgot password" on the login page.

### What is not seeded

Some data from the UI prototype does not fit our schema yet, so it is left out:
reviews of map places, the "Sponsored" flag on places, and the pet name of
community posts. If you need one of these, tell the database owner and we will
decide on a schema or seed change.

### Adding more demo data

1. Add or edit a file in `prisma/seed/demo/` and call it from `index.ts`.
   Keep the order: a row can only point to rows that already exist.
2. Use `seedUuid("kind:name")` for ids and `dateOnly()` / `dateTime()` for dates.
3. New tables that belong to a user must be removed in `clear.ts` as well.
4. Write to Prisma Client only. For `Place` use raw SQL (see section 4.3).
5. If you set a date in the past, set both `createdAt` and `updatedAt`
   yourself, and keep `createdAt` the same as or earlier than `updatedAt`.
6. A new sitter request needs a `SitterRequestPet` row for every pet in it.

### Before launch

1. Run `npm run db:seed:demo:clear -- --yes`.
2. Delete the demo data of the team members' accounts too (their emails are not
   `@seed.avancado.test`, so `clear` keeps them), or reset and start empty.
3. Delete the two demo users in Supabase > Authentication > Users.
4. Keep `npm run db:seed` data (place categories).

---

## 9. Troubleshooting

| Problem                                                      | Likely cause and fix                                                                                          |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `Cannot find module '@/generated/prisma/client'`             | The client was not generated. Run `npm install` (or `npx prisma generate`).                                   |
| A new column is missing in TypeScript (`sittingExperience`)  | Your client is old. Run `npm install` after `git pull`.                                                       |
| `DATABASE_URL is not set`                                    | `.env.local` is missing or incomplete. Ask the database owner for the values.                                 |
| `P1001: Can't reach database server` and a strange host name | The password contains special characters. Use a letters-and-numbers password.                                 |
| `migrate dev` fails with a `DIRECT_URL` / placeholder host   | `DIRECT_URL` is missing from `.env.local`.                                                                    |
| A query returns an empty list but the table has rows         | You are using `supabase-js` on a table (blocked by RLS). Use Prisma on the server.                            |
| `P3006` / a migration fails on the "shadow database"         | The shadow database has no Supabase schemas (`storage`, `auth`). Use the hand-written steps in section 7.     |
| `git pull` says "Need to specify how to reconcile"           | Use `git pull --no-rebase origin dev`.                                                                        |
| `No Supabase Auth account for: ...` while seeding            | Create that user in Supabase > Authentication > Users (Auto Confirm), or fix `SEED_MEMBER_EMAILS`.            |
| `function st_setsrid(...) does not exist` while seeding      | PostGIS functions live in the `extensions` schema. Use `extensions.ST_SetSRID(extensions.ST_MakePoint(...))`. |
