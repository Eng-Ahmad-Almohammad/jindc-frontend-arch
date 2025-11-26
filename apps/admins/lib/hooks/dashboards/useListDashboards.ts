import { useQuery } from '@tanstack/react-query';
import { listDashboards } from '@/lib/actions/list-dashboards-actions';
import type { ListedDashboardsApiResponse } from '@/lib/types/listed-dashboard';

type UseListDashboardsParams = {
  limit?: number;
  offset?: number;
  isPublished?: boolean;
  enabled?: boolean;
};

export function useListDashboards({
  limit = 10,
  offset = 0,
  isPublished,
  enabled = true,
}: UseListDashboardsParams) {
  return useQuery<ListedDashboardsApiResponse>({
    queryKey: ['dashboards', { limit, offset, isPublished }],
    queryFn: () =>
      listDashboards({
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

