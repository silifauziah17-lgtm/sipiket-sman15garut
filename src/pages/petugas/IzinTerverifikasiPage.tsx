import { PageHeader } from '../../components/ui';
import { PengajuanListView } from '../../components/PengajuanListView';

export default function IzinTerverifikasiPage() {
  return (
    <>
      <PageHeader title="Izin Terverifikasi" description="Pengajuan yang sudah Anda verifikasi dan diteruskan ke satpam." />
      <PengajuanListView fixedStatus="TERVERIFIKASI" showPemeriksaan />
    </>
  );
}
