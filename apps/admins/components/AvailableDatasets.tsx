'use client';

import { useState } from 'react';
import {
  useAvailableDatasets,
  useDatasetDetails,
  usePublishDataset,
} from '../lib/hooks/use-available-datasets';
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
  CheckCircle2,
  XCircle,
  ChevronRight,
} from 'lucide-react';

export default function AvailableDatasets() {
  const { data: datasets, isLoading, error, refetch } = useAvailableDatasets();
  const [selectedDatasetId, setSelectedDatasetId] = useState<number | null>(
    null
  );
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: datasetDetails } = useDatasetDetails(selectedDatasetId || 0);
  const publishDataset = usePublishDataset();

  const handleViewDetails = (datasetId: number) => {
    setSelectedDatasetId(datasetId);
    setSelectedColumns([]);
    setSelectedMetrics([]);
    setIsDialogOpen(true);
  };

  const handlePublish = async () => {
    if (!selectedDatasetId || selectedColumns.length === 0) {
      alert('Please select at least one column');
      return;
    }

    try {
      await publishDataset.mutateAsync({
        superset_id: selectedDatasetId,
        selected_columns: selectedColumns,
        selected_metrics: selectedMetrics,
        category: '', // TODO: Add category selection dialog
      });

      setIsDialogOpen(false);
      setSelectedDatasetId(null);
      setSelectedColumns([]);
      setSelectedMetrics([]);
    } catch (err) {
      // Error is handled by the mutation
      console.error(err);
    }
  };

  const toggleColumn = (columnName: string) => {
    setSelectedColumns((prev) =>
      prev.includes(columnName)
        ? prev.filter((c) => c !== columnName)
        : [...prev, columnName]
    );
  };

  const toggleAllColumns = () => {
    if (!datasetDetails) return;

    if (selectedColumns.length === datasetDetails.columns.length) {
      setSelectedColumns([]);
    } else {
      setSelectedColumns(datasetDetails.columns.map((c) => c.column_name));
    }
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
          <CardTitle>No Available Datasets</CardTitle>
          <CardDescription>
            There are no datasets available from Superset at the moment.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {datasets.map((dataset) => (
          <Card
            key={dataset.id}
            className="hover:shadow-lg transition-shadow cursor-pointer group"
            onClick={() => handleViewDetails(dataset.id)}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Table className="h-5 w-5 text-blue-600" />
                  <CardTitle className="text-lg">
                    {dataset.table_name}
                  </CardTitle>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
              </div>
              <CardDescription className="flex items-center gap-2">
                <Database className="h-4 w-4" />
                {dataset.database.database_name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                {dataset.description || 'No description available'}
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">{dataset.schema}</Badge>
                <Badge variant="outline">{dataset.kind}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl">
              <Table className="h-6 w-6 text-blue-600" />
              {datasetDetails?.table_name}
            </DialogTitle>
            <DialogDescription className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              {datasetDetails?.database.database_name} ·{' '}
              {datasetDetails?.schema}
            </DialogDescription>
          </DialogHeader>

          {datasetDetails && (
            <div className="space-y-6">
              {datasetDetails.description && (
                <p className="text-sm text-gray-600">
                  {datasetDetails.description}
                </p>
              )}

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">
                    Select Columns to Publish
                    <span className="ml-2 text-sm font-normal text-gray-500">
                      ({selectedColumns.length} of{' '}
                      {datasetDetails.columns.length} selected)
                    </span>
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={toggleAllColumns}
                  >
                    {selectedColumns.length === datasetDetails.columns.length
                      ? 'Deselect All'
                      : 'Select All'}
                  </Button>
                </div>

                <div className="space-y-2 max-h-96 overflow-y-auto border rounded-md p-4">
                  {datasetDetails.columns.map((column) => (
                    <div
                      key={column.column_name}
                      className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedColumns.includes(column.column_name)
                          ? 'bg-blue-50 border-blue-200'
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => toggleColumn(column.column_name)}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={selectedColumns.includes(column.column_name)}
                          onChange={() => toggleColumn(column.column_name)}
                          className="h-4 w-4"
                          onClick={(e) => e.stopPropagation()}
                        />
                        <div>
                          <div className="font-medium">
                            {column.column_name}
                          </div>
                          {column.verbose_name && (
                            <div className="text-sm text-gray-500">
                              {column.verbose_name}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{column.type}</Badge>
                        {column.is_dttm && (
                          <Badge variant="outline" className="text-blue-600">
                            DateTime
                          </Badge>
                        )}
                        {column.filterable && (
                          <Badge variant="outline" className="text-green-600">
                            Filterable
                          </Badge>
                        )}
                        {column.groupby && (
                          <Badge variant="outline" className="text-purple-600">
                            Groupable
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {datasetDetails.metrics && datasetDetails.metrics.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">
                    Available Metrics (Optional)
                  </h3>
                  <div className="space-y-2">
                    {datasetDetails.metrics.map((metric) => (
                      <div
                        key={metric.metric_name}
                        className="flex items-center gap-3 p-3 rounded-lg border"
                      >
                        <input
                          type="checkbox"
                          checked={selectedMetrics.includes(metric.metric_name)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedMetrics([
                                ...selectedMetrics,
                                metric.metric_name,
                              ]);
                            } else {
                              setSelectedMetrics(
                                selectedMetrics.filter(
                                  (m) => m !== metric.metric_name
                                )
                              );
                            }
                          }}
                          className="h-4 w-4"
                        />
                        <div className="flex-1">
                          <div className="font-medium">
                            {metric.verbose_name || metric.metric_name}
                          </div>
                          <div className="text-sm text-gray-500">
                            <code className="bg-gray-100 px-2 py-1 rounded">
                              {metric.expression}
                            </code>
                          </div>
                          {metric.description && (
                            <div className="text-sm text-gray-600 mt-1">
                              {metric.description}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handlePublish}
              disabled={
                selectedColumns.length === 0 || publishDataset.isPending
              }
              className="flex items-center gap-2"
            >
              <CheckCircle2 className="h-4 w-4" />
              {publishDataset.isPending ? 'Publishing...' : 'Publish Dataset'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
