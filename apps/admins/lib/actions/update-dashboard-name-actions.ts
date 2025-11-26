'use server';

export interface UpdateDashboardNamePayload {
  name_en?: string;
  name_ar?: string;
  description_en?: string;
  description_ar?: string;
}

export interface UpdatedDashboardName {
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
  created_at: string;
  updated_at: string;
}

export interface UpdateDashboardNameApiError {
  error?: string;
  detail?: string;
  name_en?: string[];
  name_ar?: string[];
  description_en?: string[];
  description_ar?: string[];
  [key: string]: unknown;
}

export interface UpdateDashboardNameApiResponse {
  status: number;
  data?: UpdatedDashboardName;
  error?: UpdateDashboardNameApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/superset`;

function handleNetworkError(error: unknown): UpdateDashboardNameApiResponse {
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
): Promise<UpdateDashboardNameApiResponse> {
  let errorData: UpdateDashboardNameApiError = {
    error: response.statusText || `HTTP ${response.status}`,
  };
  try {
    errorData = (await response.json()) as UpdateDashboardNameApiError;
  } catch {
    // ignore parse errors
  }
  return { status: response.status, error: errorData };
}

export async function updateDashboardNameById(
  id: string,
  payload: UpdateDashboardNamePayload
): Promise<UpdateDashboardNameApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/dashboards/${id}/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });
    const status = response.status;
    if (status === 200) {
      const data = (await response.json()) as UpdatedDashboardName;
      return { status, data };
    }
    return await handleApiError(response);
  } catch (error) {
    return handleNetworkError(error);
  }
}

async function handleDeleteApiError(
  response: Response
): Promise<{ status: number; error?: { error: string; detail: string } }> {
  let errorData: { error: string; detail: string } = {
    error: response.statusText || `HTTP ${response.status}`,
    detail: 'Failed to delete dashboard',
  };
  try {
    errorData = await response.json();
  } catch {
    // ignore parse errors
  }
  return { status: response.status, error: errorData };
}

export async function deleteDashboardById(
  id: string
): Promise<{ status: number; error?: { error: string; detail: string } }> {
  try {
    const response = await fetch(`${API_BASE_URL}/dashboards/${id}/`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });
    const status = response.status;
    if (status === 204 || status === 200) {
      return { status };
    }
    return await handleDeleteApiError(response);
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

