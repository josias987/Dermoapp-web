import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

export const supabaseConfigured = Boolean(url && publishableKey);
export const supabase = supabaseConfigured
  ? createClient(url!, publishableKey!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;

export const missingSupabaseMessage = 'Configura VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY en frontend/.env o en las variables de GitHub Actions, y vuelve a compilar.';

export type ContentRow = { content_key: string; content_value: string };

export async function readSiteContent(): Promise<Record<string, string>> {
  if (!supabase) return {};
  const { data, error } = await supabase.from('site_content').select('content_key, content_value');
  if (error) throw error;
  return Object.fromEntries((data ?? []).map((row: ContentRow) => [row.content_key, row.content_value]));
}

export async function saveSiteContent(content: Record<string, string>): Promise<void> {
  if (!supabase) throw new Error(missingSupabaseMessage);
  const rows = Object.entries(content).map(([content_key, content_value]) => ({ content_key, content_value }));
  const { error } = await supabase.from('site_content').upsert(rows, { onConflict: 'content_key' });
  if (error) throw error;
}
