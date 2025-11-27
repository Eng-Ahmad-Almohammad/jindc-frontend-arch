import { useQuery } from '@tanstack/react-query';
import { getAvailableDashboards } from '../../actions/available-dashboard-actions';
import type { AvailableDashboard } from '../../types/available-dashboard';

export interface UseSupersetAvailableDashboardsParams {
  search?: string;
  enabled?: boolean;
}

export interface SupersetAvailableDashboardsResponse {
  results: AvailableDashboard[];
  total: number;
}

export function useSupersetAvailableDashboards(
  params: UseSupersetAvailableDashboardsParams
) {
  const { search, enabled = true } = params;

  return useQuery<SupersetAvailableDashboardsResponse, Error>({
    queryKey: ['superset-available-dashboards', { search }],
    queryFn: async () => {
      const dashboards = await getAvailableDashboards();

      // Filter by search term if provided (client-side filtering)
      let filteredDashboards = dashboards;
      if (search && search.trim()) {
        const searchLower = search.toLowerCase();
        filteredDashboards = dashboards.filter((dashboard) =>
          dashboard.dashboard_title.toLowerCase().includes(searchLower)
        );
      }

      return {
        results: filteredDashboards,
        total: filteredDashboards.length,
      };
    },
    placeholderData: (previousData) => previousData,
    staleTime: 5 * 60 * 1000,
    enabled,
  });
}

