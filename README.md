# SIAM (สยาม) — Thai Indie & AI-Assisted Game Storefront (MVP)

Zero-budget MVP web storefront for Thai indie and AI-assisted games — designed with a sharp industrial Black & Ember Orange aesthetic, featuring instant WebGL Demo previews, Manual PromptPay QR checkout with slip upload, a secure Supabase + Cloudflare R2 Player Library, a 0% GP Beta Developer submission page, and developer protection policies (`/terms`).

---

## Tech Stack (100% Free-Tier Friendly)

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 (`#09090B` obsidian canvas, `#121215` charcoal cards, `#27272A` borders, `#FF5A1F` ember orange accents)
- **Typography:** `Prompt` & `Noto Sans Thai` via `next/font/google`
- **Icons:** `lucide-react`
- **Database & Auth:** Supabase Free Tier (`profiles`, `games`, `orders` with strict RLS) — falls back cleanly to mock data (`src/data/mockGames.ts`) when env vars are unset so the demo works out of the box.
- **Private Game Delivery:** Cloudflare R2 (zero egress fees) served via short-lived 10-minute Signed URLs from `GET /api/download/[gameId]`.
- **Hosting:** Vercel or Cloudflare Pages

---

## Project Structure

```text
siam-indie/
├── public/images/
│   ├── siam-mark.png                # Transparent geometric "S" logo mark
│   └── games/                       # 16:9 bespoke game key art assets
├── supabase/
│   └── schema.sql                   # PostgreSQL schema + RLS policies (profiles, games, orders)
└── src/
    ├── app/
    │   ├── api/download/[gameId]/   # Authenticated R2 Signed URL endpoint (returns 403 if unapproved)
    │   ├── games/[slug]/            # Game Detail page (gallery, specs, WebGL, PromptPay, reviews)
    │   ├── library/                 # Player Library (Supabase approved orders + mock fallback)
    │   ├── submit/                  # 0% GP Beta Launch developer page + Google Form CTA
    │   ├── terms/                   # Developer protection & anti-AI-training terms
    │   ├── robots.ts                # Blocks known AI training/scraping crawlers
    │   ├── icon.png                 # Browser favicon
    │   └── page.tsx                 # Home / Discover storefront
    ├── components/                  # Navbar, Footer, GameCard, WebGLDemoModal, PromptPayModal, SupportModal
    ├── data/mockGames.ts            # 6 Thai indie games + initial demo library & mock user
    ├── lib/
    │   ├── supabase.ts              # Supabase REST/Auth client helper (zero extra dependencies)
    │   └── r2.ts                    # Cloudflare R2 10-minute Signed URL generator stub
    └── types/game.ts                # Domain & Supabase database TypeScript types
```

---

## Running Locally

> **Prerequisite:** [Node.js 20 LTS+](https://nodejs.org/)

```bash
cd siam-indie
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without any `.env.local` file, `/library` runs automatically in **Demo Mode** using mock data.

---

## 3-Step Production Setup: Supabase + Cloudflare R2 (Free Tier)

### Step 1: Provision Supabase Database & RLS
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run [`supabase/schema.sql`](./supabase/schema.sql). This creates:
   - `profiles` (auto-populated from `auth.users` on signup)
   - `games` (public catalog metadata; `file_key` column is revoked from `anon`/`authenticated` so private R2 paths are never leaked)
   - `orders` (`status`: `'pending' | 'approved' | 'rejected'`; RLS restricts users to their own orders and prevents self-approval)
3. Enable Email/OAuth providers under **Authentication → Providers** and optionally create a private `payment-slips` Storage bucket.

### Step 2: Create a Private Cloudflare R2 Bucket
1. In the Cloudflare Dashboard, open **R2 Object Storage** and create a **private** bucket (e.g. `siam-private-builds` — do **not** enable public bucket access).
2. Upload compiled game builds (e.g. `builds/krung-thep-eclipse/v1.0.0-win64.zip`) and save each object key in `games.file_key`.
3. Create an **R2 API Token** with *Object Read Only* permission on that bucket and copy `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, and `R2_SECRET_ACCESS_KEY`.
4. To switch the signed URL stub in [`src/lib/r2.ts`](./src/lib/r2.ts) to live AWS SigV4 presigned URLs, install `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner` and uncomment the `GetObjectCommand` + `getSignedUrl` block in `src/lib/r2.ts`.

### Step 3: Add Environment Variables in Vercel & Redeploy
1. Copy the keys from [`.env.example`](./.env.example) into **Vercel → Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(server-only — never expose publicly)*
   - `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`
2. Trigger a redeploy on Vercel. `/library` will automatically switch from Demo Mode to live Supabase `approved` orders and download via `GET /api/download/[gameId]` (10-minute signed URLs, `403 Forbidden` if unauthorized).
