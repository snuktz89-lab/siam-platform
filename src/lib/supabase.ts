/**
 * Supabase Client Stub (Free Tier Ready)
 *
 * The MVP runs immediately on `src/data/mockGames.ts` with zero environment setup.
 * When you are ready to connect a real Supabase project:
 * 1. `npm install @supabase/supabase-js`
 * 2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`
 * 3. Run `supabase/schema.sql` in the Supabase SQL Editor
 * 4. Replace the helper below with `createClient<SupabaseDatabase>(url, key)`
 */

export const supabaseConfig = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  isConfigured: Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ),
};

export function getDataSourceMode(): "supabase" | "mock" {
  return supabaseConfig.isConfigured ? "supabase" : "mock";
}
