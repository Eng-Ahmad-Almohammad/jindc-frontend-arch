import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { createDatasetConfiguration } from '@/lib/actions/dataset-configuration-actions';
import { useToastHttpHandler } from './useToastHttpHandler';
import type { CreateDatasetConfigurationApiResponse } from '@/lib/actions/dataset-configuration-actions';

interface UseCreateDatasetConfigurationOptions {
  onSuccess?: (configurationId: string, apiUrl: string) => void;
  onError?: (error: unknown) => void;
}

export function useCreateDatasetConfiguration(
  options?: UseCreateDatasetConfigurationOptions
) {
  const { t } = useTranslation('sections');
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<
    CreateDatasetConfigurationApiResponse,
    Error,
    { datasetId: string; columns: string[] }
  >({
    mutationFn: ({ datasetId, columns }) =>
      createDatasetConfiguration(datasetId, columns),
    onSuccess: (response) => {
      if (response.status === 201 && response.data) {
        const configurationId = response.data.id;
        // Construct full API URL by appending the base URL to the relative path
        const apiBaseUrl = process.env.NEXT_PUBLIC_BASE_BACKEND_API || '';
        // Remove trailing slash from base URL if present, response.url already starts with /
        const baseUrl = apiBaseUrl.endsWith('/')
          ? apiBaseUrl.slice(0, -1)
          : apiBaseUrl;
        const apiUrl = `${baseUrl}${response.data.url}`;

        // Show success toast
        showToast(
          'success',
          t('apiCreatedSuccessTitle', {
            defaultValue: 'API Created',
          }),
          t('apiCreatedSuccessMessage', {
            defaultValue: 'API configuration has been created successfully.',
          })
        );

        // Call custom success handler
        options?.onSuccess?.(configurationId, apiUrl);
      } else {
        // Handle validation errors from API
        if (response.status === 400 && response.error) {
          // Extract error messages
          const errorMessages: string[] = [];
          if (response.error.dataset_id) {
            errorMessages.push(
              ...(Array.isArray(response.error.dataset_id)
                ? response.error.dataset_id
                : [response.error.dataset_id])
            );
          }
          if (response.error.columns) {
            errorMessages.push(
              ...(Array.isArray(response.error.columns)
                ? response.error.columns
                : [response.error.columns])
            );
          }
          if (errorMessages.length > 0) {
            showToast('error', 'Validation Error', errorMessages.join(', '));
          } else {
            const errorMessage =
              (response.error.error as string) ||
              (response.error.detail as string) ||
              'Failed to create API configuration.';
            showToast('error', 'Error', errorMessage);
          }
          // Return error for component to handle
          options?.onError?.(response);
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
                  defaultValue: 'Dataset not found.',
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
                  'An error occurred while creating the API configuration.';
                showToast('error', 'Error', errorMessage);
              }
          }
        }
      }
    },
    onError: (error) => {
      handleException(error);
      options?.onError?.(error);
    },
  });
}
