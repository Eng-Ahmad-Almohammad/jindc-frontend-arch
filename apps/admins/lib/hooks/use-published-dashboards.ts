'use client';

import { useQuery } from '@tanstack/react-query';
import {
  getPublishedDashboards,
  getPublishedDashboard,
  PublishedDashboardApiError,
} from '../actions/published-dashboard-actions';

// Query Keys
export const publishedDashboardKeys = {
  all: ['published-dashboards'] as const,
  lists: () => [...publishedDashboardKeys.all, 'list'] as const,
  list: (filters: Record<string, unknown>) =>
    [...publishedDashboardKeys.lists(), { filters }] as const,
  details: () => [...publishedDashboardKeys.all, 'detail'] as const,
  detail: (id: string) => [...publishedDashboardKeys.details(), id] as const,
};

// Hooks for Published Dashboards
export function usePublishedDashboards() {
  return useQuery({
    queryKey: publishedDashboardKeys.lists(),
    queryFn: getPublishedDashboards,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      if (error instanceof PublishedDashboardApiError && error.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

export function usePublishedDashboard(
  dashboardId: string,
  enabled: boolean = true
) {
  return useQuery({
    queryKey: publishedDashboardKeys.detail(dashboardId),
    queryFn: () => getPublishedDashboard(dashboardId),
    enabled: enabled && !!dashboardId,
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, error) => {
      if (error instanceof PublishedDashboardApiError && error.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
  });
}
