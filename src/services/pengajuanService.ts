import { supabase } from '../lib/supabase';
import { sanitizeSearch } from '../lib/validation';
import { PAGE_SIZE } from '../lib/constants';
import type { AksiRiwayat, JenisIzin, Paged, Pemeriksaan, Pengajuan, Riwayat, StatusPengajuan } from '../types';

export const PENGAJUAN_COLUMNS =
  'id, nomor_pengajuan, nama_siswa, kelas, jenis_izin, tanggal_pengajuan, jam_ke, alasan, status_pengajuan, catatan_petugas, verified_by, verified_at, created_at, updated_at';

const SELECT_LENGKAP = `${PENGAJUAN_COLUMNS}, petugas:profiles(nama), pemeriksaan:pemeriksaan_satpam(id, pengajuan_id, satpam_id, status_pemeriksaan, waktu_pemeriksaan, catatan_pemeriksaan, created_at, satpam:profiles(nama))`;

type RawPengajuan = Omit<Pengajuan, 'pemeriksaan'> & { pemeriksaan?: Pemeriksaan | Pemeriksaan[] | null };

/** PostgREST bisa mengembalikan relasi 1-1 sebagai objek atau array; samakan jadi objek. */
export function normalisasiPengajuan(row: RawPengajuan): Pengajuan {
  const p = row.pemeriksaan;
  return { ...row, pemeriksaan: Array.isArray(p) ? p[0] ?? null : p ?? null };
}

export interface FilterPengajuan {
  search?: string;
  status?: StatusPengajuan | '';
  jenis?: JenisIzin | '';
  tanggal?: string;
  page?: number;
  pageSize?: number;
}

export interface StatistikPetugas {
  total: number;
  menunggu: number;
  terverifikasi: number;
  ditolak: number;
  perbaikan: number;
  hariIni: number;
}

async function hitung(filter?: { status?: StatusPengajuan; tanggal?: string }) {
  let q = supabase.from('pengajuan_izin').select('id', { count: 'exact', head: true });
  if (filter?.status) q = q.eq('status_pengajuan', filter.status);
  if (filter?.tanggal) q = q.eq('tanggal_pengajuan', filter.tanggal);
  const { count, error } = await q;
  if (error) throw error;
  return count ?? 0;
}

export const pengajuanService = {
  async list(f: FilterPengajuan = {}): Promise<Paged<Pengajuan>> {
    const page = f.page ?? 1;
    const size = f.pageSize ?? PAGE_SIZE;
    let q = supabase.from('pengajuan_izin').select(SELECT_LENGKAP, { count: 'exact' });
    if (f.status) q = q.eq('status_pengajuan', f.status);
    if (f.jenis) q = q.eq('jenis_izin', f.jenis);
    if (f.tanggal) q = q.eq('tanggal_pengajuan', f.tanggal);
    const s = sanitizeSearch(f.search ?? '');
    if (s) q = q.or(`nama_siswa.ilike.%${s}%,nomor_pengajuan.ilike.%${s}%,kelas.ilike.%${s}%`);
    q = q.order('created_at', { ascending: false }).range((page - 1) * size, page * size - 1);
    const { data, count, error } = await q;
    if (error) throw error;
    return { data: (data as unknown as RawPengajuan[]).map(normalisasiPengajuan), count: count ?? 0 };
  },

  async getById(id: string): Promise<Pengajuan | null> {
    const { data, error } = await supabase.from('pengajuan_izin').select(SELECT_LENGKAP).eq('id', id).maybeSingle();
    if (error) throw error;
    return data ? normalisasiPengajuan(data as unknown as RawPengajuan) : null;
  },

  async statistik(tanggalHariIni: string): Promise<StatistikPetugas> {
    const [total, menunggu, terverifikasi, ditolak, perbaikan, hariIni] = await Promise.all([
      hitung(),
      hitung({ status: 'MENUNGGU_PEMERIKSAAN' }),
      hitung({ status: 'TERVERIFIKASI' }),
      hitung({ status: 'DITOLAK' }),
      hitung({ status: 'PERLU_PERBAIKAN' }),
      hitung({ tanggal: tanggalHariIni }),
    ]);
    return { total, menunggu, terverifikasi, ditolak, perbaikan, hariIni };
  },

  /** Verifikasi / tolak / minta perbaikan. Identitas & waktu dicatat di database. */
  async proses(id: string, aksi: 'VERIFIKASI' | 'TOLAK' | 'MINTA_PERBAIKAN', catatan?: string) {
    const { data, error } = await supabase.rpc('proses_pengajuan', {
      p_pengajuan_id: id,
      p_aksi: aksi,
      p_catatan: catatan?.trim() || null,
    });
    if (error) throw error;
    return data as { id: string; status_pengajuan: StatusPengajuan };
  },

  async riwayatPengajuan(pengajuanId: string): Promise<Riwayat[]> {
    const { data, error } = await supabase
      .from('riwayat_pengajuan')
      .select('id, pengajuan_id, aksi, dilakukan_oleh, nama_pelaku, catatan, created_at')
      .eq('pengajuan_id', pengajuanId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []) as Riwayat[];
  },

  async riwayatSemua(f: { search?: string; aksi?: AksiRiwayat | ''; page?: number; pageSize?: number }): Promise<Paged<Riwayat>> {
    const page = f.page ?? 1;
    const size = f.pageSize ?? PAGE_SIZE;
    let q = supabase
      .from('riwayat_pengajuan')
      .select('id, pengajuan_id, aksi, dilakukan_oleh, nama_pelaku, catatan, created_at, pengajuan:pengajuan_izin!inner(id, nomor_pengajuan, nama_siswa, kelas, jenis_izin)', { count: 'exact' });
    if (f.aksi) q = q.eq('aksi', f.aksi);
    const s = sanitizeSearch(f.search ?? '');
    if (s) q = q.or(`nama_siswa.ilike.%${s}%,nomor_pengajuan.ilike.%${s}%,kelas.ilike.%${s}%`, { referencedTable: 'pengajuan' });
    q = q.order('created_at', { ascending: false }).range((page - 1) * size, page * size - 1);
    const { data, count, error } = await q;
    if (error) throw error;
    return { data: (data ?? []) as unknown as Riwayat[], count: count ?? 0 };
  },

  async terbaru(limit = 5): Promise<Pengajuan[]> {
    const { data, error } = await supabase
      .from('pengajuan_izin')
      .select(SELECT_LENGKAP)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data as unknown as RawPengajuan[]).map(normalisasiPengajuan);
  },
};
