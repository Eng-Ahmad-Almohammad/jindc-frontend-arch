import { useQuery } from '@tanstack/react-query';
import {
  searchContent,
  type SearchApiResponse,
} from '@/lib/actions/search-actions';

type UseSearchParams = {
  query: string;
  limit?: number;
  offset?: number;
  providers?: string;
  type?: string;
  isPublished?: boolean;
  enabled?: boolean;
};

export function useSearch({
  query,
  limit = 10,
  offset = 0,
  providers,
  type,
  isPublished,
  enabled = true,
}: UseSearchParams) {
  return useQuery<SearchApiResponse>({
    queryKey: [
      'search',
      { query, limit, offset, providers, type, isPublished },
    ],
    queryFn: () =>
      searchContent({
        q: query,
        limit,
        offset,
        providers,
        type,
        is_published:
          typeof isPublished === 'boolean' ? isPublished : undefined,
      }),
    enabled: enabled && query.trim().length > 0,
    staleTime: 1 * 1000,
    select: (response) => response,
  });
}
