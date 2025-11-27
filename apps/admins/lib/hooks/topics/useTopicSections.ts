import { useQuery } from '@tanstack/react-query';
import {
  getTopicSections,
  type SectionApiResponse,
} from '../../actions/topic-tree-actions';
import type { Section } from '../../actions/section-actions';

export function useTopicSections(topicId: string | null) {
  return useQuery<Section[], Error, Section[], (string | null)[]>({
    queryKey: ['topic-sections', topicId],
    queryFn: async () => {
      if (!topicId) {
        return [];
      }

      const response: SectionApiResponse = await getTopicSections(topicId);

      if (response.status === 200 && response.data) {
        return response.data;
      }

      const error = new Error(
        response.error?.error ||
          response.error?.detail ||
          `HTTP ${response.status}`
      ) as Error & { status?: number; response?: SectionApiResponse };
      error.status = response.status;
      error.response = response;

      throw error;
    },
    enabled: Boolean(topicId),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

