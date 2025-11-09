import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { createTopicMetadata } from '@/lib/actions/topic-metadata-actions';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';
import type { CreateTopicMetadataApiResponse } from '@/lib/actions/topic-metadata-actions';

export interface CreateTopicMetadataInput {
  icon: string;
  logo: File;
  banner: File;
  quality_standards_file?: File | null;
}

interface UseCreateMetadataOptions {
  onSuccess?: (metadata: CreateTopicMetadataApiResponse['data']) => void;
  onError?: (error: unknown) => void;
}

export function useCreateMetadata(options?: UseCreateMetadataOptions) {
  const { t } = useTranslation('topics');
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<
    CreateTopicMetadataApiResponse,
    Error,
    { topicId: number; input: CreateTopicMetadataInput }
  >({
    mutationFn: ({ topicId, input }) => {
      // Create FormData in the hook (calling function)
      const formData = new FormData();
      formData.append('icon', input.icon);
      formData.append('logo', input.logo);
      formData.append('banner', input.banner);
      if (input.quality_standards_file) {
        formData.append('quality_standards_file', input.quality_standards_file);
      }
      return createTopicMetadata(topicId, formData);
    },
    onSuccess: (response) => {
      // Handle success statuses (200, 201)
      if (
        (response.status === 200 || response.status === 201) &&
        response.data
      ) {
        const metadata = response.data;

        // Invalidate and refetch metadata
        queryClient.invalidateQueries({
          queryKey: ['topic-metadata', metadata.node],
        });

        // Show success toast
        showToast(
          'success',
          t('metadata.createSuccessTitle', {
            defaultValue: 'Metadata Created',
          }),
          t('metadata.createSuccessMessage', {
            defaultValue: 'Topic metadata has been created successfully.',
          })
        );

        // Call custom success handler
        options?.onSuccess?.(metadata);
      } else {
        // Handle validation errors from API
        if (response.status === 400 && response.error) {
          // Return error for component to handle
          options?.onError?.(response);
        } else {
          // Handle other error statuses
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
                t('errors.notFoundTitle'),
                t('errors.notFoundMessage')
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
                  'An error occurred while creating metadata.';
                showToast('error', 'Error', errorMessage);
              }
          }
          options?.onError?.(response);
        }
      }
    },
    onError: (error) => {
      handleException(error);
      options?.onError?.(error);
    },
  });
}
