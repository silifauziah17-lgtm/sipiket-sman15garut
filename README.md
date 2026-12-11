# SIPIKET – Sistem Informasi Piket SMAN 15 Garut

**Perancangan Prototype Sistem Informasi Piket untuk Pencatatan Siswa Berbasis Web di SMAN 15 Garut**

Aplikasi web untuk mencatat izin siswa (Izin Masuk, Izin Keluar, Dispensasi) dengan alur:
**Siswa (scan QR) → Petugas Piket (verifikasi) → Satpam (pemeriksaan)**.

## Teknologi

React 18 · TypeScript · Vite · Tailwind CSS · Supabase (Auth + PostgreSQL + RLS) · React Router · Lucide React · qrcode.react

## Fitur

| Pengguna | Akses |
|---|---|
| **Siswa** (tanpa login) | Formulir izin via QR Code, nomor pengajuan, cek status & perbaikan data (dengan kode akses) |
| **Petugas Piket** (`/login`) | Dashboard, data pengajuan (cari/filter/pagination), detail, verifikasi, tolak, minta perbaikan, izin terverifikasi, riwayat, QR Code |
| **Satpam** (`/satpam/login`) | Dashboard, daftar izin terverifikasi, detail, konfirmasi pemeriksaan (satu kali), riwayat pemeriksaan |

## Menjalankan di komputer (Visual Studio Code)

Prasyarat: [Node.js](https://nodejs.org) versi 18 atau lebih baru.

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
# isi .env (lihat bagian Konfigurasi Supabase)
npm run dev              # buka http://localhost:5173
npm run build            # build produksi ke folder dist/
```

## Konfigurasi Supabase (wajib, sekali saja)

> Tanpa langkah ini website tetap tampil, tetapi **data tidak bisa disimpan** (akan muncul banner kuning "Supabase belum dikonfigurasi").

1. Buat proyek di [supabase.com](https://supabase.com) (gratis).
2. **Buat tabel & keamanan:** menu **SQL Editor → New query**, tempel seluruh isi
   `supabase/migrations/20261211000001_sipiket_schema.sql`, klik **Run**.
3. **Buat akun staf:** menu **Authentication → Users → Add user → Create new user**
   (centang *Auto Confirm User*). Buat 1 akun petugas dan 1 akun satpam.
4. **Tetapkan role:** buka `supabase/seed_akun_contoh.sql`, sesuaikan email & nama dengan akun yang dibuat, lalu jalankan di SQL Editor.
5. **Isi `.env`:** menu **Project Settings → API**, salin:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon public` key → `VITE_SUPABASE_ANON_KEY`
6. (Opsional) `VITE_PUBLIC_SITE_URL` = alamat website setelah online, agar QR Code selalu benar.
7. Jalankan ulang `npm run dev`.

**Jangan pernah** memakai `service_role` key di frontend atau memasukkan file `.env` ke GitHub (sudah dikecualikan di `.gitignore`).

## Keamanan

- Login memakai **Supabase Auth**; password di-hash oleh Supabase (tidak pernah disimpan sebagai teks biasa).
- **Row Level Security** aktif di semua tabel. Perubahan data hanya lewat fungsi database (`SECURITY DEFINER`) yang memeriksa role:
  - Siswa (anon) **tidak dapat membaca/menulis tabel apa pun** – hanya memanggil fungsi `ajukan_izin`, `cek_status_pengajuan`, `perbaiki_pengajuan`.
  - Petugas: lihat semua pengajuan, hanya petugas yang bisa `proses_pengajuan`.
  - Satpam: hanya melihat pengajuan **TERVERIFIKASI**, tidak bisa mengubah/menyetujui/menolak; hanya satpam yang bisa `konfirmasi_pemeriksaan`.
  - Konfirmasi tidak bisa dilakukan dua kali (dijamin oleh database).
- Validasi dilakukan di frontend **dan** di database.
- Rute dashboard dilindungi `ProtectedRoute` berdasarkan role.
- Kode akses siswa disimpan sebagai hash SHA-256.

## Struktur folder

```
src/
  components/   komponen UI bersama (tabel, badge, dialog, form)
  pages/        public/ · auth/ · petugas/ · satpam/
  layouts/      PublicLayout, DashboardLayout (sidebar navy)
  context/      AuthContext, ToastContext
  hooks/        useAsync, useDebounce
  services/     akses Supabase (auth, public, pengajuan, pemeriksaan)
  lib/          supabase client, konstanta, format, validasi
  types/        tipe TypeScript
  styles/       Tailwind
public/assets/  logo SMAN 15 Garut + favicon
supabase/       migrations/ (schema + RLS) dan seed_akun_contoh.sql
```

## Menyimpan di GitHub

```bash
git init
git add .
git commit -m "SIPIKET SMAN 15 Garut"
git branch -M main
git remote add origin https://github.com/<akun>/<repo>.git
git push -u origin main
```

## Publikasi (Vercel / Netlify)

1. Impor repository di Vercel atau Netlify (preset **Vite**; build `npm run build`, output `dist`).
2. Tambahkan *Environment Variables* `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (dan `VITE_PUBLIC_SITE_URL`).
3. Deploy. File `vercel.json` dan `public/_redirects` sudah menangani routing SPA.
4. Di Supabase: **Authentication → URL Configuration**, isi *Site URL* dengan alamat website Anda.
5. Buka **Petugas → QR Code**, cetak, dan tempel di pos piket.

## Alur status

`MENUNGGU_PEMERIKSAAN` → (petugas) `TERVERIFIKASI` / `DITOLAK` / `PERLU_PERBAIKAN` → siswa memperbaiki → kembali `MENUNGGU_PEMERIKSAAN`.
Setelah `TERVERIFIKASI` → satpam: `BELUM_DIPERIKSA` → `SUDAH_DIPERIKSA`.
