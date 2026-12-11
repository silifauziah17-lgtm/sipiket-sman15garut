import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

/** true jika file .env sudah diisi dengan URL & anon key Supabase. */
export const isSupabaseConfigured = Boolean(url && anonKey && !url.includes('xxxxxxxx'));

/**
 * Klien Supabase untuk frontend. HANYA memakai anon (public) key.
 * Service role key tidak boleh dipakai di sini.
 */
export const supabase = createClient(url || 'https://belum-dikonfigurasi.supabase.co', anonKey || 'belum-dikonfigurasi', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    storageKey: 'sipiket-auth',
  },
});
