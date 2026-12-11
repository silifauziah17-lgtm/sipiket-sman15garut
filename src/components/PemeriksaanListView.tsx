import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { EmptyState, ErrorState, PageLoader, Pagination, SearchBox, SelectInput } from './ui';
import { JenisBadge, StatusPemeriksaanBadge } from './Badges';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { pemeriksaanService } from '../services/pemeriksaanService';
import { JENIS_IZIN_OPTIONS, PAGE_SIZE } from '../lib/constants';
import { formatTanggalPendek, formatWaktu } from '../lib/format';
import type { JenisIzin, StatusPemeriksaan } from '../types';

interface Props {
  /** 'riwayat' hanya menampilkan yang sudah diperiksa, diurutkan dari waktu pemeriksaan terbaru. */
  mode: 'daftar' | 'riwayat';
}

export function PemeriksaanListView({ mode }: Props) {
  const riwayat = mode === 'riwayat';
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusPemeriksaan | ''>('');
  const [jenis, setJenis] = useState<JenisIzin | ''>('');
  const [tanggal, setTanggal] = useState('');
  const [page, setPage] = useState(1);
  const q = useDebounce(search);
  useEffect(() => { setPage(1); }, [q, status, jenis, tanggal]);

  const { data, loading, error, reload } = useAsync(
    () => pemeriksaanService.list({ search: q, status: riwayat ? 'SUDAH_DIPERIKSA' : status, jenis, tanggal, page, urutkan: riwayat ? 'diperiksa' : 'masuk' }),
    [q, status, jenis, tanggal, page, riwayat],
  );

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center">
        <SearchBox value={search} onChange={setSearch} placeholder="Cari nama, kelas, nomor…" />
        <div className="flex flex-1 flex-col gap-3 sm:flex-row lg:justify-end">
          {!riwayat && (
            <SelectInput value={status} onChange={(e) => setStatus(e.target.value as StatusPemeriksaan | '')} aria-label="Filter status pemeriksaan" className="sm:max-w-[200px]">
              <option value="">Semua status</option>
              <option value="BELUM_DIPERIKSA">Belum Diperiksa</option>
              <option value="SUDAH_DIPERIKSA">Sudah Diperiksa</option>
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
        <EmptyState title={riwayat ? 'Belum ada riwayat pemeriksaan' : 'Belum ada izin terverifikasi'} text={riwayat ? 'Izin yang sudah Anda konfirmasi akan tampil di sini.' : 'Izin yang diverifikasi petugas piket akan muncul di sini.'} />
      ) : (
        <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px]">
              <thead className="bg-page">
                <tr>
                  <th className="th">No. Pengajuan</th><th className="th">Nama Siswa</th><th className="th">Kelas</th><th className="th">Jenis Izin</th>
                  <th className="th">Tanggal</th><th className="th">Jam Ke</th><th className="th">Status Pemeriksaan</th>
                  {riwayat && <th className="th">Diperiksa</th>}<th className="th text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.data.map((r) => (
                  <tr key={r.id} className="transition-colors hover:bg-soft-light/50">
                    <td className="td whitespace-nowrap font-mono text-xs font-semibold text-navy">{r.pengajuan.nomor_pengajuan}</td>
                    <td className="td font-semibold">{r.pengajuan.nama_siswa}</td>
                    <td className="td whitespace-nowrap">{r.pengajuan.kelas}</td>
                    <td className="td"><JenisBadge jenis={r.pengajuan.jenis_izin} /></td>
                    <td className="td whitespace-nowrap text-ink-muted">{formatTanggalPendek(r.pengajuan.tanggal_pengajuan)}</td>
                    <td className="td">{r.pengajuan.jam_ke}</td>
                    <td className="td"><StatusPemeriksaanBadge status={r.status_pemeriksaan} /></td>
                    {riwayat && <td className="td whitespace-nowrap text-xs"><p className="font-semibold text-ink">{r.satpam?.nama ?? '-'}</p><p className="text-ink-muted">{formatWaktu(r.waktu_pemeriksaan)}</p></td>}
                    <td className="td text-right"><Link to={`/satpam/izin/${r.pengajuan_id}`} className="btn-soft !px-3 !py-1.5"><Eye className="h-4 w-4" />Detail</Link></td>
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
