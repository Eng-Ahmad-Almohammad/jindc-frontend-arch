import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  createFolder,
  type CreateFolderApiResponse,
} from '@/lib/actions/folder-actions';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';

interface UseCreateFolderOptions {
  onSuccess?: (folderId: string) => void;
  onValidationError?: (response: CreateFolderApiResponse) => void;
  onError?: (error: unknown) => void;
}

interface CreateFolderVariables {
  topicId: string;
  sectionId: string;
  name_en: string;
  name_ar: string;
}

export function useCreateFolder(options?: UseCreateFolderOptions) {
  const { t } = useTranslation('topics');
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<CreateFolderApiResponse, Error, CreateFolderVariables>({
    mutationFn: ({ topicId, sectionId, name_en, name_ar }) =>
      createFolder(topicId, sectionId, {
        name_en,
        name_ar,
      }),
    onSuccess: (response, variables) => {
      if (response.status === 201 && response.data) {
        const newFolderId = response.data.id;

        queryClient.invalidateQueries({
          queryKey: ['content-tree', variables.topicId],
        });

        showToast(
          'success',
          t('addFolderSuccessTitle', { defaultValue: 'Folder Added' }),
          t('addFolderSuccessMessage', {
            defaultValue: 'Folder has been added successfully.',
          })
        );

        options?.onSuccess?.(newFolderId as string);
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
