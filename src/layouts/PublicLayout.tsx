import { Link, Outlet } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { ConfigBanner } from '../components/ui';
import { APP_NAME, SCHOOL_MOTTO, SCHOOL_NAME } from '../lib/constants';

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-page">
      <ConfigBanner />
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <Logo className="h-10 w-10" />
            <div className="leading-tight">
              <p className="text-base font-extrabold tracking-tight text-navy">{APP_NAME}</p>
              <p className="text-[11px] text-ink-muted">{SCHOOL_NAME}</p>
            </div>
          </Link>
          <nav className="flex items-center gap-2">
            <Link to="/status" className="hidden text-sm font-semibold text-ink-muted hover:text-navy sm:block sm:px-3">Cek Status</Link>
            <Link to="/login" className="btn-outline !py-2">Login Petugas</Link>
          </nav>
        </div>
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="border-t border-line bg-navy text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-8 text-center sm:flex-row sm:justify-between sm:px-6 sm:text-left">
          <div className="flex items-center gap-3">
            <Logo className="h-11 w-11 bg-white p-0.5" />
            <div>
              <p className="font-bold">{APP_NAME} · {SCHOOL_NAME}</p>
              <p className="text-xs text-soft">{SCHOOL_MOTTO}</p>
            </div>
          </div>
          <div className="text-xs text-soft">
            <p>Sistem Informasi Piket untuk pencatatan izin siswa.</p>
            <p className="mt-1">© {new Date().getFullYear()} {SCHOOL_NAME}. <Link to="/satpam/login" className="underline-offset-2 hover:underline">Login Satpam</Link></p>
          </div>
        </div>
      </footer>
    </div>
  );
}
