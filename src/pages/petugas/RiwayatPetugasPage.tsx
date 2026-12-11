import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, PageHeader, PageLoader, Pagination, SearchBox, SelectInput } from '../../components/ui';
import { JenisBadge } from '../../components/Badges';
import { useAsync } from '../../hooks/useAsync';
import { useDebounce } from '../../hooks/useDebounce';
import { pengajuanService } from '../../services/pengajuanService';
import { AKSI_RIWAYAT, PAGE_SIZE } from '../../lib/constants';
import { formatWaktu } from '../../lib/format';
import type { AksiRiwayat } from '../../types';

export default function RiwayatPetugasPage() {
  const [search, setSearch] = useState('');
  const [aksi, setAksi] = useState<AksiRiwayat | ''>('');
  const [page, setPage] = useState(1);
  const q = useDebounce(search);
  useEffect(() => { setPage(1); }, [q, aksi]);

  const { data, loading, error, reload } = useAsync(() => pengajuanService.riwayatSemua({ search: q, aksi, page }), [q, aksi, page]);

  return (
    <>
      <PageHeader title="Riwayat Pengajuan" description="Jejak seluruh tindakan terhadap pengajuan izin, termasuk pemeriksaan satpam." />
      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center">
          <SearchBox value={search} onChange={setSearch} placeholder="Cari nama, kelas, nomor…" />
          <SelectInput value={aksi} onChange={(e) => setAksi(e.target.value as AksiRiwayat | '')} aria-label="Filter tindakan" className="sm:ml-auto sm:max-w-[230px]">
            <option value="">Semua tindakan</option>
            {(Object.keys(AKSI_RIWAYAT) as AksiRiwayat[]).map((a) => <option key={a} value={a}>{AKSI_RIWAYAT[a]}</option>)}
          </SelectInput>
        </div>
        {loading && !data ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : !data || data.data.length === 0 ? <EmptyState title="Belum ada riwayat" /> : (
          <div className={loading ? 'opacity-60' : ''}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                <thead className="bg-page"><tr><th className="th">Waktu</th><th className="th">Pengajuan</th><th className="th">Siswa</th><th className="th">Tindakan</th><th className="th">Oleh</th><th className="th">Catatan</th></tr></thead>
                <tbody className="divide-y divide-line">
                  {data.data.map((r) => (
                    <tr key={r.id} className="hover:bg-soft-light/50">
                      <td className="td whitespace-nowrap text-ink-muted">{formatWaktu(r.created_at)}</td>
                      <td className="td whitespace-nowrap">{r.pengajuan && <Link to={`/petugas/pengajuan/${r.pengajuan.id}`} className="font-mono text-xs font-semibold text-navy hover:underline">{r.pengajuan.nomor_pengajuan}</Link>}</td>
                      <td className="td">{r.pengajuan && <><p className="font-semibold">{r.pengajuan.nama_siswa}</p><div className="mt-1 flex items-center gap-2 text-xs text-ink-muted">{r.pengajuan.kelas} <JenisBadge jenis={r.pengajuan.jenis_izin} /></div></>}</td>
                      <td className="td whitespace-nowrap font-semibold">{AKSI_RIWAYAT[r.aksi]}</td>
                      <td className="td whitespace-nowrap">{r.nama_pelaku}</td>
                      <td className="td max-w-xs text-ink-muted">{r.catatan ?? '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} pageSize={PAGE_SIZE} total={data.count} onChange={setPage} />
          </div>
        )}
      </div>
    </>
  );
}
