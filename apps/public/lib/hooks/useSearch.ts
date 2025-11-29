import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { searchContent, type SearchResponse } from '../actions/search-actions';
import type { SearchApiResponse, SearchParams } from '../types/search';
import { useToastHttpHandler } from './useToastHttpHandler';

export interface UseSearchParams extends SearchParams {
  enabled?: boolean;
}

/**
 * Hook to search content across all providers
 * @param params - Search parameters including query, filters, and pagination
 * @returns React Query result with search results
 */
export function useSearch({
  q,
  limit = 10,
  offset = 0,
  providers,
  type,
  is_published,
  enabled = true,
}: UseSearchParams) {
  const { t } = useTranslation('layout');
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  const trimmedQuery = q.trim();

  return useQuery<SearchApiResponse, Error>({
    queryKey: [
      'search',
      { q: trimmedQuery, limit, offset, providers, type, is_published },
    ],
    queryFn: async () => {
      try {
        const response: SearchResponse = await searchContent({
          q: trimmedQuery,
          limit,
          offset,
          providers,
          type,
          is_published,
        });

        if (response.status === 200 && response.data) {
          return response.data;
        }

        // Handle validation errors from API
        if (response.status === 400 && response.error) {
          // Return error for component to handle
          const error = new Error(
            response.error?.error ||
              response.error?.detail ||
              `HTTP ${response.status}`
          ) as Error & { status?: number; response?: SearchResponse };
          error.status = response.status;
          error.response = response;
          throw error;
        } else {
          // Handle other error statuses
          const status = response.status;
          switch (status) {
            case 401:
              handleResponseLike({ status: 401 }, {});
              break;
            case 403:
              handleResponseLike(
                { status: 403 },
                {
                  on403TitleKey: 'errors.noPermissionTitle',
                  on403MessageKey: 'errors.noPermissionMessage',
                }
              );
              break;
            case 404:
              showToast(
                'error',
                t('errors.notFoundTitle', { defaultValue: 'Not Found' }),
                t('errors.notFoundMessage', {
                  defaultValue: 'Search results not found.',
                })
              );
              break;
            case 429:
              showToast(
                'warning',
                t('errors.rateLimitTitle', { defaultValue: 'Rate Limit' }),
                t('errors.rateLimitMessage', {
                  defaultValue: 'Too many requests. Please try again later.',
                })
              );
              break;
            case 500:
              showToast(
                'error',
                t('errors.serverErrorTitle', {
                  defaultValue: 'Server Error',
                }),
                t('errors.serverErrorMessage', {
                  defaultValue: 'An internal server error occurred.',
                })
              );
              break;
            default:
              if (response.error) {
                const errorMessage =
                  (response.error.error as string) ||
                  (response.error.detail as string) ||
                  'Failed to perform search.';
                showToast('error', 'Error', errorMessage);
              }
          }

          // Throw error for React Query to handle
          const error = new Error(
            response.error?.error ||
              response.error?.detail ||
              `HTTP ${response.status}`
          ) as Error & { status?: number; response?: SearchResponse };
          error.status = response.status;
          error.response = response;
          throw error;
        }
      } catch (error: unknown) {
        handleException(error);
        throw error;
      }
    },
    enabled: enabled && trimmedQuery.length > 0,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}
