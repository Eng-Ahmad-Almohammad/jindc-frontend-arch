'use server';

import type { Governorate } from '../types/place-selection';

export interface GovernorateApiError {
  error?: string;
  detail?: string;
  [key: string]: unknown;
}

export interface GovernorateApiResponse {
  status: number;
  data?: Governorate[];
  error?: GovernorateApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/content/governorate`;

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

async function handleApiError(
  response: Response
): Promise<{ status: number; error: GovernorateApiError }> {
  let errorData: GovernorateApiError = { error: 'Unknown error occurred' };
  try {
    errorData = await response.json();
  } catch {
    errorData = {
      error: response.statusText || `HTTP ${response.status}`,
    };
  }

  return {
    status: response.status,
    error: errorData,
  };
}

export async function getGovernorates(): Promise<GovernorateApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    const status = response.status;

    if (status === 200) {
      const data: Governorate[] = await response.json();
      return { status, data };
    }

    return await handleApiError(response);
  } catch (error) {
    return handleNetworkError(error);
  }
}

