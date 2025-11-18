import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  deleteDatasetById,
  type DeleteDatasetApiResponse,
} from '@/lib/actions/delete-dataset-actions';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';

interface UseDeleteDatasetOptions {
  onSuccess?: (id: string) => void;
  onError?: (error: DeleteDatasetApiResponse | unknown) => void;
}

export function useDeleteDataset(options?: UseDeleteDatasetOptions) {
  const { t } = useTranslation('datasets');
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<DeleteDatasetApiResponse, Error, string>({
    mutationFn: (id: string) => deleteDatasetById(id),
    onSuccess: (response, variables) => {
      if (response.status === 204) {
        queryClient.invalidateQueries({ queryKey: ['published-datasets'] });
        showToast(
          'success',
          t('deleteSuccessTitle', { defaultValue: 'Dataset Deleted' }),
          t('deleteSuccessMessage', {
            defaultValue: 'The dataset has been deleted successfully.',
          })
        );
        options?.onSuccess?.(variables);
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
