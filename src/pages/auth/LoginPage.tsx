import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, UserCog } from 'lucide-react';
import { Logo } from '../../components/Logo';
import { ConfigBanner, Field, Spinner, TextInput } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { pesanError } from '../../lib/errors';
import { APP_NAME, SCHOOL_NAME } from '../../lib/constants';
import type { Role } from '../../types';

export default function LoginPage({ role }: { role: Role }) {
  const { login, profile, loading } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const petugas = role === 'petugas';
  const home = petugas ? '/petugas' : '/satpam';

  // Jika sudah login, langsung arahkan ke dashboard sesuai role.
  useEffect(() => {
    // Abaikan saat proses login berjalan agar pengecekan role di login() tidak "berebut" dengan redirect.
    if (!loading && !busy && profile) nav(profile.role === 'petugas' ? '/petugas' : '/satpam', { replace: true });
  }, [loading, busy, profile, nav]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) { setError('Email dan password wajib diisi.'); return; }
    setBusy(true);
    try { await login(email, password, role); nav(home, { replace: true }); }
    catch (err) { setError(pesanError(err)); }
    finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen bg-page">
      <ConfigBanner />
      <div className="mx-auto flex min-h-[calc(100vh-40px)] max-w-md flex-col justify-center px-4 py-10">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-block"><Logo className="mx-auto h-20 w-20" /></Link>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-navy">{APP_NAME}</h1>
          <p className="text-sm text-ink-muted">{SCHOOL_NAME}</p>
        </div>

        <div className="card animate-fade-up p-6 sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white">{petugas ? <UserCog className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}</div>
            <div>
              <h2 className="text-lg font-bold text-navy">Login {petugas ? 'Petugas Piket' : 'Satpam'}</h2>
              <p className="text-xs text-ink-muted">Masuk dengan akun yang diberikan sekolah.</p>
            </div>
          </div>

          <form onSubmit={submit} noValidate className="space-y-4">
            <Field label="Email" htmlFor="email">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <TextInput id="email" type="email" className="pl-10" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@sman15garut.sch.id" autoComplete="username" />
              </div>
            </Field>
            <Field label="Password" htmlFor="password">
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <TextInput id="password" type={show ? 'text' : 'password'} className="px-10" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" autoComplete="current-password" />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-navy" aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}>
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </Field>
            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
            <button className="btn-primary w-full !py-3" disabled={busy}>{busy && <Spinner className="h-4 w-4" />}Masuk</button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-ink-muted">
          {petugas ? <>Anda satpam? <Link to="/satpam/login" className="font-semibold text-navy hover:underline">Login Satpam</Link></> : <>Anda petugas piket? <Link to="/login" className="font-semibold text-navy hover:underline">Login Petugas</Link></>}
          <span className="mx-2">·</span><Link to="/" className="font-semibold text-navy hover:underline">Beranda</Link>
        </p>
      </div>
    </div>
  );
}
