import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { createTopic } from '@/lib/actions/topic-actions';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';
import type { CreateTopicApiResponse } from '@/lib/actions/topic-actions';

interface UseCreateTopicOptions {
  onSuccess?: (topicId: number) => void;
  onError?: (error: unknown) => void;
}

export function useCreateTopic(options?: UseCreateTopicOptions) {
  const { t } = useTranslation('topics');
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<
    CreateTopicApiResponse,
    Error,
    { name_en: string; name_ar: string }
  >({
    mutationFn: (input) => createTopic(input),
    onSuccess: (response) => {
      if (response.status === 201 && response.data) {
        const newTopicId = response.data.id;

        // Invalidate and refetch topics
        queryClient.invalidateQueries({ queryKey: ['topics'] });

        // Show success toast
        showToast(
          'success',
          t('addSuccessTitle', { defaultValue: 'Topic Added' }),
          t('addSuccessMessage', {
            defaultValue: 'Topic has been added successfully.',
          })
        );

        // Call custom success handler
        options?.onSuccess?.(newTopicId);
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
                  'An error occurred while adding the topic.';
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
