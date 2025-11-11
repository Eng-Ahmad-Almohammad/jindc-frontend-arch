'use server';

export interface ContentTreeDataset {
  id: string | number;
  name_en: string;
  name_ar: string;
  superset_dataset_id?: string | null;
  is_published?: boolean;
}

export interface ContentTreeFolder {
  id: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  datasets?: ContentTreeDataset[];
}

export interface Folder {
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

export interface FolderApiError {
  error?: string;
  detail?: string;
  name_en?: string[];
  name_ar?: string[];
  [key: string]: unknown;
}

export interface FolderListApiResponse {
  status: number;
  data?: Folder[];
  error?: FolderApiError;
}

export interface CreateFolderInput {
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
}

export interface CreateFolderApiResponse {
  status: number;
  data?: Folder;
  error?: FolderApiError;
}

export type UpdateFolderInput = Partial<CreateFolderInput>;

export interface UpdateFolderApiResponse {
  status: number;
  data?: Folder;
  error?: FolderApiError;
}

export interface DeleteFolderApiResponse {
  status: number;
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

export async function getSectionFolders(
  topicId: string,
  sectionId: string
): Promise<FolderListApiResponse> {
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

export async function createFolder(
  topicId: string,
  sectionId: string,
  input: CreateFolderInput
): Promise<CreateFolderApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/folders/`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      }
    );

    const status = response.status;

    if (status === 201) {
      const data: Folder = await response.json();
      return { status, data };
    }

    return await handleApiError(response);
  } catch (error) {
    return handleNetworkError(error);
  }
}

export async function updateFolder(
  topicId: string,
  sectionId: string,
  folderId: string,
  input: UpdateFolderInput
): Promise<UpdateFolderApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/folders/${folderId}/`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      }
    );

    const status = response.status;

    if (status === 200) {
      const data: Folder = await response.json();
      return { status, data };
    }

    return await handleApiError(response);
  } catch (error) {
    return handleNetworkError(error);
  }
}

export async function deleteFolder(
  topicId: string,
  sectionId: string,
  folderId: string
): Promise<DeleteFolderApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${topicId}/sections/${sectionId}/folders/${folderId}/`,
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
