import {
  PublishedDashboard,
  SupersetDashboard,
  SupersetGuestToken,
  ApiError,
} from '../types/dashboard';

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/dashboards`;

export class DashboardApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors?: ApiError
  ) {
    super(message);
    this.name = 'DashboardApiError';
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

    throw new DashboardApiError(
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

export async function getSupersetDashboards(): Promise<SupersetDashboard[]> {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/superset/dashboards/`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store', // Ensure fresh data
      }
    );

    return await handleApiResponse<SupersetDashboard[]>(response);
  } catch (error) {
    console.error('Failed to fetch superset dashboards:', error);
    throw error;
  }
}

export async function getDashboardsByPlace(
  place: string,
  entityId?: string
): Promise<SupersetDashboard[]> {
  try {
    // Build query parameters
    const params = new URLSearchParams({
      place,
      is_published: 'true',
    });

    // Add entity_id if provided
    if (entityId) {
      params.append('id', entityId);
    }

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/superset/dashboards/?${params.toString()}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store', // Ensure fresh data
      }
    );

    return await handleApiResponse<SupersetDashboard[]>(response);
  } catch (error) {
    console.error(
      `Failed to fetch dashboards for place ${place}${entityId ? ` with entity_id ${entityId}` : ''}:`,
      error
    );
    throw error;
  }
}

export async function getMainPageDashboards(): Promise<SupersetDashboard[]> {
  return getDashboardsByPlace('main');
}

export async function getPublishedDashboard(
  dashboardId: string
): Promise<PublishedDashboard> {
  try {
    const response = await fetch(`${API_BASE_URL}/${dashboardId}/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });
    console.log('response', response);

    return await handleApiResponse<PublishedDashboard>(response);
  } catch (error) {
    console.error(`Failed to fetch published dashboard ${dashboardId}:`, error);
    throw error;
  }
}

export async function generateGuestToken(
  supersetId: string
): Promise<SupersetGuestToken> {
  try {
    const response = await fetch(`${API_BASE_URL}/${supersetId}/embed-token/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    return await handleApiResponse<SupersetGuestToken>(response);
  } catch (error) {
    console.error(`Failed to generate guest token for ${supersetId}:`, error);
    throw error;
  }
}

export async function generateSupersetEmbedToken(
  dashboardId: string
): Promise<SupersetGuestToken> {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/superset/dashboards/${dashboardId}/embed-token/`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store',
      }
    );

    return await handleApiResponse<SupersetGuestToken>(response);
  } catch (error) {
    console.error(
      `Failed to generate embed token for dashboard ${dashboardId}:`,
      error
    );
    throw error;
  }
}
export async function getDashboardById(
  dashboardId: string
): Promise<SupersetDashboard> {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/dashboards/${dashboardId}/`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store',
      }
    );

    return await handleApiResponse<SupersetDashboard>(response);
  } catch (error) {
    console.error(`Failed to get dashboard by id ${dashboardId}:`, error);
    throw error;
  }
}
