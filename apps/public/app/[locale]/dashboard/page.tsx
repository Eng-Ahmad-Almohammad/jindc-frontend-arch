'use client';

import { useState } from 'react';
import DashboardList from '@/components/DashboardList';
import DashboardViewer from '@/components/DashboardViewer';
import { SupersetDashboard } from '@/lib/types/dashboard';

type ViewMode = 'list' | 'viewer';

export default function DashboardPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedDashboard, setSelectedDashboard] =
    useState<SupersetDashboard | null>(null);

  const handleDashboardClick = (dashboard: SupersetDashboard) => {
    setSelectedDashboard(dashboard);
    setViewMode('viewer');
  };

  const handleBackToList = () => {
    setViewMode('list');
    setSelectedDashboard(null);
  };

  // Render Dashboard Viewer when a dashboard is selected
  if (viewMode === 'viewer' && selectedDashboard) {
    return (
      <DashboardViewer
        dashboard={selectedDashboard}
        onBack={handleBackToList}
      />
    );
  }

  // Render Dashboard List by default
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardList onDashboardClick={handleDashboardClick} />
      </div>
    </div>
  );
}
