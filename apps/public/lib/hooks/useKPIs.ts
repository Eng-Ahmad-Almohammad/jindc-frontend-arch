'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getKPIs } from '../actions/kpi-actions';
import type { KPI } from '../types/kpi';
import { useToastHttpHandler } from './useToastHttpHandler';

interface UseKPIsOptions {
  enabled?: boolean;
  onError?: (error: unknown) => void;
}

/**
 * Hook to fetch KPIs for a specific placement
 * @param place - Placement type: 'main', 'gov', 'topic', or 'section'
 * @param id - Optional entity ID (required when place is 'gov', 'topic', or 'section')
 * @param options - Optional configuration
 */
export function useKPIs(
  place: 'main' | 'gov' | 'topic' | 'section',
  id?: string,
  options?: UseKPIsOptions
) {
  const { t } = useTranslation('homepage');
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useQuery<KPI[] | null, Error>({
    queryKey: ['kpis', place, id],
    queryFn: async () => {
      try {
        const response = await getKPIs(place, id);

        if (response.status === 200 && response.data) {
          return response.data;
        } else {
          // Handle validation errors from API
          if (response.status === 400 && response.error) {
            // Return error for component to handle
            options?.onError?.(response);
            return null;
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
                  t('errors.notFoundTitle'),
                  t('errors.notFoundMessage')
                );
                break;
              case 429:
                showToast(
                  'warning',
                  t('errors.rateLimitTitle'),
                  t('errors.rateLimitMessage')
                );
                break;
              case 500:
                showToast(
                  'error',
                  t('errors.serverErrorTitle'),
                  t('errors.serverErrorMessage')
                );
                break;
              default:
                if (response.error) {
                  const errorMessage =
                    (response.error.error as string) ||
                    (Array.isArray(response.error.detail)
                      ? response.error.detail.join(', ')
                      : (response.error.detail as string)) ||
                    t('errorLoadingData');
                  showToast('error', 'Error', errorMessage);
                }
            }
            options?.onError?.(response);
            return null;
          }
        }
      } catch (error: unknown) {
        handleException(error);
        options?.onError?.(error);
        throw error; // Keep query in error state
      }
    },
    enabled: options?.enabled !== false && !!place,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1, // Retry once on failure
  });
}
