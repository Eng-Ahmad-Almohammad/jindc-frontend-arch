'use server';

import type { Section } from './section-actions';

export interface Folder {
  id: string;
  type: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  parent: string;
  children_count: number;
  has_metadata?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface FolderApiError {
  error?: string;
  detail?: string;
  [key: string]: unknown;
}

export interface SectionApiResponse {
  status: number;
  data?: Section[];
  error?: FolderApiError;
}

export interface FolderApiResponse {
  status: number;
  data?: Folder[];
  error?: FolderApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/content/topics`;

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
): Promise<{ status: number; error: FolderApiError }> {
  let errorData: FolderApiError = { error: 'Unknown error occurred' };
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

/**
 * Get sections for a specific topic
 */
export async function getTopicSections(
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

    return await handleApiError(response);
  } catch (error) {
    return handleNetworkError(error);
  }
}

/**
 * Get folders for a specific section
 */
export async function getSectionFolders(
  topicId: string,
  sectionId: string
): Promise<FolderApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/folders/`,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      }
    );

    const status = response.status;

    if (status === 200) {
      const data: Folder[] = await response.json();
      return { status, data };
    }

    return await handleApiError(response);
  } catch (error) {
    return handleNetworkError(error);
  }
}

