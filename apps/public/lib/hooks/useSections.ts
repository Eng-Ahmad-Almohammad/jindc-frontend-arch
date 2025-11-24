import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  getSections,
  getSection,
  getSectionMetadata,
  getSingleSectionMetadata,
  type SectionApiResponse,
  type SingleSectionApiResponse,
  type SectionMetadataApiResponse,
  type SingleSectionMetadataApiResponse,
} from '../actions/section-actions';
import type { Section, SectionMetadata } from '../types/section';
import { useToastHttpHandler } from './useToastHttpHandler';

/**
 * Hook to fetch all sections for a topic
 * @param topicId - Topic ID (string ULID/UUID, null to disable query)
 */
export function useSections(topicId: string | null) {
  const { t } = useTranslation('layout');
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useQuery<Section[], Error>({
    queryKey: ['sections', topicId],
    queryFn: async () => {
      if (!topicId) {
        throw new Error('Topic ID is required');
      }

      try {
        const response: SectionApiResponse = await getSections(topicId);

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
          ) as Error & { status?: number; response?: SectionApiResponse };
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
                  defaultValue: 'Sections not found.',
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
                  'Failed to fetch sections.';
                showToast('error', 'Error', errorMessage);
              }
          }

          // Throw error for React Query to handle
          const error = new Error(
            response.error?.error ||
              response.error?.detail ||
              `HTTP ${response.status}`
          ) as Error & { status?: number; response?: SectionApiResponse };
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
 * Hook to fetch a single section by ID
 * @param topicId - Topic ID (string ULID/UUID, null to disable query)
 * @param sectionId - Section ID (string ULID/UUID, null to disable query)
 */
export function useSection(topicId: string | null, sectionId: string | null) {
  const { t } = useTranslation('layout');
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useQuery<Section, Error>({
    queryKey: ['section', topicId, sectionId],
    queryFn: async () => {
      if (!topicId || !sectionId) {
        throw new Error('Topic ID and Section ID are required');
      }

      try {
        const response: SingleSectionApiResponse = await getSection(
          topicId,
          sectionId
        );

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
            response?: SingleSectionApiResponse;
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
                  defaultValue: 'Section not found.',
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
                  'Failed to fetch section.';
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
            response?: SingleSectionApiResponse;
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
    enabled: !!topicId && !!sectionId,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

/**
 * Hook to fetch section metadata
 * @param topicId - Topic ID (string ULID/UUID, null to disable query)
 * @param sectionId - Section ID (string ULID/UUID, null to disable query)
 */
export function useSectionMetadata(
  topicId: string | null,
  sectionId: string | null
) {
  const { t } = useTranslation('layout');
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useQuery<SectionMetadata[], Error>({
    queryKey: ['section-metadata', topicId, sectionId],
    queryFn: async () => {
      if (!topicId || !sectionId) {
        throw new Error('Topic ID and Section ID are required');
      }

      try {
        const response: SectionMetadataApiResponse = await getSectionMetadata(
          topicId,
          sectionId
        );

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
            response?: SectionMetadataApiResponse;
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
                  defaultValue: 'Section metadata not found.',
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
                  'Failed to fetch section metadata.';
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
            response?: SectionMetadataApiResponse;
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
    enabled: !!topicId && !!sectionId,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

/**
 * Hook to fetch a single section metadata by ID
 * @param topicId - Topic ID (string ULID/UUID, null to disable query)
 * @param sectionId - Section ID (string ULID/UUID, null to disable query)
 * @param metadataId - Metadata ID (string, null to disable query)
 */
export function useSingleSectionMetadata(
  topicId: string | null,
  sectionId: string | null,
  metadataId: string | null
) {
  const { t } = useTranslation('layout');
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useQuery<SectionMetadata, Error>({
    queryKey: ['section-metadata-single', topicId, sectionId, metadataId],
    queryFn: async () => {
      if (!topicId || !sectionId || !metadataId) {
        throw new Error('Topic ID, Section ID, and Metadata ID are required');
      }

      try {
        const response: SingleSectionMetadataApiResponse =
          await getSingleSectionMetadata(topicId, sectionId, metadataId);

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
            response?: SingleSectionMetadataApiResponse;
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
                  defaultValue: 'Section metadata not found.',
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
                  'Failed to fetch section metadata.';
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
            response?: SingleSectionMetadataApiResponse;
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
    enabled: !!topicId && !!sectionId && !!metadataId,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}
