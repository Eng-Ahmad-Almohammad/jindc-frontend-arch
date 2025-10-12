'use client';

import { Button } from '@jindc/ui/components/button';
import { Database, CheckCircle } from 'lucide-react';

interface DatasetNavigationProps {
  activeTab: 'available' | 'published';
  onTabChange: (tab: 'available' | 'published') => void;
}

export default function DatasetNavigation({
  activeTab,
  onTabChange,
}: DatasetNavigationProps) {
  return (
    <div className="flex gap-2 border-b pb-4">
      <Button
        variant={activeTab === 'available' ? 'default' : 'outline'}
        onClick={() => onTabChange('available')}
        className="flex items-center gap-2"
      >
        <Database className="h-4 w-4" />
        Available Datasets
      </Button>
      <Button
        variant={activeTab === 'published' ? 'default' : 'outline'}
        onClick={() => onTabChange('published')}
        className="flex items-center gap-2"
      >
        <CheckCircle className="h-4 w-4" />
        Published Datasets
      </Button>
    </div>
  );
}
