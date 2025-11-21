import { useQuery } from '@tanstack/react-query';

import {
  getContentNodeSearchResults,
  type ContentNodeSearchApiResponse,
} from '../../actions/search-content-actions';
import type { SearchContentResponse } from '../../types/search-content';

export interface UseContentNodeSearchParams {
  query: string;
  limit?: number;
  enabled?: boolean;
  providers?: string[];
  types?: string[];
}

export function useContentNodeSearch({
  query,
  limit = 100,
  enabled = true,
  providers,
  types,
}: UseContentNodeSearchParams) {
  const trimmedQuery = query.trim();

  return useQuery<SearchContentResponse, Error>({
    queryKey: [
      'content-node-search',
      { query: trimmedQuery, limit, providers, types },
    ],
    enabled: enabled && trimmedQuery.length > 0,
    queryFn: async () => {
      const response: ContentNodeSearchApiResponse =
        await getContentNodeSearchResults({
          query: trimmedQuery,
          limit,
          providers,
          types,
        });

      if (response.status === 200 && response.data) {
        return response.data;
      }

      const error = new Error(
        response.error?.error ||
          response.error?.detail ||
          `HTTP ${response.status}`
      ) as Error & {
        status?: number;
        response?: ContentNodeSearchApiResponse;
      };
      error.status = response.status;
      error.response = response;

      throw error;
    },
    staleTime: 5 * 60 * 1000,
    placeholderData: (previousData) => previousData,
  });
}
