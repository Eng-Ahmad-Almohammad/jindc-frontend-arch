import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  getContentTree,
  getContentSubtree,
  type ContentTreeApiResponse,
  type ContentSubtreeApiResponse,
} from '../actions/content-actions';
import type { Topic, ContentNode } from '../types/content';
import { useToastHttpHandler } from './useToastHttpHandler';

/**
 * Hook to fetch the full content tree (all topics)
 */
export function useContentTree() {
  const { t } = useTranslation('layout');
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useQuery<Topic[], Error>({
    queryKey: ['content-tree'],
    queryFn: async () => {
      try {
        const response: ContentTreeApiResponse = await getContentTree();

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
          ) as Error & { status?: number; response?: ContentTreeApiResponse };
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
                  defaultValue: 'Content tree not found.',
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
                  'Failed to fetch content tree.';
                showToast('error', 'Error', errorMessage);
              }
          }

          // Throw error for React Query to handle
          const error = new Error(
            response.error?.error ||
              response.error?.detail ||
              `HTTP ${response.status}`
          ) as Error & { status?: number; response?: ContentTreeApiResponse };
          error.status = response.status;
          error.response = response;
          throw error;
        }
      } catch (error: unknown) {
        handleException(error);
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook to fetch a subtree starting from a specific node
 * @param nodeId - ULID/UUID/ID of the node to retrieve (null to disable query)
 */
export function useContentSubtree(nodeId: string | number | null) {
  const { t } = useTranslation('layout');
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useQuery<ContentNode, Error>({
    queryKey: ['content-subtree', nodeId],
    queryFn: async () => {
      if (!nodeId) {
        throw new Error('Node ID is required');
      }

      try {
        const response: ContentSubtreeApiResponse =
          await getContentSubtree(nodeId);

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
            response?: ContentSubtreeApiResponse;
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
                  defaultValue: 'Node not found.',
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
                  'Failed to fetch content subtree.';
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
            response?: ContentSubtreeApiResponse;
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
    enabled: !!nodeId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
