'use client';

import { useDashboardsByPlace } from '../lib/hooks/use-dashboards';
import { SupersetDashboard } from '../lib/types/dashboard';
import { Skeleton } from '@jindc/ui/components/skeleton';
import { AlertCircle } from 'lucide-react';
import DashboardEmbed from './DashboardEmbed';

interface DashboardsSectionProps {
  place: string;
  entityId?: string;
  height?: string;
  skeletonCount?: number;
}

export default function DashboardsSection({
  place,
  entityId,
  height = '600px',
  skeletonCount = 2,
}: DashboardsSectionProps) {
  const { data: dashboards, isLoading, error } = useDashboardsByPlace(
    place,
    entityId
  );

  if (isLoading) {
    return (
      <div className="w-full flex flex-col gap-6">
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <div
            key={`dashboard-skeleton-${index}`}
            className="w-full bg-neutral-white/50 rounded-2xl p-6"
          >
            <Skeleton className="w-full" style={{ height }} />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full bg-neutral-white/50 rounded-2xl p-6">
        <div className="flex items-center gap-2 text-red-600">
          <AlertCircle className="h-5 w-5" />
          <p className="text-sm">
            Failed to load dashboards. Please try refreshing the page.
          </p>
        </div>
      </div>
    );
  }

  if (!dashboards || dashboards.length === 0) {
    return (
      <div className="w-full bg-neutral-white/50 rounded-2xl p-6">
        <div className="flex items-center justify-center py-8">
          <p className="text-sm text-gray-600">لا توجد بيانات متاحة</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6">
      {dashboards.map((dashboard: SupersetDashboard) => (
        <DashboardEmbed
          key={dashboard.id}
          dashboardId={dashboard.id}
          height={height}
        />
      ))}
    </div>
  );
}

