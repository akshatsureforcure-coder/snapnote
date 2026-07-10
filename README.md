# Snapnote backend (Node.js / Express)

Pairs with the Stitch-exported screens in `public/`. Handles auth, image upload,
AI categorization (Claude Haiku 4.5), and storage (Supabase).

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in your Supabase keys. `ANTHROPIC_API_KEY` is optional — leave it blank to skip AI tagging for now (every entry saves as "Other"); add it later to turn on real categorization, no code changes needed.
3. In the Supabase SQL editor, run `schema.sql` — creates the `entries` table,
   the `entries` storage bucket, and row-level security policies.
4. In Supabase Auth settings, decide whether email confirmation is required
   (if it is, `/api/auth/signup` returns `session: null` until the user confirms).
5. `npm run dev` — serves both the API and the static screens at `http://localhost:3001`.

Open `http://localhost:3001/login.html` to start.

## What's already wired

- **`login.html`** — Continue button calls `/api/auth/login` or `/api/auth/signup`
  depending on the toggle state, stores the returned access token in
  `localStorage`, and redirects to `home.html`.
- **`capture.html`** — the two action buttons now open a real file picker
  (camera button uses `capture="environment"` to open the device camera on
  mobile). On file select, it uploads to `/api/entries`, shows the real
  AI-suggested category, and the note field's contents get saved via `PATCH`
  when you tap Save — then it redirects to `photo-detail.html` to finalize
  the caption.

Both use `public/js/api.js` — a small global `SnapnoteAPI` helper (`apiFetch`,
`getToken`/`setToken`/`clearToken`) that every page can call.

## What still needs wiring

The other three screens currently show Stitch's placeholder/mock data. Same
pattern as `login.html` and `capture.html` — call the endpoint, replace the
static markup with the response:

| Screen | Endpoint(s) to call | Notes |
|---|---|---|
| `home.html` | `GET /api/entries` for the grid, `GET /api/categories` for the filter chips | Re-fetch `/api/entries?category=X` when a chip is tapped |
| `categories.html` | `GET /api/categories` | The search box can filter the returned list client-side — no endpoint needed for that part |
| `photo-detail.html` | `GET /api/entries/:id` on load, `PATCH /api/entries/:id` on caption/note edit, `DELETE /api/entries/:id` for the delete action | Read `id` from the URL query string (`?id=...`), same as the redirect from `capture.html` |
| `profile.html` | `GET /api/auth/me` | For a sign-out button: call `SnapnoteAPI.clearToken()` then redirect to `login.html` |

All endpoints except `/api/auth/*` require the `Authorization: Bearer <token>`
header — `SnapnoteAPI.apiFetch` already adds this automatically as long as
`setToken` was called after login.

## API reference

| Method | Path | Body / query | Notes |
|---|---|---|---|
| POST | `/api/auth/signup` | `{ email, password }` | Returns `{ user, session }` — `session` is `null` if email confirmation is pending |
| POST | `/api/auth/login` | `{ email, password }` | Returns `{ user, session }` |
| GET | `/api/auth/me` | — | Requires auth. Returns `{ user }` |
| POST | `/api/entries` | `multipart/form-data`: `image` (file), `note`, `sourceType` (`camera`\|`upload`\|`screenshot`) | Requires auth. Uploads image, tags it with Claude, saves the entry |
| GET | `/api/entries` | `?category=Food&q=lasagna` | Requires auth. Both filters optional and combinable |
| GET | `/api/entries/:id` | — | Requires auth |
| PATCH | `/api/entries/:id` | any of `{ caption, note, user_tags }` | Requires auth |
| DELETE | `/api/entries/:id` | — | Requires auth |
| GET | `/api/categories` | — | Requires auth. Returns `{ categories: [{ label, count }] }`, sorted by count |

## Deploying

This is a standard long-running Express server, so it's a more natural fit
for a host like Render or Railway than for Vercel's serverless functions
(Vercel can run Express, but as stateless functions — fine, just a different
mental model than "one process listening on a port"). Either way: set the
same three env vars from `.env.example` in your host's dashboard.
