'use server';

import type { KPI, KPIApiError, KPIListApiResponse } from '../types/kpi';

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/superset/kpis/`;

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
): Promise<{ status: number; error: KPIApiError }> {
  let errorData: KPIApiError = { error: 'Unknown error occurred' };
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
 * Get KPIs from API
 * @param place - Placement type: 'main', 'gov', 'topic', or 'section'
 * @param id - Optional entity ID (required when place is 'gov', 'topic', or 'section')
 * @returns KPI list response
 */
export async function getKPIs(
  place: 'main' | 'gov' | 'topic' | 'section',
  id?: string
): Promise<KPIListApiResponse> {
  try {
    // Build query parameters
    const params = new URLSearchParams({ place });
    if (id) {
      params.append('id', id);
    }

    const response = await fetch(`${API_BASE_URL}?${params.toString()}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    const status = response.status;

    if (status === 200) {
      const data: KPI[] = await response.json();
      return { status, data };
    }

    // Handle error responses
    return await handleApiError(response);
  } catch (error) {
    // Network or other errors
    return handleNetworkError(error);
  }
}
