'use server';

import type { Section, SectionMetadata } from '../types/section';

export interface SectionApiError {
  error?: string;
  detail?: string;
  name_en?: string[];
  name_ar?: string[];
  description_en?: string[];
  description_ar?: string[];
  parent?: string[];
  type?: string[];
  metadata?: string[];
  methodology_en?: string[];
  methodology_ar?: string[];
  metadata_file?: string[];
  node?: string[];
  [key: string]: unknown;
}

export interface SectionApiResponse {
  status: number;
  data?: Section[];
  error?: SectionApiError;
}

export interface SingleSectionApiResponse {
  status: number;
  data?: Section;
  error?: SectionApiError;
}

export interface SectionMetadataApiResponse {
  status: number;
  data?: SectionMetadata[];
  error?: SectionApiError;
}

export interface SingleSectionMetadataApiResponse {
  status: number;
  data?: SectionMetadata;
  error?: SectionApiError;
}

export interface DeleteSectionApiResponse {
  status: number;
  error?: SectionApiError;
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
): Promise<{ status: number; error: SectionApiError }> {
  let errorData: SectionApiError = { error: 'Unknown error occurred' };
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
 * List all sections for a topic
 * @param topicId - Topic ID (string ULID/UUID)
 * @returns Response object with status, data (array of sections), or error
 */
export async function getSections(
  topicId: string
): Promise<SectionApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/${topicId}/sections/`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    const status = response.status;

    if (status === 200) {
      const data: Section[] = await response.json();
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
 * Retrieve a single section by ID
 * @param topicId - Topic ID (string ULID/UUID)
 * @param sectionId - Section ID (string ULID/UUID)
 * @returns Response object with status, data (single section), or error
 */
export async function getSection(
  topicId: string,
  sectionId: string
): Promise<SingleSectionApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/`,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      }
    );

    const status = response.status;

    if (status === 200) {
      const data: Section = await response.json();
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
 * Create a new section
 * @param topicId - Topic ID (string ULID/UUID)
 * @param sectionData - Section data (name_en, name_ar, description_en, description_ar, metadata)
 * @returns Response object with status, data (created section), or error
 */
export async function createSection(
  topicId: string,
  sectionData: {
    name_en: string;
    name_ar: string;
    description_en?: string | null;
    description_ar?: string | null;
    metadata?: Record<string, unknown>;
  }
): Promise<SingleSectionApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/${topicId}/sections/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sectionData),
      cache: 'no-store',
    });

    const status = response.status;

    if (status === 201) {
      const data: Section = await response.json();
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
 * Update a section (full update)
 * @param topicId - Topic ID (string ULID/UUID)
 * @param sectionId - Section ID (string ULID/UUID)
 * @param sectionData - Section data (all required fields)
 * @returns Response object with status, data (updated section), or error
 */
export async function updateSection(
  topicId: string,
  sectionId: string,
  sectionData: {
    name_en: string;
    name_ar: string;
    description_en?: string | null;
    description_ar?: string | null;
    metadata?: Record<string, unknown>;
  }
): Promise<SingleSectionApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sectionData),
        cache: 'no-store',
      }
    );

    const status = response.status;

    if (status === 200) {
      const data: Section = await response.json();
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
 * Partially update a section
 * @param topicId - Topic ID (string ULID/UUID)
 * @param sectionId - Section ID (string ULID/UUID)
 * @param sectionData - Partial section data
 * @returns Response object with status, data (updated section), or error
 */
export async function patchSection(
  topicId: string,
  sectionId: string,
  sectionData: Partial<{
    name_en: string;
    name_ar: string;
    description_en?: string | null;
    description_ar?: string | null;
    metadata?: Record<string, unknown>;
  }>
): Promise<SingleSectionApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sectionData),
        cache: 'no-store',
      }
    );

    const status = response.status;

    if (status === 200) {
      const data: Section = await response.json();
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
 * Delete a section
 * @param topicId - Topic ID (string ULID/UUID)
 * @param sectionId - Section ID (string ULID/UUID)
 * @returns Response object with status or error
 */
export async function deleteSection(
  topicId: string,
  sectionId: string
): Promise<DeleteSectionApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/`,
      {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      }
    );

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

/**
 * List section metadata
 * @param topicId - Topic ID (string ULID/UUID)
 * @param sectionId - Section ID (string ULID/UUID)
 * @returns Response object with status, data (array of metadata), or error
 */
export async function getSectionMetadata(
  topicId: string,
  sectionId: string
): Promise<SectionMetadataApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/metadata/`,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      }
    );

    const status = response.status;

    if (status === 200) {
      const data: SectionMetadata[] = await response.json();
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
 * Retrieve a single section metadata by ID
 * @param topicId - Topic ID (string ULID/UUID)
 * @param sectionId - Section ID (string ULID/UUID)
 * @param metadataId - Metadata ID (number)
 * @returns Response object with status, data (single metadata), or error
 */
export async function getSingleSectionMetadata(
  topicId: string,
  sectionId: string,
  metadataId: number
): Promise<SingleSectionMetadataApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/metadata/${metadataId}/`,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      }
    );

    const status = response.status;

    if (status === 200) {
      const data: SectionMetadata = await response.json();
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
 * Create section metadata
 * @param topicId - Topic ID (string ULID/UUID)
 * @param sectionId - Section ID (string ULID/UUID)
 * @param metadataData - Metadata data with optional file
 * @returns Response object with status, data (created metadata), or error
 */
export async function createSectionMetadata(
  topicId: string,
  sectionId: string,
  metadataData: {
    methodology_en?: string | null;
    methodology_ar?: string | null;
    metadata_file?: File | null;
  }
): Promise<SingleSectionMetadataApiResponse> {
  try {
    const formData = new FormData();

    if (metadataData.methodology_en !== undefined) {
      formData.append('methodology_en', metadataData.methodology_en || '');
    }
    if (metadataData.methodology_ar !== undefined) {
      formData.append('methodology_ar', metadataData.methodology_ar || '');
    }
    if (metadataData.metadata_file) {
      formData.append('metadata_file', metadataData.metadata_file);
    }

    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/metadata/`,
      {
        method: 'POST',
        body: formData,
        cache: 'no-store',
      }
    );

    const status = response.status;

    if (status === 201) {
      const data: SectionMetadata = await response.json();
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
 * Update section metadata (full update)
 * @param topicId - Topic ID (string ULID/UUID)
 * @param sectionId - Section ID (string ULID/UUID)
 * @param metadataId - Metadata ID (number)
 * @param metadataData - Metadata data
 * @returns Response object with status, data (updated metadata), or error
 */
export async function updateSectionMetadata(
  topicId: string,
  sectionId: string,
  metadataId: number,
  metadataData: {
    methodology_en?: string | null;
    methodology_ar?: string | null;
    metadata_file?: File | null;
  }
): Promise<SingleSectionMetadataApiResponse> {
  try {
    const formData = new FormData();

    if (metadataData.methodology_en !== undefined) {
      formData.append('methodology_en', metadataData.methodology_en || '');
    }
    if (metadataData.methodology_ar !== undefined) {
      formData.append('methodology_ar', metadataData.methodology_ar || '');
    }
    if (metadataData.metadata_file) {
      formData.append('metadata_file', metadataData.metadata_file);
    }

    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/metadata/${metadataId}/`,
      {
        method: 'PUT',
        body: formData,
        cache: 'no-store',
      }
    );

    const status = response.status;

    if (status === 200) {
      const data: SectionMetadata = await response.json();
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
 * Partially update section metadata
 * @param topicId - Topic ID (string ULID/UUID)
 * @param sectionId - Section ID (string ULID/UUID)
 * @param metadataId - Metadata ID (number)
 * @param metadataData - Partial metadata data
 * @returns Response object with status, data (updated metadata), or error
 */
export async function patchSectionMetadata(
  topicId: string,
  sectionId: string,
  metadataId: number,
  metadataData: Partial<{
    methodology_en?: string | null;
    methodology_ar?: string | null;
    metadata_file?: File | null;
  }>
): Promise<SingleSectionMetadataApiResponse> {
  try {
    const formData = new FormData();

    if (metadataData.methodology_en !== undefined) {
      formData.append('methodology_en', metadataData.methodology_en || '');
    }
    if (metadataData.methodology_ar !== undefined) {
      formData.append('methodology_ar', metadataData.methodology_ar || '');
    }
    if (metadataData.metadata_file !== undefined) {
      if (metadataData.metadata_file === null) {
        // To remove file, send empty string or null
        formData.append('metadata_file', '');
      } else if (metadataData.metadata_file) {
        formData.append('metadata_file', metadataData.metadata_file);
      }
    }

    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/metadata/${metadataId}/`,
      {
        method: 'PATCH',
        body: formData,
        cache: 'no-store',
      }
    );

    const status = response.status;

    if (status === 200) {
      const data: SectionMetadata = await response.json();
      return { status, data };
    }

    // Handle error responses
    return await handleApiError(response);
  } catch (error) {
    // Network or other errors
    return handleNetworkError(error);
  }
}

