import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { EmptyState, ErrorState, PageLoader, Pagination, SearchBox, SelectInput } from './ui';
import { JenisBadge, StatusPemeriksaanBadge, StatusPengajuanBadge } from './Badges';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { pengajuanService } from '../services/pengajuanService';
import { JENIS_IZIN_OPTIONS, PAGE_SIZE, STATUS_PENGAJUAN } from '../lib/constants';
import { formatTanggalPendek } from '../lib/format';
import type { JenisIzin, StatusPengajuan } from '../types';

interface Props {
  /** Jika diisi, daftar hanya menampilkan status ini dan filter status disembunyikan. */
  fixedStatus?: StatusPengajuan;
  showPemeriksaan?: boolean;
}

/** Tabel pengajuan dengan pencarian, filter, pagination (dipakai petugas). */
export function PengajuanListView({ fixedStatus, showPemeriksaan }: Props) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusPengajuan | ''>('');
  const [jenis, setJenis] = useState<JenisIzin | ''>('');
  const [tanggal, setTanggal] = useState('');
  const [page, setPage] = useState(1);
  const q = useDebounce(search);

  useEffect(() => { setPage(1); }, [q, status, jenis, tanggal]);

  const { data, loading, error, reload } = useAsync(
    () => pengajuanService.list({ search: q, status: fixedStatus ?? status, jenis, tanggal, page }),
    [q, status, jenis, tanggal, page, fixedStatus],
  );

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center">
        <SearchBox value={search} onChange={setSearch} placeholder="Cari nama, kelas, nomor…" />
        <div className="flex flex-1 flex-col gap-3 sm:flex-row lg:justify-end">
          {!fixedStatus && (
            <SelectInput value={status} onChange={(e) => setStatus(e.target.value as StatusPengajuan | '')} aria-label="Filter status" className="sm:max-w-[210px]">
              <option value="">Semua status</option>
              {(Object.keys(STATUS_PENGAJUAN) as StatusPengajuan[]).map((s) => <option key={s} value={s}>{STATUS_PENGAJUAN[s].label}</option>)}
            </SelectInput>
          )}
          <SelectInput value={jenis} onChange={(e) => setJenis(e.target.value as JenisIzin | '')} aria-label="Filter jenis izin" className="sm:max-w-[180px]">
            <option value="">Semua jenis izin</option>
            {JENIS_IZIN_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </SelectInput>
          <input type="date" className="input sm:max-w-[170px]" value={tanggal} onChange={(e) => setTanggal(e.target.value)} aria-label="Filter tanggal" />
        </div>
      </div>

      {loading && !data ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : !data || data.data.length === 0 ? (
        <EmptyState title="Belum ada data" text="Tidak ada pengajuan yang sesuai dengan pencarian atau filter." />
      ) : (
        <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead className="bg-page">
                <tr>
                  <th className="th">Nomor</th><th className="th">Nama Siswa</th><th className="th">Kelas</th><th className="th">Jenis Izin</th>
                  <th className="th">Tanggal</th><th className="th">Status</th>{showPemeriksaan && <th className="th">Pemeriksaan</th>}<th className="th text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.data.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-soft-light/50">
                    <td className="td whitespace-nowrap font-mono text-xs font-semibold text-navy">{p.nomor_pengajuan}</td>
                    <td className="td font-semibold">{p.nama_siswa}</td>
                    <td className="td whitespace-nowrap">{p.kelas}</td>
                    <td className="td"><JenisBadge jenis={p.jenis_izin} /></td>
                    <td className="td whitespace-nowrap text-ink-muted">{formatTanggalPendek(p.tanggal_pengajuan)}</td>
                    <td className="td"><StatusPengajuanBadge status={p.status_pengajuan} /></td>
                    {showPemeriksaan && <td className="td">{p.pemeriksaan ? <StatusPemeriksaanBadge status={p.pemeriksaan.status_pemeriksaan} /> : '-'}</td>}
                    <td className="td text-right"><Link to={`/petugas/pengajuan/${p.id}`} className="btn-soft !px-3 !py-1.5"><Eye className="h-4 w-4" />Detail</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pageSize={PAGE_SIZE} total={data.count} onChange={setPage} />
        </div>
      )}
    </div>
  );
}
