import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { FormIzinInput, HasilPengajuan, StatusPublik } from '../types';

function pastikanTerkonfigurasi() {
  if (!isSupabaseConfigured) {
    throw new Error('Sistem belum terhubung ke database (Supabase belum dikonfigurasi). Hubungi petugas piket.');
  }
}

/**
 * Layanan publik untuk siswa (tanpa login). Siswa tidak membaca tabel secara
 * langsung; semua melalui fungsi RPC aman di database.
 */
export const publicService = {
  async ajukanIzin(input: FormIzinInput): Promise<HasilPengajuan> {
    pastikanTerkonfigurasi();
    const { data, error } = await supabase.rpc('ajukan_izin', {
      p_nama_siswa: input.nama_siswa.trim(),
      p_kelas: input.kelas.trim(),
      p_jenis_izin: input.jenis_izin,
      p_jam_ke: input.jam_ke,
      p_alasan: input.alasan.trim(),
    });
    if (error) throw error;
    return data as HasilPengajuan;
  },

  async cekStatus(nomor: string, kode: string): Promise<StatusPublik> {
    pastikanTerkonfigurasi();
    const { data, error } = await supabase.rpc('cek_status_pengajuan', { p_nomor: nomor.trim(), p_kode: kode.trim() });
    if (error) throw error;
    return data as StatusPublik;
  },

  async perbaiki(nomor: string, kode: string, input: FormIzinInput) {
    pastikanTerkonfigurasi();
    const { data, error } = await supabase.rpc('perbaiki_pengajuan', {
      p_nomor: nomor.trim(),
      p_kode: kode.trim(),
      p_nama_siswa: input.nama_siswa.trim(),
      p_kelas: input.kelas.trim(),
      p_jenis_izin: input.jenis_izin,
      p_jam_ke: input.jam_ke,
      p_alasan: input.alasan.trim(),
    });
    if (error) throw error;
    return data as { nomor_pengajuan: string; status_pengajuan: string };
  },
};
