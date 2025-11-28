'use server';

import type {
  SearchApiResponse,
  SearchParams,
  AnySearchResult,
} from '../types/search';

export interface SearchApiError {
  error?: string;
  detail?: string;
  [key: string]: unknown;
}

export interface SearchResponse {
  status: number;
  data?: SearchApiResponse;
  error?: SearchApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/search`;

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
): Promise<{ status: number; error: SearchApiError }> {
  let errorData: SearchApiError = { error: 'Unknown error occurred' };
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
 * Build query string from search parameters
 */
function buildQueryString(params: SearchParams): string {
  const searchParams = new URLSearchParams();

  // Required parameter
  searchParams.set('q', params.q.trim());

  // Optional parameters
  if (params.limit !== undefined) {
    searchParams.set('limit', String(params.limit));
  }
  if (params.offset !== undefined) {
    searchParams.set('offset', String(params.offset));
  }
  if (params.providers) {
    searchParams.set('providers', params.providers);
  }
  if (params.type) {
    searchParams.set('type', params.type);
  }
  if (params.is_published !== undefined) {
    searchParams.set('is_published', params.is_published);
  }

  return searchParams.toString();
}

/**
 * Search content across all providers
 * @param params - Search parameters
 * @returns Response object with status, data (search results), or error
 */
export async function searchContent(
  params: SearchParams
): Promise<SearchResponse> {
  try {
    // Validate query parameter
    if (!params.q || !params.q.trim()) {
      return {
        status: 400,
        error: { error: 'Missing search query' },
      };
    }

    const queryString = buildQueryString(params);
    const url = `${API_BASE_URL}/?${queryString}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    const status = response.status;

    if (status === 200) {
      const data: SearchApiResponse = await response.json();
      return { status, data };
    }

    // Handle error responses
    return await handleApiError(response);
  } catch (error) {
    // Network or other errors
    return handleNetworkError(error);
  }
}

