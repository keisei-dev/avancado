# Avancado

**A community web app for pet owners in Vancouver.** Neighbours share everyday moments and lost-pet alerts, find trusted pet sitters, discover pet-friendly spots on a map, and keep their pets' health records in one place.

**Live site:** https://avancado-delta.vercel.app

WD-401 Term Project · Cornerstone College · Group 1 · Oct 13 – Dec 18, 2026

---

## Features

### Community
- Post everyday moments or **lost-pet alerts** with a photo and location
- React to posts, filter lost pets, mark a lost pet as found
- Report a post

### Sitter Board
- Post a sitter request for 1–3 pets with date, time, location and care details
- Browse open requests; requests that have already started are hidden
- Apply to help, withdraw an application, and chat with the owner
- Owners review applicants, select a sitter, cancel a match, mark the sitting done
- Two-way reviews (owner ↔ sitter) and notifications at every step
- Report a request

### Pet-Friendly Map
- Explore pet-friendly places on an interactive map (Leaflet)
- Filter by 8 categories (parks, cafés, food & drink, vets, services, shops, stays, trails), search by name, open a place page with a mini map
- Report a place

### My Pets
- Add and edit pets (dog / cat) with photo, birthday, weight and vaccination
- Health logs: weight, vaccines, vet visits, food, walks, toilet
- Health dashboard with the latest values and 7-day charts
- **AI care sheet** (Gemini): turns a pet's profile and recent logs into a short sheet for a sitter

### Messages & Notifications
- 1:1 conversations between members (archive / unarchive)
- In-app notifications with unread badges and notification settings

### Profile
- Public profile with pets, posts, reviews and sitting stats
- Edit profile, change password, deactivate account
- Request identity verification (verified badge)

### Admin
- Dashboard with counts, posting chart and open-item badges
- User management (hide / restore users)
- Identity verification review (approve / reject)
- Moderation of community posts, sitter requests and reported places
- Pet-friendly spots management (address geocoding) and map categories
- Admin actions are recorded in an action log

---

## User roles

| Role | Can do |
| --- | --- |
| **Guest** | Browse public pages such as the home page, sitter board and map, then sign up |
| **Member** | Everything above, plus post, apply, message, manage pets and profile. A member can be both a pet owner and a sitter |
| **Admin** | Separate admin area (`/admin`): moderation, users, ID verification, spots and categories. Admins can't use member pages |

---

## Tech stack

| Area | Tool |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components), React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| Database | PostgreSQL on Supabase, Prisma 7 |
| Auth & Storage | Supabase Auth, Supabase Storage |
| Map | Leaflet + React Leaflet |
| AI | Google Gemini (`@google/genai`) |
| Code quality | ESLint + Prettier |
| Hosting | Vercel |

---

## Getting started

**Requirements:** Node.js 22+, Git

```bash
git clone https://github.com/Cornerstone-CICCC/m1-0126-wd301-wd-401-term-project-group-1.git
cd m1-0126-wd301-wd-401-term-project-group-1
git checkout dev
npm install            # also runs prisma generate
cp .env.example .env.local
npm run dev            # http://localhost:3000
```

Fill in `.env.local` before running. Every variable is explained in `.env.example`:

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Auth and Storage |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only: deleting Auth users from Admin |
| `NEXT_PUBLIC_SITE_URL` | Optional origin for auth email links |
| `DATABASE_URL`, `DIRECT_URL` | Pooled and direct Postgres connections |
| `SEED_MAYA_AUTH_ID`, `SEED_ADMIN_AUTH_ID` | Demo seed users |
| `GEMINI_API_KEY` | AI care sheet |

Never commit `.env.local`. Ask the database owner for the database and demo values.

The full setup guide, Git workflow and Next.js 16 notes are in [`docs/SETUP.md`](docs/SETUP.md).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build / run it |
| `npm run lint` | ESLint |
| `npm run typecheck` | Type check |
| `npm run format` / `format:check` | Prettier |
| `npm run db:seed` | Seed base data (map categories) |
| `npm run db:seed:demo` / `db:seed:demo:clear` | Add / remove demo data |

Run `db:seed` before `db:seed:demo`, because the demo places need the map categories.

> Testing time-based features locally: the deployed server runs in UTC. Start with `TZ=UTC npm run dev` to see dates exactly as on Vercel.

---

## Project structure

```
prisma/              schema.prisma, migrations, seed scripts
src/
  app/               routes (App Router)
    (auth)/          login, signup, password reset
    auth/            auth callback and role redirect
    api/             API routes
    admin/           admin area
    community/  map/  messages/  my-pets/
    notifications/  profile/  sitter-board/
    terms/  privacy/  safety/
    dev/ui/          UI library preview page
  components/        UI by feature, shared parts in ui/
  lib/               server logic by feature (prisma, supabase, auth, ...)
  proxy.ts           refreshes the Supabase session (replaces middleware.ts)
docs/                team documentation
```

---

## Documentation

| Doc | About |
| --- | --- |
| [`docs/SETUP.md`](docs/SETUP.md) | Local setup, Git workflow, conventions |
| [`docs/AUTH.md`](docs/AUTH.md) | Authentication and roles |
| [`docs/database.md`](docs/database.md) | Database and schema |
| [`docs/notifications.md`](docs/notifications.md) | Notification types and owners |
| [`docs/UI-LIBRARY.md`](docs/UI-LIBRARY.md) | Shared UI components |

---

## Team

| Member | Main responsibilities |
| --- | --- |
| **Joy** | Prototype, UI components & styling, Homepage, Profile & settings, identity verification request, legal pages & footer |
| **Eunjeong** | Sitter Board (requests, applications, matching, reviews), Pet-Friendly Map, Admin map spots & categories |
| **Togo** | Authentication, Community, Messages, detailed tech stack |
| **Keisei** | Project setup, Admin (dashboard, users, ID verification, community & sitter request moderation), sitter request reports |
| **Makoto** | Database & ERD, My Pets & health logs, Notifications |

---

## Timeline

| Weeks | Phase |
| --- | --- |
| 1–2 | Orientation, scope, Figma, approval (Oct 23) |
| 3–8 | Development sprints 1–6 · Mid-term demo (Nov 20) · Feature freeze (Dec 4) |
| 9 | Testing & integration (team test plan and bug log) |
| 10 | Polish and final presentation (Dec 18) |
