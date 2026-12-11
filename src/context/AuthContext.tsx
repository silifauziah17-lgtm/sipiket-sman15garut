import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { authService } from '../services/authService';
import type { Profile, Role } from '../types';

interface AuthCtx {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  login: (email: string, password: string, role: Role) => Promise<Profile>;
  logout: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let aktif = true;

    const muat = async (s: Session | null) => {
      if (!aktif) return;
      setSession(s);
      if (!s) { setProfile(null); setLoading(false); return; }
      try {
        const p = await authService.getProfile(s.user.id);
        if (aktif) setProfile(p);
      } catch {
        if (aktif) setProfile(null);
      } finally {
        if (aktif) setLoading(false);
      }
    };

    supabase.auth.getSession().then(({ data }) => muat(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, s) => {
      // jangan memanggil Supabase langsung di dalam callback (hindari deadlock)
      setTimeout(() => { void muat(s); }, 0);
    });
    return () => { aktif = false; sub.subscription.unsubscribe(); };
  }, []);

  const login = useCallback(async (email: string, password: string, role: Role) => {
    const { user } = await authService.login(email, password);
    const p = await authService.getProfile(user.id);
    if (!p) {
      await authService.logout();
      throw new Error('Akun Anda belum terdaftar sebagai petugas atau satpam. Hubungi admin sekolah.');
    }
    if (p.role !== role) {
      await authService.logout();
      throw new Error(role === 'petugas'
        ? 'Akun ini bukan akun Petugas Piket. Gunakan halaman Login Satpam.'
        : 'Akun ini bukan akun Satpam. Gunakan halaman Login Petugas.');
    }
    setProfile(p);
    return p;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setSession(null);
    setProfile(null);
  }, []);

  const value = useMemo(() => ({ session, profile, loading, login, logout }), [session, profile, loading, login, logout]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return c;
}
