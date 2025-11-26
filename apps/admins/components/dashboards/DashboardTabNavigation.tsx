'use client';

import { cn } from '@jindc/ui/lib/utils';

type DashboardTab = {
  id: string;
  label: string;
  badge?: string;
};

interface DashboardTabNavigationProps {
  tabs: DashboardTab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export default function DashboardTabNavigation({
  tabs,
  activeTab,
  onTabChange,
}: DashboardTabNavigationProps): React.ReactElement {
  return (
    <nav
      role="tablist"
      className="inline-flex w-fit items-center overflow-hidden rounded-full border border-brand-primary/30 bg-neutral-light-grey/80 p-1 shadow-[0_8px_18px_rgba(32,64,144,0.15)]"
    >
      {tabs.map((tab, index) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              'flex items-center px-6 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30',
              index > 0 && 'border-s border-brand-primary/20',
              isActive
                ? 'rounded-full bg-brand-primary text-neutral-white shadow-[0_6px_16px_rgba(32,64,144,0.25)]'
                : 'rounded-full bg-transparent text-brand-primary hover:bg-neutral-white'
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}

