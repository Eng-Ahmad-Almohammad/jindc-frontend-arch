import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { deleteFolder } from '@/lib/actions/folder-actions';
import type { DeleteFolderApiResponse } from '@/lib/actions/folder-actions';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';

interface UseDeleteFolderOptions {
  onSuccess?: () => void;
  onError?: (error: unknown) => void;
}

interface DeleteFolderVariables {
  topicId: string;
  sectionId: string;
  folderId: string;
}

export function useDeleteFolder(options?: UseDeleteFolderOptions) {
  const { t } = useTranslation('topics');
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<DeleteFolderApiResponse, Error, DeleteFolderVariables>({
    mutationFn: ({ topicId, sectionId, folderId }) =>
      deleteFolder(topicId, sectionId, folderId),
    onSuccess: (response, variables) => {
      if (response.status === 204) {
        queryClient.invalidateQueries({
          queryKey: ['content-tree', variables.topicId],
        });

        showToast(
          'success',
          t('deleteFolderSuccessTitle', {
            defaultValue: 'Folder Deleted',
          }),
          t('deleteFolderSuccessMessage', {
            defaultValue: 'Folder has been deleted successfully.',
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
            t('folderErrors.folderNotFoundMessage', {
              defaultValue: 'Folder not found.',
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
