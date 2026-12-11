import type { AksiRiwayat, JenisIzin, StatusPemeriksaan, StatusPengajuan } from '../types';

export const SCHOOL_NAME = 'SMAN 15 Garut';
export const APP_NAME = 'SIPIKET';
export const APP_TAGLINE = 'Sistem Informasi Piket';
export const LOGO_SRC = '/assets/logo-sman15garut.jpg';
export const SCHOOL_MOTTO = 'Taqwa · Cerdas · Terampil';

export const JENIS_IZIN: Record<JenisIzin, { label: string; deskripsi: string }> = {
  IZIN_MASUK: { label: 'Izin Masuk', deskripsi: 'Untuk siswa yang datang terlambat dan perlu izin masuk kelas.' },
  IZIN_KELUAR: { label: 'Izin Keluar', deskripsi: 'Untuk siswa yang perlu meninggalkan sekolah pada jam pelajaran.' },
  DISPENSASI: { label: 'Dispensasi', deskripsi: 'Untuk siswa yang mengikuti kegiatan resmi sekolah di luar kelas.' },
};

export const JENIS_IZIN_OPTIONS = (Object.keys(JENIS_IZIN) as JenisIzin[]).map((v) => ({ value: v, label: JENIS_IZIN[v].label }));

export const STATUS_PENGAJUAN: Record<StatusPengajuan, { label: string; tone: 'amber' | 'green' | 'red' | 'blue' }> = {
  MENUNGGU_PEMERIKSAAN: { label: 'Menunggu Pemeriksaan', tone: 'amber' },
  TERVERIFIKASI: { label: 'Terverifikasi', tone: 'green' },
  DITOLAK: { label: 'Ditolak', tone: 'red' },
  PERLU_PERBAIKAN: { label: 'Perlu Perbaikan', tone: 'blue' },
};

export const STATUS_PEMERIKSAAN: Record<StatusPemeriksaan, { label: string; tone: 'amber' | 'green' }> = {
  BELUM_DIPERIKSA: { label: 'Belum Diperiksa', tone: 'amber' },
  SUDAH_DIPERIKSA: { label: 'Sudah Diperiksa', tone: 'green' },
};

export const AKSI_RIWAYAT: Record<AksiRiwayat, string> = {
  DIAJUKAN: 'Pengajuan dikirim',
  DIPERBAIKI_SISWA: 'Data diperbaiki siswa',
  DIVERIFIKASI: 'Diverifikasi petugas',
  DITOLAK: 'Ditolak petugas',
  PERLU_PERBAIKAN: 'Diminta perbaikan',
  DIPERIKSA_SATPAM: 'Diperiksa satpam',
};

export const JAM_KE_OPTIONS = Array.from({ length: 10 }, (_, i) => ({ value: String(i + 1), label: `Jam ke-${i + 1}` }));

export const PAGE_SIZE = 10;
