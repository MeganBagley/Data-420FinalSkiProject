import { createClient } from '@supabase/supabase-js';

// one shared read-only client (the anon key can only read, see supabase/schema.sql)
let client = null;

export function getSupabase() {
  if (!client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Add them to .env.local (or Vercel > Settings > Environment Variables).');
    }
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}
