import { useQuery, useMutation } from '@tanstack/react-query';
import type {
  PublicDataset,
  DatasetQueryContext,
  DatasetDataResponse,
} from '../types/dataset';

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/dashboards`;

export function usePublicDatasets() {
  return useQuery({
    queryKey: ['public-datasets'],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/datasets/published/`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch published datasets');
      }

      return response.json() as Promise<PublicDataset[]>;
    },
  });
}

export function useDatasetData(datasetId: number) {
  return useMutation({
    mutationFn: async (queryContext: DatasetQueryContext = {}) => {
      const response = await fetch(
        `${API_BASE_URL}/datasets/${datasetId}/data/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(queryContext),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch dataset data');
      }

      return response.json() as Promise<DatasetDataResponse>;
    },
  });
}
