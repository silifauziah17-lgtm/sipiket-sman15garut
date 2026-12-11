import { PageHeader } from '../../components/ui';
import { PemeriksaanListView } from '../../components/PemeriksaanListView';

export default function RiwayatSatpamPage() {
  return (
    <>
      <PageHeader title="Riwayat Pemeriksaan" description="Izin yang sudah dikonfirmasi pemeriksaannya." />
      <PemeriksaanListView mode="riwayat" />
    </>
  );
}
