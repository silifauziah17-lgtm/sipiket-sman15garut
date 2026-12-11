import { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Download, Printer } from 'lucide-react';
import { PageHeader } from '../../components/ui';
import { Logo } from '../../components/Logo';
import { useToast } from '../../context/ToastContext';
import { APP_NAME, SCHOOL_NAME } from '../../lib/constants';

/** Alamat form pengajuan. Gunakan VITE_PUBLIC_SITE_URL agar QR selalu mengarah ke alamat publik. */
function alamatForm() {
  const base = (import.meta.env.VITE_PUBLIC_SITE_URL?.trim() || window.location.origin).replace(/\/+$/, '');
  return `${base}/ajukan`;
}

export default function QrCodePage() {
  const toast = useToast();
  const wrap = useRef<HTMLDivElement>(null);
  const url = alamatForm();
  const lokal = /localhost|127\.0\.0\.1/.test(url);

  const unduh = () => {
    const svg = wrap.current?.querySelector('svg');
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    img.onload = () => {
      const size = 1024, pad = 64;
      const c = document.createElement('canvas');
      c.width = c.height = size + pad * 2;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, pad, pad, size, size);
      const a = document.createElement('a');
      a.download = 'qr-sipiket-sman15garut.png';
      a.href = c.toDataURL('image/png');
      a.click();
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  };

  const salin = async () => {
    try { await navigator.clipboard.writeText(url); toast.success('Alamat disalin.'); } catch { toast.error('Tidak dapat menyalin.'); }
  };

  return (
    <>
      <PageHeader title="QR Code Pengajuan Siswa" description="Cetak atau tampilkan QR Code ini di pos piket. Siswa memindainya untuk membuka formulir izin." />
      {lokal && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          QR Code saat ini mengarah ke alamat lokal (<code>{url}</code>) yang tidak bisa dibuka dari ponsel siswa. Setelah website dipublikasikan, buka halaman ini dari alamat publik, atau isi <code>VITE_PUBLIC_SITE_URL</code> di file <code>.env</code>.
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card flex flex-col items-center p-8 print:border-0 print:shadow-none" id="area-cetak">
          <Logo className="h-16 w-16" />
          <p className="mt-3 text-xl font-extrabold text-navy">{APP_NAME} · {SCHOOL_NAME}</p>
          <p className="text-sm text-ink-muted">Pindai untuk mengajukan izin</p>
          <div ref={wrap} className="mt-5 rounded-2xl border border-line bg-white p-4">
            <QRCodeSVG value={url} size={256} level="M" fgColor="#1B3152" bgColor="#FFFFFF" marginSize={0} />
          </div>
          <p className="mt-4 break-all text-center font-mono text-xs text-ink-muted">{url}</p>
        </div>

        <div className="card h-fit p-6 print:hidden">
          <h2 className="font-bold text-navy">Aksi</h2>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
            <button className="btn-primary" onClick={() => window.print()}><Printer className="h-4 w-4" />Cetak</button>
            <button className="btn-outline" onClick={unduh}><Download className="h-4 w-4" />Unduh PNG</button>
            <button className="btn-outline" onClick={salin}><Copy className="h-4 w-4" />Salin Alamat</button>
          </div>
          <h3 className="mt-6 text-sm font-bold text-navy">Petunjuk</h3>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-ink-muted">
            <li>Cetak QR Code dan tempel di pos piket atau gerbang.</li>
            <li>Siswa memindai dengan kamera ponsel.</li>
            <li>Siswa mengisi formulir dan mendapat nomor pengajuan.</li>
            <li>Pengajuan muncul di menu <strong>Data Pengajuan</strong>.</li>
          </ol>
        </div>
      </div>
      <style>{`@media print { body * { visibility: hidden; } #area-cetak, #area-cetak * { visibility: visible; } #area-cetak { position: absolute; inset: 0; margin: auto; height: fit-content; } }`}</style>
    </>
  );
}
