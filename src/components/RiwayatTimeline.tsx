import { AKSI_RIWAYAT } from '../lib/constants';
import { formatWaktu, cn } from '../lib/format';
import type { Riwayat } from '../types';

const WARNA: Record<string, string> = {
  DIAJUKAN: 'bg-soft', DIPERBAIKI_SISWA: 'bg-soft', DIVERIFIKASI: 'bg-emerald-500',
  DITOLAK: 'bg-red-500', PERLU_PERBAIKAN: 'bg-amber-500', DIPERIKSA_SATPAM: 'bg-navy',
};

export function RiwayatTimeline({ items }: { items: Riwayat[] }) {
  if (items.length === 0) return <p className="text-sm text-ink-muted">Belum ada riwayat.</p>;
  return (
    <ol className="relative space-y-5 border-l-2 border-soft-light pl-6">
      {items.map((r) => (
        <li key={r.id} className="relative">
          <span className={cn('absolute -left-[31px] top-1 h-3 w-3 rounded-full ring-4 ring-white', WARNA[r.aksi] ?? 'bg-soft')} />
          <p className="text-sm font-semibold text-ink">{AKSI_RIWAYAT[r.aksi]}</p>
          <p className="text-xs text-ink-muted">{r.nama_pelaku} · {formatWaktu(r.created_at)}</p>
          {r.catatan && <p className="mt-1.5 rounded-lg bg-page px-3 py-2 text-sm text-ink">{r.catatan}</p>}
        </li>
      ))}
    </ol>
  );
}
