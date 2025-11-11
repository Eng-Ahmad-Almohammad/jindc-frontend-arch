import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { deleteSection } from '@/lib/actions/section-actions';
import type { DeleteSectionApiResponse } from '@/lib/actions/section-actions';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';

interface UseDeleteSectionOptions {
  onSuccess?: () => void;
  onError?: (error: unknown) => void;
}

interface DeleteSectionVariables {
  topicId: string;
  sectionId: string;
}

export function useDeleteSection(options?: UseDeleteSectionOptions) {
  const { t } = useTranslation('topics');
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<DeleteSectionApiResponse, Error, DeleteSectionVariables>({
    mutationFn: ({ topicId, sectionId }) => deleteSection(topicId, sectionId),
    onSuccess: (response, variables) => {
      if (response.status === 204) {
        queryClient.invalidateQueries({
          queryKey: ['content-tree', variables.topicId],
        });
        queryClient.invalidateQueries({ queryKey: ['topics'] });

        showToast(
          'success',
          t('deleteSectionSuccessTitle', {
            defaultValue: 'Section Deleted',
          }),
          t('deleteSectionSuccessMessage', {
            defaultValue: 'Section has been deleted successfully.',
          })
        );

        options?.onSuccess?.();
        return;
      }

      const status = response.status;
      switch (status) {
        case 400:
          showToast(
            'error',
            t('errors.validationTitle', { defaultValue: 'Validation Error' }),
            t('errors.validationMessage', {
              defaultValue: 'Please check your input and try again.',
            })
          );
          break;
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
            t('sectionErrors.sectionNotFoundMessage', {
              defaultValue: 'Section not found.',
            })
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
              (response.error.detail as string) ||
              t('errors.somethingWentWrongMessage', {
                defaultValue: 'Please try again later.',
              });
            showToast(
              'error',
              t('errors.somethingWentWrongTitle', {
                defaultValue: 'Something went wrong',
              }),
              errorMessage
            );
          }
      }

      options?.onError?.(response);
    },
    onError: (error) => {
      handleException(error);
      options?.onError?.(error);
    },
  });
}
