import { Link } from 'react-router-dom';
import { Logo } from '../../components/Logo';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-page px-6 text-center">
      <Logo className="h-20 w-20" />
      <p className="mt-6 text-6xl font-extrabold text-navy">404</p>
      <p className="mt-2 text-ink-muted">Halaman yang Anda cari tidak ditemukan.</p>
      <Link to="/" className="btn-primary mt-6">Kembali ke Beranda</Link>
    </div>
  );
}
