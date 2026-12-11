import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Copy, KeyRound } from 'lucide-react';
import { FormIzin } from '../../components/FormIzin';
import { StatusPengajuanBadge } from '../../components/Badges';
import { InfoRow } from '../../components/ui';
import { useToast } from '../../context/ToastContext';
import { publicService } from '../../services/publicService';
import { pesanError } from '../../lib/errors';
import { formatTanggal } from '../../lib/format';
import { JENIS_IZIN } from '../../lib/constants';
import type { FormIzinInput, HasilPengajuan } from '../../types';

export default function AjukanIzinPage() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [hasil, setHasil] = useState<{ h: HasilPengajuan; f: FormIzinInput } | null>(null);

  const kirim = async (f: FormIzinInput) => {
    setBusy(true);
    try {
      const h = await publicService.ajukanIzin(f);
      setHasil({ h, f });
      toast.success('Pengajuan berhasil dikirim.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      toast.error(pesanError(e));
    } finally { setBusy(false); }
  };

  const salin = async (t: string) => {
    try { await navigator.clipboard.writeText(t); toast.success('Disalin.'); } catch { toast.error('Tidak dapat menyalin.'); }
  };

  if (hasil) {
    const { h, f } = hasil;
    return (
      <div className="mx-auto max-w-xl px-4 py-10 sm:py-14">
        <div className="card animate-fade-up p-6 text-center sm:p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 className="h-9 w-9" /></div>
          <h1 className="mt-4 text-2xl font-extrabold text-navy">Pengajuan Terkirim</h1>
          <p className="mt-1 text-sm text-ink-muted">Simpan nomor pengajuan Anda.</p>

          <div className="mt-6 rounded-xl2 bg-soft-light p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-navy-600">Nomor Pengajuan</p>
            <div className="mt-1 flex items-center justify-center gap-2">
              <p className="text-2xl font-extrabold tracking-tight text-navy">{h.nomor_pengajuan}</p>
              <button onClick={() => salin(h.nomor_pengajuan)} className="rounded-lg p-1.5 text-navy hover:bg-white" aria-label="Salin nomor"><Copy className="h-4 w-4" /></button>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <p className="text-sm text-amber-900">Pengajuan Anda sedang <strong>menunggu pemeriksaan petugas piket</strong>. Mohon tunggu konfirmasi dari petugas.</p>
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-xl border border-line p-4 text-left">
            <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-navy" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-ink">Kode akses: <span className="font-mono tracking-widest text-navy">{h.kode_akses}</span></p>
              <p className="mt-0.5 text-xs text-ink-muted">Dipakai bersama nomor pengajuan untuk mengecek status atau memperbaiki data. Kode ini hanya ditampilkan sekali.</p>
            </div>
            <button onClick={() => salin(h.kode_akses)} className="rounded-lg p-1.5 text-navy hover:bg-soft-light" aria-label="Salin kode"><Copy className="h-4 w-4" /></button>
          </div>

          <dl className="mt-5 divide-y divide-line text-left">
            <InfoRow label="Nama">{f.nama_siswa}</InfoRow>
            <InfoRow label="Kelas">{f.kelas.toUpperCase()}</InfoRow>
            <InfoRow label="Jenis izin">{f.jenis_izin && JENIS_IZIN[f.jenis_izin].label}</InfoRow>
            <InfoRow label="Tanggal">{formatTanggal(h.tanggal_pengajuan)}</InfoRow>
            <InfoRow label="Status"><StatusPengajuanBadge status={h.status_pengajuan} /></InfoRow>
          </dl>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link to={`/status?nomor=${encodeURIComponent(h.nomor_pengajuan)}`} className="btn-primary">Cek Status</Link>
            <Link to="/" className="btn-outline">Kembali ke Beranda</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">Formulir Pengajuan Izin</h1>
        <p className="mt-2 text-sm text-ink-muted">Isi data dengan benar. Tidak perlu login atau membuat akun.</p>
      </div>
      <div className="card animate-fade-up p-5 sm:p-8">
        <FormIzin busy={busy} onSubmit={kirim} />
      </div>
    </div>
  );
}
