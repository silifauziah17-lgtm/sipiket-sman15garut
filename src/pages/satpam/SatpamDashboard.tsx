import { Link } from 'react-router-dom';
import { ArrowRight, CheckCheck, Hourglass, ShieldCheck } from 'lucide-react';
import { EmptyState, ErrorState, PageHeader, PageLoader, StatCard } from '../../components/ui';
import { JenisBadge } from '../../components/Badges';
import { useAuth } from '../../context/AuthContext';
import { useAsync } from '../../hooks/useAsync';
import { pemeriksaanService } from '../../services/pemeriksaanService';
import { formatTanggalPendek, hariIniISO, salam } from '../../lib/format';

export default function SatpamDashboard() {
  const { profile } = useAuth();
  const { data, loading, error, reload } = useAsync(async () => {
    const [stat, antrean] = await Promise.all([
      pemeriksaanService.statistik(hariIniISO()),
      pemeriksaanService.list({ status: 'BELUM_DIPERIKSA', pageSize: 6 }),
    ]);
    return { stat, antrean: antrean.data };
  }, []);

  return (
    <>
      <PageHeader title={`${salam()}, ${profile?.nama ?? ''}`} description="Ringkasan izin siswa yang perlu diperiksa." />
      {loading && !data ? <PageLoader /> : error ? <div className="card"><ErrorState message={error} onRetry={reload} /></div> : data && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Total Izin Terverifikasi" value={data.stat.total} icon={<ShieldCheck className="h-5 w-5" />} hint={`${data.stat.hariIni} izin hari ini`} />
            <StatCard label="Belum Diperiksa" value={data.stat.belum} icon={<Hourglass className="h-5 w-5" />} />
            <StatCard label="Sudah Diperiksa" value={data.stat.sudah} icon={<CheckCheck className="h-5 w-5" />} />
          </div>

          <div className="card mt-6 overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-bold text-navy">Antrean Belum Diperiksa</h2>
              <Link to="/satpam/izin" className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:underline">Lihat semua <ArrowRight className="h-4 w-4" /></Link>
            </div>
            {data.antrean.length === 0 ? <EmptyState title="Tidak ada antrean" text="Semua izin terverifikasi sudah diperiksa." /> : (
              <ul className="divide-y divide-line">
                {data.antrean.map((r) => (
                  <li key={r.id}>
                    <Link to={`/satpam/izin/${r.pengajuan_id}`} className="flex flex-col gap-2 px-5 py-3.5 transition-colors hover:bg-soft-light/50 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{r.pengajuan.nama_siswa} <span className="font-normal text-ink-muted">· {r.pengajuan.kelas}</span></p>
                        <p className="mt-0.5 text-xs text-ink-muted">{r.pengajuan.nomor_pengajuan} · Jam ke-{r.pengajuan.jam_ke} · {formatTanggalPendek(r.pengajuan.tanggal_pengajuan)}</p>
                      </div>
                      <JenisBadge jenis={r.pengajuan.jenis_izin} />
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
