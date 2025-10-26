'use client';

import { usePublicDatasets } from '../lib/hooks/use-public-datasets';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@jindc/ui/components/card';
import { Button } from '@jindc/ui/components/button';
import { Badge } from '@jindc/ui/components/badge';
import { Database, Table, XCircle, ArrowRight, Columns } from 'lucide-react';
import Link from 'next/link';

export default function PublicDatasetList() {
  const { data: datasets, isLoading, error, refetch } = usePublicDatasets();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="h-16 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardHeader>
          <CardTitle className="text-red-600 flex items-center gap-2">
            <XCircle className="h-5 w-5" />
            Error Loading Datasets
          </CardTitle>
          <CardDescription className="text-red-600">
            {error instanceof Error ? error.message : 'Failed to load datasets'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => refetch()} variant="outline">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!datasets || datasets.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Datasets Available</CardTitle>
          <CardDescription>
            There are no published datasets available at the moment.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {datasets
        .filter((dataset) => dataset.is_active)
        .map((dataset) => (
          <Card
            key={dataset.id}
            className="hover:shadow-lg transition-shadow group"
          >
            <CardHeader>
              <div className="flex items-center gap-2">
                <Table className="h-5 w-5 text-blue-600" />
                <CardTitle className="text-lg">{dataset.table_name}</CardTitle>
              </div>
              <CardDescription className="flex items-center gap-2">
                <Database className="h-4 w-4" />
                {dataset.database_name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600 line-clamp-2">
                {dataset.description || 'No description available'}
              </p>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Columns className="h-4 w-4" />
                  <span>
                    {dataset.selected_columns.length} columns available
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {dataset.selected_columns.slice(0, 3).map((col) => (
                    <Badge key={col} variant="outline" className="text-xs">
                      {col}
                    </Badge>
                  ))}
                  {dataset.selected_columns.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{dataset.selected_columns.length - 3} more
                    </Badge>
                  )}
                </div>
              </div>

              <Link href={`/datasets/${dataset.superset_id}`}>
                <Button className="w-full flex items-center justify-center gap-2 group-hover:gap-3 transition-all">
                  View Data
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        ))}
    </div>
  );
}
