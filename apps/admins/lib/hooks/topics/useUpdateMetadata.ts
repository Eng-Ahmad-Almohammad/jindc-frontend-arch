import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { updateTopicMetadata } from '@/lib/actions/topic-metadata-actions';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';
import type {
  UpdateTopicMetadataApiResponse,
  TopicMetadata,
} from '@/lib/actions/topic-metadata-actions';

export interface UpdateTopicMetadataInput {
  icon?: string;
  logo?: File;
  banner?: File;
  quality_standards_file?: File | null;
}

interface UseUpdateMetadataOptions {
  onSuccess?: (metadata: TopicMetadata) => void;
  onError?: (error: unknown) => void;
  suppressSuccessToast?: boolean;
}

export function useUpdateMetadata(options?: UseUpdateMetadataOptions) {
  const { t } = useTranslation('topics');
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<
    UpdateTopicMetadataApiResponse,
    Error,
    { topicId: number; metadataId: number; input: UpdateTopicMetadataInput }
  >({
    mutationFn: ({ topicId, metadataId, input }) => {
      // Create FormData in the hook (calling function)
      const formData = new FormData();

      if (input.icon !== undefined) {
        formData.append('icon', input.icon);
      }
      if (input.logo) {
        formData.append('logo', input.logo);
      }
      if (input.banner) {
        formData.append('banner', input.banner);
      }
      if (input.quality_standards_file !== undefined) {
        if (input.quality_standards_file === null) {
          // To remove file, send empty string
          formData.append('quality_standards_file', '');
        } else if (input.quality_standards_file) {
          formData.append(
            'quality_standards_file',
            input.quality_standards_file
          );
        }
      }

      return updateTopicMetadata(topicId, metadataId, formData);
    },
    onSuccess: (response) => {
      // Handle success statuses (200, 201, 204)
      if (response.status === 200 || response.status === 201) {
        // For 200 and 201, we expect data
        if (response.data) {
          const metadata = response.data;

          // Invalidate and refetch metadata
          queryClient.invalidateQueries({
            queryKey: ['topic-metadata', metadata.node],
          });

          // Show success toast (unless suppressed)
          if (!options?.suppressSuccessToast) {
            showToast(
              'success',
              t('metadata.updateSuccessTitle', {
                defaultValue: 'Metadata Updated',
              }),
              t('metadata.updateSuccessMessage', {
                defaultValue: 'Topic metadata has been updated successfully.',
              })
            );
          }

          // Call custom success handler
          options?.onSuccess?.(metadata);
        }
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
                  'An error occurred while updating metadata.';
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
