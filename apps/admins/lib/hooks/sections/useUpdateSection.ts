import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  updateSection,
  type UpdateSectionApiResponse,
  type Section,
} from '../../actions/section-actions';
import { useToastHttpHandler } from '../useToastHttpHandler';

interface UseUpdateSectionOptions {
  onSuccess?: (section: Section) => void;
  onValidationError?: (response: UpdateSectionApiResponse) => void;
  onError?: (error: unknown) => void;
}

interface UpdateSectionVariables {
  topicId: string;
  sectionId: string;
  name_ar?: string;
  name_en?: string;
  description_ar?: string | null;
  description_en?: string | null;
}

export function useUpdateSection(options?: UseUpdateSectionOptions) {
  const { t } = useTranslation('topics');
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<UpdateSectionApiResponse, Error, UpdateSectionVariables>({
    mutationFn: ({
      topicId,
      sectionId,
      name_ar,
      name_en,
      description_ar,
      description_en,
    }) =>
      updateSection(topicId, sectionId, {
        name_ar,
        name_en,
        description_ar,
        description_en,
      }),
    onSuccess: (response, variables) => {
      if (response.status === 200 && response.data) {
        queryClient.invalidateQueries({
          queryKey: ['content-tree', variables.topicId],
        });

        showToast(
          'success',
          t('updateSectionSuccessTitle', { defaultValue: 'Section Updated' }),
          t('updateSectionSuccessMessage', {
            defaultValue: 'Section has been updated successfully.',
          })
        );

        options?.onSuccess?.(response.data);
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
          handleResponseLike({ status: 404 }, {});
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
    },
    onError: (error) => {
      handleException(error);
      options?.onError?.(error);
    },
  });
}
