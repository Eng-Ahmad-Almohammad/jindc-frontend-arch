import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import {
  publishSupersetDataset,
  type PublishSupersetDatasetApiResponse,
  type PublishSupersetDatasetPayload,
  type PublishedDataset,
} from '@/lib/actions/publish-superset-dataset-actions';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';

interface UsePublishSupersetDatasetOptions {
  onSuccess?: (dataset: PublishedDataset) => void;
  onError?: (error: PublishSupersetDatasetApiResponse | unknown) => void;
  suppressSuccessToast?: boolean;
}

export function usePublishSupersetDataset(
  options?: UsePublishSupersetDatasetOptions
) {
  const { t } = useTranslation('datasets');
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<
    PublishSupersetDatasetApiResponse,
    Error,
    PublishSupersetDatasetPayload
  >({
    mutationFn: (input) => publishSupersetDataset(input),
    onSuccess: (response) => {
      if (response.status === 201 && response.data) {
        queryClient.invalidateQueries({ queryKey: ['published-datasets'] });
        queryClient.invalidateQueries({
          queryKey: ['superset-available-datasets'],
        });

        if (!options?.suppressSuccessToast) {
          showToast(
            'success',
            t('publishSuccessTitle', { defaultValue: 'Dataset Published' }),
            t('publishSuccessMessage', {
              defaultValue: 'Dataset has been published successfully.',
            })
          );
        }

        options?.onSuccess?.(response.data);
        return;
      }

      if (response.status === 400 && response.error) {
        options?.onError?.(response);
        return;
      }

      const status = response.status;
      switch (status) {
        case 401:
          handleResponseLike({ status: 401 }, {});
          break;
        case 403:
          handleResponseLike(
            { status: 403 },
            {
              on403TitleKey: 'datasets:errors.noPermissionTitle',
              on403MessageKey: 'datasets:errors.noPermissionMessage',
            }
          );
          break;
        case 404:
          showToast(
            'error',
            t('errors.notFoundTitle', { defaultValue: 'Not Found' }),
            t('errors.datasetNotFoundMessage', {
              defaultValue: 'Dataset not found in Superset.',
            })
          );
          break;
        case 429:
          showToast(
            'warning',
            t('errors.rateLimitTitle', { defaultValue: 'Rate Limit Exceeded' }),
            t('errors.rateLimitMessage', {
              defaultValue: 'Too many requests. Please try again later.',
            })
          );
          break;
        case 500:
          showToast(
            'error',
            t('errors.serverErrorTitle', { defaultValue: 'Server Error' }),
            t('errors.serverErrorMessage', {
              defaultValue:
                'An internal server error occurred. Please try again later.',
            })
          );
          break;
        default:
          if (response.error) {
            const errorMessage =
              (response.error.error as string) ||
              (response.error.detail as string) ||
              t('errors.genericPublishError', {
                defaultValue: 'An error occurred while publishing the dataset.',
              });
            showToast(
              'error',
              t('errors.serverErrorTitle', { defaultValue: 'Server Error' }),
              errorMessage
            );
          } else {
            handleResponseLike(response, {});
          }
      }
    },
    onError: (error) => {
      handleException(error);
      options?.onError?.(error);
    },
  });
}
