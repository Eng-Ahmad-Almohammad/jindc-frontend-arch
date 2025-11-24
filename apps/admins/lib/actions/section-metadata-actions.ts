'use server';

export interface SectionMetadata {
  id: string;
  node: string;
  methodology_en: string | null;
  methodology_ar: string | null;
  metadata_file: string | null;
  created_at: string;
  updated_at: string;
}

export interface SectionMetadataApiError {
  error?: string;
  detail?: string;
  methodology_en?: string[];
  methodology_ar?: string[];
  metadata_file?: string[];
  node?: string[];
  [key: string]: unknown;
}

export interface SectionMetadataApiResponse {
  status: number;
  data?: SectionMetadata[];
  error?: SectionMetadataApiError;
}

export interface CreateSectionMetadataApiResponse {
  status: number;
  data?: SectionMetadata;
  error?: SectionMetadataApiError;
}

export interface UpdateSectionMetadataApiResponse {
  status: number;
  data?: SectionMetadata;
  error?: SectionMetadataApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/content/topics`;

function handleNetworkError(error: unknown): {
  status: number;
  error: SectionMetadataApiError;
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

function handleApiError(
  status: number,
  errorData: unknown
): {
  status: number;
  error: SectionMetadataApiError;
} {
  return {
    status,
    error: (errorData as SectionMetadataApiError) || {
      error: 'An error occurred',
    },
  };
}

export async function getSectionMetadata(
  topicId: string,
  sectionId: string
): Promise<SectionMetadataApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/metadata/`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store',
      }
    );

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

export async function createSectionMetadata(
  topicId: string,
  sectionId: string,
  formData: FormData
): Promise<CreateSectionMetadataApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/metadata/`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (response.status === 201) {
      const data = await response.json();
      return {
        status: 201,
        data: data as SectionMetadata,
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

export async function updateSectionMetadata(
  topicId: string,
  sectionId: string,
  metadataId: string,
  formData: FormData
): Promise<UpdateSectionMetadataApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/metadata/${metadataId}/`,
      {
        method: 'PATCH',
        body: formData,
      }
    );

    if (response.status === 200) {
      const data = await response.json();
      return {
        status: 200,
        data: data as SectionMetadata,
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
