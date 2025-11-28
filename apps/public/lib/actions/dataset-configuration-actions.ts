'use server';

export interface DatasetConfiguration {
  id: string;
  dataset_id: string;
  columns: string[];
  url: string;
  created_at: string;
  updated_at: string;
}

export interface DatasetConfigurationApiError {
  error?: string;
  detail?: string;
  dataset_id?: string[];
  columns?: string[];
  [key: string]: unknown;
}

export interface CreateDatasetConfigurationApiResponse {
  status: number;
  data?: DatasetConfiguration;
  error?: DatasetConfigurationApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/superset/dataset-configurations`;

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
): Promise<{ status: number; error: DatasetConfigurationApiError }> {
  let errorData: DatasetConfigurationApiError = {
    error: 'Unknown error occurred',
  };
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
 * Create a new dataset configuration
 * @param datasetId - Dataset ID (ULID format)
 * @param columns - Array of column names to include in the configuration
 * @returns Response object with status, data (configuration), or error
 */
export async function createDatasetConfiguration(
  datasetId: string,
  columns: string[]
): Promise<CreateDatasetConfigurationApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dataset_id: datasetId,
        columns: columns,
      }),
      cache: 'no-store',
    });

    const status = response.status;

    if (status === 201) {
      const data: DatasetConfiguration = await response.json();
      return { status, data };
    }

    // Handle error responses
    return await handleApiError(response);
  } catch (error) {
    // Network or other errors
    return handleNetworkError(error);
  }
}
