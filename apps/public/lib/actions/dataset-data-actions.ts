'use server';

import type {
  DatasetDataResponse,
  DatasetDataRow,
} from '../types/dataset';

export interface DatasetDataApiError {
  error?: string;
  detail?: string;
  [key: string]: unknown;
}

export interface DatasetDataApiResponse {
  status: number;
  data?: DatasetDataRow[];
  error?: DatasetDataApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/superset/datasets`;

/**
 * Reusable function to handle network errors
 * Returns a standardized error response with status 500
 */
function handleNetworkError(error: unknown): {
  status: 500;
  error: { error: string; detail: string };
} {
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

/**
 * Reusable function to handle API error responses
 * Attempts to parse JSON error data, falls back to status text
 */
async function handleApiError(
  response: Response
): Promise<{ status: number; error: DatasetDataApiError }> {
  let errorData: DatasetDataApiError = { error: 'Unknown error occurred' };
  try {
    errorData = await response.json();
  } catch {
    // If response is not JSON, use status text
    errorData = {
      error: response.statusText || `HTTP ${response.status}`,
    };
  }

  return {
    status: response.status,
    error: errorData,
  };
}

/**
 * Get dataset data by dataset ID
 * @param datasetId - Dataset ID (ULID format)
 * @returns Response object with status, data (array of data rows), or error
 */
export async function getDatasetData(
  datasetId: string
): Promise<DatasetDataApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/${datasetId}/data/`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    const status = response.status;

    if (status === 200) {
      const responseData: DatasetDataResponse = await response.json();
      // Extract the data rows from the result array
      const data: DatasetDataRow[] =
        responseData.result?.[0]?.data || [];
      return { status, data };
    }

    // Handle error responses
    return await handleApiError(response);
  } catch (error) {
    // Network or other errors
    return handleNetworkError(error);
  }
}

