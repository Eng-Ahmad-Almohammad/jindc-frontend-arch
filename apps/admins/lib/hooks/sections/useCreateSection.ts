import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  createSection,
  type CreateSectionApiResponse,
} from '../../actions/section-actions';
import { useToastHttpHandler } from '../useToastHttpHandler';

interface UseCreateSectionOptions {
  onSuccess?: (sectionId: string) => void;
  onValidationError?: (response: CreateSectionApiResponse) => void;
  onError?: (error: unknown) => void;
}

interface CreateSectionVariables {
  topicId: string;
  name_en: string;
  name_ar: string;
}

export function useCreateSection(options?: UseCreateSectionOptions) {
  const { t } = useTranslation('topics');
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<CreateSectionApiResponse, Error, CreateSectionVariables>({
    mutationFn: ({ topicId, name_en, name_ar }) =>
      createSection(topicId, {
        name_en,
        name_ar,
      }),
    onSuccess: (response, variables) => {
      if (response.status === 201 && response.data) {
        const newSectionId = response.data.id;

        queryClient.invalidateQueries({
          queryKey: ['content-tree', variables.topicId],
        });
        queryClient.invalidateQueries({ queryKey: ['topics'] });

        showToast(
          'success',
          t('addSectionSuccessTitle', { defaultValue: 'Section Added' }),
          t('addSectionSuccessMessage', {
            defaultValue: 'Section has been added successfully.',
          })
        );

        options?.onSuccess?.(newSectionId as string);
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
              'An error occurred while adding the section.';
            showToast('error', 'Error', errorMessage);
          }
      }
    },
    onError: (error) => {
      handleException(error);
      options?.onError?.(error);
    },
  });
}
