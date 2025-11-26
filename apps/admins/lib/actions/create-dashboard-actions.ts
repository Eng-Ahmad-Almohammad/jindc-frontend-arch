'use server';

export interface CreateDashboardInput {
  name_en: string;
  name_ar: string;
  description_en?: string;
  description_ar?: string;
  superset_dashboard_id: string;
  entity_id?: string;
  place: string;
}

export interface CreatedDashboard {
  id: string;
  name_en: string;
  name_ar: string;
  description_en?: string;
  description_ar?: string;
  superset_dashboard_id: string;
  embed_uuid: string;
  is_published: boolean;
  entity_type: string;
  entity_id?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateDashboardApiError {
  error?: string;
  detail?: string;
  name_en?: string[];
  name_ar?: string[];
  description_en?: string[];
  description_ar?: string[];
  superset_dashboard_id?: string[];
  entity_id?: string[];
  place?: string[];
  [key: string]: unknown;
}

export interface CreateDashboardApiResponse {
  status: number;
  data?: CreatedDashboard;
  error?: CreateDashboardApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/superset`;

function handleNetworkError(error: unknown): CreateDashboardApiResponse {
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
): Promise<CreateDashboardApiResponse> {
  let errorData: CreateDashboardApiError = {
    error: response.statusText || `HTTP ${response.status}`,
  };
  try {
    errorData = (await response.json()) as CreateDashboardApiError;
  } catch {
    // ignore parse errors
  }
  return { status: response.status, error: errorData };
}

export async function createDashboard(
  input: CreateDashboardInput
): Promise<CreateDashboardApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/dashboards/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      cache: 'no-store',
    });

    const status = response.status;

    if (status === 201 || status === 200) {
      const data: CreatedDashboard = await response.json();
      return { status, data };
    }

    // Handle error responses
    return await handleApiError(response);
  } catch (error) {
    // Network or other errors
    return handleNetworkError(error);
  }
}

