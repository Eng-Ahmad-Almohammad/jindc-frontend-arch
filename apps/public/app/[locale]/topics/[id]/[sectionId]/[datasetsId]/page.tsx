'use client';

import { useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useDatasetData } from '@/lib/hooks/useDatasetData';
import { Report } from 'flexmonster';

const FlexmonsterPivot = dynamic(() => import('./PivotWrapper'), {
  ssr: false,
  loading: () => <p>Loading Flexmonster...</p>,
});

export default function FlexmonsterPage() {
  const params = useParams();
  const datasetsId = params.datasetsId as string;
  const { data: datasets } = useDatasetData(datasetsId);

  return (
    <div>
      <FlexmonsterPivot
        toolbar={true}
        
        report={{
          dataSource: {
            data: datasets || [],
          },
        }}
        width="100%"
        height={600}
      />
    </div>
  );
}
