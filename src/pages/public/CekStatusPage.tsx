import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, PencilLine, MessageSquareWarning } from 'lucide-react';
import { Field, InfoRow, Spinner, TextInput } from '../../components/ui';
import { JenisBadge, StatusPemeriksaanBadge, StatusPengajuanBadge } from '../../components/Badges';
import { FormIzin } from '../../components/FormIzin';
import { useToast } from '../../context/ToastContext';
import { publicService } from '../../services/publicService';
import { pesanError } from '../../lib/errors';
import { formatTanggal, formatWaktu } from '../../lib/format';
import type { FormIzinInput, StatusPublik } from '../../types';

export default function CekStatusPage() {
  const [params] = useSearchParams();
  const toast = useToast();
  const [nomor, setNomor] = useState(params.get('nomor') ?? '');
  const [kode, setKode] = useState('');
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState<StatusPublik | null>(null);
  const [error, setError] = useState('');
  const [edit, setEdit] = useState(false);

  const cari = async (e?: FormEvent) => {
    e?.preventDefault();
    setError('');
    if (!nomor.trim() || !kode.trim()) { setError('Nomor pengajuan dan kode akses wajib diisi.'); return; }
    setBusy(true);
    try { setData(await publicService.cekStatus(nomor, kode)); setEdit(false); }
    catch (err) { setData(null); setError(pesanError(err)); }
    finally { setBusy(false); }
  };

  const perbaiki = async (f: FormIzinInput) => {
    setBusy(true);
    try {
      await publicService.perbaiki(nomor, kode, f);
      toast.success('Data berhasil diperbaiki dan dikirim ulang ke petugas.');
      await cari();
    } catch (err) { toast.error(pesanError(err)); }
    finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">Cek Status Pengajuan</h1>
        <p className="mt-2 text-sm text-ink-muted">Masukkan nomor pengajuan dan kode akses yang Anda terima saat mengajukan izin.</p>
      </div>

      <form onSubmit={cari} className="card grid gap-4 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-6">
        <Field label="Nomor Pengajuan" htmlFor="nomor"><TextInput id="nomor" value={nomor} onChange={(e) => setNomor(e.target.value)} placeholder="IZN-20260101-0001" /></Field>
        <Field label="Kode Akses" htmlFor="kode"><TextInput id="kode" value={kode} onChange={(e) => setKode(e.target.value.toUpperCase())} placeholder="8 karakter" maxLength={8} className="font-mono tracking-widest" autoComplete="off" /></Field>
        <button className="btn-primary" disabled={busy}>{busy ? <Spinner className="h-4 w-4" /> : <Search className="h-4 w-4" />}Cek</button>
      </form>
      {error && <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {data && !edit && (
        <div className="card mt-6 animate-fade-up p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Nomor Pengajuan</p>
              <p className="text-xl font-extrabold text-navy">{data.nomor_pengajuan}</p>
            </div>
            <StatusPengajuanBadge status={data.status_pengajuan} />
          </div>
          <dl className="mt-4 divide-y divide-line">
            <InfoRow label="Nama">{data.nama_siswa}</InfoRow>
            <InfoRow label="Kelas">{data.kelas}</InfoRow>
            <InfoRow label="Jenis izin"><JenisBadge jenis={data.jenis_izin} /></InfoRow>
            <InfoRow label="Tanggal">{formatTanggal(data.tanggal_pengajuan)}</InfoRow>
            <InfoRow label="Jam ke">{data.jam_ke}</InfoRow>
            <InfoRow label="Alasan">{data.alasan}</InfoRow>
            {data.status_pengajuan === 'TERVERIFIKASI' && (
              <InfoRow label="Pemeriksaan satpam">
                {data.status_pemeriksaan && <StatusPemeriksaanBadge status={data.status_pemeriksaan} />}
                {data.waktu_pemeriksaan && <span className="mt-1 block text-xs font-normal text-ink-muted">{formatWaktu(data.waktu_pemeriksaan)}</span>}
              </InfoRow>
            )}
          </dl>
          {data.catatan_petugas && (
            <div className="mt-4 flex items-start gap-3 rounded-xl bg-soft-light p-4">
              <MessageSquareWarning className="mt-0.5 h-5 w-5 shrink-0 text-navy" />
              <div><p className="text-sm font-semibold text-navy">Catatan petugas</p><p className="mt-0.5 text-sm text-ink">{data.catatan_petugas}</p></div>
            </div>
          )}
          {data.status_pengajuan === 'PERLU_PERBAIKAN' && (
            <button className="btn-primary mt-5" onClick={() => setEdit(true)}><PencilLine className="h-4 w-4" />Perbaiki Data</button>
          )}
        </div>
      )}

      {data && edit && (
        <div className="card mt-6 animate-fade-up p-5 sm:p-8">
          <h2 className="mb-5 text-lg font-bold text-navy">Perbaiki Data Pengajuan</h2>
          <FormIzin busy={busy} submitLabel="Kirim Perbaikan" tanggal={data.tanggal_pengajuan} onSubmit={perbaiki}
            initial={{ nama_siswa: data.nama_siswa, kelas: data.kelas, jenis_izin: data.jenis_izin, jam_ke: data.jam_ke, alasan: data.alasan }} />
          <button className="btn-outline mt-3 w-full sm:w-auto" onClick={() => setEdit(false)}>Batal</button>
        </div>
      )}

      <p className="mt-8 text-center text-sm text-ink-muted"><Link to="/" className="font-semibold text-navy hover:underline">← Kembali ke beranda</Link></p>
    </div>
  );
}
