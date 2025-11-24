'use server';

import type {
  GovernorateDetails,
  GovernorateApiError,
  GovernorateDetailsApiResponse,
} from '../types/governorate';

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/content/governorate/`;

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
): Promise<{ status: number; error: GovernorateApiError }> {
  let errorData: GovernorateApiError = { error: 'Unknown error occurred' };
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
 * Get governorate details from API
 * Returns the raw data from the API without any defaults
 * API returns a list (usually one item or empty list)
 */
export async function getGovernorateDetails(
  code: string
): Promise<GovernorateDetailsApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}?code=${code}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    const status = response.status;

    if (status === 200) {
      const data: GovernorateDetails[] = await response.json();
      return { status, data };
    }

    // Handle error responses
    return await handleApiError(response);
  } catch (error) {
    // Network or other errors
    return handleNetworkError(error);
  }
}
