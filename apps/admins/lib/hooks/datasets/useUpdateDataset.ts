import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  updateDatasetById,
  type UpdateDatasetPayload,
  type UpdateDatasetApiResponse,
  type UpdatedDataset,
} from '@/lib/actions/update-dataset-actions';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';

interface UseUpdateDatasetOptions {
  onSuccess?: (dataset: UpdatedDataset) => void;
  onError?: (error: UpdateDatasetApiResponse | unknown) => void;
  suppressSuccessToast?: boolean;
}

export function useUpdateDataset(options?: UseUpdateDatasetOptions) {
  const { t } = useTranslation('datasets');
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<
    UpdateDatasetApiResponse,
    Error,
    { id: string; payload: UpdateDatasetPayload }
  >({
    mutationFn: ({ id, payload }) => updateDatasetById(id, payload),
    onSuccess: (response) => {
      if (response.status === 200 && response.data) {
        queryClient.invalidateQueries({ queryKey: ['published-datasets'] });
        if (!options?.suppressSuccessToast) {
          showToast(
            'success',
            t('updateSuccessTitle', { defaultValue: 'Dataset Updated' }),
            t('updateSuccessMessage', {
              defaultValue: 'The dataset has been updated successfully.',
            })
          );
        }
        options?.onSuccess?.(response.data);
        return;
      }

      const status = response.status;
      switch (status) {
        case 400:
          options?.onError?.(response);
          break;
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
            t('errors.notFoundMessage', {
              defaultValue: 'Dataset not found.',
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
              t('errors.serverErrorMessage', {
                defaultValue:
                  'An internal server error occurred. Please try again later.',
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
