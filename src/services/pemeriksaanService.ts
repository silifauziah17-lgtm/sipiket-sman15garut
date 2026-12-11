import { supabase } from '../lib/supabase';
import { sanitizeSearch } from '../lib/validation';
import { PAGE_SIZE } from '../lib/constants';
import { PENGAJUAN_COLUMNS } from './pengajuanService';
import type { JenisIzin, Paged, PemeriksaanDenganPengajuan, StatusPemeriksaan } from '../types';

const SELECT = `id, pengajuan_id, satpam_id, status_pemeriksaan, waktu_pemeriksaan, catatan_pemeriksaan, created_at, satpam:profiles(nama), pengajuan:pengajuan_izin!inner(${PENGAJUAN_COLUMNS}, petugas:profiles(nama))`;

export interface FilterPemeriksaan {
  search?: string;
  status?: StatusPemeriksaan | '';
  jenis?: JenisIzin | '';
  tanggal?: string;
  page?: number;
  pageSize?: number;
  urutkan?: 'masuk' | 'diperiksa';
}

async function hitung(status?: StatusPemeriksaan, tanggal?: string) {
  let q = supabase
    .from('pemeriksaan_satpam')
    .select('id, pengajuan:pengajuan_izin!inner(id)', { count: 'exact', head: true });
  if (status) q = q.eq('status_pemeriksaan', status);
  if (tanggal) q = q.eq('pengajuan.tanggal_pengajuan', tanggal);
  const { count, error } = await q;
  if (error) throw error;
  return count ?? 0;
}

/** Layanan untuk satpam: hanya membaca izin terverifikasi & mengonfirmasi pemeriksaan. */
export const pemeriksaanService = {
  async list(f: FilterPemeriksaan = {}): Promise<Paged<PemeriksaanDenganPengajuan>> {
    const page = f.page ?? 1;
    const size = f.pageSize ?? PAGE_SIZE;
    let q = supabase.from('pemeriksaan_satpam').select(SELECT, { count: 'exact' });
    if (f.status) q = q.eq('status_pemeriksaan', f.status);
    if (f.jenis) q = q.eq('pengajuan.jenis_izin', f.jenis);
    if (f.tanggal) q = q.eq('pengajuan.tanggal_pengajuan', f.tanggal);
    const s = sanitizeSearch(f.search ?? '');
    if (s) q = q.or(`nama_siswa.ilike.%${s}%,nomor_pengajuan.ilike.%${s}%,kelas.ilike.%${s}%`, { referencedTable: 'pengajuan' });
    if (f.urutkan === 'diperiksa') q = q.order('waktu_pemeriksaan', { ascending: false, nullsFirst: false });
    else q = q.order('created_at', { ascending: false });
    q = q.range((page - 1) * size, page * size - 1);
    const { data, count, error } = await q;
    if (error) throw error;
    return { data: (data ?? []) as unknown as PemeriksaanDenganPengajuan[], count: count ?? 0 };
  },

  async getByPengajuanId(pengajuanId: string): Promise<PemeriksaanDenganPengajuan | null> {
    const { data, error } = await supabase.from('pemeriksaan_satpam').select(SELECT).eq('pengajuan_id', pengajuanId).maybeSingle();
    if (error) throw error;
    return data as unknown as PemeriksaanDenganPengajuan | null;
  },

  async statistik(tanggalHariIni: string) {
    const [total, belum, sudah, hariIni] = await Promise.all([
      hitung(),
      hitung('BELUM_DIPERIKSA'),
      hitung('SUDAH_DIPERIKSA'),
      hitung(undefined, tanggalHariIni),
    ]);
    return { total, belum, sudah, hariIni };
  },

  /** Konfirmasi pemeriksaan. Database menolak jika sudah pernah dikonfirmasi. */
  async konfirmasi(pengajuanId: string, catatan?: string) {
    const { data, error } = await supabase.rpc('konfirmasi_pemeriksaan', {
      p_pengajuan_id: pengajuanId,
      p_catatan: catatan?.trim() || null,
    });
    if (error) throw error;
    return data as { pengajuan_id: string; status_pemeriksaan: StatusPemeriksaan; waktu_pemeriksaan: string };
  },
};
