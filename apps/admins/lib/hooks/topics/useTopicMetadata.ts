import { useQuery } from '@tanstack/react-query';
import {
  getTopicMetadata,
  type TopicMetadata,
  type TopicMetadataApiResponse,
} from '@/lib/actions/topic-metadata-actions';

export function useTopicMetadata(topicId: number | null) {
  return useQuery<
    TopicMetadata | null,
    Error,
    TopicMetadata | null,
    (string | number | null)[]
  >({
    queryKey: ['topic-metadata', topicId],
    queryFn: async () => {
      if (!topicId) return null;

      const response: TopicMetadataApiResponse =
        await getTopicMetadata(topicId);

      // If successful, return the first metadata record (or null if empty)
      if (response.status === 200 && response.data) {
        return response.data.length > 0
          ? (response.data[0] as TopicMetadata)
          : null;
      }

      // For error statuses, throw an error with status info
      const error = new Error(
        response.error?.error ||
          response.error?.detail ||
          `HTTP ${response.status}`
      ) as Error & { status?: number; response?: TopicMetadataApiResponse };
      error.status = response.status;
      error.response = response;

      throw error;
    },
    enabled: !!topicId, // Only fetch when topicId is provided
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}
