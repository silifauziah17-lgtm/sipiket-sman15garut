import { CheckCheck, History, LayoutDashboard, QrCode, ClipboardList } from 'lucide-react';
import DashboardLayout, { type NavItem } from './DashboardLayout';

const items: NavItem[] = [
  { to: '/petugas', label: 'Dashboard', icon: <LayoutDashboard />, end: true },
  { to: '/petugas/pengajuan', label: 'Data Pengajuan', icon: <ClipboardList /> },
  { to: '/petugas/terverifikasi', label: 'Izin Terverifikasi', icon: <CheckCheck /> },
  { to: '/petugas/riwayat', label: 'Riwayat', icon: <History /> },
  { to: '/petugas/qr', label: 'QR Code', icon: <QrCode /> },
];

export default function PetugasLayout() {
  return <DashboardLayout items={items} roleLabel="Petugas Piket" />;
}
