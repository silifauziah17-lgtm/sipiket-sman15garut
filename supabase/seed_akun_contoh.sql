-- =====================================================================
-- SIPIKET - Mendaftarkan akun petugas piket & satpam
--
-- LANGKAH:
-- 1. Supabase Dashboard -> Authentication -> Users -> "Add user" -> "Create new user".
--    Isi email & password, centang "Auto Confirm User".
--    Buat minimal 1 akun petugas dan 1 akun satpam.
-- 2. Ganti email & nama di bawah sesuai akun yang dibuat.
-- 3. Jalankan file ini di SQL Editor.
--
-- Catatan: password TIDAK pernah ditulis di SQL ini. Password disimpan
-- dalam bentuk hash oleh Supabase Auth.
-- =====================================================================

insert into public.profiles (id, nama, email, role)
select id, 'Petugas Piket 1', email, 'petugas'
from auth.users where email = 'petugas@sman15garut.sch.id'
on conflict (id) do update set nama = excluded.nama, role = excluded.role;

insert into public.profiles (id, nama, email, role)
select id, 'Satpam 1', email, 'satpam'
from auth.users where email = 'satpam@sman15garut.sch.id'
on conflict (id) do update set nama = excluded.nama, role = excluded.role;

-- Cek hasil:
select nama, email, role, created_at from public.profiles order by role, nama;
