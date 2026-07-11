# SnapNote

A personal photo & screenshot journal. Save a photo or screenshot, and AI
suggests a caption and category so you always remember why you kept it.

Built with Next.js 14 (App Router) + Supabase (auth, database, storage) +
Claude (vision) for auto-captioning. Design ported 1:1 from the Stitch
"Warm Minimalism" export in `design-reference/`.

---

## 1. Create your Supabase project

1. Go to **supabase.com** → sign in (GitHub login is fastest) → **New project**.
2. Pick an organization, name it `snapnote`, set a database password (save it
   somewhere — you won't need it day-to-day, but keep it), pick the region
   closest to you, and click **Create new project**. Takes ~2 minutes to spin up.
3. Once it's ready, open the project → left sidebar → **SQL Editor** →
   **New query**.
4. Open `supabase/schema.sql` from this project, copy the whole file, paste
   it into the SQL editor, and click **Run**. This creates the `photos` and
   `categories` tables, locks them down so each person only sees their own
   data (row-level security), and creates the private `photos` storage
   bucket with matching access rules.
5. Left sidebar → **Project Settings** → **API**. You'll need two values from
   this page in step 3 below:
   - **Project URL**
   - **anon public** key (NOT the `service_role` key — never expose that one)
6. Email/password auth is on by default, so there's nothing else to flip on.
   (Left sidebar → **Authentication** → **Providers** if you ever want to
   double check.)

## 2. Get an Anthropic API key

1. Go to **console.anthropic.com** → sign in → **API Keys** → **Create Key**.
2. Copy it immediately (you won't be able to see it again). It starts with
   `sk-ant-...`.
3. This key is billed per use, but the app uses Claude Haiku for image
   analysis, which is inexpensive — a good fit given how infrequently you'll
   be capturing images.

## 3. Configure the project

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in the three values:

```
NEXT_PUBLIC_SUPABASE_URL=<your Project URL>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your anon public key>
ANTHROPIC_API_KEY=<your sk-ant-... key>
```

## 4. Run it locally

You'll need Node.js 18+ installed.

```bash
npm install
npm run dev
```

Open **http://localhost:3000** — you'll land on the login screen. Click
**Sign Up**, create an account with any email + password (Supabase will send
a confirmation email — check your inbox, click the link, then come back and
log in).

## 5. Try the flow

1. Tap **+** → **Upload Screenshot** (or **Take Photo** on your phone).
2. Watch the caption field fill in with an AI suggestion — edit it if you
   want, tweak the category, hit **Save**.
3. It lands in your Home gallery, filterable by category.
4. **Categories** tab → rename or merge tags as they pile up.

## 6. Deploy it (Vercel)

1. Push this project to a GitHub repo.
2. Go to **vercel.com** → **New Project** → import the repo.
3. In the project's **Environment Variables** settings, add the same three
   values from `.env.local`.
4. Deploy. Vercel gives you a `https://your-app.vercel.app` URL — that's
   installable on your phone as a PWA-like bookmark (Add to Home Screen)
   for quick camera access.

---

## Project structure

```
src/
  app/
    login/, signup/            — auth screens
    (app)/home/                — gallery + filters
    (app)/capture/             — take/upload + AI caption+category
    (app)/photo/[id]/          — detail view, edit/delete/share
    (app)/categories/          — rename/merge categories
    (app)/profile/             — account + stats + sign out
    api/analyze/                — calls Claude vision, returns suggestion
  components/                  — shared UI (nav, cards, chips, FAB)
  lib/
    supabase/                  — browser + server Supabase clients
    anthropic.ts                — Claude vision call + prompt
    types.ts
  middleware.ts                 — route protection, session refresh
supabase/schema.sql             — tables, RLS policies, storage bucket
design-reference/                — the original Stitch design tokens
```

## Notes & things you might want to change

- **Model**: `src/lib/anthropic.ts` uses `claude-haiku-4-5-20251001` to keep
  cost near zero. Swap to `claude-sonnet-5` there if you want noticeably
  richer captions and don't mind paying a bit more per capture.
- **Image size**: there's no client-side compression yet. If phone camera
  photos feel slow to upload/analyze, adding a resize step before upload
  (e.g. canvas-based downscale to ~1600px) is the next thing worth adding.
- **Sharing**: the Share button uses signed URLs that expire after an hour —
  fine for quick shares, not for permanent links. If you want permanent
  shareable links, the `photos` bucket would need a public (or longer-lived
  signed-URL) path for shared items specifically.
- **Invite-only**: signup is currently open to anyone with the URL. If you
  want it locked to just you + a few people, the cleanest option is
  disabling public signup in Supabase Auth settings and inviting people
  manually from the Supabase dashboard instead.
