import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import { ConfirmDialog, EmptyState, ErrorState, InfoRow, PageLoader } from '../../components/ui';
import { JenisBadge, StatusPemeriksaanBadge } from '../../components/Badges';
import { RiwayatTimeline } from '../../components/RiwayatTimeline';
import { useToast } from '../../context/ToastContext';
import { useAsync } from '../../hooks/useAsync';
import { pemeriksaanService } from '../../services/pemeriksaanService';
import { pengajuanService } from '../../services/pengajuanService';
import { pesanError } from '../../lib/errors';
import { formatTanggal, formatWaktu } from '../../lib/format';

export default function DetailIzinSatpamPage() {
  const { id = '' } = useParams();
  const toast = useToast();
  const [dialog, setDialog] = useState(false);
  const [busy, setBusy] = useState(false);

  const { data, loading, error, reload } = useAsync(async () => {
    const [d, r] = await Promise.all([pemeriksaanService.getByPengajuanId(id), pengajuanService.riwayatPengajuan(id)]);
    return { d, r };
  }, [id]);

  const konfirmasi = async (catatan: string) => {
    setBusy(true);
    try {
      await pemeriksaanService.konfirmasi(id, catatan);
      toast.success('Pemeriksaan berhasil dikonfirmasi.');
    } catch (e) {
      toast.error(pesanError(e));
    } finally {
      setBusy(false);
      setDialog(false);
      await reload();
    }
  };

  const back = <Link to="/satpam/izin" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:underline"><ArrowLeft className="h-4 w-4" />Kembali ke daftar izin</Link>;

  if (loading && !data) return <PageLoader />;
  if (error) return <>{back}<div className="card"><ErrorState message={error} onRetry={reload} /></div></>;
  if (!data?.d) return <>{back}<div className="card"><EmptyState title="Izin tidak ditemukan" text="Izin belum diverifikasi petugas atau tidak tersedia." /></div></>;

  const { d } = data;
  const p = d.pengajuan;
  const sudah = d.status_pemeriksaan === 'SUDAH_DIPERIKSA';

  return (
    <>
      {back}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card animate-fade-up p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Nomor Pengajuan</p>
                <h1 className="text-xl font-extrabold text-navy sm:text-2xl">{p.nomor_pengajuan}</h1>
              </div>
              <StatusPemeriksaanBadge status={d.status_pemeriksaan} />
            </div>
            <dl className="mt-4 divide-y divide-line">
              <InfoRow label="Nama siswa">{p.nama_siswa}</InfoRow>
              <InfoRow label="Kelas">{p.kelas}</InfoRow>
              <InfoRow label="Jenis izin"><JenisBadge jenis={p.jenis_izin} /></InfoRow>
              <InfoRow label="Tanggal">{formatTanggal(p.tanggal_pengajuan)}</InfoRow>
              <InfoRow label="Jam ke">{p.jam_ke}</InfoRow>
              <InfoRow label="Alasan / keterangan"><span className="whitespace-pre-wrap font-medium">{p.alasan}</span></InfoRow>
              <InfoRow label="Diverifikasi oleh">{p.petugas?.nama ?? '-'} <span className="font-normal text-ink-muted">· {formatWaktu(p.verified_at)}</span></InfoRow>
              {p.catatan_petugas && <InfoRow label="Catatan petugas">{p.catatan_petugas}</InfoRow>}
              {sudah && <InfoRow label="Diperiksa oleh">{d.satpam?.nama ?? '-'} <span className="font-normal text-ink-muted">· {formatWaktu(d.waktu_pemeriksaan)}</span></InfoRow>}
              {sudah && d.catatan_pemeriksaan && <InfoRow label="Catatan pemeriksaan">{d.catatan_pemeriksaan}</InfoRow>}
            </dl>
          </div>

          {sudah ? (
            <div className="flex items-center gap-3 rounded-xl2 border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-900">
              <CheckCircle2 className="h-5 w-5 shrink-0" /> Izin ini sudah diperiksa dan tidak dapat dikonfirmasi ulang.
            </div>
          ) : (
            <div className="card p-5 sm:p-6">
              <h2 className="font-bold text-navy">Konfirmasi Pemeriksaan</h2>
              <p className="mt-1 text-sm text-ink-muted">Setelah memeriksa izin siswa, konfirmasi di sini. Nama akun dan waktu Anda akan tercatat. Konfirmasi hanya dapat dilakukan satu kali.</p>
              <button className="btn-primary mt-4" onClick={() => setDialog(true)}><ShieldCheck className="h-4 w-4" />KONFIRMASI PEMERIKSAAN</button>
            </div>
          )}
        </div>

        <div className="card h-fit p-5 sm:p-6">
          <h2 className="mb-4 font-bold text-navy">Riwayat</h2>
          <RiwayatTimeline items={data.r} />
        </div>
      </div>

      <ConfirmDialog open={dialog} title="Konfirmasi pemeriksaan?" description={`Izin ${p.nama_siswa} (${p.kelas}) akan ditandai SUDAH DIPERIKSA.`} confirmLabel="Ya, Konfirmasi"
        noteLabel="Catatan pemeriksaan" notePlaceholder="Misalnya: siswa keluar gerbang pukul 10.15" busy={busy} onClose={() => setDialog(false)} onConfirm={konfirmasi} />
    </>
  );
}
