'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAvailableDashboards,
  getAvailableDashboard,
  publishDashboard,
  AvailableDashboardApiError,
} from '../actions/available-dashboard-actions';
// Query Keys
export const availableDashboardKeys = {
  all: ['available-dashboards'] as const,
  lists: () => [...availableDashboardKeys.all, 'list'] as const,
  list: (filters: Record<string, unknown>) =>
    [...availableDashboardKeys.lists(), { filters }] as const,
  details: () => [...availableDashboardKeys.all, 'detail'] as const,
  detail: (id: number) => [...availableDashboardKeys.details(), id] as const,
};

// Hooks for Available Dashboards
export function useAvailableDashboards() {
  return useQuery({
    queryKey: availableDashboardKeys.lists(),
    queryFn: getAvailableDashboards,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      if (error instanceof AvailableDashboardApiError && error.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

export function useAvailableDashboard(
  dashboardId: number,
  enabled: boolean = true
) {
  return useQuery({
    queryKey: availableDashboardKeys.detail(dashboardId),
    queryFn: () => getAvailableDashboard(dashboardId),
    enabled: enabled && !!dashboardId,
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, error) => {
      if (error instanceof AvailableDashboardApiError && error.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

export function usePublishDashboard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: publishDashboard,
    onSuccess: () => {
      // Invalidate and refetch available dashboards
      queryClient.invalidateQueries({
        queryKey: availableDashboardKeys.lists(),
      });
      // Also invalidate published dashboards to show the newly published one
      queryClient.invalidateQueries({ queryKey: ['published-dashboards'] });
      // Invalidate category tree and contents to refresh the folder structure
      queryClient.invalidateQueries({ queryKey: ['category-tree'] });
      queryClient.invalidateQueries({ queryKey: ['category-contents'] });
    },
    onError: (error) => {
      console.error('Failed to publish dashboard:', error);
    },
  });
}
