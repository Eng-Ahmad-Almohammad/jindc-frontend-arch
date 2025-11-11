import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  updateFolder,
  type UpdateFolderApiResponse,
} from '@/lib/actions/folder-actions';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';

interface UseUpdateFolderOptions {
  onSuccess?: () => void;
  onValidationError?: (response: UpdateFolderApiResponse) => void;
  onError?: (error: unknown) => void;
}

interface UpdateFolderVariables {
  topicId: string;
  sectionId: string;
  folderId: string;
  name_en?: string;
  name_ar?: string;
  description_en?: string | null;
  description_ar?: string | null;
}

export function useUpdateFolder(options?: UseUpdateFolderOptions) {
  const { t } = useTranslation('topics');
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<UpdateFolderApiResponse, Error, UpdateFolderVariables>({
    mutationFn: ({
      topicId,
      sectionId,
      folderId,
      name_en,
      name_ar,
      description_en,
      description_ar,
    }) =>
      updateFolder(topicId, sectionId, folderId, {
        name_en,
        name_ar,
        description_en,
        description_ar,
      }),
    onSuccess: (response, variables) => {
      if (response.status === 200 && response.data) {
        queryClient.invalidateQueries({
          queryKey: ['content-tree', variables.topicId],
        });

        showToast(
          'success',
          t('updateFolderSuccessTitle', { defaultValue: 'Folder Updated' }),
          t('updateFolderSuccessMessage', {
            defaultValue: 'Folder has been updated successfully.',
          })
        );

        options?.onSuccess?.();
        return;
      }

      if (response.status === 400) {
        options?.onValidationError?.(response);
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
