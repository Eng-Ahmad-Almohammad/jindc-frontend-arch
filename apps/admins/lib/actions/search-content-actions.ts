'use server';

import type {
  SearchContentError,
  SearchContentResponse,
} from '../types/search-content';

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/search`;

interface GetContentNodeSearchParams {
  query: string;
  limit?: number;
  providers?: string[];
  types?: string[];
  signal?: AbortSignal;
}

export interface ContentNodeSearchApiResponse {
  status: number;
  data?: SearchContentResponse;
  error?: SearchContentError;
}

export async function getContentNodeSearchResults({
  query,
  limit = 100,
  providers = ['content_nodes'],
  types = ['folder'],
  signal,
}: GetContentNodeSearchParams): Promise<ContentNodeSearchApiResponse> {
  const trimmedQuery = query.trim();

  if (!trimmedQuery) {
    return {
      status: 400,
      error: { error: 'Missing search query' },
    };
  }

  const url = new URL(`${API_BASE_URL}/`);
  url.searchParams.set('q', trimmedQuery);
  if (providers.length > 0) {
    url.searchParams.set('providers', providers.join(','));
  }
  if (types.length > 0) {
    url.searchParams.set('type', types.join(','));
  }
  url.searchParams.set('limit', String(limit));

  try {
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
      signal,
    });

    if (!response.ok) {
      let errorData: SearchContentError;
      try {
        errorData = await response.json();
      } catch {
        errorData = { error: 'Unknown error occurred' };
      }

      return {
        status: response.status,
        error: errorData,
      };
    }

    const data = (await response.json()) as SearchContentResponse;
    return {
      status: 200,
      data,
    };
  } catch (error) {
    console.error('Failed to fetch search results:', error);
    const message =
      error instanceof Error ? error.message : 'Network error occurred';
    return {
      status: 500,
      error: {
        error: message,
        detail: message,
      },
    };
  }
}
