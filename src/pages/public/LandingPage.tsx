import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardCheck, DoorOpen, FileText, LogIn, QrCode, ScanLine, ShieldCheck, Trophy, UserCheck } from 'lucide-react';
import { Logo } from '../../components/Logo';
import { APP_NAME, JENIS_IZIN, SCHOOL_NAME } from '../../lib/constants';

const LAYANAN = [
  { key: 'IZIN_MASUK', icon: <LogIn className="h-6 w-6" /> },
  { key: 'IZIN_KELUAR', icon: <DoorOpen className="h-6 w-6" /> },
  { key: 'DISPENSASI', icon: <Trophy className="h-6 w-6" /> },
] as const;

const LANGKAH = [
  { icon: <ScanLine />, judul: 'Pindai QR Code', teks: 'Siswa memindai QR Code yang disediakan petugas piket.' },
  { icon: <FileText />, judul: 'Isi Formulir', teks: 'Pilih jenis izin, isi data diri, jam ke, dan alasan.' },
  { icon: <ClipboardCheck />, judul: 'Verifikasi Petugas', teks: 'Petugas piket memeriksa dan memverifikasi pengajuan.' },
  { icon: <ShieldCheck />, judul: 'Pemeriksaan Satpam', teks: 'Satpam memeriksa izin yang sudah terverifikasi.' },
];

export default function LandingPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-white">
        <div className="absolute inset-x-0 top-0 -z-0 h-full bg-gradient-to-b from-soft-light to-white" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-20">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-navy-600 ring-1 ring-soft">
              <UserCheck className="h-3.5 w-3.5" /> Sistem Informasi Piket
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-navy sm:text-5xl">
              {APP_NAME}<span className="block text-2xl font-bold text-navy-600 sm:text-3xl">{SCHOOL_NAME}</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-muted">
              Catat dan kelola izin masuk, izin keluar, dan dispensasi siswa secara tertib, cepat, dan terdokumentasi. Siswa cukup memindai QR Code tanpa perlu membuat akun.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/ajukan" className="btn-primary !px-6 !py-3">Ajukan Izin <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/login" className="btn-outline !px-6 !py-3">Login Petugas</Link>
            </div>
            <p className="mt-4 text-xs text-ink-muted">Sudah mengajukan? <Link to="/status" className="font-semibold text-navy underline-offset-2 hover:underline">Cek status pengajuan</Link></p>
          </div>
          <div className="flex justify-center md:justify-end">
            <div className="relative animate-fade-in">
              <div className="absolute -inset-6 rounded-full bg-soft/40 blur-2xl" aria-hidden />
              <div className="card relative flex flex-col items-center p-8 shadow-lift">
                <Logo className="h-44 w-44 sm:h-52 sm:w-52" />
                <p className="mt-4 text-lg font-extrabold text-navy">{SCHOOL_NAME}</p>
                <p className="text-xs text-ink-muted">Taqwa · Cerdas · Terampil</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">Layanan Izin</h2>
          <p className="mt-2 text-sm text-ink-muted">Tiga jenis layanan izin yang dapat diajukan siswa.</p>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {LAYANAN.map((l) => (
            <Link to="/ajukan" key={l.key} className="card group p-6 transition-all hover:-translate-y-1 hover:shadow-lift">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-soft-light text-navy transition-colors group-hover:bg-navy group-hover:text-white">{l.icon}</div>
              <h3 className="mt-4 text-lg font-bold text-navy">{JENIS_IZIN[l.key].label}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{JENIS_IZIN[l.key].deskripsi}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">Cara Menggunakan</h2>
            <p className="mt-2 text-sm text-ink-muted">Alur sederhana dari pengajuan hingga pemeriksaan di gerbang.</p>
          </div>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {LANGKAH.map((s, i) => (
              <li key={s.judul} className="relative rounded-xl2 border border-line bg-page p-6">
                <span className="absolute right-5 top-4 text-4xl font-extrabold text-soft/70">{i + 1}</span>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white [&>svg]:h-5 [&>svg]:w-5">{s.icon}</div>
                <h3 className="mt-4 font-bold text-navy">{s.judul}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{s.teks}</p>
              </li>
            ))}
          </ol>
          <div className="mx-auto mt-10 flex max-w-xl items-center gap-4 rounded-xl2 bg-soft-light p-5">
            <QrCode className="h-10 w-10 shrink-0 text-navy" />
            <p className="text-sm text-navy">Belum punya QR Code? Minta kepada <strong>petugas piket</strong> di sekolah, atau buka tombol <strong>Ajukan Izin</strong> di atas.</p>
          </div>
        </div>
      </section>
    </>
  );
}
