import { useQuery } from '@tanstack/react-query';
import {
  getTopics,
  type Topic,
  type TopicApiResponse,
} from '../../actions/topic-actions';

export function useTopics() {
  return useQuery<Topic[], Error, Topic[], string[]>({
    queryKey: ['topics'],
    queryFn: async () => {
      const response: TopicApiResponse = await getTopics();

      // If successful, return the data
      if (response.status === 200 && response.data) {
        return response.data;
      }

      // For error statuses, throw an error with status info
      // React Query will catch this and trigger onError
      const error = new Error(
        response.error?.error ||
          response.error?.detail ||
          `HTTP ${response.status}`
      ) as Error & { status?: number; response?: TopicApiResponse };
      error.status = response.status;
      error.response = response;

      throw error;
    },
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}
