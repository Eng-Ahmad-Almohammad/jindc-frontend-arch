'use server';

export interface TopicMetadata {
  id: string;
  node: string;
  icon: string;
  logo: string;
  banner: string;
  quality_standards_file: string | null;
  created_at: string;
  updated_at: string;
}

export interface TopicMetadataApiError {
  error?: string;
  detail?: string;
  icon?: string[];
  logo?: string[];
  banner?: string[];
  quality_standards_file?: string[];
  node?: string[];
  [key: string]: unknown;
}

export interface TopicMetadataApiResponse {
  status: number;
  data?: TopicMetadata[];
  error?: TopicMetadataApiError;
}

export interface CreateTopicMetadataApiResponse {
  status: number;
  data?: TopicMetadata;
  error?: TopicMetadataApiError;
}

export interface UpdateTopicMetadataApiResponse {
  status: number;
  data?: TopicMetadata;
  error?: TopicMetadataApiError;
}

// FormData is created in the calling function (hooks)

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/content/topics`;

/**
 * Reusable function to handle network errors
 * Returns a standardized error response with status 500
 */
function handleNetworkError(error: unknown): {
  status: number;
  error: TopicMetadataApiError;
} {
  if (error instanceof Error) {
    return {
      status: 500,
      error: {
        error: error.message || 'Network error occurred',
      },
    };
  }
  return {
    status: 500,
    error: {
      error: 'An unexpected error occurred',
    },
  };
}

/**
 * Reusable function to handle API errors
 * Returns a standardized error response
 */
function handleApiError(
  status: number,
  errorData: unknown
): {
  status: number;
  error: TopicMetadataApiError;
} {
  return {
    status,
    error: (errorData as TopicMetadataApiError) || {
      error: 'An error occurred',
    },
  };
}

/**
 * Get topic metadata
 * GET /topics/{topic_id}/metadata/
 */
export async function getTopicMetadata(
  topicId: string
): Promise<TopicMetadataApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/${topicId}/metadata/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    if (response.status === 200) {
      const data = await response.json();
      return {
        status: 200,
        data: Array.isArray(data) ? data : [],
      };
    }

    return handleApiError(
      response.status,
      await response.json().catch(() => ({}))
    );
  } catch (error) {
    return handleNetworkError(error);
  }
}

/**
 * Create topic metadata
 * POST /topics/{topic_id}/metadata/
 */
export async function createTopicMetadata(
  topicId: string,
  formData: FormData
): Promise<CreateTopicMetadataApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/${topicId}/metadata/`, {
      method: 'POST',
      body: formData,
    });

    if (response.status === 201) {
      const data = await response.json();
      return {
        status: 201,
        data: data as TopicMetadata,
      };
    }

    return handleApiError(
      response.status,
      await response.json().catch(() => ({}))
    );
  } catch (error) {
    return handleNetworkError(error);
  }
}

/**
 * Update topic metadata (partial update)
 * PATCH /topics/{topic_id}/metadata/{id}/
 */
export async function updateTopicMetadata(
  topicId: string,
  metadataId: string,
  formData: FormData
): Promise<UpdateTopicMetadataApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${topicId}/metadata/${metadataId}/`,
      {
        method: 'PATCH',
        body: formData,
      }
    );

    if (response.status === 200) {
      const data = await response.json();
      return {
        status: 200,
        data: data as TopicMetadata,
      };
    }

    return handleApiError(
      response.status,
      await response.json().catch(() => ({}))
    );
  } catch (error) {
    return handleNetworkError(error);
  }
}
