import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  getDatasetData,
  type DatasetDataApiResponse,
} from '../actions/dataset-data-actions';
import type { DatasetDataRow } from '../types/dataset';
import { useToastHttpHandler } from './useToastHttpHandler';

/**
 * Hook to fetch dataset data by dataset ID
 * @param datasetId - Dataset ID (null to disable query)
 * @param options - Optional parameters for pagination
 * @param options.limit - Maximum number of rows to return
 * @param options.offset - Number of rows to skip
 */
export function useDatasetData(
  datasetId: string | null,
  options?: { limit?: number; offset?: number }
) {
  const { t } = useTranslation('layout');
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();
  return useQuery<{ data: DatasetDataRow[]; columns: string[] } | null, Error>({
    queryKey: ['dataset-data', datasetId, options?.limit, options?.offset],
    queryFn: async () => {
      if (!datasetId) {
        throw new Error('Dataset ID is required');
      }

      try {
        const response: DatasetDataApiResponse = await getDatasetData(
          datasetId,
          options
        );

        if (response.status === 200 && response.data) {
          return {
            data: response.data,
            columns: response.columns || [],
          };
        }

        // Handle validation errors from API
        if (response.status === 400 && response.error) {
          // Return error for component to handle
          const error = new Error(
            response.error?.error ||
              response.error?.detail ||
              `HTTP ${response.status}`
          ) as Error & {
            status?: number;
            response?: DatasetDataApiResponse;
          };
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
                  defaultValue: 'Dataset not found or not published.',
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
                  'Failed to fetch dataset data.';
                showToast('error', 'Error', errorMessage);
              }
          }

          // Throw error for React Query to handle
          const error = new Error(
            response.error?.error ||
              response.error?.detail ||
              `HTTP ${response.status}`
          ) as Error & {
            status?: number;
            response?: DatasetDataApiResponse;
          };
          error.status = response.status;
          error.response = response;
          throw error;
        }
      } catch (error: unknown) {
        handleException(error);
        throw error;
      }
    },
    enabled: !!datasetId,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}
