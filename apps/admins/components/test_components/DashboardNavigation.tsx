'use client';

import { Button } from '@jindc/ui/components/button';
import { cn } from '@jindc/ui/lib/utils';
import { LayoutDashboard, Globe } from 'lucide-react';

interface DashboardNavigationProps {
  activeTab: 'published' | 'available';
  onTabChange: (tab: 'published' | 'available') => void;
}

export default function DashboardNavigation({
  activeTab,
  onTabChange,
}: DashboardNavigationProps) {
  return (
    <div className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
      <div className="flex items-center space-x-1">
        <Button
          variant={activeTab === 'published' ? 'default' : 'ghost'}
          onClick={() => onTabChange('published')}
          className={cn(
            'flex items-center gap-2',
            activeTab === 'published'
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'text-gray-600 hover:text-gray-900'
          )}
        >
          <Globe className="h-4 w-4" />
          Published Dashboards
        </Button>
        <Button
          variant={activeTab === 'available' ? 'default' : 'ghost'}
          onClick={() => onTabChange('available')}
          className={cn(
            'flex items-center gap-2',
            activeTab === 'available'
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'text-gray-600 hover:text-gray-900'
          )}
        >
          <LayoutDashboard className="h-4 w-4" />
          Available Dashboards
        </Button>
      </div>
    </div>
  );
}
