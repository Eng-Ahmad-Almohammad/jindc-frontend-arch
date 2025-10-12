'use client';

import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LanguageChanger from '@/components/LanguageChanger';
import DashboardList from '@/components/DashboardList';
import DashboardViewer from '@/components/DashboardViewer';
import { PublishedDashboard } from '@/lib/types/dashboard';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: (failureCount, error) => {
        if (error && typeof error === 'object' && 'status' in error) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const status = (error as any).status;
          if (status >= 400 && status < 500) {
            return false;
          }
        }
        return failureCount < 3;
      },
    },
    mutations: {
      retry: false,
    },
  },
});

type ViewMode = 'list' | 'viewer';

function DashboardApp() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedDashboard, setSelectedDashboard] =
    useState<PublishedDashboard | null>(null);

  const handleDashboardClick = (dashboard: PublishedDashboard) => {
    setSelectedDashboard(dashboard);
    setViewMode('viewer');
  };

  const handleBackToList = () => {
    setViewMode('list');
    setSelectedDashboard(null);
  };

  if (viewMode === 'viewer' && selectedDashboard) {
    return (
      <DashboardViewer
        dashboard={selectedDashboard}
        onBack={handleBackToList}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">
                Dashboard Portal
              </h1>
            </div>
            <LanguageChanger />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardList onDashboardClick={handleDashboardClick} />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <QueryClientProvider client={queryClient}>
      <DashboardApp />
    </QueryClientProvider>
  );
}
