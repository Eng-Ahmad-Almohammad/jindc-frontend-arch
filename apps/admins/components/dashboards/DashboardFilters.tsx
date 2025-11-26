'use client';

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@jindc/ui/components/card';
import { Input } from '@jindc/ui/components/input';
import { useTranslation } from 'react-i18next';
import { useDebounce } from '@/lib/hooks/useDebounce';

interface DashboardFiltersProps {
  onSearchChange?: (search: string) => void;
}

export default function DashboardFilters({
  onSearchChange,
}: DashboardFiltersProps): React.ReactElement {
  const { t } = useTranslation('dashboards');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 1000);

  useEffect(() => {
    onSearchChange?.(debouncedSearch.trim());
  }, [debouncedSearch, onSearchChange]);

  return (
    <Card className="rounded-[24px] border border-neutral-light-silver bg-neutral-white shadow-xl shadow-brand-primary/5">
      <CardHeader className="flex flex-col gap-3 pb-0 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="text-xl font-semibold text-brand-primary">
            {t('filters.global.title', { defaultValue: 'Search Dashboards' })}
          </CardTitle>
          <CardDescription className="text-sm text-neutral-dark-neutral">
            {t('filters.global.description', {
              defaultValue: 'Search for dashboards by name or description',
            })}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="py-6">
        <div className="lg:flex lg:items-center lg:gap-4">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-primary/60 ar:left-4 ar:right-auto" />

            <Input
              id="dashboard-global-search"
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder={t('filters.global.placeholder', {
                defaultValue: 'Search dashboards...',
              })}
              className="h-14 rounded-[16px] border border-brand-primary/20  px-12 text-base text-neutral-dark-neutral shadow-inner shadow-brand-primary/5 transition focus:border-brand-primary focus:bg-neutral-white focus:ring-4 focus:ring-brand-primary/25 ar:px-12"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

