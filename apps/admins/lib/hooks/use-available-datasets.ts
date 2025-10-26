import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { AvailableDataset } from '../types/available-dataset';
const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/dashboards`;

interface PublishDatasetPayload {
  superset_id: number;
  selected_columns: string[];
  selected_metrics: string[];
  category: string;
}

export function useAvailableDatasets() {
  return useQuery({
    queryKey: ['available-datasets'],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/datasets/available/`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch available datasets');
      }

      return response.json() as Promise<AvailableDataset[]>;
    },
  });
}

export function useDatasetDetails(datasetId: number) {
  return useQuery({
    queryKey: ['dataset-details', datasetId],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/datasets/${datasetId}/`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch dataset details');
      }

      return response.json() as Promise<AvailableDataset>;
    },
    enabled: !!datasetId,
  });
}

export function usePublishDataset() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: PublishDatasetPayload) => {
      const response = await fetch(`${API_BASE_URL}/datasets/publish/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to publish dataset');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['available-datasets'] });
      queryClient.invalidateQueries({ queryKey: ['published-datasets'] });
      // Invalidate category tree and contents to refresh the folder structure
      queryClient.invalidateQueries({ queryKey: ['category-tree'] });
      queryClient.invalidateQueries({ queryKey: ['category-contents'] });
    },
  });
}
