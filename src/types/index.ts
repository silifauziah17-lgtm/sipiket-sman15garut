export type Role = 'petugas' | 'satpam';

export type JenisIzin = 'IZIN_MASUK' | 'IZIN_KELUAR' | 'DISPENSASI';

export type StatusPengajuan = 'MENUNGGU_PEMERIKSAAN' | 'TERVERIFIKASI' | 'DITOLAK' | 'PERLU_PERBAIKAN';

export type StatusPemeriksaan = 'BELUM_DIPERIKSA' | 'SUDAH_DIPERIKSA';

export type AksiRiwayat =
  | 'DIAJUKAN'
  | 'DIPERBAIKI_SISWA'
  | 'DIVERIFIKASI'
  | 'DITOLAK'
  | 'PERLU_PERBAIKAN'
  | 'DIPERIKSA_SATPAM';

export interface Profile {
  id: string;
  nama: string;
  email: string;
  role: Role;
  created_at: string;
}

export interface ProfileRingkas {
  nama: string;
}

export interface Pemeriksaan {
  id: string;
  pengajuan_id: string;
  satpam_id: string | null;
  status_pemeriksaan: StatusPemeriksaan;
  waktu_pemeriksaan: string | null;
  catatan_pemeriksaan: string | null;
  created_at: string;
  satpam?: ProfileRingkas | null;
}

export interface Pengajuan {
  id: string;
  nomor_pengajuan: string;
  nama_siswa: string;
  kelas: string;
  jenis_izin: JenisIzin;
  tanggal_pengajuan: string;
  jam_ke: string;
  alasan: string;
  status_pengajuan: StatusPengajuan;
  catatan_petugas: string | null;
  verified_by: string | null;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
  petugas?: ProfileRingkas | null;
  pemeriksaan?: Pemeriksaan | null;
}

export interface PemeriksaanDenganPengajuan extends Pemeriksaan {
  pengajuan: Pengajuan;
}

export interface Riwayat {
  id: string;
  pengajuan_id: string;
  aksi: AksiRiwayat;
  dilakukan_oleh: string | null;
  nama_pelaku: string;
  catatan: string | null;
  created_at: string;
  pengajuan?: Pick<Pengajuan, 'id' | 'nomor_pengajuan' | 'nama_siswa' | 'kelas' | 'jenis_izin'> | null;
}

export interface FormIzinInput {
  nama_siswa: string;
  kelas: string;
  jenis_izin: JenisIzin | '';
  jam_ke: string;
  alasan: string;
}

export interface HasilPengajuan {
  nomor_pengajuan: string;
  kode_akses: string;
  tanggal_pengajuan: string;
  status_pengajuan: StatusPengajuan;
}

export interface StatusPublik {
  nomor_pengajuan: string;
  nama_siswa: string;
  kelas: string;
  jenis_izin: JenisIzin;
  tanggal_pengajuan: string;
  jam_ke: string;
  alasan: string;
  status_pengajuan: StatusPengajuan;
  catatan_petugas: string | null;
  status_pemeriksaan: StatusPemeriksaan | null;
  waktu_pemeriksaan: string | null;
  created_at: string;
}

export interface Paged<T> {
  data: T[];
  count: number;
}
