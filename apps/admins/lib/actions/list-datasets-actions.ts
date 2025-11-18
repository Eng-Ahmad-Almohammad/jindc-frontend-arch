'use server';

import type {
  ListedDatasetsApiResponse,
  ListedDatasetsPage,
} from '@/lib/types/listed-dataset';

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/superset`;

type ListDatasetsParams = {
  limit?: number;
  offset?: number;
  is_published?: boolean;
};

function buildQuery(params: ListDatasetsParams): string {
  const search = new URLSearchParams();
  if (typeof params.limit === 'number')
    search.set('limit', String(params.limit));
  if (typeof params.offset === 'number')
    search.set('offset', String(params.offset));
  if (typeof params.is_published === 'boolean') {
    search.set('is_published', params.is_published ? 'true' : 'false');
  }
  const query = search.toString();
  return query ? `?${query}` : '';
}

export async function listDatasets(
  params: ListDatasetsParams
): Promise<ListedDatasetsApiResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/datasets/${buildQuery(params)}`,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      }
    );

    const status = response.status;
    if (status === 200) {
      const data: ListedDatasetsPage = await response.json();
      return { status, data };
    }

    let errorData: unknown;
    try {
      errorData = await response.json();
    } catch {
      errorData = { error: response.statusText || `HTTP ${status}` };
    }
    return { status, error: errorData as Record<string, unknown> };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Network error occurred';
    return {
      status: 500,
      error: { error: message, detail: 'Failed to connect to the server' },
    };
  }
}
