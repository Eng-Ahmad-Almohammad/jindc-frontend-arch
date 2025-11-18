'use server';

export interface UpdateDatasetPayload {
  node?: string;
  name_en?: string;
  name_ar?: string;
  is_published?: boolean;
  selected_columns?: string[];
}

export interface UpdatedDataset {
  id: number;
  node: string;
  node_hierarchy: unknown;
  superset_dataset_id: string;
  name_en: string;
  name_ar: string;
  is_published: boolean;
  selected_columns: string[];
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}

export interface UpdateDatasetApiError {
  error?: string;
  detail?: string;
  node?: string[];
  name_en?: string[];
  name_ar?: string[];
  is_published?: string[];
  selected_columns?: string[];
  [key: string]: unknown;
}

export interface UpdateDatasetApiResponse {
  status: number;
  data?: UpdatedDataset;
  error?: UpdateDatasetApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/superset`;

function handleNetworkError(error: unknown): UpdateDatasetApiResponse {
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

async function handleApiError(
  response: Response
): Promise<UpdateDatasetApiResponse> {
  let errorData: UpdateDatasetApiError = {
    error: response.statusText || `HTTP ${response.status}`,
  };
  try {
    errorData = (await response.json()) as UpdateDatasetApiError;
  } catch {
    // ignore parse errors
  }
  return { status: response.status, error: errorData };
}

export async function updateDatasetById(
  id: string | number,
  payload: UpdateDatasetPayload
): Promise<UpdateDatasetApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/datasets/${id}/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const status = response.status;
    if (status === 200) {
      const data = (await response.json()) as UpdatedDataset;
      return { status, data };
    }
    return await handleApiError(response);
  } catch (error) {
    return handleNetworkError(error);
  }
}
