import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import PetugasLayout from './layouts/PetugasLayout';
import SatpamLayout from './layouts/SatpamLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import LandingPage from './pages/public/LandingPage';
import AjukanIzinPage from './pages/public/AjukanIzinPage';
import CekStatusPage from './pages/public/CekStatusPage';
import NotFoundPage from './pages/public/NotFoundPage';
import LoginPage from './pages/auth/LoginPage';
import PetugasDashboard from './pages/petugas/PetugasDashboard';
import DataPengajuanPage from './pages/petugas/DataPengajuanPage';
import DetailPengajuanPage from './pages/petugas/DetailPengajuanPage';
import IzinTerverifikasiPage from './pages/petugas/IzinTerverifikasiPage';
import RiwayatPetugasPage from './pages/petugas/RiwayatPetugasPage';
import QrCodePage from './pages/petugas/QrCodePage';
import SatpamDashboard from './pages/satpam/SatpamDashboard';
import DaftarIzinSatpamPage from './pages/satpam/DaftarIzinSatpamPage';
import DetailIzinSatpamPage from './pages/satpam/DetailIzinSatpamPage';
import RiwayatSatpamPage from './pages/satpam/RiwayatSatpamPage';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/ajukan" element={<AjukanIzinPage />} />
        <Route path="/status" element={<CekStatusPage />} />
      </Route>

      <Route path="/login" element={<LoginPage role="petugas" />} />
      <Route path="/satpam/login" element={<LoginPage role="satpam" />} />

      <Route element={<ProtectedRoute role="petugas" />}>
        <Route path="/petugas" element={<PetugasLayout />}>
          <Route index element={<PetugasDashboard />} />
          <Route path="pengajuan" element={<DataPengajuanPage />} />
          <Route path="pengajuan/:id" element={<DetailPengajuanPage />} />
          <Route path="terverifikasi" element={<IzinTerverifikasiPage />} />
          <Route path="riwayat" element={<RiwayatPetugasPage />} />
          <Route path="qr" element={<QrCodePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="satpam" />}>
        <Route path="/satpam" element={<SatpamLayout />}>
          <Route index element={<SatpamDashboard />} />
          <Route path="izin" element={<DaftarIzinSatpamPage />} />
          <Route path="izin/:id" element={<DetailIzinSatpamPage />} />
          <Route path="riwayat" element={<RiwayatSatpamPage />} />
        </Route>
      </Route>

      <Route path="/beranda" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
