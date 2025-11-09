import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { updateTopic } from '@/lib/actions/topic-actions';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';
import type {
  UpdateTopicApiResponse,
  Topic,
} from '@/lib/actions/topic-actions';
import type { CreateTopicInput } from '@/lib/validations/topic-validations';

interface UseUpdateTopicOptions {
  onSuccess?: (updatedTopic: Topic) => void;
  onError?: (error: unknown) => void;
  suppressSuccessToast?: boolean; // Option to suppress success toast (useful for auto-save operations)
}

export function useUpdateTopic(options?: UseUpdateTopicOptions) {
  const { t } = useTranslation('topics');
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<
    UpdateTopicApiResponse,
    Error,
    { id: number } & CreateTopicInput
  >({
    mutationFn: ({ id, ...input }) => updateTopic(id, input),
    onSuccess: (response) => {
      if (response.status === 200 && response.data) {
        const updatedTopic = response.data;

        // Invalidate and refetch topics
        queryClient.invalidateQueries({ queryKey: ['topics'] });

        // Show success toast (unless suppressed)
        if (!options?.suppressSuccessToast) {
          showToast(
            'success',
            t('updateSuccessTitle', { defaultValue: 'Topic Updated' }),
            t('updateSuccessMessage', {
              defaultValue: 'Topic has been updated successfully.',
            })
          );
        }

        // Call custom success handler with full topic data
        options?.onSuccess?.(updatedTopic);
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
                t('errors.topicNotFoundMessage')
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
                  'An error occurred while updating the topic.';
                showToast('error', 'Error', errorMessage);
              }
          }
        }
      }
    },
    onError: (error) => {
      handleException(error);
      options?.onError?.(error);
    },
  });
}
