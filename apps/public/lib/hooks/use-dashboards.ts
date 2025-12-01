'use client';

import { useQuery } from '@tanstack/react-query';
import {
  getPublishedDashboards,
  getSupersetDashboards,
  getMainPageDashboards,
  getDashboardsByPlace,
  getPublishedDashboard,
  generateGuestToken,
  generateSupersetEmbedToken,
  DashboardApiError,
  getDashboardById,
} from '../actions/dashboard-actions';

// Query Keys
export const dashboardKeys = {
  all: ['published-dashboards'] as const,
  lists: () => [...dashboardKeys.all, 'list'] as const,
  list: (filters: Record<string, unknown>) =>
    [...dashboardKeys.lists(), { filters }] as const,
  details: () => [...dashboardKeys.all, 'detail'] as const,
  detail: (id: string) => [...dashboardKeys.details(), id] as const,
  guestTokens: () => [...dashboardKeys.all, 'guest-token'] as const,
  guestToken: (supersetId: string) =>
    [...dashboardKeys.guestTokens(), supersetId] as const,
};

// Hooks for Published Dashboards
export function usePublishedDashboards() {
  return useQuery({
    queryKey: dashboardKeys.lists(),
    queryFn: getPublishedDashboards,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      if (error instanceof DashboardApiError && error.status === 404) {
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
    queryKey: dashboardKeys.detail(dashboardId),
    queryFn: () => getPublishedDashboard(dashboardId),
    enabled: enabled && !!dashboardId,
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, error) => {
      if (error instanceof DashboardApiError && error.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

export function useSupersetDashboards() {
  return useQuery({
    queryKey: [...dashboardKeys.all, 'superset-list'],
    queryFn: getSupersetDashboards,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      if (error instanceof DashboardApiError && error.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

export function useGuestToken(supersetId: string, enabled: boolean = true) {
  return useQuery({
    queryKey: dashboardKeys.guestToken(supersetId),
    queryFn: () => generateGuestToken(supersetId),
    enabled: enabled && !!supersetId,
    staleTime: 4 * 60 * 1000, // 4 minutes (tokens expire in 5 minutes)
    retry: (failureCount, error) => {
      if (error instanceof DashboardApiError && error.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

export function useSupersetEmbedToken(
  dashboardId: string,
  enabled: boolean = true
) {
  return useQuery({
    queryKey: [...dashboardKeys.guestTokens(), 'superset', dashboardId],
    queryFn: () => generateSupersetEmbedToken(dashboardId),
    enabled: enabled && !!dashboardId,
    staleTime: 4 * 60 * 1000, // 4 minutes (tokens expire in 5 minutes)
    retry: (failureCount, error) => {
      if (error instanceof DashboardApiError && error.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

export function useDashboardsByPlace(
  place: string,
  entityId?: string
) {
  return useQuery({
    queryKey: [...dashboardKeys.all, 'by-place', place, entityId || ''],
    queryFn: () => getDashboardsByPlace(place, entityId),
    enabled: !!place,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      if (error instanceof DashboardApiError && error.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

export function useMainPageDashboards() {
  return useQuery({
    queryKey: [...dashboardKeys.all, 'main-page'],
    queryFn: getMainPageDashboards,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      if (error instanceof DashboardApiError && error.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

export function useDashboardById(dashboardId: string) {
  return useQuery({
    queryKey: [...dashboardKeys.all, 'by-id', dashboardId],
    queryFn: () => getDashboardById(dashboardId),
    enabled: !!dashboardId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      if (error instanceof DashboardApiError && error.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
  });
}