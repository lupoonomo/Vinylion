const { createClient } = require('@supabase/supabase-js');

if (!process.env.SUPABASE_URL) {
  try {
    require('dotenv').config({ quiet: true });
  } catch {
    // dotenv is optional if env vars are injected by the platform (e.g. Vercel)
  }
}

let cachedClient = null;

function getSupabaseConfig() {
  const url = String(process.env.SUPABASE_URL || '').trim();
  const secretKey = String(
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  ).trim();
  const publishableKey = String(
    process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || ''
  ).trim();

  return { url, secretKey, publishableKey };
}

function isSupabaseConfigured() {
  const { url, secretKey } = getSupabaseConfig();
  return Boolean(url && secretKey);
}

/**
 * Returns a singleton Supabase admin client using the server-side secret key.
 * Never expose this client or key to browser code.
 */
function getSupabaseAdmin() {
  if (cachedClient) return cachedClient;

  const { url, secretKey } = getSupabaseConfig();
  if (!url || !secretKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SECRET_KEY environment variable.');
  }

  cachedClient = createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
  return cachedClient;
}

module.exports = {
  getSupabaseConfig,
  isSupabaseConfigured,
  getSupabaseAdmin
};
