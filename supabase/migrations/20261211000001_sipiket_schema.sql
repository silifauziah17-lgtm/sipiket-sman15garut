-- =====================================================================
-- SIPIKET - Sistem Informasi Piket SMAN 15 Garut
-- Skema database, relasi, fungsi, dan Row Level Security (RLS)
--
-- Cara pakai: buka Supabase Dashboard -> SQL Editor -> New query,
-- tempel seluruh isi file ini, lalu klik RUN.
-- File ini aman dijalankan ulang (idempotent) pada database kosong.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. TABEL
-- ---------------------------------------------------------------------

-- Profil pengguna (petugas piket & satpam). Terhubung ke auth.users.
-- Password TIDAK disimpan di sini; password dikelola & di-hash oleh Supabase Auth.
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  nama        text not null check (char_length(trim(nama)) between 2 and 100),
  email       text not null unique,
  role        text not null check (role in ('petugas', 'satpam')),
  created_at  timestamptz not null default now()
);

-- Pengajuan izin siswa.
create table if not exists public.pengajuan_izin (
  id                 uuid primary key default gen_random_uuid(),
  nomor_pengajuan    text not null unique,
  nama_siswa         text not null check (char_length(nama_siswa) between 3 and 100),
  kelas              text not null check (char_length(kelas) between 1 and 30),
  jenis_izin         text not null check (jenis_izin in ('IZIN_MASUK', 'IZIN_KELUAR', 'DISPENSASI')),
  tanggal_pengajuan  date not null default ((now() at time zone 'Asia/Jakarta')::date),
  jam_ke             text not null check (jam_ke ~ '^([1-9]|1[0-2])$'),
  alasan             text not null check (char_length(alasan) between 5 and 500),
  status_pengajuan   text not null default 'MENUNGGU_PEMERIKSAAN'
                     check (status_pengajuan in ('MENUNGGU_PEMERIKSAAN', 'TERVERIFIKASI', 'DITOLAK', 'PERLU_PERBAIKAN')),
  catatan_petugas    text check (catatan_petugas is null or char_length(catatan_petugas) <= 500),
  -- verified_by / verified_at menyimpan petugas & waktu yang MEMPROSES pengajuan
  -- (verifikasi, penolakan, atau permintaan perbaikan).
  verified_by        uuid references public.profiles (id) on delete set null,
  verified_at        timestamptz,
  -- Hash kode akses siswa untuk cek status / perbaikan data (kode asli tidak disimpan).
  kode_akses_hash    text not null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists idx_pengajuan_status   on public.pengajuan_izin (status_pengajuan);
create index if not exists idx_pengajuan_created  on public.pengajuan_izin (created_at desc);
create index if not exists idx_pengajuan_tanggal  on public.pengajuan_izin (tanggal_pengajuan);

-- Pemeriksaan oleh satpam (dibuat otomatis saat pengajuan diverifikasi petugas).
create table if not exists public.pemeriksaan_satpam (
  id                   uuid primary key default gen_random_uuid(),
  pengajuan_id         uuid not null unique references public.pengajuan_izin (id) on delete cascade,
  satpam_id            uuid references public.profiles (id) on delete set null,
  status_pemeriksaan   text not null default 'BELUM_DIPERIKSA'
                       check (status_pemeriksaan in ('BELUM_DIPERIKSA', 'SUDAH_DIPERIKSA')),
  waktu_pemeriksaan    timestamptz,
  catatan_pemeriksaan  text check (catatan_pemeriksaan is null or char_length(catatan_pemeriksaan) <= 500),
  created_at           timestamptz not null default now(),
  -- konsistensi: jika sudah diperiksa wajib ada satpam & waktu
  constraint pemeriksaan_lengkap check (
    status_pemeriksaan = 'BELUM_DIPERIKSA'
    or (satpam_id is not null and waktu_pemeriksaan is not null)
  )
);

create index if not exists idx_pemeriksaan_status on public.pemeriksaan_satpam (status_pemeriksaan);

-- Log riwayat setiap tindakan terhadap pengajuan (jejak audit).
create table if not exists public.riwayat_pengajuan (
  id             uuid primary key default gen_random_uuid(),
  pengajuan_id   uuid not null references public.pengajuan_izin (id) on delete cascade,
  aksi           text not null check (aksi in ('DIAJUKAN', 'DIPERBAIKI_SISWA', 'DIVERIFIKASI', 'DITOLAK', 'PERLU_PERBAIKAN', 'DIPERIKSA_SATPAM')),
  dilakukan_oleh uuid references public.profiles (id) on delete set null,
  nama_pelaku    text not null,
  catatan        text,
  created_at     timestamptz not null default now()
);

create index if not exists idx_riwayat_pengajuan on public.riwayat_pengajuan (pengajuan_id, created_at);
create index if not exists idx_riwayat_created   on public.riwayat_pengajuan (created_at desc);

-- ---------------------------------------------------------------------
-- 2. TRIGGER updated_at
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_pengajuan_updated_at on public.pengajuan_izin;
create trigger trg_pengajuan_updated_at
  before update on public.pengajuan_izin
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 3. FUNGSI BANTU ROLE
-- ---------------------------------------------------------------------
create or replace function public.get_my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- ---------------------------------------------------------------------
-- 4. FUNGSI PUBLIK (SISWA, TANPA LOGIN)
--    Siswa TIDAK punya akses langsung ke tabel. Semua lewat fungsi ini
--    sehingga siswa tidak bisa membaca data siswa lain.
-- ---------------------------------------------------------------------

-- Validasi isi formulir (dipakai oleh ajukan & perbaiki).
create or replace function public._validasi_form_izin(
  p_nama text, p_kelas text, p_jenis text, p_jam_ke text, p_alasan text
)
returns void
language plpgsql
immutable
set search_path = public
as $$
begin
  if p_nama is null or char_length(trim(p_nama)) < 3 or char_length(trim(p_nama)) > 100 then
    raise exception 'Nama siswa wajib diisi (3-100 karakter).' using errcode = '22023';
  end if;
  if trim(p_nama) !~ '^[[:alpha:] .''-]+$' then
    raise exception 'Nama siswa hanya boleh berisi huruf, spasi, titik, petik, atau tanda hubung.' using errcode = '22023';
  end if;
  if p_kelas is null or char_length(trim(p_kelas)) < 1 or char_length(trim(p_kelas)) > 30 then
    raise exception 'Kelas wajib diisi.' using errcode = '22023';
  end if;
  if p_jenis is null or p_jenis not in ('IZIN_MASUK', 'IZIN_KELUAR', 'DISPENSASI') then
    raise exception 'Jenis izin tidak valid.' using errcode = '22023';
  end if;
  if p_jam_ke is null or trim(p_jam_ke) !~ '^([1-9]|1[0-2])$' then
    raise exception 'Jam ke wajib dipilih (1-12).' using errcode = '22023';
  end if;
  if p_alasan is null or char_length(trim(p_alasan)) < 5 or char_length(trim(p_alasan)) > 500 then
    raise exception 'Alasan wajib diisi (5-500 karakter).' using errcode = '22023';
  end if;
end;
$$;

-- Siswa mengirim pengajuan izin. Mengembalikan nomor pengajuan & kode akses.
create or replace function public.ajukan_izin(
  p_nama_siswa text,
  p_kelas      text,
  p_jenis_izin text,
  p_jam_ke     text,
  p_alasan     text
)
returns json
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_tanggal date := (now() at time zone 'Asia/Jakarta')::date;
  v_urut    int;
  v_nomor   text;
  v_kode    text;
  v_id      uuid;
begin
  perform public._validasi_form_izin(p_nama_siswa, p_kelas, p_jenis_izin, p_jam_ke, p_alasan);

  -- Kunci per tanggal agar nomor urut harian tidak bentrok.
  perform pg_advisory_xact_lock(hashtext('sipiket_nomor_' || v_tanggal::text));

  select count(*) + 1 into v_urut
  from public.pengajuan_izin
  where tanggal_pengajuan = v_tanggal;

  v_nomor := 'IZN-' || to_char(v_tanggal, 'YYYYMMDD') || '-' || lpad(v_urut::text, 4, '0');
  v_kode  := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  insert into public.pengajuan_izin (
    nomor_pengajuan, nama_siswa, kelas, jenis_izin, tanggal_pengajuan, jam_ke, alasan, kode_akses_hash
  ) values (
    v_nomor,
    regexp_replace(trim(p_nama_siswa), '\s+', ' ', 'g'),
    upper(regexp_replace(trim(p_kelas), '\s+', ' ', 'g')),
    p_jenis_izin,
    v_tanggal,
    trim(p_jam_ke),
    trim(p_alasan),
    encode(sha256(convert_to(v_kode, 'UTF8')), 'hex')
  )
  returning id into v_id;

  insert into public.riwayat_pengajuan (pengajuan_id, aksi, nama_pelaku)
  values (v_id, 'DIAJUKAN', 'Siswa');

  return json_build_object(
    'nomor_pengajuan', v_nomor,
    'kode_akses', v_kode,
    'tanggal_pengajuan', v_tanggal,
    'status_pengajuan', 'MENUNGGU_PEMERIKSAAN'
  );
end;
$$;

-- Siswa mengecek status pengajuannya sendiri (wajib nomor + kode akses).
create or replace function public.cek_status_pengajuan(p_nomor text, p_kode text)
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_row public.pengajuan_izin%rowtype;
  v_periksa text;
  v_waktu timestamptz;
begin
  select * into v_row
  from public.pengajuan_izin
  where nomor_pengajuan = upper(trim(p_nomor))
    and kode_akses_hash = encode(sha256(convert_to(upper(trim(coalesce(p_kode, ''))), 'UTF8')), 'hex');

  if not found then
    raise exception 'Nomor pengajuan atau kode akses tidak sesuai.' using errcode = 'P0002';
  end if;

  select status_pemeriksaan, waktu_pemeriksaan into v_periksa, v_waktu
  from public.pemeriksaan_satpam where pengajuan_id = v_row.id;

  return json_build_object(
    'nomor_pengajuan', v_row.nomor_pengajuan,
    'nama_siswa', v_row.nama_siswa,
    'kelas', v_row.kelas,
    'jenis_izin', v_row.jenis_izin,
    'tanggal_pengajuan', v_row.tanggal_pengajuan,
    'jam_ke', v_row.jam_ke,
    'alasan', v_row.alasan,
    'status_pengajuan', v_row.status_pengajuan,
    'catatan_petugas', v_row.catatan_petugas,
    'status_pemeriksaan', v_periksa,
    'waktu_pemeriksaan', v_waktu,
    'created_at', v_row.created_at
  );
end;
$$;

-- Siswa memperbaiki data jika petugas meminta perbaikan.
create or replace function public.perbaiki_pengajuan(
  p_nomor      text,
  p_kode       text,
  p_nama_siswa text,
  p_kelas      text,
  p_jenis_izin text,
  p_jam_ke     text,
  p_alasan     text
)
returns json
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_status text;
begin
  select id, status_pengajuan into v_id, v_status
  from public.pengajuan_izin
  where nomor_pengajuan = upper(trim(p_nomor))
    and kode_akses_hash = encode(sha256(convert_to(upper(trim(coalesce(p_kode, ''))), 'UTF8')), 'hex')
  for update;

  if v_id is null then
    raise exception 'Nomor pengajuan atau kode akses tidak sesuai.' using errcode = 'P0002';
  end if;
  if v_status <> 'PERLU_PERBAIKAN' then
    raise exception 'Pengajuan ini tidak sedang diminta perbaikan.' using errcode = '55000';
  end if;

  perform public._validasi_form_izin(p_nama_siswa, p_kelas, p_jenis_izin, p_jam_ke, p_alasan);

  update public.pengajuan_izin set
    nama_siswa = regexp_replace(trim(p_nama_siswa), '\s+', ' ', 'g'),
    kelas = upper(regexp_replace(trim(p_kelas), '\s+', ' ', 'g')),
    jenis_izin = p_jenis_izin,
    jam_ke = trim(p_jam_ke),
    alasan = trim(p_alasan),
    status_pengajuan = 'MENUNGGU_PEMERIKSAAN'
  where id = v_id;

  insert into public.riwayat_pengajuan (pengajuan_id, aksi, nama_pelaku)
  values (v_id, 'DIPERBAIKI_SISWA', 'Siswa');

  return json_build_object('nomor_pengajuan', upper(trim(p_nomor)), 'status_pengajuan', 'MENUNGGU_PEMERIKSAAN');
end;
$$;

-- ---------------------------------------------------------------------
-- 5. FUNGSI PETUGAS PIKET
-- ---------------------------------------------------------------------
-- p_aksi: 'VERIFIKASI' | 'TOLAK' | 'MINTA_PERBAIKAN'
create or replace function public.proses_pengajuan(
  p_pengajuan_id uuid,
  p_aksi         text,
  p_catatan      text default null
)
returns json
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid    uuid := auth.uid();
  v_nama   text;
  v_role   text;
  v_status text;
  v_baru   text;
  v_log    text;
  v_cat    text := nullif(trim(coalesce(p_catatan, '')), '');
begin
  select nama, role into v_nama, v_role from public.profiles where id = v_uid;
  if v_role is distinct from 'petugas' then
    raise exception 'Akses ditolak: hanya petugas piket yang dapat memproses pengajuan.' using errcode = '42501';
  end if;

  if p_aksi = 'VERIFIKASI' then
    v_baru := 'TERVERIFIKASI'; v_log := 'DIVERIFIKASI';
  elsif p_aksi = 'TOLAK' then
    v_baru := 'DITOLAK'; v_log := 'DITOLAK';
  elsif p_aksi = 'MINTA_PERBAIKAN' then
    v_baru := 'PERLU_PERBAIKAN'; v_log := 'PERLU_PERBAIKAN';
  else
    raise exception 'Aksi tidak dikenal.' using errcode = '22023';
  end if;

  if p_aksi in ('TOLAK', 'MINTA_PERBAIKAN') and (v_cat is null or char_length(v_cat) < 5) then
    raise exception 'Catatan petugas wajib diisi (minimal 5 karakter) untuk penolakan atau permintaan perbaikan.' using errcode = '22023';
  end if;
  if v_cat is not null and char_length(v_cat) > 500 then
    raise exception 'Catatan maksimal 500 karakter.' using errcode = '22023';
  end if;

  select status_pengajuan into v_status
  from public.pengajuan_izin where id = p_pengajuan_id for update;

  if v_status is null then
    raise exception 'Pengajuan tidak ditemukan.' using errcode = 'P0002';
  end if;
  if v_status <> 'MENUNGGU_PEMERIKSAAN' then
    raise exception 'Pengajuan sudah diproses sebelumnya (status: %).', v_status using errcode = '55000';
  end if;

  update public.pengajuan_izin set
    status_pengajuan = v_baru,
    catatan_petugas = v_cat,
    verified_by = v_uid,
    verified_at = now()
  where id = p_pengajuan_id;

  -- Setelah diverifikasi, data otomatis masuk ke antrean satpam.
  if v_baru = 'TERVERIFIKASI' then
    insert into public.pemeriksaan_satpam (pengajuan_id) values (p_pengajuan_id)
    on conflict (pengajuan_id) do nothing;
  end if;

  insert into public.riwayat_pengajuan (pengajuan_id, aksi, dilakukan_oleh, nama_pelaku, catatan)
  values (p_pengajuan_id, v_log, v_uid, v_nama, v_cat);

  return json_build_object('id', p_pengajuan_id, 'status_pengajuan', v_baru);
end;
$$;

-- ---------------------------------------------------------------------
-- 6. FUNGSI SATPAM
-- ---------------------------------------------------------------------
create or replace function public.konfirmasi_pemeriksaan(
  p_pengajuan_id uuid,
  p_catatan      text default null
)
returns json
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid   uuid := auth.uid();
  v_nama  text;
  v_role  text;
  v_cat   text := nullif(trim(coalesce(p_catatan, '')), '');
  v_rows  int;
  v_waktu timestamptz := now();
begin
  select nama, role into v_nama, v_role from public.profiles where id = v_uid;
  if v_role is distinct from 'satpam' then
    raise exception 'Akses ditolak: hanya satpam yang dapat mengonfirmasi pemeriksaan.' using errcode = '42501';
  end if;
  if v_cat is not null and char_length(v_cat) > 500 then
    raise exception 'Catatan maksimal 500 karakter.' using errcode = '22023';
  end if;

  -- Hanya baris BELUM_DIPERIKSA milik pengajuan TERVERIFIKASI yang bisa dikonfirmasi.
  -- Klausa WHERE ini menjamin satu izin tidak dapat dikonfirmasi dua kali.
  update public.pemeriksaan_satpam ps set
    status_pemeriksaan = 'SUDAH_DIPERIKSA',
    satpam_id = v_uid,
    waktu_pemeriksaan = v_waktu,
    catatan_pemeriksaan = v_cat
  from public.pengajuan_izin pi
  where ps.pengajuan_id = p_pengajuan_id
    and pi.id = ps.pengajuan_id
    and pi.status_pengajuan = 'TERVERIFIKASI'
    and ps.status_pemeriksaan = 'BELUM_DIPERIKSA';

  get diagnostics v_rows = row_count;
  if v_rows = 0 then
    raise exception 'Izin tidak ditemukan atau sudah dikonfirmasi sebelumnya.' using errcode = '55000';
  end if;

  insert into public.riwayat_pengajuan (pengajuan_id, aksi, dilakukan_oleh, nama_pelaku, catatan)
  values (p_pengajuan_id, 'DIPERIKSA_SATPAM', v_uid, v_nama, v_cat);

  return json_build_object('pengajuan_id', p_pengajuan_id, 'status_pemeriksaan', 'SUDAH_DIPERIKSA', 'waktu_pemeriksaan', v_waktu);
end;
$$;

-- ---------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------
alter table public.profiles           enable row level security;
alter table public.pengajuan_izin     enable row level security;
alter table public.pemeriksaan_satpam enable row level security;
alter table public.riwayat_pengajuan  enable row level security;

-- profiles: setiap staf boleh melihat profil staf (untuk menampilkan nama pemroses).
drop policy if exists "profiles_select_staf" on public.profiles;
create policy "profiles_select_staf" on public.profiles
  for select to authenticated
  using (public.get_my_role() in ('petugas', 'satpam'));

-- pengajuan_izin: petugas melihat semua; satpam hanya yang TERVERIFIKASI.
drop policy if exists "pengajuan_select_petugas" on public.pengajuan_izin;
create policy "pengajuan_select_petugas" on public.pengajuan_izin
  for select to authenticated
  using (public.get_my_role() = 'petugas');

drop policy if exists "pengajuan_select_satpam" on public.pengajuan_izin;
create policy "pengajuan_select_satpam" on public.pengajuan_izin
  for select to authenticated
  using (public.get_my_role() = 'satpam' and status_pengajuan = 'TERVERIFIKASI');

-- pemeriksaan_satpam: petugas & satpam boleh melihat.
drop policy if exists "pemeriksaan_select_staf" on public.pemeriksaan_satpam;
create policy "pemeriksaan_select_staf" on public.pemeriksaan_satpam
  for select to authenticated
  using (public.get_my_role() in ('petugas', 'satpam'));

-- riwayat_pengajuan: petugas melihat semua; satpam hanya riwayat izin terverifikasi.
drop policy if exists "riwayat_select_petugas" on public.riwayat_pengajuan;
create policy "riwayat_select_petugas" on public.riwayat_pengajuan
  for select to authenticated
  using (public.get_my_role() = 'petugas');

drop policy if exists "riwayat_select_satpam" on public.riwayat_pengajuan;
create policy "riwayat_select_satpam" on public.riwayat_pengajuan
  for select to authenticated
  using (
    public.get_my_role() = 'satpam'
    and exists (select 1 from public.pengajuan_izin p where p.id = pengajuan_id and p.status_pengajuan = 'TERVERIFIKASI')
  );

-- Tidak ada policy INSERT/UPDATE/DELETE: semua perubahan data hanya lewat
-- fungsi SECURITY DEFINER di atas yang memeriksa role. Dengan begitu:
--  * siswa (anon) tidak bisa membaca tabel apa pun,
--  * satpam tidak bisa mengubah/menyetujui/menolak pengajuan,
--  * petugas tidak bisa melakukan konfirmasi pemeriksaan satpam.

-- ---------------------------------------------------------------------
-- 8. HAK AKSES (GRANT)
-- ---------------------------------------------------------------------
revoke all on public.profiles, public.pengajuan_izin, public.pemeriksaan_satpam, public.riwayat_pengajuan from anon;
revoke insert, update, delete, truncate on public.profiles, public.pengajuan_izin, public.pemeriksaan_satpam, public.riwayat_pengajuan from authenticated;
grant select on public.profiles, public.pengajuan_izin, public.pemeriksaan_satpam, public.riwayat_pengajuan to authenticated;

-- Kolom hash kode akses tidak perlu dibaca oleh staf.
revoke select on public.pengajuan_izin from authenticated;
grant select (id, nomor_pengajuan, nama_siswa, kelas, jenis_izin, tanggal_pengajuan, jam_ke, alasan,
              status_pengajuan, catatan_petugas, verified_by, verified_at, created_at, updated_at)
  on public.pengajuan_izin to authenticated;

-- Fungsi: cabut dari PUBLIC lalu beri seperlunya.
revoke execute on function public.get_my_role() from public, anon;
revoke execute on function public._validasi_form_izin(text, text, text, text, text) from public, anon, authenticated;
revoke execute on function public.ajukan_izin(text, text, text, text, text) from public;
revoke execute on function public.cek_status_pengajuan(text, text) from public;
revoke execute on function public.perbaiki_pengajuan(text, text, text, text, text, text, text) from public;
revoke execute on function public.proses_pengajuan(uuid, text, text) from public, anon;
revoke execute on function public.konfirmasi_pemeriksaan(uuid, text) from public, anon;

grant execute on function public.get_my_role() to authenticated;
grant execute on function public.ajukan_izin(text, text, text, text, text) to anon, authenticated;
grant execute on function public.cek_status_pengajuan(text, text) to anon, authenticated;
grant execute on function public.perbaiki_pengajuan(text, text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.proses_pengajuan(uuid, text, text) to authenticated;
grant execute on function public.konfirmasi_pemeriksaan(uuid, text) to authenticated;
