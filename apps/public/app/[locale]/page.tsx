'use client';

import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LanguageChanger from '@/components/LanguageChanger';
import DashboardList from '@/components/DashboardList';
import DashboardViewer from '@/components/DashboardViewer';
import CategoryCards from '@/components/CategoryCards';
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

type ViewMode = 'list' | 'viewer' | 'categories';

function DashboardApp() {
  const [viewMode, setViewMode] = useState<ViewMode>('categories');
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
    <div className="min-h-screen ">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {viewMode === 'categories' ? (
          <CategoryCards />
        ) : (
          <DashboardList onDashboardClick={handleDashboardClick} />
        )}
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
