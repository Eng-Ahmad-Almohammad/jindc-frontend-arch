import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  createSectionMetadata,
  type CreateSectionMetadataApiResponse,
} from '@/lib/actions/section-metadata-actions';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';

interface CreateSectionMetadataVariables {
  topicId: string;
  sectionId: string;
  methodology_ar?: string | null;
  methodology_en?: string | null;
  metadata_file?: File | null;
}

export function useCreateSectionMetadata() {
  const { t } = useTranslation('topics');
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<
    CreateSectionMetadataApiResponse,
    Error,
    CreateSectionMetadataVariables
  >({
    mutationFn: ({
      topicId,
      sectionId,
      methodology_ar,
      methodology_en,
      metadata_file,
    }) => {
      const formData = new FormData();

      if (typeof methodology_ar === 'string') {
        formData.append('methodology_ar', methodology_ar);
      }
      if (typeof methodology_en === 'string') {
        formData.append('methodology_en', methodology_en);
      }
      if (metadata_file) {
        formData.append('metadata_file', metadata_file);
      }

      return createSectionMetadata(topicId, sectionId, formData);
    },
    onSuccess: (response, variables) => {
      if (
        (response.status === 200 || response.status === 201) &&
        response.data
      ) {
        queryClient.invalidateQueries({
          queryKey: [
            'section-metadata',
            variables.topicId,
            variables.sectionId,
          ],
        });

        showToast(
          'success',
          t('sectionMetadata.createSuccessTitle', {
            defaultValue: 'Section Metadata Created',
          }),
          t('sectionMetadata.createSuccessMessage', {
            defaultValue: 'Section metadata has been created successfully.',
          })
        );

        return;
      }

      if (response.status === 400 && response.error) {
        handleResponseLike({ status: 400, error: response.error }, {});
        return;
      }

      switch (response.status) {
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
            const message =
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
              message
            );
          }
      }
    },
    onError: (error) => {
      handleException(error);
    },
  });
}
