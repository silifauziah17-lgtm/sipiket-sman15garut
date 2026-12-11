import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, MessageSquareWarning, XCircle } from 'lucide-react';
import { ConfirmDialog, EmptyState, ErrorState, InfoRow, PageLoader } from '../../components/ui';
import { JenisBadge, StatusPemeriksaanBadge, StatusPengajuanBadge } from '../../components/Badges';
import { RiwayatTimeline } from '../../components/RiwayatTimeline';
import { useToast } from '../../context/ToastContext';
import { useAsync } from '../../hooks/useAsync';
import { pengajuanService } from '../../services/pengajuanService';
import { pesanError } from '../../lib/errors';
import { formatTanggal, formatWaktu } from '../../lib/format';

type Aksi = 'VERIFIKASI' | 'TOLAK' | 'MINTA_PERBAIKAN';

const DIALOG: Record<Aksi, { title: string; description: string; confirm: string; tone: 'primary' | 'danger'; required: boolean; note: string; success: string }> = {
  VERIFIKASI: { title: 'Verifikasi pengajuan?', description: 'Data akan diteruskan ke dashboard satpam untuk diperiksa.', confirm: 'Ya, Verifikasi', tone: 'primary', required: false, note: 'Catatan', success: 'Pengajuan berhasil diverifikasi dan diteruskan ke satpam.' },
  TOLAK: { title: 'Tolak pengajuan?', description: 'Pengajuan ditolak dan tidak diteruskan ke satpam.', confirm: 'Ya, Tolak', tone: 'danger', required: true, note: 'Alasan penolakan', success: 'Pengajuan telah ditolak.' },
  MINTA_PERBAIKAN: { title: 'Minta perbaikan data', description: 'Siswa akan diminta memperbaiki data sesuai catatan Anda.', confirm: 'Kirim Permintaan', tone: 'primary', required: true, note: 'Catatan perbaikan', success: 'Permintaan perbaikan telah dicatat.' },
};

export default function DetailPengajuanPage() {
  const { id = '' } = useParams();
  const toast = useToast();
  const [aksi, setAksi] = useState<Aksi | null>(null);
  const [busy, setBusy] = useState(false);

  const { data, loading, error, reload } = useAsync(async () => {
    const [p, r] = await Promise.all([pengajuanService.getById(id), pengajuanService.riwayatPengajuan(id)]);
    return { p, r };
  }, [id]);

  const proses = async (catatan: string) => {
    if (!aksi) return;
    setBusy(true);
    try {
      await pengajuanService.proses(id, aksi, catatan);
      toast.success(DIALOG[aksi].success);
      setAksi(null);
      await reload();
    } catch (e) {
      toast.error(pesanError(e));
      setAksi(null);
      await reload();
    } finally { setBusy(false); }
  };

  const back = <Link to="/petugas/pengajuan" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:underline"><ArrowLeft className="h-4 w-4" />Kembali ke data pengajuan</Link>;

  if (loading && !data) return <PageLoader />;
  if (error) return <>{back}<div className="card"><ErrorState message={error} onRetry={reload} /></div></>;
  if (!data?.p) return <>{back}<div className="card"><EmptyState title="Pengajuan tidak ditemukan" /></div></>;

  const p = data.p;
  const bisaDiproses = p.status_pengajuan === 'MENUNGGU_PEMERIKSAAN';
  const d = aksi ? DIALOG[aksi] : null;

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
              <StatusPengajuanBadge status={p.status_pengajuan} />
            </div>
            <dl className="mt-4 divide-y divide-line">
              <InfoRow label="Nama siswa">{p.nama_siswa}</InfoRow>
              <InfoRow label="Kelas">{p.kelas}</InfoRow>
              <InfoRow label="Jenis izin"><JenisBadge jenis={p.jenis_izin} /></InfoRow>
              <InfoRow label="Tanggal pengajuan">{formatTanggal(p.tanggal_pengajuan)}</InfoRow>
              <InfoRow label="Jam ke">{p.jam_ke}</InfoRow>
              <InfoRow label="Alasan / keterangan"><span className="whitespace-pre-wrap font-medium">{p.alasan}</span></InfoRow>
              <InfoRow label="Dikirim pada">{formatWaktu(p.created_at)}</InfoRow>
              {p.verified_by && <InfoRow label="Diproses oleh">{p.petugas?.nama ?? '-'} <span className="font-normal text-ink-muted">· {formatWaktu(p.verified_at)}</span></InfoRow>}
              {p.catatan_petugas && <InfoRow label="Catatan petugas">{p.catatan_petugas}</InfoRow>}
              {p.pemeriksaan && (
                <InfoRow label="Pemeriksaan satpam">
                  <StatusPemeriksaanBadge status={p.pemeriksaan.status_pemeriksaan} />
                  {p.pemeriksaan.waktu_pemeriksaan && <span className="mt-1 block text-xs font-normal text-ink-muted">{p.pemeriksaan.satpam?.nama} · {formatWaktu(p.pemeriksaan.waktu_pemeriksaan)}</span>}
                </InfoRow>
              )}
            </dl>
          </div>

          {bisaDiproses ? (
            <div className="card p-5 sm:p-6">
              <h2 className="font-bold text-navy">Tindakan Petugas</h2>
              <p className="mt-1 text-sm text-ink-muted">Periksa kebenaran data di atas, lalu ambil tindakan. Identitas dan waktu Anda akan tercatat.</p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <button className="btn-primary" onClick={() => setAksi('VERIFIKASI')}><BadgeCheck className="h-4 w-4" />Verifikasi</button>
                <button className="btn-outline" onClick={() => setAksi('MINTA_PERBAIKAN')}><MessageSquareWarning className="h-4 w-4" />Minta Perbaikan</button>
                <button className="btn-danger" onClick={() => setAksi('TOLAK')}><XCircle className="h-4 w-4" />Tolak</button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl2 border border-line bg-soft-light px-5 py-4 text-sm text-navy">
              {p.status_pengajuan === 'PERLU_PERBAIKAN' ? 'Menunggu siswa memperbaiki data. Pengajuan akan kembali ke daftar menunggu setelah diperbaiki.' : 'Pengajuan ini sudah diproses dan tidak dapat diubah lagi.'}
            </div>
          )}
        </div>

        <div className="card h-fit p-5 sm:p-6">
          <h2 className="mb-4 font-bold text-navy">Riwayat Pengajuan</h2>
          <RiwayatTimeline items={data.r} />
        </div>
      </div>

      <ConfirmDialog open={!!aksi} title={d?.title ?? ''} description={d?.description} confirmLabel={d?.confirm ?? ''} tone={d?.tone}
        noteLabel={d?.note} noteRequired={d?.required} notePlaceholder="Tulis catatan…" busy={busy} onClose={() => setAksi(null)} onConfirm={proses} />
    </>
  );
}
