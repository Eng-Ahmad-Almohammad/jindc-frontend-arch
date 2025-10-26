'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import DatasetViewer from '@/components/DatasetViewer';
import { useState } from 'react';
import { useParams } from 'next/navigation';

export default function DatasetPage() {
  const params = useParams();
  const datasetId = parseInt(params.id as string, 10);

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            retry: 3,
          },
        },
      })
  );
  console.log('Dataset ID:', datasetId);
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <DatasetViewer datasetId={datasetId} />
        </div>
      </div>
    </QueryClientProvider>
  );
}
