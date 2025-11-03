'use server';

export interface Topic {
  id: number;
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
  [key: string]: unknown;
}

export interface TopicApiResponse {
  status: number;
  data?: Topic[];
  error?: TopicApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/content/topics`;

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
    let errorData: TopicApiError = { error: 'Unknown error occurred' };
    try {
      errorData = await response.json();
    } catch {
      // If response is not JSON, use status text
      errorData = {
        error: response.statusText || `HTTP ${status}`,
      };
    }

    return {
      status,
      error: errorData,
    };
  } catch (error) {
    // Network or other errors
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
}

