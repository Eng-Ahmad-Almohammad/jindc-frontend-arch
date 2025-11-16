'use client';
import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import DashboardNavigation from '@/components/test_components/DashboardNavigation';
import PublishedDashboards from '@/components/test_components/PublishedDashboards';
import AvailableDashboards from '@/components/test_components/AvailableDashboards';
import DatasetNavigation from '@/components/test_components/DatasetNavigation';
import PublishedDatasets from '@/components/test_components/PublishedDatasets';
import AvailableDatasets from '@/components/test_components/AvailableDatasets';
import MainCategoryContent from '@/components/test_components/MainCategoryContent';
import { Button } from '@jindc/ui/components/button';
import { LayoutDashboard, Database, Folder } from 'lucide-react';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: (failureCount, error) => {
        // Don't retry on 404 errors
        if (
          error &&
          typeof error === 'object' &&
          'status' in error &&
          error.status === 404
        ) {
          return false;
        }
        return failureCount < 3;
      },
    },
    mutations: {
      retry: false, // Don't retry mutations by default
    },
  },
});

function DashboardContent() {
  const [activeSection, setActiveSection] = React.useState<
    'dashboards' | 'datasets' | 'main-category'
  >('dashboards');
  const [dashboardTab, setDashboardTab] = React.useState<
    'published' | 'available'
  >('published');
  const [datasetTab, setDatasetTab] = React.useState<'published' | 'available'>(
    'published'
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Level Navigation */}
        <div className="flex gap-2 mb-8 p-1 bg-gray-100 rounded-lg w-fit">
          <Button
            variant={activeSection === 'dashboards' ? 'default' : 'ghost'}
            onClick={() => setActiveSection('dashboards')}
            className="flex items-center gap-2"
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboards
          </Button>
          <Button
            variant={activeSection === 'datasets' ? 'default' : 'ghost'}
            onClick={() => setActiveSection('datasets')}
            className="flex items-center gap-2"
          >
            <Database className="h-4 w-4" />
            Datasets
          </Button>
          <Button
            variant={activeSection === 'main-category' ? 'default' : 'ghost'}
            onClick={() => setActiveSection('main-category')}
            className="flex items-center gap-2"
          >
            <Folder className="h-4 w-4" />
            Main Category
          </Button>
        </div>

        {/* Dashboards Section */}
        {activeSection === 'dashboards' && (
          <div className="space-y-6">
            <DashboardNavigation
              activeTab={dashboardTab}
              onTabChange={setDashboardTab}
            />
            {dashboardTab === 'published' ? (
              <PublishedDashboards />
            ) : (
              <AvailableDashboards />
            )}
          </div>
        )}

        {/* Datasets Section */}
        {activeSection === 'datasets' && (
          <div className="space-y-6">
            <DatasetNavigation
              activeTab={datasetTab}
              onTabChange={setDatasetTab}
            />
            {datasetTab === 'published' ? (
              <PublishedDatasets />
            ) : (
              <AvailableDatasets />
            )}
          </div>
        )}

        {/* Main Category Section */}
        {activeSection === 'main-category' && (
          <div className="space-y-6">
            <MainCategoryContent />
          </div>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <QueryClientProvider client={queryClient}>
      <DashboardContent />
    </QueryClientProvider>
  );
}
