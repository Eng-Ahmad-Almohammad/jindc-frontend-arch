import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';
import {
  getContentTree,
  type ContentTreeTopic,
} from '@/lib/actions/content-tree-actions';

export function useTopicTree(topicId?: string | null) {
  const { t } = useTranslation('topics');
  const { handleResponseLike, showToast } = useToastHttpHandler();

  return useQuery({
    queryKey: ['content-tree', topicId],
    enabled: Boolean(topicId),
    queryFn: async (): Promise<ContentTreeTopic | null> => {
      if (!topicId) {
        return null;
      }

      const response = await getContentTree(topicId);

      if (response.status === 200 && response.data) {
        if (Array.isArray(response.data)) {
          const topicNode = response.data.find((node) => node.id === topicId);
          return topicNode ?? null;
        }
        return response.data;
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
            t('errors.topicNotFoundMessage', {
              defaultValue: 'Topic not found.',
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

      return null;
    },
  });
}
