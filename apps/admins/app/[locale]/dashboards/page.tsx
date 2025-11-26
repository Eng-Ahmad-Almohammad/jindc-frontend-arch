'use client';

import { useMemo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard, Plus } from 'lucide-react';
import { Button } from '@jindc/ui/components/button';
import { useLoadingOverlay } from '@jindc/ui/components/loading-overlay-provider';
import { Skeleton } from '@jindc/ui/components/skeleton';
import { useQueryClient } from '@tanstack/react-query';

import DashboardTabNavigation from '@/components/dashboards/DashboardTabNavigation';
import DashboardFilters from '@/components/dashboards/DashboardFilters';
import DashboardCollection, {
  type DashboardCardData,
} from '@/components/dashboards/DashboardCollection';
import AddDashboardDialog from '@/components/dashboards/AddDashboardDialog';
import EditDashboardDialog from '@/components/dashboards/EditDashboardDialog';
import DeleteDashboardDialog from '@/components/dashboards/DeleteDashboardDialog';
import { useListDashboards } from '@/lib/hooks/dashboards/useListDashboards';
import { useUpdateDashboard } from '@/lib/hooks/dashboards/useUpdateDashboard';
import { useCreateDashboard } from '@/lib/hooks/useCreateDashboard';
import { useUpdateDashboardName } from '@/lib/hooks/useUpdateDashboardName';
import { useDeleteDashboard } from '@/lib/hooks/useDeleteDashboard';
import type { SelectedPlace } from '@/lib/types/place-selection';
import type { AvailableDashboard } from '@/lib/types/available-dashboard';

type DashboardTabKey = 'unpublished' | 'published';

export default function DashboardsPage(): React.ReactElement {
  const { t } = useTranslation('dashboards');
  const { showLoading, hideLoading } = useLoadingOverlay();
  const [activeTab, setActiveTab] = useState<DashboardTabKey>('unpublished');
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDashboardId, setSelectedDashboardId] = useState<string | null>(
    null
  );
  const [selectedDashboardName, setSelectedDashboardName] = useState<
    string | null
  >(null);
  const [selectedPlace, setSelectedPlace] = useState<SelectedPlace | null>(
    null
  );
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [nameEn, setNameEn] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descAr, setDescAr] = useState('');
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [dashboardToEdit, setDashboardToEdit] = useState<{
    id: string;
    nameAr: string;
    nameEn: string;
    descriptionAr?: string;
    descriptionEn?: string;
  } | null>(null);
  const [dashboardToDelete, setDashboardToDelete] = useState<{
    id: string;
    nameAr: string;
    nameEn: string;
  } | null>(null);
  const pageSize = 10;
  const queryClient = useQueryClient();

  const listQuery = useListDashboards({
    limit: pageSize,
    offset: (page - 1) * pageSize,
    isPublished: activeTab === 'published',
    enabled: true,
  });

  const updateDashboard = useUpdateDashboard({
    onSuccess: () => {
      // Invalidate queries to refresh the list
      queryClient.invalidateQueries({ queryKey: ['dashboards'] });
    },
  });

  const createDashboard = useCreateDashboard({
    onSuccess: () => {
      // Close dialog and reset form on success
      handleDialogOpenChange(false);
    },
    onError: () => {
      // On error, stay on the last step to show validation errors
      setActiveStepIndex(2);
    },
  });

  const updateDashboardName = useUpdateDashboardName({
    onSuccess: () => {
      setEditDialogOpen(false);
      setDashboardToEdit(null);
    },
  });

  const deleteDashboard = useDeleteDashboard({
    onSuccess: () => {
      setDeleteDialogOpen(false);
      setDashboardToDelete(null);
    },
  });

  // No blocking loader for list query - we use skeletons instead

  useEffect(() => {
    if (createDashboard.isPending) {
      showLoading({ spinnerClassName: 'text-brand-primary' });
      return () => {
        hideLoading();
      };
    }
    return undefined;
  }, [createDashboard.isPending, showLoading, hideLoading]);

  useEffect(() => {
    if (updateDashboard.isPending) {
      showLoading({ spinnerClassName: 'text-brand-primary' });
      return () => {
        hideLoading();
      };
    }
    return undefined;
  }, [updateDashboard.isPending, showLoading, hideLoading]);

  useEffect(() => {
    if (updateDashboardName.isPending) {
      showLoading({ spinnerClassName: 'text-brand-primary' });
      return () => {
        hideLoading();
      };
    }
    return undefined;
  }, [updateDashboardName.isPending, showLoading, hideLoading]);

  useEffect(() => {
    if (deleteDashboard.isPending) {
      showLoading({ spinnerClassName: 'text-brand-primary' });
      return () => {
        hideLoading();
      };
    }
    return undefined;
  }, [deleteDashboard.isPending, showLoading, hideLoading]);

  // Reset search when active tab changes
  useEffect(() => {
    setSearchTerm('');
    setPage(1);
  }, [activeTab]);

  // Refetch dashboards when the active tab or pagination changes
  useEffect(() => {
    queryClient.invalidateQueries({
      queryKey: ['dashboards'],
    });
  }, [activeTab, page, pageSize, queryClient]);

  const tabs = useMemo<Array<{ id: DashboardTabKey; label: string }>>(
    () => [
      {
        id: 'unpublished',
        label: t('tabs.unpublished', { defaultValue: 'Unpublished' }),
      },
      {
        id: 'published',
        label: t('tabs.published', { defaultValue: 'Published' }),
      },
    ],
    [t]
  );

  const isLoading = listQuery.isPending || listQuery.isFetching;

  // Transform API response to card data format
  const dashboardCards: DashboardCardData[] = useMemo(() => {
    if (!listQuery.data?.data?.results) {
      return [];
    }

    const apiResults = listQuery.data.data.results;
    return apiResults.map((item) => ({
      id: item.id,
      nameAr: item.name_ar,
      nameEn: item.name_en,
      descriptionAr: item.description_ar,
      descriptionEn: item.description_en,
      supersetDashboardId: item.superset_dashboard_id,
      embedUuid: item.embed_uuid,
      status: item.is_published
        ? ('published' as const)
        : ('unpublished' as const),
      entityType: item.entity_type,
      entityId: item.entity_id,
      entityNameAr: item.entity_info?.name_ar,
      entityNameEn: item.entity_info?.name_en,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    }));
  }, [listQuery.data]);

  // Filter dashboards by search term if provided
  const filteredDashboards = useMemo(() => {
    if (!searchTerm.trim()) {
      return dashboardCards;
    }

    const searchLower = searchTerm.toLowerCase();
    return dashboardCards.filter((dashboard) => {
      return (
        dashboard.nameEn.toLowerCase().includes(searchLower) ||
        dashboard.nameAr.toLowerCase().includes(searchLower) ||
        dashboard.descriptionEn?.toLowerCase().includes(searchLower) ||
        dashboard.descriptionAr?.toLowerCase().includes(searchLower)
      );
    });
  }, [dashboardCards, searchTerm]);

  const totalCount = listQuery.data?.data?.count ?? filteredDashboards.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const handleAddDashboardClick = () => {
    setIsDialogOpen(true);
    setSelectedDashboardId(null);
    setSelectedDashboardName(null);
    setSelectedPlace(null);
    setActiveStepIndex(0);
  };

  const handleDialogOpenChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setSelectedDashboardId(null);
      setSelectedDashboardName(null);
      setSelectedPlace(null);
      setActiveStepIndex(0);
      setNameEn('');
      setNameAr('');
      setDescEn('');
      setDescAr('');
    }
  };

  const handleNextStep = () => {
    if (activeStepIndex < dialogSteps.length - 1) {
      setActiveStepIndex(activeStepIndex + 1);
    }
  };

  const handlePreviousStep = () => {
    if (activeStepIndex > 0) {
      setActiveStepIndex(activeStepIndex - 1);
    }
  };

  const handleDashboardSelectionChange = (
    dashboard: AvailableDashboard | null
  ) => {
    if (dashboard) {
      setSelectedDashboardName(dashboard.dashboard_title || null);
    } else {
      setSelectedDashboardName(null);
    }
  };

  const handleConfirm = () => {
    // Validate required fields
    if (!selectedDashboardId) {
      return;
    }
    if (!selectedPlace) {
      return;
    }
    if (!nameEn.trim() || !nameAr.trim()) {
      return;
    }

    // Validate place type - topics cannot be selected
    if (selectedPlace.type === 'topic') {
      console.error('Topic selection is not allowed');
      return;
    }

    // Map place type - the API expects the place type directly
    const placeType = selectedPlace.type;

    // Build the payload - entity_id should only be included if not 'main'
    const payload: {
      name_en: string;
      name_ar: string;
      description_en?: string;
      description_ar?: string;
      superset_dashboard_id: string;
      entity_id?: string;
      place: string;
    } = {
      name_en: nameEn.trim(),
      name_ar: nameAr.trim(),
      superset_dashboard_id: selectedDashboardId,
      place: placeType,
    };
    console.log('payload', payload);
    // Add optional fields only if they have values
    if (descEn.trim()) {
      payload.description_en = descEn.trim();
    }
    if (descAr.trim()) {
      payload.description_ar = descAr.trim();
    }

    // Only include entity_id if place is not 'main'
    if (selectedPlace.type !== 'main' && selectedPlace.entity_id) {
      payload.entity_id = selectedPlace.entity_id;
    }

    // Call the API
    createDashboard.mutate(payload);
  };

  const dialogSteps = useMemo(
    () => [
      {
        id: 'select-dashboard',
        label: t('dialog.steps.selectDashboard', {
          defaultValue: 'Select Dashboard',
        }),
      },
      {
        id: 'select-place',
        label: t('dialog.steps.selectPlace', {
          defaultValue: 'Select Place',
        }),
      },
      {
        id: 'dashboard-info',
        label: t('dialog.steps.dashboardInfo', {
          defaultValue: 'Dashboard Info',
        }),
      },
    ],
    [t]
  );

  const dialogTranslations = useMemo(
    () => ({
      title: t('dialog.title', { defaultValue: 'Add Dashboard' }),
      searchPlaceholder: t('dialog.searchPlaceholder', {
        defaultValue: 'Search dashboards…',
      }),
      clearSearch: t('dialog.clearSearch', { defaultValue: 'Clear' }),
      noResults: t('dialog.noResults', {
        defaultValue: 'No dashboards match your search.',
      }),
      infoStep: {
        nameEn: t('dialog.infoStep.nameEn', { defaultValue: 'Name (English)' }),
        nameAr: t('dialog.infoStep.nameAr', { defaultValue: 'Name (Arabic)' }),
        descEn: t('dialog.infoStep.descEn', {
          defaultValue: 'Description (English)',
        }),
        descAr: t('dialog.infoStep.descAr', {
          defaultValue: 'Description (Arabic)',
        }),
        nameEnPlaceholder: t('dialog.infoStep.nameEnPlaceholder', {
          defaultValue: 'Enter name in English',
        }),
        nameArPlaceholder: t('dialog.infoStep.nameArPlaceholder', {
          defaultValue: 'Enter name in Arabic',
        }),
        descEnPlaceholder: t('dialog.infoStep.descEnPlaceholder', {
          defaultValue: 'Enter description in English',
        }),
        descArPlaceholder: t('dialog.infoStep.descArPlaceholder', {
          defaultValue: 'Enter description in Arabic',
        }),
      },
      actions: {
        cancel: t('dialog.actions.cancel', { defaultValue: 'Cancel' }),
        next: t('dialog.actions.next', { defaultValue: 'Next' }),
        previous: t('dialog.actions.previous', { defaultValue: 'Previous' }),
        confirm: t('dialog.actions.confirm', { defaultValue: 'Confirm' }),
      },
    }),
    [t]
  );

  return (
    <>
      <section className="flex flex-col gap-6 pb-6">
        <div className="flex w-full justify-center py-2">
          <DashboardTabNavigation
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={(tabId) => {
              setActiveTab(tabId as DashboardTabKey);
              setPage(1);
            }}
          />
        </div>
        <div className="rounded-[24px] border border-neutral-light-silver bg-neutral-white p-6 shadow-md">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-[2rem] sm:text-3xl md:text-4xl font-bold text-brand-primary">
              {activeTab === 'unpublished'
                ? t('overview.headingUnpublished', {
                    defaultValue: 'Unpublished Dashboards',
                  })
                : t('overview.headingPublished', {
                    defaultValue: 'Published Dashboards',
                  })}
            </h1>
            {activeTab === 'unpublished' && (
              <Button
                onClick={handleAddDashboardClick}
                className="flex items-center gap-2 rounded-[12px] bg-brand-primary px-6 py-3 text-sm font-medium text-neutral-white shadow-[0_10px_24px_rgba(32,64,144,0.2)] hover:bg-brand-primary/85"
              >
                <Plus size={20} />
                <span className="text-sm font-medium">
                  {t('emptyState.cta', { defaultValue: 'Add Dashboard' })}
                </span>
              </Button>
            )}
          </div>
        </div>

        <DashboardFilters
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
                key={`dashboard-skeleton-${idx}`}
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
                    {Array.from({ length: 2 }).map((__, cidx) => (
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
            {filteredDashboards.length > 0 ? (
              <DashboardCollection
                dashboards={filteredDashboards}
                currentPage={page}
                totalPages={totalPages}
                totalCount={totalCount}
                onPageChange={(p) => setPage(p)}
                onEditDashboard={(id) => {
                  const dashboard = filteredDashboards.find((d) => d.id === id);
                  if (dashboard) {
                    setDashboardToEdit({
                      id: dashboard.id,
                      nameAr: dashboard.nameAr,
                      nameEn: dashboard.nameEn,
                      descriptionAr: dashboard.descriptionAr,
                      descriptionEn: dashboard.descriptionEn,
                    });
                    setEditDialogOpen(true);
                  }
                }}
                onDeleteDashboard={(id) => {
                  const dashboard = filteredDashboards.find((d) => d.id === id);
                  if (dashboard) {
                    setDashboardToDelete({
                      id: dashboard.id,
                      nameAr: dashboard.nameAr,
                      nameEn: dashboard.nameEn,
                    });
                    setDeleteDialogOpen(true);
                  }
                }}
                onTogglePublish={(id, isPublished) => {
                  updateDashboard.mutate({
                    id,
                    payload: { is_published: !isPublished },
                  });
                }}
                isPublishing={updateDashboard.isPending}
              />
            ) : (
              <div className="flex min-h-[420px] flex-col items-center justify-center gap-6 rounded-[24px] border border-neutral-light-silver bg-neutral-white p-10 text-center shadow-md">
                <div className="flex h-[144px] w-[144px] items-center justify-center rounded-full bg-blue-100 text-brand-primary">
                  <LayoutDashboard size={64} strokeWidth={1.6} />
                </div>
                <div className="flex max-w-[420px] flex-col gap-2 text-center text-neutral-dark-neutral">
                  <h2 className="text-xl font-semibold">
                    {t('emptyState.title', {
                      defaultValue: 'No Dashboards Found',
                    })}
                  </h2>
                  <p className="text-sm">
                    {t(
                      activeTab === 'unpublished'
                        ? 'emptyState.subtitleUnpublished'
                        : 'emptyState.subtitlePublished',
                      {
                        defaultValue:
                          activeTab === 'unpublished'
                            ? 'There are no unpublished dashboards available.'
                            : 'There are no published dashboards available.',
                      }
                    )}
                  </p>
                </div>
                {activeTab === 'unpublished' && (
                  <Button
                    onClick={handleAddDashboardClick}
                    className="flex items-center gap-2 rounded-[12px] bg-brand-primary px-6 py-3 text-sm font-medium text-neutral-white shadow-[0_10px_24px_rgba(32,64,144,0.2)] hover:bg-brand-primary/85"
                  >
                    <Plus size={20} />
                    <span className="text-sm font-medium">
                      {t('emptyState.cta', { defaultValue: 'Add Dashboard' })}
                    </span>
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </section>

      <AddDashboardDialog
        open={isDialogOpen}
        onOpenChange={handleDialogOpenChange}
        selectedDashboardId={selectedDashboardId}
        onSelectedDashboardIdChange={(id) => setSelectedDashboardId(id)}
        onDashboardSelectionChange={handleDashboardSelectionChange}
        activeStepIndex={activeStepIndex}
        onNext={handleNextStep}
        onConfirm={handleConfirm}
        onPrevious={handlePreviousStep}
        steps={dialogSteps}
        selectedDashboardName={selectedDashboardName}
        selectedPlace={selectedPlace}
        onPlaceChange={setSelectedPlace}
        translations={dialogTranslations}
        isConfirming={createDashboard.isPending}
        nameEn={nameEn}
        nameAr={nameAr}
        descEn={descEn}
        descAr={descAr}
        onNameEnChange={setNameEn}
        onNameArChange={setNameAr}
        onDescEnChange={setDescEn}
        onDescArChange={setDescAr}
        errors={
          createDashboard.data?.error
            ? {
                name_en: Array.isArray(createDashboard.data.error.name_en)
                  ? createDashboard.data.error.name_en
                  : createDashboard.data.error.name_en
                    ? [createDashboard.data.error.name_en]
                    : undefined,
                name_ar: Array.isArray(createDashboard.data.error.name_ar)
                  ? createDashboard.data.error.name_ar
                  : createDashboard.data.error.name_ar
                    ? [createDashboard.data.error.name_ar]
                    : undefined,
                description_en: Array.isArray(
                  createDashboard.data.error.description_en
                )
                  ? createDashboard.data.error.description_en
                  : createDashboard.data.error.description_en
                    ? [createDashboard.data.error.description_en]
                    : undefined,
                description_ar: Array.isArray(
                  createDashboard.data.error.description_ar
                )
                  ? createDashboard.data.error.description_ar
                  : createDashboard.data.error.description_ar
                    ? [createDashboard.data.error.description_ar]
                    : undefined,
              }
            : undefined
        }
      />

      <EditDashboardDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        dashboard={dashboardToEdit}
        isSubmitting={updateDashboardName.isPending}
        onConfirm={(payload) => {
          updateDashboardName.mutate({
            id: payload.id,
            payload: {
              name_en: payload.name_en,
              name_ar: payload.name_ar,
              description_en: payload.description_en,
              description_ar: payload.description_ar,
            },
          });
        }}
        errors={
          updateDashboardName.data?.error
            ? {
                name_en: Array.isArray(updateDashboardName.data.error.name_en)
                  ? updateDashboardName.data.error.name_en
                  : updateDashboardName.data.error.name_en
                    ? [updateDashboardName.data.error.name_en]
                    : undefined,
                name_ar: Array.isArray(updateDashboardName.data.error.name_ar)
                  ? updateDashboardName.data.error.name_ar
                  : updateDashboardName.data.error.name_ar
                    ? [updateDashboardName.data.error.name_ar]
                    : undefined,
                description_en: Array.isArray(
                  updateDashboardName.data.error.description_en
                )
                  ? updateDashboardName.data.error.description_en
                  : updateDashboardName.data.error.description_en
                    ? [updateDashboardName.data.error.description_en]
                    : undefined,
                description_ar: Array.isArray(
                  updateDashboardName.data.error.description_ar
                )
                  ? updateDashboardName.data.error.description_ar
                  : updateDashboardName.data.error.description_ar
                    ? [updateDashboardName.data.error.description_ar]
                    : undefined,
              }
            : undefined
        }
      />

      <DeleteDashboardDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          setDeleteDialogOpen(open);
          if (!open) {
            setDashboardToDelete(null);
          }
        }}
        dashboard={dashboardToDelete}
        isDeleting={deleteDashboard.isPending}
        onConfirm={(id) => {
          deleteDashboard.mutate(id);
        }}
      />
    </>
  );
}
