import { useMemo, useState, useEffect, useRef } from 'react';
import { Search } from 'lucide-react';

import { Input } from '@jindc/ui/components/input';
import { Button } from '@jindc/ui/components/button';
import { Spinner } from '@jindc/ui/components/spinner';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from '@jindc/ui/components/pagination';
import { Skeleton } from '@jindc/ui/components/skeleton';
import { cn } from '@jindc/ui/lib/utils';
import { useSupersetAvailableDatasets } from '@/lib/hooks/datasets/useSupersetAvailableDatasets';
import { useDebounce } from '@/lib/hooks/useDebounce';
import type { SupersetAvailableDataset } from '@/lib/types/superset-available-dataset';

import type {
  AddDatasetDialogTranslations,
  DatasetOption,
} from '../AddDatasetDialog';
import { useTranslation } from 'react-i18next';

interface DatasetSelectionStepProps {
  selectedDatasetId: string | null;
  onSelectDataset: (datasetId: string) => void;
  onDatasetSelect?: (dataset: SupersetAvailableDataset | null) => void;
  fetchEnabled: boolean;
  pageSize?: number;
  translations: AddDatasetDialogTranslations;
}

export default function DatasetSelectionStep({
  selectedDatasetId,
  onSelectDataset,
  onDatasetSelect,
  fetchEnabled,
  pageSize = 6,
  translations,
}: DatasetSelectionStepProps): React.ReactElement {
  const { i18n } = useTranslation();
  const locale = i18n.language;
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(searchTerm, 1000);

  const { data, isLoading, isFetching, error } = useSupersetAvailableDatasets({
    page,
    pageSize,
    search: debouncedSearch,
    enabled: fetchEnabled,
  });

  const options: DatasetOption[] = useMemo(
    () =>
      (data?.results ?? []).map((dataset) => ({
        id: dataset.id.toString(),
        label: dataset.table_name,
      })),
    [data?.results]
  );

  const totalPages = useMemo(() => {
    if (!data || data.total <= 0) return 0;
    return Math.ceil(data.total / pageSize);
  }, [data, pageSize]);

  const paginationPages = useMemo(() => {
    if (!totalPages)
      return [] as Array<number | 'ellipsis-left' | 'ellipsis-right'>;

    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, index) => index);
    }

    const pages: Array<number | 'ellipsis-left' | 'ellipsis-right'> = [0];
    const start = Math.max(page - 1, 1);
    const end = Math.min(page + 1, totalPages - 2);

    if (start > 1) {
      pages.push('ellipsis-left');
    }

    for (let index = start; index <= end; index += 1) {
      pages.push(index);
    }

    if (end < totalPages - 2) {
      pages.push('ellipsis-right');
    }

    pages.push(totalPages - 1);

    return pages;
  }, [page, totalPages]);

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch]);

  const lastEmittedDatasetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!onDatasetSelect) return;

    const dataset = data?.results?.find(
      (item) => item.id.toString() === selectedDatasetId
    );

    if (dataset) {
      const datasetId = dataset.id.toString();
      if (lastEmittedDatasetIdRef.current !== datasetId) {
        lastEmittedDatasetIdRef.current = datasetId;
        onDatasetSelect(dataset);
      }
    } else if (selectedDatasetId && lastEmittedDatasetIdRef.current !== null) {
      lastEmittedDatasetIdRef.current = null;
      onDatasetSelect(null);
    }
  }, [data?.results, onDatasetSelect, selectedDatasetId]);

  const handlePageChange = (nextPage: number) => {
    if (!totalPages) return;
    if (nextPage < 0 || nextPage >= totalPages) return;
    if (nextPage === page) return;
    setPage(nextPage);
  };

  const handleSelectDataset = (dataset: SupersetAvailableDataset) => {
    onSelectDataset(dataset.id.toString());
    onDatasetSelect?.(dataset);
  };

  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="relative">
          <Input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder={translations.searchPlaceholder}
            className="h-12 rounded-[12px] border-neutral-light-silver bg-neutral-white pr-10 text-neutral-rich-black"
          />
          <Search className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-dark-neutral" />
          {searchTerm && (
            <Button
              variant="link"
              onClick={() => setSearchTerm('')}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-brand-primary underline"
            >
              {translations.clearSearch}
            </Button>
          )}
        </div>
      </div>

      <div className="relative">
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: pageSize }).map((_, index) => (
              <div
                key={`dataset-skeleton-${index}`}
                className="rounded-[16px] border border-neutral-light-silver bg-neutral-white p-4"
              >
                <div className="mb-4 flex items-start gap-3">
                  <Skeleton className="h-5 w-5 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-5/6" />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : error && options.length === 0 ? (
          <div className="col-span-full rounded-[16px] border border-feedback-error bg-feedback-error/10 px-6 py-10 text-center text-sm text-feedback-error">
            {error.message}
          </div>
        ) : options.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {options.map((option) => {
              const dataset = data?.results?.find(
                (item) => item.id.toString() === option.id
              );
              const isSelected = option.id === selectedDatasetId;
              return (
                <Button
                  key={option.id}
                  variant="outline"
                  type="button"
                  onClick={() => dataset && handleSelectDataset(dataset)}
                  className={cn(
                    'flex h-[88px] w-full items-center justify-center rounded-[16px] border px-4 text-center text-sm font-semibold transition-colors',
                    isSelected
                      ? 'border-brand-primary bg-blue-100 text-brand-primary shadow-md hover:bg-blue-100'
                      : 'border-neutral-light-silver bg-neutral-white text-brand-primary hover:border-brand-primary hover:bg-blue-50'
                  )}
                >
                  {option.label}
                </Button>
              );
            })}
          </div>
        ) : (
          <div className="col-span-full rounded-[16px] border border-neutral-light-silver bg-neutral-white px-6 py-10 text-center text-sm text-neutral-dark-neutral">
            {translations.noResults}
          </div>
        )}

        {isFetching && !isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-neutral-white/70">
            <Spinner className="size-8 text-brand-primary" />
          </div>
        ) : null}
      </div>

      {totalPages > 1 ? (
        <Pagination className="mt-4">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                locale={locale}
                href="#"
                size="default"
                onClick={(event) => {
                  event.preventDefault();
                  handlePageChange(page - 1);
                }}
                className={cn(page === 0 && 'pointer-events-none opacity-60')}
              />
            </PaginationItem>

            {paginationPages.map((pageItem, index) => {
              if (
                pageItem === 'ellipsis-left' ||
                pageItem === 'ellipsis-right'
              ) {
                return (
                  <PaginationItem key={`${pageItem}-${index}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                );
              }

              return (
                <PaginationItem key={pageItem}>
                  <PaginationLink
                    href="#"
                    size="icon"
                    isActive={pageItem === page}
                    onClick={(event) => {
                      event.preventDefault();
                      handlePageChange(pageItem as number);
                    }}
                  >
                    {(pageItem as number) + 1}
                  </PaginationLink>
                </PaginationItem>
              );
            })}

            <PaginationItem>
              <PaginationNext
                locale={locale}
                href="#"
                size="default"
                onClick={(event) => {
                  event.preventDefault();
                  handlePageChange(page + 1);
                }}
                className={cn(
                  page >= totalPages - 1 && 'pointer-events-none opacity-60'
                )}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      ) : null}
    </>
  );
}
