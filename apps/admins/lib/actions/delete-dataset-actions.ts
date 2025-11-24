'use server';

export interface DeleteDatasetApiError {
  error?: string;
  detail?: string;
  [key: string]: unknown;
}

export interface DeleteDatasetApiResponse {
  status: number;
  error?: DeleteDatasetApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/superset`;

function handleNetworkError(error: unknown): DeleteDatasetApiResponse {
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
): Promise<DeleteDatasetApiResponse> {
  let errorData: DeleteDatasetApiError = {
    error: response.statusText || `HTTP ${response.status}`,
  };
  try {
    errorData = (await response.json()) as DeleteDatasetApiError;
  } catch {
    // ignore JSON parse errors
  }

  return {
    status: response.status,
    error: errorData,
  };
}

export async function deleteDatasetById(
  id: string
): Promise<DeleteDatasetApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/datasets/${id}/`, {
      method: 'DELETE',
    });
    const status = response.status;
    if (status === 204) {
      return { status };
    }
    return await handleApiError(response);
  } catch (error) {
    return handleNetworkError(error);
  }
}
