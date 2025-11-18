import { useQuery } from '@tanstack/react-query';
import { getDatasetDetail, type DatasetDetailApiResponse } from '@/lib/actions/dataset-detail-actions';

type UseDatasetDetailParams = {
  id: string | null;
  enabled?: boolean;
};

export function useDatasetDetail({ id, enabled = true }: UseDatasetDetailParams) {
  return useQuery<DatasetDetailApiResponse>({
    queryKey: ['dataset-detail', id],
    queryFn: () => {
      if (!id) {
        throw new Error('Dataset ID is required');
      }
      return getDatasetDetail(id);
    },
    enabled: enabled && !!id,
    staleTime: 1 * 1000,
    select: (response) => response,
  });
}

