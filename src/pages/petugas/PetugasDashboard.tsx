import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Clock, XCircle, ArrowRight } from 'lucide-react';
import { EmptyState, ErrorState, PageHeader, PageLoader, StatCard } from '../../components/ui';
import { JenisBadge, StatusPengajuanBadge } from '../../components/Badges';
import { useAuth } from '../../context/AuthContext';
import { useAsync } from '../../hooks/useAsync';
import { pengajuanService } from '../../services/pengajuanService';
import { formatTanggalPendek, hariIniISO, salam } from '../../lib/format';

export default function PetugasDashboard() {
  const { profile } = useAuth();
  const { data, loading, error, reload } = useAsync(async () => {
    const [stat, terbaru] = await Promise.all([pengajuanService.statistik(hariIniISO()), pengajuanService.terbaru(6)]);
    return { stat, terbaru };
  }, []);

  return (
    <>
      <PageHeader title={`${salam()}, ${profile?.nama ?? ''}`} description="Ringkasan pengajuan izin siswa." />
      {loading && !data ? <PageLoader /> : error ? <div className="card"><ErrorState message={error} onRetry={reload} /></div> : data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total Pengajuan" value={data.stat.total} icon={<ClipboardList className="h-5 w-5" />} hint={`${data.stat.hariIni} pengajuan hari ini`} />
            <StatCard label="Menunggu Pemeriksaan" value={data.stat.menunggu} icon={<Clock className="h-5 w-5" />} hint={data.stat.perbaikan ? `${data.stat.perbaikan} perlu perbaikan` : undefined} />
            <StatCard label="Terverifikasi" value={data.stat.terverifikasi} icon={<CheckCircle2 className="h-5 w-5" />} />
            <StatCard label="Ditolak" value={data.stat.ditolak} icon={<XCircle className="h-5 w-5" />} />
          </div>

          <div className="card mt-6 overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-bold text-navy">Pengajuan Terbaru</h2>
              <Link to="/petugas/pengajuan" className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:underline">Lihat semua <ArrowRight className="h-4 w-4" /></Link>
            </div>
            {data.terbaru.length === 0 ? <EmptyState title="Belum ada pengajuan" text="Pengajuan siswa akan tampil di sini." /> : (
              <ul className="divide-y divide-line">
                {data.terbaru.map((p) => (
                  <li key={p.id}>
                    <Link to={`/petugas/pengajuan/${p.id}`} className="flex flex-col gap-2 px-5 py-3.5 transition-colors hover:bg-soft-light/50 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-ink">{p.nama_siswa} <span className="font-normal text-ink-muted">· {p.kelas}</span></p>
                        <p className="mt-0.5 text-xs text-ink-muted">{p.nomor_pengajuan} · {formatTanggalPendek(p.tanggal_pengajuan)}</p>
                      </div>
                      <div className="flex items-center gap-2"><JenisBadge jenis={p.jenis_izin} /><StatusPengajuanBadge status={p.status_pengajuan} /></div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </>
  );
}
