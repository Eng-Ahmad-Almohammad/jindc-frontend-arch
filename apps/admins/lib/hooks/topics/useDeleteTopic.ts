import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { deleteTopic } from '@/lib/actions/topic-actions';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';
import type { DeleteTopicApiResponse } from '@/lib/actions/topic-actions';

interface UseDeleteTopicOptions {
  onSuccess?: () => void;
  onError?: (error: unknown) => void;
}

export function useDeleteTopic(options?: UseDeleteTopicOptions) {
  const { t } = useTranslation('topics');
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<DeleteTopicApiResponse, Error, number>({
    mutationFn: (topicId) => deleteTopic(topicId),
    onSuccess: (response) => {
      if (response.status === 204) {
        // Invalidate and refetch topics
        queryClient.invalidateQueries({ queryKey: ['topics'] });
        showToast(
          'success',
          t('deleteSuccessTitle', {
            defaultValue: 'Topic Deleted',
          }),
          t('deleteSuccessMessage', {
            defaultValue: 'Topic has been deleted successfully.',
          })
        );
        options?.onSuccess?.();
      } else {
        // Handle error responses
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
                response.error.error ||
                response.error.detail ||
                'An error occurred while deleting the topic.';
              showToast('error', 'Error', errorMessage);
            }
        }
        options?.onError?.(response);
      }
    },
    onError: (error) => {
      handleException(error);
      options?.onError?.(error);
    },
  });
}
