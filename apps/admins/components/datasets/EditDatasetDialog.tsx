'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Columns, FileText, Layers, ListChecks } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from '@jindc/ui/components/dialog';
import { Button } from '@jindc/ui/components/button';
import { Spinner } from '@jindc/ui/components/spinner';
import ColumnSelectionStep from './steps/ColumnSelectionStep';
import ClassificationSelectionStep from './steps/ClassificationSelectionStep';
import MetadataStep from './steps/MetadataStep';
import type { SupersetAvailableDataset } from '@/lib/types/superset-available-dataset';
import { getSupersetAvailableDatasetDetails } from '@/lib/actions/superset-available-dataset-actions';
import { useDatasetDetail } from '@/lib/hooks/datasets/useDatasetDetail';
import { createDatasetMetadataSchema } from '@/lib/validations/dataset-validations';
import type { ListedDatasetNodeHierarchy } from '@/lib/types/listed-dataset';

export interface EditDialogDatasetData {
  id: string;
  supersetId: string;
  nameAr: string;
  nameEn: string;
  nodeId: string;
  nodeHierarchy: {
    id: string;
    type: 'folder' | 'section' | 'topic';
    title_en: string;
    title_ar: string;
    parent: unknown | null;
  };
  selectedColumns: string[];
  folderEn?: string;
  folderAr?: string;
}

interface EditDatasetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dataset: EditDialogDatasetData | null;
  isSubmitting?: boolean;
  onConfirm: (payload: {
    id: string;
    selected_columns: string[];
    node: string;
    name_en: string;
    name_ar: string;
  }) => void;
}

export default function EditDatasetDialog({
  open,
  onOpenChange,
  dataset,
  isSubmitting,
  onConfirm,
}: EditDatasetDialogProps): React.ReactElement {
  const { t, i18n } = useTranslation('datasets');

  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [columnsLoading, setColumnsLoading] = useState(false);
  const [columnsError, setColumnsError] = useState<string | undefined>();
  const [availableColumns, setAvailableColumns] = useState<string[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [selectedClassification, setSelectedClassification] = useState<{
    id: string;
    label: string;
    parent?: {
      id: string;
      label: string;
      parent?: {
        id: string;
        label: string;
      } | null;
    } | null;
  } | null>(null);
  const [metadata, setMetadata] = useState<{ nameAr: string; nameEn: string }>({
    nameAr: '',
    nameEn: '',
  });
  const [metadataErrors, setMetadataErrors] = useState<{
    nameAr?: string;
    nameEn?: string;
  }>({});

  // Fetch dataset detail using the hook
  const datasetDetailQuery = useDatasetDetail({
    id: dataset?.id ?? null,
    enabled: open && !!dataset?.id,
  });

  // Helper function to transform node_hierarchy into SelectedClassificationMeta format
  const transformNodeHierarchy = useCallback(
    (
      node: ListedDatasetNodeHierarchy | null,
      language: string
    ): {
      id: string;
      label: string;
      parent?: {
        id: string;
        label: string;
        parent?: {
          id: string;
          label: string;
        } | null;
      } | null;
    } | null => {
      if (!node) return null;

      const label =
        language === 'ar'
          ? node.title_ar || node.title_en
          : node.title_en || node.title_ar;

      return {
        id: node.id,
        label,
        parent: node.parent
          ? {
              id: node.parent.id,
              label:
                language === 'ar'
                  ? node.parent.title_ar || node.parent.title_en
                  : node.parent.title_en || node.parent.title_ar,
              parent: node.parent.parent
                ? {
                    id: node.parent.parent.id,
                    label:
                      language === 'ar'
                        ? node.parent.parent.title_ar ||
                          node.parent.parent.title_en
                        : node.parent.parent.title_en ||
                          node.parent.parent.title_ar,
                  }
                : null,
            }
          : null,
      };
    },
    []
  );

  const translations = useMemo(
    () => ({
      title: t('dialog.editTitle', { defaultValue: 'Edit Statistical Table' }),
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
  // Update classification when dataset detail is loaded
  useEffect(() => {
    if (
      datasetDetailQuery.data?.status === 200 &&
      datasetDetailQuery.data?.data
    ) {
      const classificationMeta = transformNodeHierarchy(
        datasetDetailQuery.data.data.node_hierarchy,
        i18n.language
      );
      setSelectedClassification(classificationMeta);
    } else if (dataset?.nodeHierarchy) {
      // Fallback to nodeHierarchy from props if API call fails
      const classificationMeta = transformNodeHierarchy(
        dataset.nodeHierarchy as ListedDatasetNodeHierarchy,
        i18n.language
      );
      setSelectedClassification(classificationMeta);
    }
  }, [
    datasetDetailQuery.data,
    dataset?.nodeHierarchy,
    i18n.language,
    transformNodeHierarchy,
  ]);

  useEffect(() => {
    if (!dataset) return;
    setActiveStepIndex(0);
    setSelectedColumns(dataset.selectedColumns || []);
    setMetadata({ nameAr: dataset.nameAr || '', nameEn: dataset.nameEn || '' });
    setColumnsLoading(true);
    setColumnsError(undefined);

    // Fetch available columns
    getSupersetAvailableDatasetDetails(Number(dataset.supersetId))
      .then((res: SupersetAvailableDataset) => {
        const cols = Array.isArray(res.columns) ? res.columns : [];
        setAvailableColumns(cols);
      })
      .catch(() => {
        setColumnsError(
          t('dialog.columnStep.noColumns', {
            defaultValue: 'No columns available.',
          })
        );
      })
      .finally(() => setColumnsLoading(false));
  }, [dataset, t, i18n.language, transformNodeHierarchy]);

  const steps = useMemo(
    () => [
      {
        id: 'select-columns',
        label: t('dialog.steps.selectColumns'),
        icon: ListChecks,
      },
      {
        id: 'select-classification',
        label: t('dialog.steps.selectClassification'),
        icon: Layers,
      },
      {
        id: 'enter-metadata',
        label: t('dialog.steps.tableName'),
        icon: FileText,
      },
    ],
    [t]
  );
  const progressBarWidth = useMemo(
    () => `${((activeStepIndex + 1) / steps.length) * 100}%`,
    [activeStepIndex, steps.length]
  );

  const columnOptions = useMemo(
    () =>
      (availableColumns || []).map((c) => ({
        id: c,
        label: c,
        checked: selectedColumns.includes(c),
      })),
    [availableColumns, selectedColumns]
  );

  const areAllColumnsSelected = useMemo(() => {
    return (
      availableColumns.length > 0 &&
      selectedColumns.length === availableColumns.length
    );
  }, [availableColumns, selectedColumns]);

  const handleToggleColumn = (columnId: string) => {
    setSelectedColumns((prev) =>
      prev.includes(columnId)
        ? prev.filter((c) => c !== columnId)
        : [...prev, columnId]
    );
  };

  const handleToggleAllColumns = () => {
    if (areAllColumnsSelected) {
      setSelectedColumns([]);
    } else {
      setSelectedColumns(availableColumns.slice());
    }
  };

  const handleMetadataChange = (field: 'nameAr' | 'nameEn', value: string) => {
    setMetadata((prev) => ({ ...prev, [field]: value }));
    setMetadataErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleNext = () => {
    if (activeStepIndex === 2) return;
    setActiveStepIndex((i) => i + 1);
  };
  const handlePrevious = () => {
    if (activeStepIndex === 0) return;
    setActiveStepIndex((i) => i - 1);
  };

  const handleConfirm = () => {
    const result = createDatasetMetadataSchema(t).safeParse({
      arabicName: metadata.nameAr.trim(),
      englishName: metadata.nameEn.trim(),
    });
    if (!result.success) {
      const issues = result.error.flatten().fieldErrors;
      setMetadataErrors({
        nameAr: issues.arabicName?.[0],
        nameEn: issues.englishName?.[0],
      });
      return;
    }
    if (!dataset) return;
    onConfirm({
      id: dataset.id,
      selected_columns: selectedColumns,
      node: selectedClassification?.id || dataset.nodeId,
      name_en: metadata.nameEn,
      name_ar: metadata.nameAr,
    });
  };

  const displayDatasetName =
    dataset && i18n.language === 'ar' ? dataset.nameAr : dataset?.nameEn;

  const renderStep = () => {
    if (!dataset) return null;
    if (activeStepIndex === 0) {
      return (
        <ColumnSelectionStep
          selectedDatasetName={displayDatasetName || ''}
          columnOptions={columnOptions}
          areAllColumnsSelected={areAllColumnsSelected}
          onToggleColumn={handleToggleColumn}
          onToggleAllColumns={handleToggleAllColumns}
          isLoading={columnsLoading}
          errorMessage={columnsError}
          translations={translations}
        />
      );
    }
    if (activeStepIndex === 1) {
      return (
        <ClassificationSelectionStep
          selectedDatasetName={displayDatasetName || ''}
          selectedColumnsCount={selectedColumns.length}
          selectedClassification={selectedClassification}
          onToggleClassification={(id, meta) => setSelectedClassification(meta)}
          translations={translations}
        />
      );
    }
    return (
      <MetadataStep
        metadata={metadata}
        onChange={handleMetadataChange}
        errors={metadataErrors}
        translations={translations}
      />
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex w-full max-h-[90vh] max-w-[95vw] flex-col border-0 p-0 shadow-xl sm:max-h-[85vh] sm:max-w-[720px] md:max-w-[860px] lg:max-w-[1000px]"
      >
        <DialogDescription className="sr-only" />
        <DialogHeader className="flex-row items-center justify-between border-b border-neutral-light-silver px-4 py-3 sm:px-6 sm:py-4">
          <DialogTitle className="border-0 p-0 text-[1.5rem] font-semibold text-brand-primary">
            {translations.title}
          </DialogTitle>
          <DialogClose className="text-neutral-dark-neutral hover:text-brand-primary">
            <X className="h-6 w-6" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogHeader>

        <div className="border-b border-neutral-light-silver bg-neutral-light-grey px-4 py-3 sm:px-6 sm:py-4">
          <div className="inline-flex flex-col items-stretch gap-4">
            <div className="flex flex-wrap items-center justify-start gap-6 text-sm font-medium text-left">
              {steps.map((s, index) => {
                const isActive = index === activeStepIndex;
                const IconComponent =
                  index === 0 ? Columns : index === 1 ? Layers : FileText;
                return (
                  <div
                    key={s.id}
                    className={`flex items-center gap-2 text-neutral-dark-neutral transition-colors ${isActive ? 'text-brand-primary' : ''}`}
                  >
                    <IconComponent className="h-5 w-5" />
                    <span>{s.label}</span>
                  </div>
                );
              })}
            </div>
            <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-neutral-light-silver">
              <div
                className="absolute top-0 h-full rounded-full bg-brand-primary transition-all left-0 ar:left-auto ar:right-0"
                style={{ width: progressBarWidth }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6">
          {renderStep()}
        </div>

        <div className="flex flex-col gap-3 border-t border-neutral-light-silver bg-neutral-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="h-[2.5rem] min-w-[5rem] rounded-[8px] border-neutral-light-silver bg-neutral-light-grey text-neutral-dark-neutral disabled:cursor-not-allowed disabled:opacity-60"
              onClick={activeStepIndex === 0 ? undefined : handlePrevious}
              disabled={activeStepIndex === 0 || isSubmitting}
            >
              {t('dialog.actions.previous')}
            </Button>
            <Button
              onClick={activeStepIndex < 2 ? handleNext : handleConfirm}
              disabled={isSubmitting}
              className="h-[2.5rem] min-w-[5rem] rounded-[8px] bg-brand-primary text-neutral-white hover:bg-brand-primary/80 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <Spinner className="h-4 w-4" />
              ) : activeStepIndex < 2 ? (
                t('dialog.actions.next')
              ) : (
                t('dialog.actions.edit')
              )}
            </Button>
          </div>
          <DialogClose asChild>
            <Button
              variant="destructive"
              className="h-[2.5rem] min-w-[5rem] rounded-[8px] bg-feedback-error text-neutral-white hover:bg-feedback-error/85"
            >
              {t('dialog.actions.cancel')}
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
