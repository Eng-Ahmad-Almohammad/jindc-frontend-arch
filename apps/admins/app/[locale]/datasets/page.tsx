'use client';

import { useMemo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Table } from 'lucide-react';
import { Button } from '@jindc/ui/components/button';
import { useLoadingOverlay } from '@jindc/ui/components/loading-overlay-provider';
import { Skeleton } from '@jindc/ui/components/skeleton';
import { useQueryClient } from '@tanstack/react-query';

import DatasetTabNavigation from '@/components/datasets/DatasetTabNavigation';
import DatasetFilters from '@/components/datasets/DatasetFilters';
import DatasetCollection from '@/components/datasets/DatasetCollection';
import AddDatasetDialog from '@/components/datasets/AddDatasetDialog';
import { usePublishSupersetDataset } from '@/lib/hooks/datasets/usePublishSupersetDataset';
import type { PublishSupersetDatasetApiResponse } from '@/lib/actions/publish-superset-dataset-actions';
import { useDatasetCreationState } from '@/lib/hooks/datasets/useDatasetCreationState';
import { useListDatasets } from '@/lib/hooks/datasets/useListDatasets';
import { useDeleteDataset } from '@/lib/hooks/datasets/useDeleteDataset';
import { useUpdateDataset } from '@/lib/hooks/datasets/useUpdateDataset';
import { useSearch } from '@/lib/hooks/useSearch';
import EditDatasetDialog, {
  type EditDialogDatasetData,
} from '@/components/datasets/EditDatasetDialog';

type DatasetTabKey = 'unpublished' | 'published';

export default function DatasetsPage(): React.ReactElement {
  const { t } = useTranslation('datasets');
  const { showLoading, hideLoading } = useLoadingOverlay();
  const [activeTab, setActiveTab] = useState<DatasetTabKey>('unpublished');
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const pageSize = 10;
  const queryClient = useQueryClient();

  const hasSearch = searchTerm.trim().length > 0;

  const listQuery = useListDatasets({
    limit: pageSize,
    offset: (page - 1) * pageSize,
    isPublished: activeTab === 'published',
    enabled: !hasSearch,
  });

  const searchQuery = useSearch({
    query: searchTerm,
    limit: pageSize,
    offset: (page - 1) * pageSize,
    providers: 'datasets',
    isPublished: activeTab === 'published',
    enabled: hasSearch,
  });

  const {
    isDialogOpen,
    openDialog,
    closeDialog,
    handleDialogOpenChange,
    activeStepIndex,
    goToStep,
    updateSelectedDatasetId,
    handleNextStep,
    handlePreviousStep,
    selectedDatasetId,
    selectedDatasetName,
    selectedColumnsCount,
    columnOptions,
    areAllColumnsSelected,
    selectedClassification,
    metadata,
    metadataErrors,
    isLoadingColumns,
    columnsError,
    handleDatasetSelectionChange,
    handleToggleColumn,
    handleToggleAllColumns,
    handleToggleClassification,
    handleMetadataChange,
    applyMetadataErrors,
    buildPublishPayload,
  } = useDatasetCreationState(t);

  const publishDataset = usePublishSupersetDataset({
    onSuccess: () => {
      closeDialog();
    },
    onError: (error) => {
      if (
        error &&
        typeof (error as PublishSupersetDatasetApiResponse).status === 'number'
      ) {
        const response = error as PublishSupersetDatasetApiResponse;
        if (response.status === 400 && response.error) {
          const fieldErrors = response.error;
          const nameArError = Array.isArray(fieldErrors.name_ar)
            ? (fieldErrors.name_ar[0] as string)
            : undefined;
          const nameEnError = Array.isArray(fieldErrors.name_en)
            ? (fieldErrors.name_en[0] as string)
            : undefined;
          const generalError =
            typeof fieldErrors.error === 'string'
              ? fieldErrors.error
              : typeof fieldErrors.detail === 'string'
                ? fieldErrors.detail
                : undefined;

          applyMetadataErrors({
            nameAr: nameArError ?? generalError,
            nameEn: nameEnError,
          });
          return;
        }
      }

      if (error instanceof Error) {
        applyMetadataErrors({
          nameAr: error.message,
        });
      }
    },
  });

  useEffect(() => {
    if (publishDataset.isPending) {
      showLoading({ spinnerClassName: 'text-brand-primary' });
      return () => {
        hideLoading();
      };
    }

    return undefined;
  }, [publishDataset.isPending, showLoading, hideLoading]);

  const deleteDataset = useDeleteDataset();
  const [editOpen, setEditOpen] = useState(false);
  const [editDatasetData, setEditDatasetData] =
    useState<EditDialogDatasetData | null>(null);

  const updateDataset = useUpdateDataset({
    onSuccess: () => {
      setEditOpen(false);
      setEditDatasetData(null);
    },
  });

  useEffect(() => {
    if (deleteDataset.isPending) {
      showLoading({ spinnerClassName: 'text-brand-primary-danger' });
      return () => {
        hideLoading();
      };
    }
    return undefined;
  }, [deleteDataset.isPending, showLoading, hideLoading]);

  useEffect(() => {
    if (updateDataset.isPending) {
      showLoading({ spinnerClassName: 'text-brand-primary' });
      return () => {
        hideLoading();
      };
    }
    return undefined;
  }, [updateDataset.isPending, showLoading, hideLoading]);

  // Reset search when active tab changes
  useEffect(() => {
    setSearchTerm('');
    setPage(1);
  }, [activeTab]);

  // Refetch datasets when the active tab or pagination changes
  useEffect(() => {
    queryClient.invalidateQueries({
      queryKey: ['published-datasets'],
    });
    queryClient.invalidateQueries({
      queryKey: ['search'],
    });
  }, [activeTab, page, pageSize, queryClient]);

  const tabs = useMemo<Array<{ id: DatasetTabKey; label: string }>>(
    () => [
      {
        id: 'unpublished',
        label: t('tabs.unpublished'),
      },
      {
        id: 'published',
        label: t('tabs.published'),
      },
    ],
    [t]
  );

  // Use search results if searching, otherwise use list results
  const currentQuery = hasSearch ? searchQuery : listQuery;
  const isLoading = currentQuery.isPending || currentQuery.isFetching;

  const apiDatasets: Array<{
    id: string;
    titleAr: string;
    titleEn: string;
    mainTopicAr: string;
    mainTopicEn: string;
    subTopicAr: string;
    subTopicEn: string;
    folderAr: string;
    folderEn: string;
    columnsUsed: string[];
    status: 'unpublished' | 'published';
    supersetId: string;
    nodeId: string;
    nodeHierarchy: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  }> = useMemo(() => {
    if (hasSearch) {
      const searchData = searchQuery.data?.data;
      const searchResults = searchData?.results ?? [];

      // Transform search results to match expected format
      return searchResults
        .filter((item) => item.type === 'dataset' && item.source === 'datasets')
        .map((item) => {
          // Extract parent chain from search result
          const folderNode = item.parent;
          const sectionNode = folderNode?.parent;
          const topicNode = sectionNode?.parent;

          return {
            id: String(item.id),
            titleAr: item.title_ar ?? '',
            titleEn: item.title_en ?? '',
            mainTopicAr: topicNode?.title_ar ?? '',
            mainTopicEn: topicNode?.title_en ?? '',
            subTopicAr: sectionNode?.title_ar ?? '',
            subTopicEn: sectionNode?.title_en ?? '',
            folderAr: folderNode?.title_ar ?? '',
            folderEn: folderNode?.title_en ?? '',
            columnsUsed: [], // Search API doesn't include selected_columns
            status: (item.is_published ? 'published' : 'unpublished') as
              | 'unpublished'
              | 'published',
            supersetId: item.superset_dataset_id ?? '',
            nodeId: folderNode?.id ?? '',
            nodeHierarchy: item.parent
              ? {
                  id: folderNode?.id ?? '',
                  type: folderNode?.type ?? 'folder',
                  title_en: folderNode?.title_en ?? '',
                  title_ar: folderNode?.title_ar ?? '',
                  parent: sectionNode
                    ? {
                        id: sectionNode.id,
                        type: sectionNode.type,
                        title_en: sectionNode.title_en,
                        title_ar: sectionNode.title_ar,
                        parent: topicNode
                          ? {
                              id: topicNode.id,
                              type: topicNode.type,
                              title_en: topicNode.title_en,
                              title_ar: topicNode.title_ar,
                              parent: null,
                            }
                          : null,
                      }
                    : null,
                }
              : null,
          };
        });
    }

    // Transform list results
    const apiPage = listQuery.data?.data;
    const apiResults = apiPage?.results ?? [];
    return apiResults.map((item) => {
      const topicTitleAr = item.node_hierarchy.parent?.parent
        ? item.node_hierarchy.parent.parent.title_ar
        : '';
      const topicTitleEn = item.node_hierarchy.parent?.parent
        ? item.node_hierarchy.parent.parent.title_en
        : '';
      const sectionTitleAr = item.node_hierarchy.parent
        ? item.node_hierarchy.parent.title_ar
        : '';
      const sectionTitleEn = item.node_hierarchy.parent
        ? item.node_hierarchy.parent.title_en
        : '';
      const folderTitleAr = item.node_hierarchy
        ? item.node_hierarchy.title_ar
        : '';
      const folderTitleEn = item.node_hierarchy
        ? item.node_hierarchy.title_en
        : '';

      return {
        id: String(item.id),
        titleAr: item.name_ar ?? '',
        titleEn: item.name_en ?? '',
        mainTopicAr: topicTitleAr,
        mainTopicEn: topicTitleEn,
        subTopicAr: sectionTitleAr,
        subTopicEn: sectionTitleEn,
        folderAr: folderTitleAr,
        folderEn: folderTitleEn,
        columnsUsed: item.selected_columns,
        status: item.is_published ? 'published' : 'unpublished',
        supersetId: item.superset_dataset_id,
        nodeId: item.node,
        nodeHierarchy: item.node_hierarchy,
      };
    });
  }, [hasSearch, searchQuery.data, listQuery.data]);

  const dialogSteps = useMemo(
    () => [
      { id: 'select-dataset', label: t('dialog.steps.selectDataset') },
      { id: 'select-columns', label: t('dialog.steps.selectColumns') },
      {
        id: 'select-classification',
        label: t('dialog.steps.selectClassification'),
      },
      { id: 'enter-metadata', label: t('dialog.steps.tableName') },
    ],
    [t]
  );

  const dialogTranslations = useMemo(
    () => ({
      title: t('dialog.title'),
      searchPlaceholder: t('dialog.searchPlaceholder'),
      clearSearch: t('dialog.clearSearch'),
      noResults: t('dialog.noResults'),
      columnStep: {
        selectAll: t('dialog.columnStep.selectAll'),
        selectedTableLabel: t('dialog.columnStep.selectedTableLabel'),
        noColumns: t('dialog.columnStep.noColumns'),
        searchPlaceholder: t('dialog.columnStep.searchPlaceholder'),
      },
      classificationStep: {
        selectedTableLabel: t('dialog.classificationStep.selectedTableLabel'),
        selectedColumnsLabel: t(
          'dialog.classificationStep.selectedColumnsLabel'
        ),
        noResults: t('dialog.classificationStep.noResults'),
        searchPlaceholder: t('dialog.classificationStep.searchPlaceholder'),
        startTyping: t('dialog.classificationStep.startTyping'),
        untitledSection: t('dialog.classificationStep.untitledSection'),
      },
      metadataStep: {
        nameArLabel: t('dialog.metadataStep.nameArLabel'),
        nameEnLabel: t('dialog.metadataStep.nameEnLabel'),
        nameArPlaceholder: t('dialog.metadataStep.nameArPlaceholder'),
        nameEnPlaceholder: t('dialog.metadataStep.nameEnPlaceholder'),
      },
      actions: {
        cancel: t('dialog.actions.cancel'),
        next: t('dialog.actions.next'),
        previous: t('dialog.actions.previous'),
        confirm: t('dialog.actions.confirm'),
      },
    }),
    [t]
  );

  const handleAddDatasetClick = () => {
    openDialog();
  };

  const handleConfirmDataset = () => {
    if (publishDataset.isPending) {
      return;
    }

    const payload = buildPublishPayload();
    if (!payload) {
      return;
    }

    publishDataset.mutate(payload);
  };

  return (
    <>
      <section className="flex flex-col gap-6 pb-6">
        <div className="flex w-full justify-center py-2">
          <DatasetTabNavigation
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={(tabId) => {
              setActiveTab(tabId as DatasetTabKey);
              setPage(1);
            }}
          />
        </div>
        <div className="rounded-[24px] border border-neutral-light-silver bg-neutral-white p-6 shadow-md">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-[2rem] sm:text-3xl md:text-4xl font-bold text-brand-primary">
              {activeTab === 'unpublished'
                ? t('overview.headingUnpublished')
                : t('overview.headingPublished')}
            </h1>
            {activeTab === 'unpublished' && (
              <Button
                onClick={handleAddDatasetClick}
                className="flex items-center gap-2 rounded-[12px] bg-brand-primary px-6 py-3 text-sm font-medium text-neutral-white shadow-[0_10px_24px_rgba(32,64,144,0.2)] hover:bg-brand-primary/85"
              >
                <Plus size={20} />
                <span className="text-sm font-medium">
                  {t('emptyState.cta')}
                </span>
              </Button>
            )}
          </div>
        </div>

        <DatasetFilters
          key={activeTab}
          onSearchChange={(search) => {
            setSearchTerm(search);
            setPage(1);
          }}
        />
        {isLoading ? (
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={`ds-skeleton-${idx}`}
                className="rounded-[24px] border border-neutral-light-silver bg-neutral-white p-6 shadow-[0_24px_48px_rgba(32,64,144,0.12)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="flex flex-col gap-2">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                  <Skeleton className="h-8 w-8 rounded-full" />
                </div>
                <div className="mt-4 space-y-3">
                  <Skeleton className="h-3 w-2/3" />
                  <div className="flex flex-wrap gap-2">
                    {Array.from({ length: 4 }).map((__, cidx) => (
                      <Skeleton
                        key={`chip-${idx}-${cidx}`}
                        className="h-6 w-20 rounded-md"
                      />
                    ))}
                  </div>
                </div>
                <div className="my-5 h-px rounded-full bg-neutral-light-silver" />
                <div className="mt-2">
                  <Skeleton className="h-9 w-28 rounded-[10px]" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {apiDatasets.length > 0 ? (
              <DatasetCollection
                datasets={apiDatasets ?? []}
                currentPage={page}
                totalPages={Math.max(
                  1,
                  Math.ceil(
                    (hasSearch
                      ? (searchQuery.data?.data?.count ?? 0)
                      : (listQuery.data?.data?.count ?? 0)) / pageSize
                  )
                )}
                totalCount={
                  hasSearch
                    ? (searchQuery.data?.data?.count ?? apiDatasets.length)
                    : (listQuery.data?.data?.count ?? apiDatasets.length)
                }
                onPageChange={(p) => setPage(p)}
                onEditDataset={(id) => {
                  const full = (apiDatasets || []).find((d) => d.id === id);
                  if (!full) return;
                  setEditDatasetData({
                    id: full.id,
                    supersetId: full.supersetId,
                    nameAr: full.titleAr,
                    nameEn: full.titleEn,
                    nodeId: full.nodeId,
                    nodeHierarchy: full.nodeHierarchy,
                    selectedColumns: full.columnsUsed || [],
                    folderAr: full.folderAr,
                    folderEn: full.folderEn,
                  });
                  setEditOpen(true);
                }}
                onDeleteDataset={(id) => {
                  deleteDataset.mutate(id);
                }}
                onTogglePublish={(id, isPublished) => {
                  updateDataset.mutate({
                    id,
                    payload: { is_published: !isPublished },
                  });
                }}
              />
            ) : (
              <div className="flex min-h-[420px] flex-col items-center justify-center gap-6 rounded-[24px] border border-neutral-light-silver bg-neutral-white p-10 text-center shadow-md">
                <div className="flex h-[144px] w-[144px] items-center justify-center rounded-full bg-blue-100 text-brand-primary">
                  <Table size={64} strokeWidth={1.6} />
                </div>
                <div className="flex max-w-[420px] flex-col gap-2 text-center text-neutral-dark-neutral">
                  <h2 className="text-xl font-semibold">
                    {t('emptyState.title')}
                  </h2>
                  <p className="text-sm">{t('emptyState.subtitle')}</p>
                </div>
                {activeTab === 'unpublished' && (
                  <Button
                    onClick={handleAddDatasetClick}
                    className="flex items-center gap-2 rounded-[12px] bg-brand-primary px-6 py-3 text-sm font-medium text-neutral-white shadow-[0_10px_24px_rgba(32,64,144,0.2)] hover:bg-brand-primary/85"
                  >
                    <Plus size={20} />
                    <span className="text-sm font-medium">
                      {t('emptyState.cta')}
                    </span>
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </section>

      <AddDatasetDialog
        open={isDialogOpen}
        onOpenChange={handleDialogOpenChange}
        selectedDatasetId={selectedDatasetId}
        onSelectedDatasetIdChange={updateSelectedDatasetId}
        onDatasetSelectionChange={handleDatasetSelectionChange}
        activeStepIndex={activeStepIndex}
        onNext={handleNextStep}
        onConfirm={handleConfirmDataset}
        onPrevious={handlePreviousStep}
        steps={dialogSteps}
        selectedDatasetName={selectedDatasetName}
        selectedColumnsCount={selectedColumnsCount}
        columnOptions={columnOptions}
        areAllColumnsSelected={areAllColumnsSelected}
        onToggleColumn={handleToggleColumn}
        onToggleAllColumns={handleToggleAllColumns}
        selectedClassification={selectedClassification}
        onToggleClassification={handleToggleClassification}
        metadata={metadata}
        metadataErrors={metadataErrors}
        onMetadataChange={handleMetadataChange}
        isLoadingColumns={isLoadingColumns}
        columnsError={columnsError}
        translations={dialogTranslations}
        isConfirming={publishDataset.isPending}
      />
      <EditDatasetDialog
        open={editOpen}
        onOpenChange={(open) => {
          if (!open) setEditDatasetData(null);
          setEditOpen(open);
        }}
        dataset={editDatasetData}
        isSubmitting={updateDataset.isPending}
        onConfirm={({ id, selected_columns, node, name_en, name_ar }) => {
          updateDataset.mutate({
            id,
            payload: {
              selected_columns,
              node,
              name_en,
              name_ar,
            },
          });
        }}
      />
    </>
  );
}
