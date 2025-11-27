import { useQuery } from '@tanstack/react-query';
import {
  getSectionFolders,
  type FolderApiResponse,
  type Folder,
} from '../../actions/topic-tree-actions';

export function useSectionFolders(
  topicId: string | null,
  sectionId: string | null
) {
  return useQuery<
    Folder[],
    Error,
    Folder[],
    (string | null)[]
  >({
    queryKey: ['section-folders', topicId, sectionId],
    queryFn: async () => {
      if (!topicId || !sectionId) {
        return [];
      }

      const response: FolderApiResponse = await getSectionFolders(
        topicId,
        sectionId
      );

      if (response.status === 200 && response.data) {
        return response.data;
      }

      const error = new Error(
        response.error?.error ||
          response.error?.detail ||
          `HTTP ${response.status}`
      ) as Error & { status?: number; response?: FolderApiResponse };
      error.status = response.status;
      error.response = response;

      throw error;
    },
    enabled: Boolean(topicId && sectionId),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

