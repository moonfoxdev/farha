# Farha · فرحة

Bilingual (Arabic + English) digital invitations for Oman and the Gulf. Each invite is one
private link guests open on their phone: an envelope opening, the event details, a map
button, a countdown and a no-typing RSVP.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 (logical properties only) ·
PostgreSQL + Prisma 7 · Playwright · deploys to Railway.

---

## Run it locally

Requirements: Node.js 20.9+ and PostgreSQL 14+ (or Docker).

```bash
# 1. Install
npm install

# 2. Database (skip if you already run Postgres)
docker compose up -d

# 3. Settings
cp .env.example .env
# fill INVITE_SECRET_KEY and SESSION_SECRET with:  openssl rand -base64 32

# 4. Create tables + demo data
npm run db:deploy
npm run db:seed          # prints the 3 demo invite links

# 5. Start
npm run dev              # http://localhost:3000
```

Demo host login: **demo@farha.om** / the `SEED_HOST_PASSWORD` from `.env`
(default `farha-demo-2026`). Open <http://localhost:3000/login>.

Demo invites (links are printed by the seed, the suffix is random):

| Theme | Language | Notes |
| --- | --- | --- |
| classic-gold | Arabic, Arabic-Indic digits | |
| omani-heritage | English | family code **2468** |
| royal-night | Arabic | women's event, invite password **1357** |

### Tests

```bash
createdb farha_test                       # once (or set E2E_DATABASE_URL)
npx playwright install chromium           # once
npm run test:e2e                          # builds, starts on :3100, runs every test
npm run lint                              # ESLint + the RTL/LTR logical-CSS check
```

The suite runs every theme in Arabic and English at 360×740 and checks: animation skip,
RSVP flow, layout direction, no horizontal overflow, noindex, robots.txt, password gate,
family code, rate limits, and server-side enforcement of `maxGuestsPerRsvp` / `maxTotalRsvps`.

### Invite page weight

```bash
npm run build && npm start
npm run measure:js -- http://localhost:3000/i/<slug>
```

---

## Deploy to Railway

1. Sign in at [railway.com](https://railway.com) with GitHub.
2. **New Project → Deploy from GitHub repo →** pick this repo.
3. In the project: **+ Create → Database → PostgreSQL**.
4. Open the web service → **Variables** and add:

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |
   | `INVITE_SECRET_KEY` | output of `openssl rand -base64 32` |
   | `SESSION_SECRET` | another `openssl rand -base64 32` |
   | `APP_URL` | your public URL, e.g. `https://farha-production.up.railway.app` |
   | `SEED_DEMO` | `1` to create the demo host + 3 demo invites on the first deploy |
   | `SEED_HOST_PASSWORD` | the demo host's password (choose your own) |

5. Web service → **Settings → Networking → Generate Domain**. Put that URL in `APP_URL`.
6. Deploy. Railway builds with `npm run build` and starts with `npm start`, which runs
   `prisma migrate deploy` first (safe, only applies new migrations), seeds demo data only if
   the database is empty and `SEED_DEMO=1`, then starts Next.js.

Keep `INVITE_SECRET_KEY` safe and unchanged: it encrypts invite passwords, and changing it
makes existing ones unreadable.

---

## How it's organised

```
prisma/            schema.prisma (full data model), migrations, seed.ts
messages/          ar.json, en.json (every UI string)
src/app/(invite)/  invite route: its own root layout sets <html lang dir> ONCE
src/app/(site)/    homepage, login, dashboard (brand tokens)
src/app/api/       RSVP + invite unlock endpoints (JSON, rate limited)
src/components/    InvitePage engine, envelope opening, RSVP, keypad, stepper
src/themes/        one folder per theme: config.ts + original SVG decor
src/server/        db, auth, RSVP rules, rate limiter, slugs, crypto, payments stub
src/styles/        globals.css, brand.css (Farha brand tokens: swap colours/logo here)
tests/e2e/         Playwright specs
```

### Add a theme (about a day)

1. Copy `src/themes/classic-gold` to `src/themes/<new-id>`.
2. Change colours, fonts (`src/themes/fonts.ts`), envelope colours and the SVG ornaments in `decor.tsx`.
3. Register it in `src/themes/registry.ts` and add the id to `ThemeId` in `types.ts`.

No template code changes: `InvitePage` renders every theme from its config.

### RTL / LTR rules

Direction is set once on `<html>` by each root layout. Use only logical utilities
(`ps/pe`, `ms/me`, `start/end`, `inset-inline`). `npm run lint` fails on `pl-`, `mr-`,
`left-`, `text-right` and similar.

### Privacy defaults

- Slugs: readable part + 8 random characters, collision-checked. No sequential ids anywhere.
- `noindex, nofollow` meta + `X-Robots-Tag` on every invite; `robots.txt` disallows `/i/`; `Referrer-Policy: no-referrer`.
- No listing or search of events. RSVP lists only for the owning account.
- Invite password: 4 digits, AES-256-GCM encrypted (so the host can share it), checked on the server; event details are never sent before it's entered; 5 attempts per 10 minutes.
- RSVP: 5 submissions per 10 minutes per device per invite; all limits and the family code enforced on the server in a row-locked transaction.
- IP addresses are only stored as keyed hashes, inside rate-limit windows.
