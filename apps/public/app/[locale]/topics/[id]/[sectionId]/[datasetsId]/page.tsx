'use client';

import { useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useDatasetData } from '@/lib/hooks/useDatasetData';

const FlexmonsterPivot = dynamic(() => import('./PivotWrapper'), {
  ssr: false,
  loading: () => <p>Loading Flexmonster...</p>,
});

export default function FlexmonsterPage() {
  const params = useParams();
  const datasetsId = params.datasetsId as string;
  const { data: datasets } = useDatasetData(datasetsId);

  return (
    <div dir="ltr" className="w-[95%] m-auto ">
      <FlexmonsterPivot
        toolbar={true}
        licenseKey="Z79S-XB4A65-5G1A0M-344K46"
        report={{
          dataSource: {
            data: datasets,
          },
        }}
        width="100%"
        height={600}
      />
    </div>
  );
}
