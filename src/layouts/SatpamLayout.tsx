import { History, LayoutDashboard, ShieldCheck } from 'lucide-react';
import DashboardLayout, { type NavItem } from './DashboardLayout';

const items: NavItem[] = [
  { to: '/satpam', label: 'Dashboard', icon: <LayoutDashboard />, end: true },
  { to: '/satpam/izin', label: 'Izin Terverifikasi', icon: <ShieldCheck /> },
  { to: '/satpam/riwayat', label: 'Riwayat Pemeriksaan', icon: <History /> },
];

export default function SatpamLayout() {
  return <DashboardLayout items={items} roleLabel="Satpam" />;
}
