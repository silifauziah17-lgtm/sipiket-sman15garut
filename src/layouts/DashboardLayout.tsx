import { useState, type ReactNode } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { Logo } from '../components/Logo';
import { ConfigBanner } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { APP_NAME, SCHOOL_NAME } from '../lib/constants';
import { cn, hariIniLabel } from '../lib/format';

export interface NavItem { to: string; label: string; icon: ReactNode; end?: boolean }

export default function DashboardLayout({ items, roleLabel }: { items: NavItem[]; roleLabel: string }) {
  const { profile, logout } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const keluar = async () => {
    setBusy(true);
    try {
      const target = profile?.role === 'satpam' ? '/satpam/login' : '/login';
      await logout();
      toast.success('Anda telah keluar.');
      nav(target, { replace: true });
    } finally { setBusy(false); }
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-navy text-white">
      <div className="flex items-center gap-3 px-5 py-5">
        <Logo className="h-11 w-11 bg-white p-0.5" />
        <div className="leading-tight">
          <p className="text-lg font-extrabold tracking-tight">{APP_NAME}</p>
          <p className="text-[11px] text-soft">{SCHOOL_NAME}</p>
        </div>
      </div>
      <p className="px-5 pb-2 pt-4 text-[11px] font-semibold uppercase tracking-wider text-soft/70">{roleLabel}</p>
      <nav className="flex-1 space-y-1 px-3">
        {items.map((it) => (
          <NavLink key={it.to} to={it.to} end={it.end} onClick={() => setOpen(false)}
            className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
              isActive ? 'bg-white text-navy shadow-soft' : 'text-soft hover:bg-navy-600 hover:text-white')}>
            <span className="h-5 w-5 [&>svg]:h-5 [&>svg]:w-5">{it.icon}</span>{it.label}
          </NavLink>
        ))}
      </nav>
      <div className="m-3 rounded-xl bg-navy-600 p-3">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-soft text-sm font-bold text-navy">{profile?.nama.charAt(0).toUpperCase()}</div>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold">{profile?.nama}</p>
            <p className="truncate text-[11px] text-soft">{profile?.email}</p>
          </div>
        </div>
        <button onClick={keluar} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold hover:bg-white/20 disabled:opacity-60">
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-page lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy/50 animate-fade-in" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] animate-fade-in shadow-lift">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-4 z-10 rounded-lg p-1.5 text-soft hover:bg-white/10" aria-label="Tutup menu"><X className="h-5 w-5" /></button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-col">
        <ConfigBanner />
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-navy hover:bg-soft-light lg:hidden" aria-label="Buka menu"><Menu className="h-5 w-5" /></button>
            <div className="leading-tight">
              <p className="text-sm font-bold text-navy">{roleLabel}</p>
              <p className="text-xs text-ink-muted">{hariIniLabel()}</p>
            </div>
          </div>
          <div className="hidden items-center gap-3 sm:flex">
            <div className="text-right leading-tight">
              <p className="text-sm font-semibold text-ink">{profile?.nama}</p>
              <p className="text-xs capitalize text-ink-muted">{profile?.role}</p>
            </div>
            <Logo className="h-9 w-9" />
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8"><Outlet /></main>
      </div>
    </div>
  );
}
