# SIAM (สยาม) — Thai Indie & AI-Assisted Game Storefront (MVP)

Zero-budget MVP web storefront for Thai indie and AI-assisted games — designed with a sharp industrial Black & Ember Orange aesthetic, featuring instant WebGL Demo previews, Manual PromptPay QR checkout with slip upload, a Player Library, a 0% GP Beta Developer submission page, and developer protection policies (`/terms`).

---

## Tech Stack (100% Free-Tier Friendly)

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 (`#09090B` obsidian canvas, `#121215` charcoal cards, `#27272A` borders, `#FF5A1F` ember orange accents)
- **Typography:** `Prompt` & `Noto Sans Thai` via `next/font/google`
- **Icons:** `lucide-react`
- **Data Layer:** Runs immediately with mock data (`src/data/mockGames.ts`) and browser `localStorage` for the Player Library — pre-typed and schema-ready for **Supabase (Free Tier)**.
- **Deployment Target:** Vercel or Cloudflare Pages

---

## Project Structure

```text
siam-indie/
├── public/images/games/       # 16:9 bespoke game key art assets
├── supabase/
│   └── schema.sql             # PostgreSQL tables + RLS policies for Supabase
└── src/
    ├── app/
    │   ├── layout.tsx         # Root layout, Thai fonts, global StoreProvider & Modals
    │   ├── page.tsx           # Home / Discover storefront
    │   ├── games/[slug]/      # Game Detail page (gallery, specs, WebGL, PromptPay, reviews)
    │   ├── library/           # Player Library (Download Installer & Play on Web)
    │   └── submit/            # 0-Baht Beta Launch developer page + Google Form CTA
    ├── components/            # Navbar, Footer, GameCard, WebGLDemoModal, PromptPayModal, etc.
    ├── data/mockGames.ts      # 6 Thai indie games + initial library & mock user
    ├── lib/supabase.ts        # Supabase config stub
    └── types/game.ts          # Domain & Supabase database TypeScript types
```

---

## Running Locally

> **Prerequisite:** Install [Node.js 20 LTS+](https://nodejs.org/) (includes `npm`).

```bash
cd siam-indie
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. No `.env` file is required to run the MVP.

### Build Verification

```bash
npm run build
npm run start
```

---

## Connecting Supabase Later (Free Tier)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in Supabase and run [`supabase/schema.sql`](./supabase/schema.sql) to create the `games`, `orders`, `user_library`, and `reviews` tables with Row Level Security (RLS).
3. Create a private Storage bucket named `payment-slips` for PromptPay transfer receipts.
4. Install the Supabase JS client:
   ```bash
   npm install @supabase/supabase-js
   ```
5. Copy `.env.example` to `.env.local` and fill in your credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
   ```
6. Update `src/lib/supabase.ts` to export `createClient<SupabaseDatabase>(url, key)` and swap reads/writes in `src/components/StoreProvider.tsx` and `src/app/games/[slug]/page.tsx` from `MOCK_GAMES` to Supabase queries.

---

## Deploying to Vercel or Cloudflare Pages

- **Vercel:** Push this folder to GitHub → Import in Vercel → Deploy (zero config).
- **Cloudflare Pages:** Connect repo → Framework preset `Next.js` (or static export with `output: "export"` if hosting purely static without SSR). `next.config.ts` already sets `images: { unoptimized: true }` for hassle-free edge hosting.

---

## Quick Customizations Before Launch

- **Brand Name / Logo:** Edit `src/components/Navbar.tsx` and `src/components/Footer.tsx`.
- **Google Form URL:** Replace `GOOGLE_FORM_URL` in `src/app/submit/page.tsx`.
- **PromptPay QR:** Replace the mock QR component in `src/components/PromptPayModal.tsx` with a real EMVCo PromptPay payload generator (e.g., `promptpay-qr` + `qrcode`) using your business PromptPay ID.
