'use server';

export interface UpdateDashboardPayload {
  is_published?: boolean;
}

export interface UpdatedDashboard {
  id: string;
  name_en: string;
  name_ar: string;
  description_en?: string;
  description_ar?: string;
  superset_dashboard_id: string;
  embed_uuid: string;
  is_published: boolean;
  entity_type: string;
  entity_id: string;
  entity_info: {
    id: string;
    type: string;
    name_en?: string;
    name_ar?: string;
  };
  created_at: string;
  updated_at: string;
}

export interface UpdateDashboardApiError {
  error?: string;
  detail?: string;
  is_published?: string[];
  [key: string]: unknown;
}

export interface UpdateDashboardApiResponse {
  status: number;
  data?: UpdatedDashboard;
  error?: UpdateDashboardApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/superset`;

function handleNetworkError(error: unknown): UpdateDashboardApiResponse {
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
): Promise<UpdateDashboardApiResponse> {
  let errorData: UpdateDashboardApiError = {
    error: response.statusText || `HTTP ${response.status}`,
  };
  try {
    errorData = (await response.json()) as UpdateDashboardApiError;
  } catch {
    // ignore parse errors
  }
  return { status: response.status, error: errorData };
}

export async function updateDashboardById(
  id: string,
  payload: UpdateDashboardPayload
): Promise<UpdateDashboardApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/dashboards/${id}/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });
    const status = response.status;
    if (status === 200) {
      const data = (await response.json()) as UpdatedDashboard;
      return { status, data };
    }
    return await handleApiError(response);
  } catch (error) {
    return handleNetworkError(error);
  }
}

