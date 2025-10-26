import { PublishedDashboard, ApiError } from '../types/published-dashboard';

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/dashboards`;

export class PublishedDashboardApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors?: ApiError
  ) {
    super(message);
    this.name = 'PublishedDashboardApiError';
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

    throw new PublishedDashboardApiError(
      errorData.detail || errorData.error || `HTTP ${response.status}`,
      response.status,
      errorData
    );
  }

  return response.json();
}

export async function getPublishedDashboards(): Promise<PublishedDashboard[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/published/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store', // Ensure fresh data
    });

    return await handleApiResponse<PublishedDashboard[]>(response);
  } catch (error) {
    console.error('Failed to fetch published dashboards:', error);
    throw error;
  }
}

export async function getPublishedDashboard(
  dashboardId: string
): Promise<PublishedDashboard> {
  try {
    const response = await fetch(`${API_BASE_URL}/published/${dashboardId}/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    return await handleApiResponse<PublishedDashboard>(response);
  } catch (error) {
    console.error(`Failed to fetch published dashboard ${dashboardId}:`, error);
    throw error;
  }
}
