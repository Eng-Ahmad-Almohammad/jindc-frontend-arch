import { useQuery } from '@tanstack/react-query';

import { getSupersetAvailableDatasets } from '../../actions/superset-available-dataset-actions';
import type {
  SupersetAvailableDatasetsResponse,
  SupersetAvailableDatasetsApiResponse,
} from '../../types/superset-available-dataset';

export interface UseSupersetAvailableDatasetsParams {
  page: number;
  pageSize: number;
  search?: string;
  enabled?: boolean;
}

export function useSupersetAvailableDatasets(
  params: UseSupersetAvailableDatasetsParams
) {
  const { page, pageSize, search, enabled = true } = params;

  return useQuery<SupersetAvailableDatasetsResponse, Error>({
    queryKey: ['superset-available-datasets', { page, pageSize, search }],
    queryFn: async () => {
      const response: SupersetAvailableDatasetsApiResponse =
        await getSupersetAvailableDatasets({
          page,
          pageSize,
          search,
        });

      if (response.status === 200 && response.data) {
        return response.data;
      }

      const error = new Error(
        response.error?.error ||
          response.error?.detail ||
          `HTTP ${response.status}`
      ) as Error & {
        status?: number;
        response?: SupersetAvailableDatasetsApiResponse;
      };
      error.status = response.status;
      error.response = response;

      throw error;
    },
    placeholderData: (previousData) => previousData,
    staleTime: 5 * 60 * 1000,
    enabled,
  });
}
