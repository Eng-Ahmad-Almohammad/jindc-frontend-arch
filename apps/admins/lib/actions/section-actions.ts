'use server';

export interface Section {
  id: string;
  type: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  parent: string;
  children_count: number;
  kpi_count: number;
  has_metadata: boolean;
  created_at: string;
  updated_at: string;
}

export interface SectionApiError {
  error?: string;
  detail?: string;
  name_en?: string[];
  name_ar?: string[];
  [key: string]: unknown;
}

export interface SectionApiResponse {
  status: number;
  data?: Section[];
  error?: SectionApiError;
}

export interface CreateSectionInput {
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
}

export interface CreateSectionApiResponse {
  status: number;
  data?: Section;
  error?: SectionApiError;
}

export interface UpdateSectionApiResponse {
  status: number;
  data?: Section;
  error?: SectionApiError;
}

export interface DeleteSectionApiResponse {
  status: number;
  error?: SectionApiError;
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
): Promise<{ status: number; error: SectionApiError }> {
  let errorData: SectionApiError = { error: 'Unknown error occurred' };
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

export async function createSection(
  topicId: string,
  input: CreateSectionInput
): Promise<CreateSectionApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/${topicId}/sections/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    const status = response.status;

    if (status === 201) {
      const data: Section = await response.json();
      return { status, data };
    }

    return await handleApiError(response);
  } catch (error) {
    return handleNetworkError(error);
  }
}

export async function updateSection(
  topicId: string,
  sectionId: string,
  input: Partial<CreateSectionInput>
): Promise<UpdateSectionApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      }
    );

    const status = response.status;

    if (status === 200) {
      const data: Section = await response.json();
      return { status, data };
    }

    return await handleApiError(response);
  } catch (error) {
    return handleNetworkError(error);
  }
}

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
      }
    );

    const status = response.status;

    if (status === 204) {
      return { status };
    }

    return await handleApiError(response);
  } catch (error) {
    return handleNetworkError(error);
  }
}
