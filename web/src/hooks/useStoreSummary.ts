import { useQuery } from '@tanstack/react-query';
import * as summaryApi from '../api/stores.summary';

export function useStoreSummary(storeId: number | undefined) {
  return useQuery({
    queryKey: ['stores', storeId, 'summary'],
    queryFn: () => summaryApi.getStoreSummary(storeId!),
    enabled: storeId != null && storeId > 0,
  });
}
