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

export interface ContentTreeSection {
  id: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  parent?: string;
  folders?: ContentTreeFolder[];
  has_metadata?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ContentTreeTopic {
  id: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  sections?: ContentTreeSection[];
  created_at?: string;
  updated_at?: string;
}

export interface ContentTreeApiError {
  error?: string;
  detail?: string;
  [key: string]: unknown;
}

export interface ContentTreeApiResponse {
  status: number;
  data?: ContentTreeTopic | ContentTreeTopic[];
  error?: ContentTreeApiError;
}

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/content`;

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
): Promise<{ status: number; error: ContentTreeApiError }> {
  let errorData: ContentTreeApiError = { error: 'Unknown error occurred' };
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

export async function getContentTree(
  nodeId?: string
): Promise<ContentTreeApiResponse> {
  try {
    const url = new URL(`${API_BASE_URL}/tree/`);
    if (nodeId) {
      url.searchParams.set('node_id', nodeId);
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    const status = response.status;

    if (status === 200) {
      const data: ContentTreeTopic | ContentTreeTopic[] = await response.json();
      return { status, data };
    }

    return await handleApiError(response);
  } catch (error) {
    return handleNetworkError(error);
  }
}
