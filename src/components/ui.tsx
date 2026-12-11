import { type ReactNode, type SelectHTMLAttributes, type InputHTMLAttributes, type TextareaHTMLAttributes, forwardRef, useEffect, useState } from 'react';
import { AlertTriangle, ChevronLeft, ChevronRight, Inbox, Loader2, X, Search } from 'lucide-react';
import { cn } from '../lib/format';
import { isSupabaseConfigured } from '../lib/supabase';

export function Spinner({ className = 'h-5 w-5' }: { className?: string }) {
  return <Loader2 className={cn('animate-spin', className)} aria-hidden />;
}

export function PageLoader({ text = 'Memuat data…' }: { text?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-ink-muted">
      <Spinner className="h-7 w-7 text-navy" />
      <p className="text-sm">{text}</p>
    </div>
  );
}

export function EmptyState({ title, text, icon }: { title: string; text?: string; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-soft-light text-navy">{icon ?? <Inbox className="h-6 w-6" />}</div>
      <p className="font-semibold text-ink">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-ink-muted">{text}</p>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600"><AlertTriangle className="h-6 w-6" /></div>
      <p className="font-semibold text-ink">Gagal memuat data</p>
      <p className="mt-1 max-w-md text-sm text-ink-muted">{message}</p>
      {onRetry && <button onClick={onRetry} className="btn-outline mt-4">Coba lagi</button>}
    </div>
  );
}

/** Banner peringatan bila Supabase belum dikonfigurasi (agar tidak ada kesan "sudah terhubung"). */
export function ConfigBanner() {
  if (isSupabaseConfigured) return null;
  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 sm:text-sm">
      <strong>Mode belum terhubung:</strong> Supabase belum dikonfigurasi. Isi file <code className="rounded bg-amber-100 px-1">.env</code> (lihat README) agar data dapat disimpan.
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-navy sm:text-2xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon, hint }: { label: string; value: number | string; icon: ReactNode; hint?: string }) {
  return (
    <div className="card animate-fade-up p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ink-muted">{label}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-navy">{value}</p>
          {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-soft-light text-navy">{icon}</div>
      </div>
    </div>
  );
}

export function Field({ label, error, hint, children, htmlFor }: { label: string; error?: string; hint?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label">{label}</label>
      {children}
      {error ? <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">{error}</p> : hint ? <p className="mt-1.5 text-xs text-ink-muted">{hint}</p> : null}
    </div>
  );
}

export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(
  ({ invalid, className, ...p }, ref) => <input ref={ref} className={cn('input', invalid && 'input-error', className)} {...p} />,
);
TextInput.displayName = 'TextInput';

export function SelectInput({ invalid, className, children, ...p }: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return <select className={cn('input appearance-none bg-[length:1rem] bg-[right_0.9rem_center] bg-no-repeat pr-10', invalid && 'input-error', className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%237A8796' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }} {...p}>{children}</select>;
}

export function TextArea({ invalid, className, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return <textarea className={cn('input min-h-[110px] resize-y', invalid && 'input-error', className)} {...p} />;
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative w-full sm:max-w-xs">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
      <input className="input pl-10" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder ?? 'Cari…'} aria-label="Pencarian" />
    </div>
  );
}

export function Pagination({ page, pageSize, total, onChange }: { page: number; pageSize: number; total: number; onChange: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-line px-4 py-3 sm:flex-row">
      <p className="text-xs text-ink-muted">Menampilkan <strong className="text-ink">{from}–{to}</strong> dari <strong className="text-ink">{total}</strong> data</p>
      <div className="flex items-center gap-2">
        <button className="btn-outline !px-3 !py-1.5" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Halaman sebelumnya"><ChevronLeft className="h-4 w-4" /></button>
        <span className="min-w-[88px] text-center text-xs font-semibold text-ink">Hal. {page} / {pages}</span>
        <button className="btn-outline !px-3 !py-1.5" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Halaman berikutnya"><ChevronRight className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

export function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="text-sm font-semibold text-ink sm:col-span-2">{children}</dd>
    </div>
  );
}

interface DialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel: string;
  tone?: 'primary' | 'danger';
  noteLabel?: string;
  noteRequired?: boolean;
  notePlaceholder?: string;
  busy?: boolean;
  onClose: () => void;
  onConfirm: (note: string) => void;
}

/** Dialog konfirmasi dengan kolom catatan opsional/wajib. */
export function ConfirmDialog({ open, title, description, confirmLabel, tone = 'primary', noteLabel, noteRequired, notePlaceholder, busy, onClose, onConfirm }: DialogProps) {
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => { if (open) { setNote(''); setErr(''); } }, [open]);
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape' && !busy) onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, busy, onClose]);

  if (!open) return null;

  const submit = () => {
    if (noteLabel && noteRequired && note.trim().length < 5) { setErr('Catatan wajib diisi (minimal 5 karakter).'); return; }
    if (note.length > 500) { setErr('Catatan maksimal 500 karakter.'); return; }
    onConfirm(note);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/40 p-4 backdrop-blur-sm animate-fade-in sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="card w-full max-w-md animate-fade-up p-6 shadow-lift">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-navy">{title}</h2>
            {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
          </div>
          <button onClick={onClose} disabled={busy} className="rounded-lg p-1 text-ink-muted hover:bg-soft-light" aria-label="Tutup"><X className="h-5 w-5" /></button>
        </div>
        {noteLabel && (
          <div className="mt-4">
            <Field label={`${noteLabel}${noteRequired ? '' : ' (opsional)'}`} error={err}>
              <TextArea value={note} onChange={(e) => setNote(e.target.value)} placeholder={notePlaceholder} invalid={!!err} maxLength={500} autoFocus />
            </Field>
          </div>
        )}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button className="btn-outline" onClick={onClose} disabled={busy}>Batal</button>
          <button className={tone === 'danger' ? 'btn bg-red-600 text-white hover:bg-red-700' : 'btn-primary'} onClick={submit} disabled={busy}>
            {busy && <Spinner className="h-4 w-4" />}{confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
