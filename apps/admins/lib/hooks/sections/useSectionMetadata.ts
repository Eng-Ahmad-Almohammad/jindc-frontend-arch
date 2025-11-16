import { useQuery } from '@tanstack/react-query';
import {
  getSectionMetadata,
  type SectionMetadata,
  type SectionMetadataApiResponse,
} from '@/lib/actions/section-metadata-actions';

export function useSectionMetadata(
  topicId?: string | null,
  sectionId?: string | null
) {
  return useQuery<
    SectionMetadata | null,
    Error,
    SectionMetadata | null,
    (string | null | undefined)[]
  >({
    queryKey: ['section-metadata', topicId, sectionId],
    enabled: !!topicId && !!sectionId,
    queryFn: async () => {
      if (!topicId || !sectionId) return null;

      const response: SectionMetadataApiResponse = await getSectionMetadata(
        topicId,
        sectionId
      );

      if (response.status === 200 && response.data) {
        return response.data.length > 0
          ? (response.data[0] as SectionMetadata)
          : null;
      }

      const error = new Error(
        response.error?.error ||
          response.error?.detail ||
          `HTTP ${response.status}`
      ) as Error & { status?: number; response?: SectionMetadataApiResponse };
      error.status = response.status;
      error.response = response;

      throw error;
    },
    staleTime: 60 * 1000,
  });
}
