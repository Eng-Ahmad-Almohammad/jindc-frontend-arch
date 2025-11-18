import { useQuery } from '@tanstack/react-query';
import { listDatasets } from '@/lib/actions/list-datasets-actions';
import type { ListedDatasetsApiResponse } from '@/lib/types/listed-dataset';

type UseListDatasetsParams = {
  limit?: number;
  offset?: number;
  isPublished?: boolean;
  enabled?: boolean;
};

export function useListDatasets({
  limit = 6,
  offset = 0,
  isPublished,
  enabled = true,
}: UseListDatasetsParams) {
  return useQuery<ListedDatasetsApiResponse>({
    queryKey: ['published-datasets', { limit, offset, isPublished }],
    queryFn: () =>
      listDatasets({
        limit,
        offset,
        is_published:
          typeof isPublished === 'boolean' ? isPublished : undefined,
      }),
    enabled,
    staleTime: 1 * 1000,
    select: (response) => response,
  });
}
