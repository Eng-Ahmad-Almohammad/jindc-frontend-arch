'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { TFunction } from 'i18next';

import { createDatasetMetadataSchema } from '@/lib/validations/dataset-validations';
import { getSupersetAvailableDatasetDetails } from '@/lib/actions/superset-available-dataset-actions';
import type { SupersetAvailableDataset } from '@/lib/types/superset-available-dataset';
import type { PublishSupersetDatasetPayload } from '@/lib/actions/publish-superset-dataset-actions';

type ClassificationMeta = {
  id: string;
  label: string;
  parent?: ClassificationMeta | null;
} | null;

interface MetadataState {
  nameAr: string;
  nameEn: string;
}

interface MetadataErrorsState {
  nameAr?: string;
  nameEn?: string;
}

interface ColumnOption {
  id: string;
  label: string;
  checked: boolean;
}

interface UseDatasetCreationState {
  isDialogOpen: boolean;
  openDialog: () => void;
  closeDialog: () => void;
  handleDialogOpenChange: (open: boolean) => void;
  activeStepIndex: number;
  goToStep: (index: number) => void;
  updateSelectedDatasetId: (datasetId: string | null) => void;
  handleNextStep: (datasetId: string | null) => void;
  handlePreviousStep: () => void;
  selectedDatasetId: string | null;
  selectedDatasetName: string;
  selectedColumnsCount: number;
  columnOptions: ColumnOption[];
  areAllColumnsSelected: boolean;
  selectedClassification: ClassificationMeta;
  metadata: MetadataState;
  metadataErrors: MetadataErrorsState;
  isLoadingColumns: boolean;
  columnsError: string | null;
  handleDatasetSelectionChange: (
    dataset: SupersetAvailableDataset | null
  ) => Promise<void>;
  handleToggleColumn: (columnId: string) => void;
  handleToggleAllColumns: (selectAll: boolean) => void;
  handleToggleClassification: (
    classificationId: string,
    meta: NonNullable<ClassificationMeta>
  ) => void;
  handleMetadataChange: (field: 'nameAr' | 'nameEn', value: string) => void;
  applyMetadataErrors: (
    errors: MetadataErrorsState,
    targetStepIndex?: number
  ) => void;
  buildPublishPayload: () => PublishSupersetDatasetPayload | null;
  resetState: () => void;
}

export function useDatasetCreationState(
  t: TFunction<'datasets'>
): UseDatasetCreationState {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [selectedDatasetId, setSelectedDatasetId] = useState<string | null>(
    null
  );
  const [selectedDatasetName, setSelectedDatasetName] = useState<string>('');
  const [selectedColumns, setSelectedColumns] = useState<Set<string>>(
    () => new Set()
  );
  const [selectedClassification, setSelectedClassification] =
    useState<ClassificationMeta>(null);
  const [metadata, setMetadata] = useState<MetadataState>({
    nameAr: '',
    nameEn: '',
  });
  const [metadataErrors, setMetadataErrors] = useState<MetadataErrorsState>({});
  const [selectedDatasetColumns, setSelectedDatasetColumns] = useState<
    string[]
  >([]);
  const [isLoadingColumns, setIsLoadingColumns] = useState(false);
  const [columnsError, setColumnsError] = useState<string | null>(null);

  const resetState = useCallback(() => {
    setSelectedDatasetId(null);
    setSelectedDatasetName('');
    setSelectedColumns(new Set());
    setSelectedDatasetColumns([]);
    setActiveStepIndex(0);
    setSelectedClassification(null);
    setMetadata({ nameAr: '', nameEn: '' });
    setMetadataErrors({});
    setColumnsError(null);
  }, []);

  const openDialog = useCallback(() => {
    setIsDialogOpen(true);
    setActiveStepIndex(0);
  }, []);

  const closeDialog = useCallback(() => {
    setIsDialogOpen(false);
    resetState();
  }, [resetState]);

  const handleDialogOpenChange = useCallback(
    (open: boolean) => {
      setIsDialogOpen(open);
      if (!open) {
        resetState();
      }
    },
    [resetState]
  );

  const handleNextStep = useCallback(
    (datasetId: string | null) => {
      if (activeStepIndex === 0) {
        if (!datasetId) return;
        setSelectedDatasetId(datasetId);
        setActiveStepIndex(1);
        return;
      }

      if (activeStepIndex === 1) {
        setActiveStepIndex(2);
        return;
      }

      if (activeStepIndex === 2) {
        setActiveStepIndex(3);
      }
    },
    [activeStepIndex]
  );

  const handlePreviousStep = useCallback(() => {
    setActiveStepIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const handleDatasetSelectionChange = useCallback(
    async (dataset: SupersetAvailableDataset | null) => {
      if (!dataset) {
        resetState();
        return;
      }

      setSelectedDatasetId(dataset.id.toString());
      setSelectedDatasetName(dataset.table_name ?? '');
      setSelectedClassification(null);
      setMetadata({ nameAr: '', nameEn: '' });
      setMetadataErrors({});
      setColumnsError(null);

      setIsLoadingColumns(true);
      try {
        const details = await getSupersetAvailableDatasetDetails(dataset.id);
        const columns = details.columns ?? [];
        setSelectedDatasetColumns(columns);
        setSelectedColumns(new Set(columns));
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to load columns';
        setColumnsError(message);
        setSelectedDatasetColumns([]);
        setSelectedColumns(new Set());
      } finally {
        setIsLoadingColumns(false);
      }
    },
    [resetState]
  );

  const handleToggleColumn = useCallback((columnId: string) => {
    setSelectedColumns((prev) => {
      const next = new Set(prev);
      if (next.has(columnId)) {
        next.delete(columnId);
      } else {
        next.add(columnId);
      }
      return next;
    });
  }, []);

  const handleToggleAllColumns = useCallback(
    (selectAll: boolean) => {
      if (selectAll) {
        setSelectedColumns(new Set(selectedDatasetColumns));
      } else {
        setSelectedColumns(new Set());
      }
    },
    [selectedDatasetColumns]
  );

  useEffect(() => {
    setSelectedColumns((prev) => {
      if (prev.size === 0) {
        return prev;
      }

      const next = new Set<string>();
      selectedDatasetColumns.forEach((column) => {
        if (prev.has(column)) {
          next.add(column);
        }
      });
      return next;
    });
  }, [selectedDatasetColumns]);

  const handleToggleClassification = useCallback(
    (_classificationId: string, meta: NonNullable<ClassificationMeta>) => {
      setSelectedClassification(meta);
    },
    []
  );

  const handleMetadataChange = useCallback(
    (field: 'nameAr' | 'nameEn', value: string) => {
      setMetadata((prev) => ({ ...prev, [field]: value }));
      setMetadataErrors((prev) => ({ ...prev, [field]: undefined }));
    },
    []
  );

  const goToStep = useCallback((index: number) => {
    setActiveStepIndex(index);
  }, []);

  const applyMetadataErrors = useCallback(
    (errors: MetadataErrorsState, targetStepIndex = 3) => {
      setMetadataErrors(errors);
      if (typeof targetStepIndex === 'number') {
        setActiveStepIndex(targetStepIndex);
      }
    },
    []
  );

  const buildPublishPayload =
    useCallback((): PublishSupersetDatasetPayload | null => {
      const schema = createDatasetMetadataSchema(t);
      const validationResult = schema.safeParse({
        arabicName: metadata.nameAr.trim(),
        englishName: metadata.nameEn.trim(),
      });

      if (!validationResult.success) {
        const fieldErrors = validationResult.error.flatten().fieldErrors;
        applyMetadataErrors({
          nameAr: fieldErrors.arabicName?.[0],
          nameEn: fieldErrors.englishName?.[0],
        });
        return null;
      }

      const sanitizedMetadata: MetadataState = {
        nameAr: validationResult.data.arabicName,
        nameEn: validationResult.data.englishName,
      };

      if (!selectedDatasetId) {
        goToStep(0);
        return null;
      }

      const supersetId = Number(selectedDatasetId);
      if (Number.isNaN(supersetId)) {
        goToStep(0);
        return null;
      }

      if (selectedColumns.size === 0) {
        goToStep(1);
        return null;
      }

      if (!selectedClassification?.id) {
        goToStep(2);
        return null;
      }

      setMetadata(sanitizedMetadata);
      setMetadataErrors({});

      return {
        superset_id: supersetId,
        node: selectedClassification.id,
        name_en: sanitizedMetadata.nameEn,
        name_ar: sanitizedMetadata.nameAr,
        selected_columns: Array.from(selectedColumns),
      };
    }, [
      applyMetadataErrors,
      goToStep,
      metadata.nameAr,
      metadata.nameEn,
      selectedClassification,
      selectedColumns,
      selectedDatasetId,
      t,
    ]);

  const selectedColumnsCount = selectedColumns.size;

  const columnOptions = useMemo<ColumnOption[]>(
    () =>
      selectedDatasetColumns.map((columnName) => ({
        id: columnName,
        label: columnName,
        checked: selectedColumns.has(columnName),
      })),
    [selectedDatasetColumns, selectedColumns]
  );

  const areAllColumnsSelected =
    selectedDatasetColumns.length > 0 &&
    selectedColumns.size === selectedDatasetColumns.length;

  return {
    isDialogOpen,
    openDialog,
    closeDialog,
    handleDialogOpenChange,
    activeStepIndex,
    goToStep,
    updateSelectedDatasetId: setSelectedDatasetId,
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
    resetState,
  };
}
