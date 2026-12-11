import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from './ui';
import type { Role } from '../types';

/** Melindungi rute: wajib login & role yang sesuai. */
export function ProtectedRoute({ role }: { role: Role }) {
  const { session, profile, loading } = useAuth();
  const loc = useLocation();

  if (loading) return <div className="min-h-screen bg-page"><PageLoader text="Memeriksa sesi…" /></div>;

  const loginPath = role === 'petugas' ? '/login' : '/satpam/login';
  if (!session || !profile) return <Navigate to={loginPath} replace state={{ from: loc.pathname }} />;
  if (profile.role !== role) return <Navigate to={profile.role === 'petugas' ? '/petugas' : '/satpam'} replace />;
  return <Outlet />;
}
