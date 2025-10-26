'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  usePublicDatasets,
  useDatasetData,
} from '../lib/hooks/use-public-datasets';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@jindc/ui/components/card';
import { Button } from '@jindc/ui/components/button';
import { Badge } from '@jindc/ui/components/badge';
import { Database, RefreshCw, XCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';

interface DatasetViewerProps {
  datasetId: number;
}

const FlexmonsterPivot = dynamic(() => import('./PivotWrapper'), {
  ssr: false,
  loading: () => <p>Loading Flexmonster...</p>,
});
export default function DatasetViewer({ datasetId }: DatasetViewerProps) {
  console.log('Dataset ID 2:', datasetId);
  const { data: datasets } = usePublicDatasets();
  const fetchData = useDatasetData(datasetId);
  const [data, setData] = useState<Record<string, unknown>[]>([]);
  const [columns, setColumns] = useState<string[]>([]);

  const dataset = datasets?.find((d) => d.superset_id === datasetId);

  useEffect(() => {
    if (dataset) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataset]);

  const loadData = async () => {
    if (!dataset) return;

    try {
      const result = await fetchData.mutateAsync({});

      // Handle the nested structure: result.result[0].data
      if (result.result && result.result.length > 0) {
        const firstResult = result.result[0] as {
          data?: Record<string, unknown>[];
          colnames?: string[];
        };

        if (firstResult.data) {
          setData(firstResult.data);
          if (firstResult.colnames) {
            setColumns(firstResult.colnames);
          }
        }
      } else {
        setData([]);
        setColumns([]);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  // Flexmonster configuration
  const flexmonsterConfig = {
    toolbar: true,
    componentFolder: 'https://cdn.flexmonster.com/',
    height: 600,
    report: {
      dataSource: {
        data: data,
      },
      options: {
        grid: {
          type: 'flat' as const,
          showTotals: 'off' as const,
          showGrandTotals: 'off' as const,
        },
        configuratorActive: false,
        showAggregationLabels: true,
      },
    },
  };

  if (!dataset) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardHeader>
          <CardTitle className="text-red-600 flex items-center gap-2">
            <XCircle className="h-5 w-5" />
            Dataset Not Found
          </CardTitle>
          <CardDescription className="text-red-600">
            The requested dataset could not be found.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/datasets">
            <Button variant="outline">Back to Datasets</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Database className="h-6 w-6 text-blue-600" />
                {dataset.table_name}
              </CardTitle>
              <CardDescription className="mt-2">
                {dataset.database_name} · {dataset.schema}
              </CardDescription>
              {dataset.description && (
                <p className="mt-2 text-sm text-gray-600">
                  {dataset.description}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <Link href="/datasets">
                <Button variant="outline" size="sm">
                  ← Back
                </Button>
              </Link>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <Badge variant="secondary">
                {data.length} {data.length === 1 ? 'row' : 'rows'}
              </Badge>
              <Badge variant="outline">
                {columns.length > 0
                  ? columns.length
                  : dataset.selected_columns.length}{' '}
                columns
              </Badge>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadData()}
                disabled={fetchData.isPending}
              >
                {fetchData.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                Refresh
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <CardContent className="p-0">
          {fetchData.isPending && data.length === 0 ? (
            <div className="flex items-center justify-center p-12">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : fetchData.isError ? (
            <div className="p-8 text-center">
              <XCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
              <p className="text-red-600">Failed to load data</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => loadData()}
              >
                Try Again
              </Button>
            </div>
          ) : data.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No data available
            </div>
          ) : (
            <div className="w-full p-4">
              <FlexmonsterPivot {...flexmonsterConfig} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
