'use server';

export interface PublishSupersetDatasetPayload {
  superset_id: number;
  node: string;
  name_en: string;
  name_ar: string;
  selected_columns: string[];
}

export interface PublishedDataset {
  id: number;
  node: string;
  node_name_en: string;
  node_name_ar: string;
  superset_dataset_id: string;
  name_en: string;
  name_ar: string;
  is_published: boolean;
  selected_columns: string[];
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}

export interface PublishSupersetDatasetApiError {
  error?: string;
  detail?: string;
  superset_id?: string[];
  node?: string[];
  name_en?: string[];
  name_ar?: string[];
  selected_columns?: string[];
  [key: string]: unknown;
}

export interface PublishSupersetDatasetApiResponse {
  status: number;
  data?: PublishedDataset;
  error?: PublishSupersetDatasetApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/superset`;

function handleNetworkError(error: unknown): PublishSupersetDatasetApiResponse {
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
): Promise<PublishSupersetDatasetApiResponse> {
  let errorData: PublishSupersetDatasetApiError = {
    error: response.statusText || `HTTP ${response.status}`,
  };

  try {
    errorData = (await response.json()) as PublishSupersetDatasetApiError;
  } catch {
    // Ignore JSON parsing errors, fall back to default errorData
  }

  return {
    status: response.status,
    error: errorData,
  };
}

export async function publishSupersetDataset(
  payload: PublishSupersetDatasetPayload
): Promise<PublishSupersetDatasetApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/datasets/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const status = response.status;

    if (status === 201) {
      const data = (await response.json()) as PublishedDataset;
      return { status, data };
    }

    return await handleApiError(response);
  } catch (error) {
    return handleNetworkError(error);
  }
}
