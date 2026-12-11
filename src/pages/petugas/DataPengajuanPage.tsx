import { PageHeader } from '../../components/ui';
import { PengajuanListView } from '../../components/PengajuanListView';

export default function DataPengajuanPage() {
  return (
    <>
      <PageHeader title="Data Pengajuan Izin" description="Periksa pengajuan siswa, lalu verifikasi, tolak, atau minta perbaikan." />
      <PengajuanListView />
    </>
  );
}
