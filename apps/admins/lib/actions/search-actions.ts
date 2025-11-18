'use server';

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/search`;

export interface SearchResult {
  id: string | number;
  type: string;
  title_en: string;
  title_ar: string;
  description_en?: string;
  description_ar?: string;
  parent?: SearchResultParent | null;
  rank?: number | null;
  source: string;
  superset_dataset_id?: string;
  is_published?: boolean;
}

export interface SearchResultParent {
  id: string;
  type: string;
  title_en: string;
  title_ar: string;
  description_en?: string;
  description_ar?: string;
  parent: SearchResultParent | null;
}

export interface SearchResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: SearchResult[];
}

export interface SearchApiError {
  error?: string;
  detail?: string;
  [key: string]: unknown;
}

export interface SearchApiResponse {
  status: number;
  data?: SearchResponse;
  error?: SearchApiError;
}

type SearchParams = {
  q: string;
  limit?: number;
  offset?: number;
  providers?: string;
  type?: string;
  is_published?: boolean;
};

function buildQuery(params: SearchParams): string {
  const search = new URLSearchParams();
  
  if (params.q) {
    search.set('q', params.q.trim());
  }
  if (typeof params.limit === 'number') {
    search.set('limit', String(params.limit));
  }
  if (typeof params.offset === 'number') {
    search.set('offset', String(params.offset));
  }
  if (params.providers) {
    search.set('providers', params.providers);
  }
  if (params.type) {
    search.set('type', params.type);
  }
  if (typeof params.is_published === 'boolean') {
    search.set('is_published', params.is_published ? 'true' : 'false');
  }
  
  const query = search.toString();
  return query ? `?${query}` : '';
}

export async function searchContent(
  params: SearchParams
): Promise<SearchApiResponse> {
  try {
    const queryString = buildQuery(params);
    const response = await fetch(`${API_BASE_URL}/${queryString}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    const status = response.status;
    if (status === 200) {
      const data: SearchResponse = await response.json();
      return { status, data };
    }

    let errorData: SearchApiError = {
      error: response.statusText || `HTTP ${status}`,
    };
    try {
      errorData = (await response.json()) as SearchApiError;
    } catch {
      // Ignore JSON parsing errors, fall back to default errorData
    }

    return {
      status,
      error: errorData,
    };
  } catch (error) {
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

