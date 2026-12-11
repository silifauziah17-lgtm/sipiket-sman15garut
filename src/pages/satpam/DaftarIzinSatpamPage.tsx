import { PageHeader } from '../../components/ui';
import { PemeriksaanListView } from '../../components/PemeriksaanListView';

export default function DaftarIzinSatpamPage() {
  return (
    <>
      <PageHeader title="Izin Terverifikasi" description="Daftar izin siswa yang sudah diverifikasi petugas piket dan perlu diperiksa." />
      <PemeriksaanListView mode="daftar" />
    </>
  );
}
