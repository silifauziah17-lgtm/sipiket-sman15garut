import { cn } from '../lib/format';
import { STATUS_PEMERIKSAAN, STATUS_PENGAJUAN, JENIS_IZIN } from '../lib/constants';
import type { JenisIzin, StatusPemeriksaan, StatusPengajuan } from '../types';

const TONES = {
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  green: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  red: 'bg-red-50 text-red-800 ring-red-200',
  blue: 'bg-soft-light text-navy-600 ring-soft',
} as const;

function Pill({ tone, children }: { tone: keyof typeof TONES; children: React.ReactNode }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset', TONES[tone])}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {children}
    </span>
  );
}

export function StatusPengajuanBadge({ status }: { status: StatusPengajuan }) {
  const s = STATUS_PENGAJUAN[status];
  return <Pill tone={s.tone}>{s.label}</Pill>;
}

export function StatusPemeriksaanBadge({ status }: { status: StatusPemeriksaan }) {
  const s = STATUS_PEMERIKSAAN[status];
  return <Pill tone={s.tone}>{s.label}</Pill>;
}

export function JenisBadge({ jenis }: { jenis: JenisIzin }) {
  return <span className="inline-flex whitespace-nowrap rounded-lg bg-soft-light px-2.5 py-1 text-xs font-semibold text-navy">{JENIS_IZIN[jenis].label}</span>;
}
