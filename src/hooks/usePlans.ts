import { useCallback, useEffect, useState } from 'react';
import { purchaseService, ApiError } from '@/services';
import type { Plan } from '@/types/plan';

type Status = 'idle' | 'loading' | 'error' | 'success';

export function usePlans() {
  const [data, setData] = useState<Plan[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<ApiError | null>(null);

  const refetch = useCallback(() => {
    setStatus('loading');
    setError(null);
    purchaseService
      .listPlans()
      .then((plans) => {
        setData(plans);
        setStatus('success');
      })
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err : new ApiError(500, 'Failed to load plans'));
        setStatus('error');
      });
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, status, error, refetch };
}
