import { useMemo } from 'react';

import { Check } from 'lucide-react';
import { cn } from '@jindc/ui/lib/utils';
import { Skeleton } from '@jindc/ui/components/skeleton';
import {
  FieldSet,
  FieldGroup,
  Field,
  FieldLabel,
} from '@jindc/ui/components/field';

import type {
  AddDatasetDialogTranslations,
  DatasetOption,
} from '../AddDatasetDialog';

interface ColumnSelectionStepProps {
  selectedDatasetName: string | null;
  columnOptions?: Array<DatasetOption & { checked?: boolean }>;
  areAllColumnsSelected: boolean;
  onToggleAllColumns?: (selectAll: boolean) => void;
  onToggleColumn?: (columnId: string) => void;
  isLoading?: boolean;
  errorMessage?: string | null;
  translations: AddDatasetDialogTranslations;
}

export default function ColumnSelectionStep({
  selectedDatasetName,
  columnOptions,
  areAllColumnsSelected,
  onToggleAllColumns,
  onToggleColumn,
  isLoading = false,
  errorMessage = null,
  translations,
}: ColumnSelectionStepProps): React.ReactElement {
  const filteredColumnOptions = useMemo(() => {
    if (!columnOptions) return [];

    return columnOptions;
  }, [columnOptions]);

  return (
    <FieldSet className="flex flex-col gap-4">
      {selectedDatasetName ? (
        <div className="flex items-center justify-start gap-3 rounded-[16px] border border-neutral-light-silver bg-neutral-white px-4 py-3 text-sm font-semibold text-brand-primary">
          <span className="text-brand-primary">
            {translations.columnStep?.selectedTableLabel}
          </span>
          <span className="font-semibold text-brand-primary">
            {selectedDatasetName}
          </span>
        </div>
      ) : null}

      <Field orientation="horizontal" className="items-center">
        <FieldLabel htmlFor="column-select-all" className="w-full">
          <input
            id="column-select-all"
            type="checkbox"
            checked={areAllColumnsSelected}
            onChange={(event) => onToggleAllColumns?.(event.target.checked)}
            className="peer sr-only"
          />
          <span
            className={cn(
              'flex w-full items-center justify-between rounded-[16px] border px-4 py-3 text-sm font-semibold transition-colors',
              'border-neutral-light-silver bg-neutral-white text-brand-primary hover:border-brand-primary',
              'peer-checked:border-brand-primary peer-checked:bg-blue-100 peer-checked:text-brand-primary',
              'peer-focus-visible:ring-2 peer-focus-visible:ring-brand-primary peer-focus-visible:ring-offset-2'
            )}
          >
            <span>{translations.columnStep?.selectAll}</span>
            <span
              className={cn(
                'flex size-7 items-center justify-center rounded-md border transition-colors',
                'border-neutral-light-silver bg-neutral-white text-brand-primary',
                'peer-checked:border-brand-primary peer-checked:bg-brand-primary peer-checked:text-neutral-white'
              )}
            >
              {areAllColumnsSelected ? <Check className="h-4 w-4" /> : null}
            </span>
          </span>
        </FieldLabel>
      </Field>

      <FieldGroup
        data-slot="checkbox-group"
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {isLoading ? (
          Array.from({ length: 6 }).map((_, index) => (
            <div
              key={`column-skeleton-${index}`}
              className="rounded-[16px] border border-neutral-light-silver bg-neutral-white p-4"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-6 w-6 rounded-md" />
              </div>
              <div className="mt-3 space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))
        ) : errorMessage ? (
          <div className="col-span-full rounded-[16px] border border-feedback-error bg-feedback-error/10 px-6 py-10 text-center text-sm text-feedback-error">
            {errorMessage}
          </div>
        ) : filteredColumnOptions.length > 0 ? (
          filteredColumnOptions.map((option) => {
            const isSelected = option.checked;
            const checkboxId = `column-option-${option.id}`;

            return (
              <Field key={option.id}>
                <FieldLabel htmlFor={checkboxId} className="w-full">
                  <input
                    id={checkboxId}
                    type="checkbox"
                    checked={!!isSelected}
                    onChange={() => onToggleColumn?.(option.id)}
                    className="peer sr-only"
                  />
                  <span
                    className={cn(
                      'flex h-[88px] w-full items-center justify-between rounded-[16px] border px-4 text-sm font-semibold transition-colors',
                      'border-neutral-light-silver bg-neutral-white text-brand-primary hover:border-brand-primary hover:bg-blue-50 focus-visible:outline-none',
                      'peer-checked:border-brand-primary peer-checked:bg-blue-100 peer-checked:text-brand-primary',
                      'peer-focus-visible:ring-2 peer-focus-visible:ring-brand-primary peer-focus-visible:ring-offset-2'
                    )}
                  >
                    <span>{option.label}</span>
                    <span
                      className={cn(
                        'flex size-7 items-center justify-center rounded-md border transition-colors',
                        'border-neutral-light-silver bg-neutral-white text-brand-primary',
                        'peer-checked:border-brand-primary peer-checked:bg-brand-primary peer-checked:text-neutral-white'
                      )}
                    >
                      {isSelected ? <Check className="h-4 w-4" /> : null}
                    </span>
                  </span>
                </FieldLabel>
              </Field>
            );
          })
        ) : (
          <div className="col-span-full rounded-[16px] border border-neutral-light-silver bg-neutral-white px-6 py-10 text-center text-sm text-neutral-dark-neutral">
            {translations.columnStep?.noColumns}
          </div>
        )}
      </FieldGroup>
    </FieldSet>
  );
}
