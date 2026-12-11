import { useState, type FormEvent } from 'react';
import { CalendarDays, Send } from 'lucide-react';
import { Field, SelectInput, Spinner, TextArea, TextInput } from './ui';
import { JAM_KE_OPTIONS, JENIS_IZIN, JENIS_IZIN_OPTIONS } from '../lib/constants';
import { formatTanggal, hariIniISO, cn } from '../lib/format';
import { validateFormIzin, type FormErrors } from '../lib/validation';
import type { FormIzinInput, JenisIzin } from '../types';

export const FORM_KOSONG: FormIzinInput = { nama_siswa: '', kelas: '', jenis_izin: '', jam_ke: '', alasan: '' };

interface Props {
  initial?: FormIzinInput;
  submitLabel?: string;
  busy?: boolean;
  tanggal?: string;
  onSubmit: (v: FormIzinInput) => void | Promise<void>;
}

export function FormIzin({ initial = FORM_KOSONG, submitLabel = 'Kirim Pengajuan', busy, tanggal, onSubmit }: Props) {
  const [v, setV] = useState<FormIzinInput>(initial);
  const [errors, setErrors] = useState<FormErrors>({});
  const set = <K extends keyof FormIzinInput>(k: K, val: FormIzinInput[K]) => {
    setV((s) => ({ ...s, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateFormIzin(v);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    void onSubmit(v);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <fieldset>
        <legend className="label">Jenis Izin</legend>
        <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Jenis izin">
          {JENIS_IZIN_OPTIONS.map((o) => {
            const aktif = v.jenis_izin === o.value;
            return (
              <button type="button" key={o.value} id={o.value === 'IZIN_MASUK' ? 'f-jenis_izin' : undefined} role="radio" aria-checked={aktif}
                onClick={() => set('jenis_izin', o.value as JenisIzin)}
                className={cn('rounded-xl border p-3.5 text-left transition-all', aktif ? 'border-navy bg-navy text-white shadow-soft' : 'border-line bg-white hover:border-soft hover:bg-soft-light')}>
                <p className="text-sm font-bold">{o.label}</p>
                <p className={cn('mt-1 text-xs leading-snug', aktif ? 'text-soft' : 'text-ink-muted')}>{JENIS_IZIN[o.value as JenisIzin].deskripsi}</p>
              </button>
            );
          })}
        </div>
        {errors.jenis_izin && <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">{errors.jenis_izin}</p>}
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nama Siswa" error={errors.nama_siswa} htmlFor="f-nama_siswa">
          <TextInput id="f-nama_siswa" value={v.nama_siswa} onChange={(e) => set('nama_siswa', e.target.value)} placeholder="Nama lengkap" invalid={!!errors.nama_siswa} maxLength={100} autoComplete="name" />
        </Field>
        <Field label="Kelas" error={errors.kelas} htmlFor="f-kelas" hint="Contoh: X-1, XI IPA 2, XII-3">
          <TextInput id="f-kelas" value={v.kelas} onChange={(e) => set('kelas', e.target.value)} placeholder="Kelas" invalid={!!errors.kelas} maxLength={30} />
        </Field>
        <Field label="Tanggal Pengajuan" hint="Terisi otomatis sesuai hari ini.">
          <div className="relative">
            <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input className="input bg-page pl-10 text-ink-muted" value={formatTanggal(tanggal ?? hariIniISO())} readOnly tabIndex={-1} aria-readonly />
          </div>
        </Field>
        <Field label="Jam Ke" error={errors.jam_ke} htmlFor="f-jam_ke">
          <SelectInput id="f-jam_ke" value={v.jam_ke} onChange={(e) => set('jam_ke', e.target.value)} invalid={!!errors.jam_ke}>
            <option value="">Pilih jam pelajaran</option>
            {JAM_KE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </SelectInput>
        </Field>
      </div>

      <Field label="Alasan / Keterangan" error={errors.alasan} htmlFor="f-alasan">
        <TextArea id="f-alasan" value={v.alasan} onChange={(e) => set('alasan', e.target.value)} placeholder="Jelaskan alasan pengajuan izin dengan singkat dan jelas" invalid={!!errors.alasan} maxLength={500} />
        <p className="mt-1 text-right text-xs text-ink-muted">{v.alasan.length}/500</p>
      </Field>

      <button type="submit" disabled={busy} className="btn-primary w-full !py-3 sm:w-auto">
        {busy ? <Spinner className="h-4 w-4" /> : <Send className="h-4 w-4" />}{busy ? 'Mengirim…' : submitLabel}
      </button>
    </form>
  );
}
