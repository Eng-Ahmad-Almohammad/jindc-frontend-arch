import { AvailableDashboard, ApiError } from '../types/available-dashboard';

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/superset`;

export class AvailableDashboardApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors?: ApiError
  ) {
    super(message);
    this.name = 'AvailableDashboardApiError';
  }
}

async function handleApiResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorData: ApiError;
    try {
      errorData = await response.json();
    } catch {
      errorData = { error: 'Unknown error occurred' };
    }

    throw new AvailableDashboardApiError(
      errorData.detail || errorData.error || `HTTP ${response.status}`,
      response.status,
      errorData
    );
  }

  return response.json();
}

export async function getAvailableDashboards(): Promise<AvailableDashboard[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/dashboards/available/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store', // Ensure fresh data
    });

    return await handleApiResponse<AvailableDashboard[]>(response);
  } catch (error) {
    console.error('Failed to fetch available dashboards:', error);
    throw error;
  }
}

export async function getAvailableDashboard(
  dashboardId: number
): Promise<AvailableDashboard> {
  try {
    const response = await fetch(`${API_BASE_URL}/available/${dashboardId}/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    return await handleApiResponse<AvailableDashboard>(response);
  } catch (error) {
    console.error(`Failed to fetch available dashboard ${dashboardId}:`, error);
    throw error;
  }
}

export async function publishDashboard(payload: {
  superset_id: number;
  category: string;
}): Promise<{ success: boolean; message: string }> {
  console.log('payload.category', payload.category);
  try {
    const response = await fetch(`${API_BASE_URL}/publish/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      let errorData: ApiError;
      try {
        errorData = await response.json();
      } catch {
        errorData = { error: 'Unknown error occurred' };
      }

      throw new AvailableDashboardApiError(
        errorData.detail || errorData.error || `HTTP ${response.status}`,
        response.status,
        errorData
      );
    }

    return { success: true, message: 'Dashboard published successfully' };
  } catch (error) {
    console.error(`Failed to publish dashboard ${payload.superset_id}:`, error);
    throw error;
  }
}
