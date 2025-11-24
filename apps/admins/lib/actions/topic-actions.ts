'use server';

import { type CreateTopicInput } from '../validations/topic-validations';

export interface Topic {
  id: string;
  type: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  parent: null;
  children_count: number;
  kpi_count: number;
  has_metadata: boolean;
  created_at: string;
  updated_at: string;
}

export interface TopicApiError {
  error?: string;
  detail?: string;
  name_en?: string[];
  name_ar?: string[];
  [key: string]: unknown;
}

export interface TopicApiResponse {
  status: number;
  data?: Topic[];
  error?: TopicApiError;
}

export interface CreateTopicApiResponse {
  status: number;
  data?: Topic;
  error?: TopicApiError;
}

export interface UpdateTopicApiResponse {
  status: number;
  data?: Topic;
  error?: TopicApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/content/topics`;
console.log('API_BASE_URL', API_BASE_URL);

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
): Promise<{ status: number; error: TopicApiError }> {
  let errorData: TopicApiError = { error: 'Unknown error occurred' };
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

export async function getTopics(): Promise<TopicApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/`, {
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

export interface DeleteTopicApiResponse {
  status: number;
  error?: TopicApiError;
}

export async function deleteTopic(id: string): Promise<DeleteTopicApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/${id}/`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    });

    const status = response.status;

    if (status === 204) {
      return { status };
    }

    // Handle error responses
    return await handleApiError(response);
  } catch (error) {
    // Network or other errors
    return handleNetworkError(error);
  }
}

export async function createTopic(
  input: CreateTopicInput
): Promise<CreateTopicApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    const status = response.status;

    if (status === 201) {
      const data: Topic = await response.json();
      return { status, data };
    }

    // Handle error responses
    return await handleApiError(response);
  } catch (error) {
    // Network or other errors
    return handleNetworkError(error);
  }
}

export async function updateTopic(
  id: string,
  input: CreateTopicInput
): Promise<UpdateTopicApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/${id}/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    const status = response.status;

    if (status === 200) {
      const data: Topic = await response.json();
      return { status, data };
    }

    // Handle error responses
    return await handleApiError(response);
  } catch (error) {
    // Network or other errors
    return handleNetworkError(error);
  }
}
