'use client';

import { useState } from 'react';
import {
  usePublishedDatasets,
  useUnpublishDataset,
} from '../../lib/hooks/use-published-datasets';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@jindc/ui/components/card';
import { Button } from '@jindc/ui/components/button';
import { Badge } from '@jindc/ui/components/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@jindc/ui/components/dialog';
import {
  Database,
  Table,
  XCircle,
  Trash2,
  Calendar,
  Columns,
} from 'lucide-react';

export default function PublishedDatasets() {
  const { data: datasets, isLoading, error, refetch } = usePublishedDatasets();
  const unpublishDataset = useUnpublishDataset();
  const [selectedDataset, setSelectedDataset] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleUnpublish = async () => {
    if (!selectedDataset) return;

    try {
      await unpublishDataset.mutateAsync(selectedDataset);
      setIsDialogOpen(false);
      setSelectedDataset(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUnpublishClick = (datasetId: string) => {
    setSelectedDataset(datasetId);
    setIsDialogOpen(true);
  };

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
          <CardTitle>No Published Datasets</CardTitle>
          <CardDescription>
            You haven&apos;t published any datasets yet. Go to &quot;Available
            Datasets&quot; to publish your first dataset.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {datasets.map((dataset) => (
          <Card key={dataset.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2 flex-1">
                  <Table className="h-5 w-5 text-green-600" />
                  <CardTitle className="text-lg">
                    {dataset.table_name}
                  </CardTitle>
                </div>
                <Badge variant={dataset.is_active ? 'default' : 'secondary'}>
                  {dataset.is_active ? 'Active' : 'Inactive'}
                </Badge>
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
                    {dataset.selected_columns.length} columns published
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

              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Calendar className="h-3 w-3" />
                Published {new Date(dataset.created_at).toLocaleDateString()}
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleUnpublishClick(dataset.id)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Unpublish
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Unpublish Dataset</DialogTitle>
            <DialogDescription>
              Are you sure you want to unpublish this dataset? This will remove
              it from public access.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleUnpublish}
              disabled={unpublishDataset.isPending}
            >
              {unpublishDataset.isPending ? 'Unpublishing...' : 'Unpublish'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
