'use server';

import type { Topic, ContentNode } from '../types/content';

export interface ContentApiError {
  error?: string;
  detail?: string;
  [key: string]: unknown;
}

export interface ContentTreeApiResponse {
  status: number;
  data?: Topic[];
  error?: ContentApiError;
}

export interface ContentSubtreeApiResponse {
  status: number;
  data?: ContentNode;
  error?: ContentApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/content`;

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
): Promise<{ status: number; error: ContentApiError }> {
  let errorData: ContentApiError = { error: 'Unknown error occurred' };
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
 * Get the full content tree (all topics)
 * @returns Response object with status, data (array of topics), or error
 */
export async function getContentTree(): Promise<ContentTreeApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/tree/`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    const status = response.status;

    if (status === 200) {
      const data: Topic[] = await response.json();
      return { status, data };
    }

    // Handle error responses
    return await handleApiError(response);
  } catch (error) {
    // Network or other errors
    return handleNetworkError(error);
  }
}

/**
 * Get a subtree starting from a specific node
 * @param nodeId - ULID/UUID/ID of the node to retrieve
 * @returns Response object with status, data (single node), or error
 */
export async function getContentSubtree(
  nodeId: string | number
): Promise<ContentSubtreeApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/tree/?node_id=${nodeId}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    const status = response.status;

    if (status === 200) {
      const data: ContentNode = await response.json();
      return { status, data };
    }

    // Handle error responses
    return await handleApiError(response);
  } catch (error) {
    // Network or other errors
    return handleNetworkError(error);
  }
}
