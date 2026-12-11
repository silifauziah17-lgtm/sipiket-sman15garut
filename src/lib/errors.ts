/** Mengubah error Supabase/Postgres menjadi pesan berbahasa Indonesia yang ramah. */
export function pesanError(err: unknown): string {
  if (!err) return 'Terjadi kesalahan.';
  const e = err as { message?: string; code?: string; status?: number };
  const msg = e.message ?? String(err);
  if (/Failed to fetch|NetworkError|fetch failed/i.test(msg)) return 'Tidak dapat terhubung ke server. Periksa koneksi internet atau konfigurasi Supabase.';
  if (/Invalid login credentials/i.test(msg)) return 'Email atau password salah.';
  if (/Email not confirmed/i.test(msg)) return 'Email akun belum dikonfirmasi. Hubungi admin.';
  if (/JWT expired|invalid JWT/i.test(msg)) return 'Sesi Anda telah berakhir. Silakan login kembali.';
  if (e.code === '42501' || /permission denied/i.test(msg)) return msg.startsWith('Akses ditolak') ? msg : 'Anda tidak memiliki akses untuk tindakan ini.';
  return msg;
}
