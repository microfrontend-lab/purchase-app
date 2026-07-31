import { useCallback, useEffect, useState } from 'react';
import { purchaseService, ApiError } from '@/services';
import type { Addon } from '@/types/addon';

type Status = 'idle' | 'loading' | 'error' | 'success';

export function useAddons() {
  const [data, setData] = useState<Addon[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<ApiError | null>(null);

  const refetch = useCallback(() => {
    setStatus('loading');
    setError(null);
    purchaseService
      .listAddons()
      .then((addons) => {
        setData(addons);
        setStatus('success');
      })
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err : new ApiError(500, 'Failed to load add-ons'));
        setStatus('error');
      });
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, status, error, refetch };
}
