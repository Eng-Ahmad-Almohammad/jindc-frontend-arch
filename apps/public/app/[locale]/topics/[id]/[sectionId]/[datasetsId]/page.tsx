'use client';

import { useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useDatasetData } from '@/lib/hooks/useDatasetData';
import { Skeleton } from '@jindc/ui/components/skeleton';

const FlexmonsterPivot = dynamic(() => import('./PivotWrapper'), {
  ssr: false,
  loading: () => <p>Loading Flexmonster...</p>,
});

export default function FlexmonsterPage() {
  const params = useParams();
  const datasetsId = params.datasetsId as string;
  const { data: queryResult, isLoading } = useDatasetData(datasetsId);

  if (isLoading) {
    return (
      <div dir="ltr" className="w-[96%] m-auto h-[800px]">
        <Skeleton className="w-full h-full rounded-md" />
      </div>
    );
  }

  function customizeToolbar(toolbar: { getTabs: () => Array<{ id: string }> }) {
    // Get all tabs
    const tabs = toolbar.getTabs();
    // Filter out unwanted tabs
    const filteredTabs = tabs.filter(
      (tab) => tab.id !== 'fm-tab-connect' && tab.id !== 'fm-tab-open'
    );
    // Override getTabs to return filtered tabs
    toolbar.getTabs = function () {
      return filteredTabs;
    };
  }

  const datasets = queryResult?.data || [];

  return (
    <div dir="ltr" className="w-[96%] m-auto">
      <FlexmonsterPivot
        toolbar={true}
        licenseKey="Z79S-XB4A65-5G1A0M-344K46"
        report={{
          dataSource: {
            type: 'json',
            data: datasets,
          },
          options: {
            grid: {
              type: 'flat',
            },
          },
        }}
        width="100%"
        height="800"
        beforetoolbarcreated={customizeToolbar}
      />
    </div>
  );
}
