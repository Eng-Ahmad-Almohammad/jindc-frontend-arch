import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  getTopics,
  getTopic,
  getTopicMetadata,
  getSingleTopicMetadata,
  type TopicApiResponse,
  type SingleTopicApiResponse,
  type TopicMetadataApiResponse,
  type SingleTopicMetadataApiResponse,
} from '../actions/topic-actions';
import type { Topic, TopicMetadata } from '../types/topic';
import { useToastHttpHandler } from './useToastHttpHandler';

/**
 * Hook to fetch all topics
 */
export function useTopics() {
  const { t } = useTranslation('layout');
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useQuery<Topic[], Error>({
    queryKey: ['topics'],
    queryFn: async () => {
      try {
        const response: TopicApiResponse = await getTopics();
        console.log('response', response);

        if (response.status === 200 && response.data) {
          return response.data;
        }

        // Handle validation errors from API
        if (response.status === 400 && response.error) {
          // Return error for component to handle
          const error = new Error(
            response.error?.error ||
              response.error?.detail ||
              `HTTP ${response.status}`
          ) as Error & { status?: number; response?: TopicApiResponse };
          error.status = response.status;
          error.response = response;
          throw error;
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
                t('errors.notFoundTitle', { defaultValue: 'Not Found' }),
                t('errors.notFoundMessage', {
                  defaultValue: 'Topics not found.',
                })
              );
              break;
            case 429:
              showToast(
                'warning',
                t('errors.rateLimitTitle', { defaultValue: 'Rate Limit' }),
                t('errors.rateLimitMessage', {
                  defaultValue: 'Too many requests. Please try again later.',
                })
              );
              break;
            case 500:
              showToast(
                'error',
                t('errors.serverErrorTitle', {
                  defaultValue: 'Server Error',
                }),
                t('errors.serverErrorMessage', {
                  defaultValue: 'An internal server error occurred.',
                })
              );
              break;
            default:
              if (response.error) {
                const errorMessage =
                  (response.error.error as string) ||
                  (response.error.detail as string) ||
                  'Failed to fetch topics.';
                showToast('error', 'Error', errorMessage);
              }
          }

          // Throw error for React Query to handle
          const error = new Error(
            response.error?.error ||
              response.error?.detail ||
              `HTTP ${response.status}`
          ) as Error & { status?: number; response?: TopicApiResponse };
          error.status = response.status;
          error.response = response;
          throw error;
        }
      } catch (error: unknown) {
        handleException(error);
        throw error;
      }
    },
    // staleTime: 1 * 60 * 1000, // 1 minute
  });
}

/**
 * Hook to fetch a single topic by ID
 * @param id - Topic ID (null to disable query)
 */
export function useTopic(id: string | null) {
  const { t } = useTranslation('layout');
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useQuery<Topic, Error>({
    queryKey: ['topic', id],
    queryFn: async () => {
      if (!id) {
        throw new Error('Topic ID is required');
      }

      try {
        const response: SingleTopicApiResponse = await getTopic(id);

        if (response.status === 200 && response.data) {
          return response.data;
        }

        // Handle validation errors from API
        if (response.status === 400 && response.error) {
          // Return error for component to handle
          const error = new Error(
            response.error?.error ||
              response.error?.detail ||
              `HTTP ${response.status}`
          ) as Error & {
            status?: number;
            response?: SingleTopicApiResponse;
          };
          error.status = response.status;
          error.response = response;
          throw error;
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
                t('errors.notFoundTitle', { defaultValue: 'Not Found' }),
                t('errors.notFoundMessage', {
                  defaultValue: 'Topic not found.',
                })
              );
              break;
            case 429:
              showToast(
                'warning',
                t('errors.rateLimitTitle', { defaultValue: 'Rate Limit' }),
                t('errors.rateLimitMessage', {
                  defaultValue: 'Too many requests. Please try again later.',
                })
              );
              break;
            case 500:
              showToast(
                'error',
                t('errors.serverErrorTitle', {
                  defaultValue: 'Server Error',
                }),
                t('errors.serverErrorMessage', {
                  defaultValue: 'An internal server error occurred.',
                })
              );
              break;
            default:
              if (response.error) {
                const errorMessage =
                  (response.error.error as string) ||
                  (response.error.detail as string) ||
                  'Failed to fetch topic.';
                showToast('error', 'Error', errorMessage);
              }
          }

          // Throw error for React Query to handle
          const error = new Error(
            response.error?.error ||
              response.error?.detail ||
              `HTTP ${response.status}`
          ) as Error & {
            status?: number;
            response?: SingleTopicApiResponse;
          };
          error.status = response.status;
          error.response = response;
          throw error;
        }
      } catch (error: unknown) {
        handleException(error);
        throw error;
      }
    },
    enabled: !!id,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

/**
 * Hook to fetch topic metadata
 * @param topicId - Topic ID (null to disable query)
 */
export function useTopicMetadata(topicId: string | null) {
  const { t } = useTranslation('layout');
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useQuery<TopicMetadata[], Error>({
    queryKey: ['topic-metadata', topicId],
    queryFn: async () => {
      if (!topicId) {
        throw new Error('Topic ID is required');
      }

      try {
        const response: TopicMetadataApiResponse =
          await getTopicMetadata(topicId);

        if (response.status === 200 && response.data) {
          return response.data;
        }

        // Handle validation errors from API
        if (response.status === 400 && response.error) {
          // Return error for component to handle
          const error = new Error(
            response.error?.error ||
              response.error?.detail ||
              `HTTP ${response.status}`
          ) as Error & {
            status?: number;
            response?: TopicMetadataApiResponse;
          };
          error.status = response.status;
          error.response = response;
          throw error;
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
                t('errors.notFoundTitle', { defaultValue: 'Not Found' }),
                t('errors.notFoundMessage', {
                  defaultValue: 'Topic metadata not found.',
                })
              );
              break;
            case 429:
              showToast(
                'warning',
                t('errors.rateLimitTitle', { defaultValue: 'Rate Limit' }),
                t('errors.rateLimitMessage', {
                  defaultValue: 'Too many requests. Please try again later.',
                })
              );
              break;
            case 500:
              showToast(
                'error',
                t('errors.serverErrorTitle', {
                  defaultValue: 'Server Error',
                }),
                t('errors.serverErrorMessage', {
                  defaultValue: 'An internal server error occurred.',
                })
              );
              break;
            default:
              if (response.error) {
                const errorMessage =
                  (response.error.error as string) ||
                  (response.error.detail as string) ||
                  'Failed to fetch topic metadata.';
                showToast('error', 'Error', errorMessage);
              }
          }

          // Throw error for React Query to handle
          const error = new Error(
            response.error?.error ||
              response.error?.detail ||
              `HTTP ${response.status}`
          ) as Error & {
            status?: number;
            response?: TopicMetadataApiResponse;
          };
          error.status = response.status;
          error.response = response;
          throw error;
        }
      } catch (error: unknown) {
        handleException(error);
        throw error;
      }
    },
    enabled: !!topicId,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

/**
 * Hook to fetch a single topic metadata by ID
 * @param topicId - Topic ID (null to disable query)
 * @param metadataId - Metadata ID (null to disable query)
 */
export function useSingleTopicMetadata(
  topicId: string | null,
  metadataId: string | null
) {
  const { t } = useTranslation('layout');
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useQuery<TopicMetadata, Error>({
    queryKey: ['topic-metadata-single', topicId, metadataId],
    queryFn: async () => {
      if (!topicId || !metadataId) {
        throw new Error('Topic ID and Metadata ID are required');
      }

      try {
        const response: SingleTopicMetadataApiResponse =
          await getSingleTopicMetadata(topicId, metadataId);

        if (response.status === 200 && response.data) {
          return response.data;
        }

        // Handle validation errors from API
        if (response.status === 400 && response.error) {
          // Return error for component to handle
          const error = new Error(
            response.error?.error ||
              response.error?.detail ||
              `HTTP ${response.status}`
          ) as Error & {
            status?: number;
            response?: SingleTopicMetadataApiResponse;
          };
          error.status = response.status;
          error.response = response;
          throw error;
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
                t('errors.notFoundTitle', { defaultValue: 'Not Found' }),
                t('errors.notFoundMessage', {
                  defaultValue: 'Topic metadata not found.',
                })
              );
              break;
            case 429:
              showToast(
                'warning',
                t('errors.rateLimitTitle', { defaultValue: 'Rate Limit' }),
                t('errors.rateLimitMessage', {
                  defaultValue: 'Too many requests. Please try again later.',
                })
              );
              break;
            case 500:
              showToast(
                'error',
                t('errors.serverErrorTitle', {
                  defaultValue: 'Server Error',
                }),
                t('errors.serverErrorMessage', {
                  defaultValue: 'An internal server error occurred.',
                })
              );
              break;
            default:
              if (response.error) {
                const errorMessage =
                  (response.error.error as string) ||
                  (response.error.detail as string) ||
                  'Failed to fetch topic metadata.';
                showToast('error', 'Error', errorMessage);
              }
          }

          // Throw error for React Query to handle
          const error = new Error(
            response.error?.error ||
              response.error?.detail ||
              `HTTP ${response.status}`
          ) as Error & {
            status?: number;
            response?: SingleTopicMetadataApiResponse;
          };
          error.status = response.status;
          error.response = response;
          throw error;
        }
      } catch (error: unknown) {
        handleException(error);
        throw error;
      }
    },
    enabled: !!topicId && !!metadataId,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}
