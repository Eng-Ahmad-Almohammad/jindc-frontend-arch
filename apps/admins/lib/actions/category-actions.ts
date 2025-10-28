import { Category, ApiError, CategoryNode } from '../types/category';

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/categories`;

export class CategoryApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors?: ApiError
  ) {
    super(message);
    this.name = 'CategoryApiError';
  }
}

async function handleApiResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorData: ApiError;
    try {
      errorData = await response.json();
    } catch {
      errorData = { error: 'Unknown error occurred' };
    }

    throw new CategoryApiError(
      errorData.detail || errorData.error || `HTTP ${response.status}`,
      response.status,
      errorData
    );
  }

  return response.json();
}

export async function getCategories(): Promise<Category[]> {
  const response = await fetch(`${API_BASE_URL}/`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });
  return handleApiResponse<Category[]>(response);
}

export async function getCategoryChildren(
  categoryId: string | number
): Promise<CategoryNode[]> {
  const response = await fetch(`${API_BASE_URL}/${categoryId}/children/`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });
  return handleApiResponse<CategoryNode[]>(response);
}

export interface CategoryContentsResponse {
  category: {
    id: string;
    name: string;
    description: string;
    parent: string | null;
    icon: string;
    order: number;
    full_path: string;
    descendants_count: {
      folders: number;
      dashboards: number;
      datasets: number;
    };
    is_active: boolean;
    created_at: string;
    updated_at: string;
  };
  breadcrumbs: Array<{ id: string; name: string }>;
  items: Array<{
    id: string;
    name: string;
    type: 'folder' | 'dashboard' | 'dataset';
    description: string | null;
    icon?: string;
    thumbnail_url?: string;
    created_at: string;
    updated_at: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    metadata: any;
  }>;
  total_count: number;
  counts: {
    folders: number;
    dashboards: number;
    datasets: number;
    total: number;
  };
}

export async function getCategoryContents(
  categoryId: string | number
): Promise<CategoryContentsResponse> {
  const response = await fetch(`${API_BASE_URL}/${categoryId}/contents/`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });
  return handleApiResponse<CategoryContentsResponse>(response);
}
export async function getCategoryTree(
  categoryId: string | number
): Promise<CategoryContentsResponse> {
  const response = await fetch(`${API_BASE_URL}/${categoryId}/tree/`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });
  return handleApiResponse<CategoryContentsResponse>(response);
}

export interface CreateCategoryInput {
  name: string;
  description?: string;
  parent?: string;
  icon?: string;
  order?: number;
}

export async function createCategory(
  body: CreateCategoryInput
): Promise<Category> {
  const response = await fetch(`${API_BASE_URL}/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
    body: JSON.stringify(body),
  });
  return handleApiResponse<Category>(response);
}
