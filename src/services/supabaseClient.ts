/**
 * Supabase integration adapter boundary.
 *
 * Jtype currently runs without a connected backend database. When you are ready
 * to connect Supabase for authentication, cloud progress sync, exam history,
 * and protected CMS administration, provide VITE_SUPABASE_URL and
 * VITE_SUPABASE_ANON_KEY in your Cloudflare Pages environment variables and
 * install @supabase/supabase-js.
 */

export interface SupabaseConfigStatus {
  connected: boolean;
  urlConfigured: boolean;
  keyConfigured: boolean;
  modeLabel: string;
}

export function getSupabaseStatus(): SupabaseConfigStatus {
  const env = (typeof import.meta !== 'undefined' ? import.meta.env : undefined) as
    | Record<string, string | undefined>
    | undefined;
  const url = env?.VITE_SUPABASE_URL;
  const anonKey = env?.VITE_SUPABASE_ANON_KEY;
  const urlConfigured = Boolean(url && url.trim().length > 0);
  const keyConfigured = Boolean(anonKey && anonKey.trim().length > 0);

  return {
    connected: false, // Becomes true once @supabase/supabase-js client is wired
    urlConfigured,
    keyConfigured,
    modeLabel:
      urlConfigured && keyConfigured
        ? 'Environment keys detected (client wiring pending)'
        : 'Local browser preview (no database connected)',
  };
}
