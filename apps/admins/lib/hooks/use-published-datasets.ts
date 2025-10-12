import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { PublishedDataset } from '../types/published-dataset';

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/dashboards`;

export function usePublishedDatasets() {
  return useQuery({
    queryKey: ['published-datasets'],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/datasets/published/`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch published datasets');
      }

      return response.json() as Promise<PublishedDataset[]>;
    },
  });
}

export function useUnpublishDataset() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (datasetId: string) => {
      const response = await fetch(
        `${API_BASE_URL}/datasets/${datasetId}/unpublish/`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to unpublish dataset');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['published-datasets'] });
      queryClient.invalidateQueries({ queryKey: ['available-datasets'] });
    },
  });
}
