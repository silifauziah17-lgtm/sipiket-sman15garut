import { useCallback, useEffect, useRef, useState } from 'react';
import { pesanError } from '../lib/errors';

/** Memuat data async dengan state loading/error dan proteksi terhadap respons yang kedaluwarsa. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const seq = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(async () => {
    const id = ++seq.current;
    setLoading(true);
    setError(null);
    try {
      const r = await fn();
      if (id === seq.current) setData(r);
    } catch (e) {
      if (id === seq.current) setError(pesanError(e));
    } finally {
      if (id === seq.current) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { void run(); }, [run]);
  return { data, loading, error, reload: run };
}
