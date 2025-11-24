'use server';

import type { Topic, TopicMetadata } from '../types/topic';

export interface TopicApiError {
  error?: string;
  detail?: string;
  name_en?: string[];
  name_ar?: string[];
  parent?: string[];
  icon?: string[];
  logo?: string[];
  banner?: string[];
  quality_standards_file?: string[];
  node?: string[];
  [key: string]: unknown;
}

export interface TopicApiResponse {
  status: number;
  data?: Topic[];
  error?: TopicApiError;
}

export interface SingleTopicApiResponse {
  status: number;
  data?: Topic;
  error?: TopicApiError;
}

export interface TopicMetadataApiResponse {
  status: number;
  data?: TopicMetadata[];
  error?: TopicApiError;
}

export interface SingleTopicMetadataApiResponse {
  status: number;
  data?: TopicMetadata;
  error?: TopicApiError;
}

export interface DeleteTopicApiResponse {
  status: number;
  error?: TopicApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/content/topics`;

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

/**
 * List all topics
 * @returns Response object with status, data (array of topics), or error
 */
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

/**
 * Retrieve a single topic by ID
 * @param id - Topic ID
 * @returns Response object with status, data (single topic), or error
 */
export async function getTopic(id: number): Promise<SingleTopicApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/${id}/`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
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

/**
 * List topic metadata
 * @param topicId - Topic ID
 * @returns Response object with status, data (array of metadata), or error
 */
export async function getTopicMetadata(
  topicId: number
): Promise<TopicMetadataApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/${topicId}/metadata/`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    const status = response.status;

    if (status === 200) {
      const data: TopicMetadata[] = await response.json();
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
 * Retrieve a single topic metadata by ID
 * @param topicId - Topic ID
 * @param metadataId - Metadata ID
 * @returns Response object with status, data (single metadata), or error
 */
export async function getSingleTopicMetadata(
  topicId: number,
  metadataId: number
): Promise<SingleTopicMetadataApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${topicId}/metadata/${metadataId}/`,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      }
    );

    const status = response.status;

    if (status === 200) {
      const data: TopicMetadata = await response.json();
      return { status, data };
    }

    // Handle error responses
    return await handleApiError(response);
  } catch (error) {
    // Network or other errors
    return handleNetworkError(error);
  }
}
