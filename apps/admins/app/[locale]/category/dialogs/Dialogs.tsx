import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@jindc/ui/components/dialog';
import { Button } from '@jindc/ui/components/button';
import { FilePlus2 } from 'lucide-react';
import {
  useAvailableDashboards,
  usePublishDashboard,
} from '@/lib/hooks/use-available-dashboards';
import {
  useAvailableDatasets,
  usePublishDataset,
} from '@/lib/hooks/use-available-datasets';

export default function AddFileDialog({ categoryId }: { categoryId: string }) {
  const [activeTab, setActiveTab] = React.useState<'dashboards' | 'datasets'>(
    'dashboards'
  );
  const [isOpen, setIsOpen] = React.useState(false);
  const {
    data: dashboards,
    isLoading: isLoadingDashboards,
    error: dashboardsError,
  } = useAvailableDashboards();
  const publishDashboard = usePublishDashboard();

  const {
    data: datasets,
    isLoading: isLoadingDatasets,
    error: datasetsError,
  } = useAvailableDatasets();
  const publishDataset = usePublishDataset();

  // Note: Explicit error toasts removed per request

  // Close dialog after successful publish
  React.useEffect(() => {
    if (publishDashboard.isSuccess || publishDataset.isSuccess) {
      setIsOpen(false);
    }
  }, [publishDashboard.isSuccess, publishDataset.isSuccess]);

  const renderDashboards = () => (
    <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
      {isLoadingDashboards ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-8 bg-gray-100 rounded animate-pulse" />
          ))}
        </div>
      ) : dashboardsError ? (
        <div className="text-sm text-red-600">Failed to load dashboards</div>
      ) : (
        (dashboards ?? []).map((d: { id: number; dashboard_title: string }) => (
          <div
            key={d.id}
            className="flex items-center gap-3 p-2 bg-white rounded border border-gray-200"
          >
            <div className="flex-1">
              <div className="font-medium">{d.dashboard_title}</div>
              <div className="text-xs text-gray-500">ID: {d.id}</div>
            </div>
            <Button
              size="sm"
              onClick={() => {
                publishDashboard.mutate({
                  superset_id: d.id,
                  category: String(categoryId),
                });
              }}
              disabled={publishDashboard.isPending}
            >
              {publishDashboard.isPending
                ? 'Publishing...'
                : publishDashboard.isSuccess
                  ? 'Published!'
                  : 'Publish'}
            </Button>
          </div>
        ))
      )}
    </div>
  );

  const renderDatasets = () => (
    <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
      {isLoadingDatasets ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-8 bg-gray-100 rounded animate-pulse" />
          ))}
        </div>
      ) : datasetsError ? (
        <div className="text-sm text-red-600">Failed to load datasets</div>
      ) : (
        (datasets ?? []).map((ds: { id: number; table_name: string }) => (
          <div
            key={ds.id}
            className="flex items-center gap-3 p-2 bg-white rounded border border-gray-200"
          >
            <div className="flex-1">
              <div className="font-medium">{ds.table_name}</div>
              <div className="text-xs text-gray-500">ID: {ds.id}</div>
            </div>
            <Button
              size="sm"
              onClick={() =>
                publishDataset.mutate({
                  superset_id: ds.id,
                  selected_columns: [],
                  selected_metrics: [],
                  category: String(categoryId),
                })
              }
              disabled={publishDataset.isPending}
            >
              {publishDataset.isPending
                ? 'Publishing...'
                : publishDataset.isSuccess
                  ? 'Published!'
                  : 'Publish'}
            </Button>
          </div>
        ))
      )}
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <FilePlus2 size={16} />
          Add File
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add File</DialogTitle>
        </DialogHeader>
        <div className="flex gap-2 mb-4">
          <Button
            variant={activeTab === 'dashboards' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('dashboards')}
          >
            Dashboards
          </Button>
          <Button
            variant={activeTab === 'datasets' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('datasets')}
          >
            Datasets
          </Button>
        </div>
        {activeTab === 'dashboards' ? renderDashboards() : renderDatasets()}
      </DialogContent>
    </Dialog>
  );
}
