'use server';

import type { DatasetDataResponse, DatasetDataRow } from '../types/dataset';

export interface DatasetDataApiError {
  error?: string;
  detail?: string;
  [key: string]: unknown;
}

export interface DatasetDataApiResponse {
  status: number;
  data?: DatasetDataRow[];
  error?: DatasetDataApiError;
  columns?: string[];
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
 * @param options - Optional parameters for pagination
 * @param options.limit - Maximum number of rows to return
 * @param options.offset - Number of rows to skip
 * @returns Response object with status, data (array of data rows), or error
 */
export async function getDatasetData(
  datasetId: string,
  options?: { limit?: number; offset?: number }
): Promise<DatasetDataApiResponse> {
  try {
    // Build query parameters
    const params = new URLSearchParams();
    if (options?.limit !== undefined) {
      params.append('limit', options.limit.toString());
    }
    if (options?.offset !== undefined) {
      params.append('offset', options.offset.toString());
    }

    const queryString = params.toString();
    const url = `${API_BASE_URL}/${datasetId}/data/${
      queryString ? `?${queryString}` : ''
    }`;

    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    const status = response.status;

    if (status === 200) {
      const responseData: DatasetDataResponse = await response.json();
      // Extract the data rows from the result array
      const data: DatasetDataRow[] = responseData.result?.[0]?.data || [];
      const columns = responseData.result?.[0]?.colnames || [];
      return { status, data, columns };
    }

    // Handle error responses
    return await handleApiError(response);
  } catch (error) {
    // Network or other errors
    return handleNetworkError(error);
  }
}
