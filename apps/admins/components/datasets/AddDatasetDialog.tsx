'use client';

import { useMemo } from 'react';
import { X, Table, Columns, Layers, FileText } from 'lucide-react';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@jindc/ui/components/dialog';
import { Button } from '@jindc/ui/components/button';

import DatasetSelectionStep from './steps/DatasetSelectionStep';
import ColumnSelectionStep from './steps/ColumnSelectionStep';
import ClassificationSelectionStep from './steps/ClassificationSelectionStep';
import MetadataStep from './steps/MetadataStep';
import type { SupersetAvailableDataset } from '@/lib/types/superset-available-dataset';

export interface DatasetOption {
  id: string;
  label: string;
}

export interface AddDatasetDialogTranslations {
  title: string;
  searchPlaceholder: string;
  clearSearch: string;
  noResults: string;
  columnStep?: {
    selectAll: string;
    selectedTableLabel: string;
    noColumns: string;
    searchPlaceholder?: string;
  };
  classificationStep?: {
    selectedTableLabel: string;
    selectedColumnsLabel: string;
    noResults: string;
    searchPlaceholder?: string;
    startTyping?: string;
    untitledSection?: string;
  };
  metadataStep?: {
    nameArLabel: string;
    nameEnLabel: string;
    nameArPlaceholder?: string;
    nameEnPlaceholder?: string;
  };
  actions: {
    cancel: string;
    next: string;
    previous: string;
    confirm: string;
  };
}

interface AddDatasetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDatasetId: string | null;
  onSelectedDatasetIdChange: (datasetId: string | null) => void;
  onDatasetSelectionChange?: (dataset: SupersetAvailableDataset | null) => void;
  onNext?: (selectedDatasetId: string | null) => void;
  onConfirm?: () => void;
  onPrevious?: () => void;
  steps: Array<{
    id: string;
    label: string;
  }>;
  activeStepIndex?: number;
  selectedDatasetName?: string | null;
  selectedColumnsCount?: number;
  columnOptions?: Array<{
    id: string;
    label: string;
    checked: boolean;
  }>;
  areAllColumnsSelected?: boolean;
  onToggleColumn?: (columnId: string) => void;
  onToggleAllColumns?: (selectAll: boolean) => void;
  selectedClassification?: {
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
  } | null;
  onToggleClassification?: (
    classificationId: string,
    meta: {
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
    }
  ) => void;
  metadata: {
    nameAr: string;
    nameEn: string;
  };
  metadataErrors?: {
    nameAr?: string;
    nameEn?: string;
  };
  onMetadataChange: (field: 'nameAr' | 'nameEn', value: string) => void;
  isLoadingColumns?: boolean;
  columnsError?: string | null;
  isConfirming?: boolean;
  translations: AddDatasetDialogTranslations;
}

export default function AddDatasetDialog({
  open,
  onOpenChange,
  selectedDatasetId,
  onSelectedDatasetIdChange,
  onDatasetSelectionChange,
  onNext,
  onConfirm,
  onPrevious,
  steps,
  activeStepIndex = 0,
  selectedDatasetName = null,
  selectedColumnsCount = 0,
  columnOptions,
  areAllColumnsSelected = false,
  onToggleColumn,
  onToggleAllColumns,
  selectedClassification = null,
  onToggleClassification,
  metadata,
  metadataErrors = {},
  onMetadataChange,
  isLoadingColumns = false,
  columnsError = null,
  isConfirming = false,
  translations,
}: AddDatasetDialogProps): React.ReactElement {
  const isDatasetStep = activeStepIndex === 0;
  const isColumnsStep = activeStepIndex === 1;
  const isClassificationStep = activeStepIndex === 2;
  const isMetadataStep = activeStepIndex === 3;

  const hasSelectedColumns = isColumnsStep
    ? (columnOptions?.some((option) => option.checked) ?? false)
    : true;

  const hasSelectedClassification = isClassificationStep
    ? selectedClassification !== null
    : true;

  const hasMetadataValues =
    metadata.nameAr.trim().length > 0 && metadata.nameEn.trim().length > 0;

  const handlePrimaryAction = () => {
    const isFinalStep = activeStepIndex === steps.length - 1;

    if (isDatasetStep && !selectedDatasetId) return;
    if (isColumnsStep && !hasSelectedColumns) return;
    if (isClassificationStep && !hasSelectedClassification) return;

    if (isFinalStep) {
      onConfirm?.();
      return;
    }

    onNext?.(isDatasetStep ? selectedDatasetId : null);
  };

  const handlePreviousStep = () => {
    if (isDatasetStep) return;
    onPrevious?.();
  };

  const primaryButtonDisabled =
    isConfirming ||
    (isDatasetStep
      ? !selectedDatasetId
      : isClassificationStep
        ? !hasSelectedClassification
        : isColumnsStep
          ? !hasSelectedColumns
          : isMetadataStep
            ? !hasMetadataValues
            : false);

  const primaryButtonLabel =
    activeStepIndex === steps.length - 1
      ? translations.actions.confirm
      : translations.actions.next;

  const handleDatasetSelect = (dataset: SupersetAvailableDataset | null) => {
    onDatasetSelectionChange?.(dataset);
  };

  const progressBarWidth = useMemo(
    () => `${((activeStepIndex + 1) / steps.length) * 100}%`,
    [activeStepIndex, steps.length]
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex w-full max-h-[90vh] max-w-[95vw] flex-col  border-0 p-0 shadow-xl sm:max-h-[85vh] sm:max-w-[720px] md:max-w-[860px] lg:max-w-[1000px]"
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
              {steps.map((step, index) => {
                const isActive = index === activeStepIndex;
                const IconComponent =
                  index === 0
                    ? Table
                    : index === 1
                      ? Columns
                      : index === 2
                        ? Layers
                        : FileText;
                return (
                  <div
                    key={step.id}
                    className={`flex items-center gap-2 text-neutral-dark-neutral transition-colors ${isActive ? 'text-brand-primary' : ''}`}
                  >
                    <IconComponent className="h-5 w-5" />
                    <span>{step.label}</span>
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
          {isDatasetStep ? (
            <DatasetSelectionStep
              selectedDatasetId={selectedDatasetId}
              onSelectDataset={(datasetId) =>
                onSelectedDatasetIdChange(datasetId)
              }
              onDatasetSelect={handleDatasetSelect}
              fetchEnabled={open}
              translations={translations}
            />
          ) : isColumnsStep ? (
            <ColumnSelectionStep
              selectedDatasetName={selectedDatasetName}
              columnOptions={columnOptions}
              areAllColumnsSelected={areAllColumnsSelected}
              onToggleAllColumns={onToggleAllColumns}
              onToggleColumn={onToggleColumn}
              isLoading={isLoadingColumns}
              errorMessage={columnsError}
              translations={translations}
            />
          ) : isClassificationStep ? (
            <ClassificationSelectionStep
              selectedDatasetName={selectedDatasetName}
              selectedColumnsCount={selectedColumnsCount}
              selectedClassification={selectedClassification}
              onToggleClassification={onToggleClassification}
              translations={translations}
            />
          ) : isMetadataStep ? (
            <MetadataStep
              metadata={metadata}
              errors={metadataErrors}
              onChange={onMetadataChange}
              translations={translations}
            />
          ) : null}
        </div>

        <div className="flex flex-col gap-3 border-t border-neutral-light-silver bg-neutral-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="h-[2.5rem] min-w-[5rem] rounded-[8px] border-neutral-light-silver bg-neutral-light-grey text-neutral-dark-neutral disabled:cursor-not-allowed disabled:opacity-60"
              onClick={handlePreviousStep}
              disabled={isDatasetStep}
            >
              {translations.actions.previous}
            </Button>
            <Button
              onClick={handlePrimaryAction}
              disabled={primaryButtonDisabled}
              className="h-[2.5rem] min-w-[5rem] rounded-[8px] bg-brand-primary text-neutral-white hover:bg-brand-primary/80 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {primaryButtonLabel}
            </Button>
          </div>
          <DialogClose asChild>
            <Button
              variant="destructive"
              className="h-[2.5rem] min-w-[5rem] rounded-[8px] bg-feedback-error text-neutral-white hover:bg-feedback-error/85"
            >
              {translations.actions.cancel}
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
