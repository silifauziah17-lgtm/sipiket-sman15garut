import type { FormIzinInput } from '../types';

export type FormErrors = Partial<Record<keyof FormIzinInput, string>>;

/** Validasi frontend (validasi yang sama juga dijalankan ulang di database). */
export function validateFormIzin(v: FormIzinInput): FormErrors {
  const e: FormErrors = {};
  const nama = v.nama_siswa.trim();
  if (!nama) e.nama_siswa = 'Nama siswa wajib diisi.';
  else if (nama.length < 3) e.nama_siswa = 'Nama minimal 3 karakter.';
  else if (nama.length > 100) e.nama_siswa = 'Nama maksimal 100 karakter.';
  else if (!/^[\p{L} .'-]+$/u.test(nama)) e.nama_siswa = 'Nama hanya boleh berisi huruf, spasi, titik, petik, atau tanda hubung.';

  const kelas = v.kelas.trim();
  if (!kelas) e.kelas = 'Kelas wajib diisi.';
  else if (kelas.length > 30) e.kelas = 'Kelas maksimal 30 karakter.';

  if (!v.jenis_izin) e.jenis_izin = 'Pilih jenis izin.';
  if (!v.jam_ke) e.jam_ke = 'Pilih jam ke.';

  const alasan = v.alasan.trim();
  if (!alasan) e.alasan = 'Alasan atau keterangan wajib diisi.';
  else if (alasan.length < 5) e.alasan = 'Alasan minimal 5 karakter.';
  else if (alasan.length > 500) e.alasan = 'Alasan maksimal 500 karakter.';
  return e;
}

/** Membersihkan kata kunci pencarian agar aman dipakai di filter PostgREST. */
export function sanitizeSearch(q: string): string {
  return q.replace(/[,()*%\\:"']/g, ' ').trim().slice(0, 60);
}
