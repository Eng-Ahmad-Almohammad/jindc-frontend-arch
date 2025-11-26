'use client';

import { useSupersetDashboards } from '../lib/hooks/use-dashboards';
import { SupersetDashboard } from '../lib/types/dashboard';
import { DataTable } from './DataTable';
import { Button } from '@jindc/ui/components/button';
import { Eye, Calendar } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CellContext, ColumnDef } from '@tanstack/react-table';

interface DashboardListProps {
  onDashboardClick: (dashboard: SupersetDashboard) => void;
}

export default function DashboardList({
  onDashboardClick,
}: DashboardListProps) {
  const { t, i18n } = useTranslation('common');
  const language = i18n.language as 'en' | 'ar';
  const {
    data: dashboards,
    isLoading,
    error,
    refetch,
  } = useSupersetDashboards();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const columns: ColumnDef<SupersetDashboard>[] = [
    {
      accessorKey: 'name',
      header: t('Title'),
      cell: (ctx: CellContext<SupersetDashboard, unknown>) => {
        const name = language === 'ar' ? ctx.row.original.name_ar : ctx.row.original.name_en;
        return <div className="font-medium text-lg">{name}</div>;
      },
    },
    {
      accessorKey: 'id',
      header: t('Dashboard ID'),
      cell: (ctx: CellContext<SupersetDashboard, unknown>) => (
        <div className="font-mono text-sm text-gray-600">
          {ctx.row.original.id}
        </div>
      ),
    },
    {
      accessorKey: 'created_at',
      header: t('Created'),
      cell: (ctx: CellContext<SupersetDashboard, unknown>) => {
        const createdAt = ctx.row.original.created_at;
        return (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(createdAt)}</span>
          </div>
        );
      },
    },
    {
      accessorKey: 'is_published',
      header: t('Status'),
      cell: (ctx: CellContext<SupersetDashboard, unknown>) => {
        const isPublished = ctx.row.original.is_published;
        return (
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              isPublished
                ? 'bg-green-100 text-green-800'
                : 'bg-gray-100 text-gray-800'
            }`}
          >
            {isPublished ? t('Published') : t('Unpublished')}
          </span>
        );
      },
    },
    {
      accessorKey: 'action',
      header: t('Action'),
      cell: (ctx: CellContext<SupersetDashboard, unknown>) => (
        <Button
          onClick={() => onDashboardClick(ctx.row.original)}
          className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
        >
          <Eye className="h-4 w-4" />
          {t('View Dashboard')}
        </Button>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-10 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600 mb-4">Failed to load dashboards</p>
        <Button onClick={() => refetch()} variant="outline">
          Try Again
        </Button>
      </div>
    );
  }

  if (!dashboards || dashboards.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto h-16 w-16 text-gray-400 mb-4">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-medium text-gray-900 mb-2">
          {t('No Dashboards Available')}
        </h3>
        <p className="text-gray-500">
          {t('There are no published dashboards available at the moment.')}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {t('Published Dashboards')}
          </h1>
          <p className="text-gray-600 mt-1">
            {t('Browse and view published dashboards')}
          </p>
        </div>
      </div>

      {/* Data Table */}
      <DataTable data={dashboards} columns={columns} />
    </div>
  );
}
