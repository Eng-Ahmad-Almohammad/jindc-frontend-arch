'use server';

import type { ListedDatasetItem } from '@/lib/types/listed-dataset';

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/superset`;

export interface DatasetDetailApiError {
  error?: string;
  detail?: string;
  [key: string]: unknown;
}

export interface DatasetDetailApiResponse {
  status: number;
  data?: ListedDatasetItem;
  error?: DatasetDetailApiError;
}

export async function getDatasetDetail(
  id: string
): Promise<DatasetDetailApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/datasets/${id}/`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    const status = response.status;
    if (status === 200) {
      const data: ListedDatasetItem = await response.json();
      return { status, data };
    }

    let errorData: DatasetDetailApiError = {
      error: response.statusText || `HTTP ${status}`,
    };
    try {
      errorData = (await response.json()) as DatasetDetailApiError;
    } catch {
      // Ignore JSON parsing errors, fall back to default errorData
    }

    return {
      status,
      error: errorData,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Network error occurred';
    return {
      status: 500,
      error: {
        error: message,
        detail: 'Failed to connect to the server',
      },
    };
  }
}
