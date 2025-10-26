'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import PublicDatasetList from '@/components/PublicDatasetList';
import { useState } from 'react';

export default function DatasetsPage() {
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

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Published Datasets
            </h1>
            <p className="mt-2 text-gray-600">
              Browse and explore available datasets
            </p>
          </div>
          <PublicDatasetList />
        </div>
      </div>
    </QueryClientProvider>
  );
}
