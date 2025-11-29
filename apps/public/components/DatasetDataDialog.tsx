'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogFooter,
} from '@jindc/ui/components/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@jindc/ui/components/table';
import { Button } from '@jindc/ui/components/button';
import { Skeleton } from '@jindc/ui/components/skeleton';
import { useDatasetData } from '@/lib/hooks/useDatasetData';

interface DatasetDataDialogProps {
  datasetId: string;
  datasetName?: string;
  viewDetailsPath?: string;
  language?: 'en' | 'ar';
  open: boolean;
  onOpenChange: (open: boolean) => void;
  limit?: number;
}

const DEFAULT_LIMIT = 20;

export default function DatasetDataDialog({
  datasetId,
  datasetName,
  viewDetailsPath,
  language = 'en',
  open,
  onOpenChange,
  limit = DEFAULT_LIMIT,
}: DatasetDataDialogProps) {
  const { t, i18n } = useTranslation('layout');
  const isRTL = language === 'ar' || i18n.language === 'ar';
  const [offset, setOffset] = useState(0);

  const {
    data: queryResult,
    isLoading,
    isError,
    error,
  } = useDatasetData(open ? datasetId : null, { limit, offset });

  // Extract data and columns from query result
  const data = queryResult?.data || [];
  const columns = queryResult?.columns || [];

  // Reset offset when dialog opens
  const handleOpenChange = (newOpen: boolean) => {
    if (newOpen) {
      setOffset(0);
    }
    onOpenChange(newOpen);
  };

  const handlePrevious = () => {
    setOffset((prev) => Math.max(0, prev - limit));
  };

  const handleNext = () => {
    setOffset((prev) => prev + limit);
  };

  const hasMore = data && data.length === limit;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="min-w-[80vw] max-h-[90vh] overflow-hidden flex flex-col"
      >
        <DialogHeader className="flex flex-row h-[3rem] justify-between border-b border-neutral-border-grey pb-4">
          <DialogTitle className="text-2xl font-bold text-brand-steel-blue dark:text-neutral-white">
            {datasetName || t('datasetData', { defaultValue: 'Dataset Data' })}
          </DialogTitle>
          <DialogClose className="flex items-start justify-center cursor-pointer">
            <X className="h-6 w-6" />
          </DialogClose>
        </DialogHeader>

        <div className="flex-1 overflow-auto mt-4">
          {isLoading ? (
            <div className="space-y-2">
              <div className="flex gap-2">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-10 flex-1" />
                ))}
              </div>
              {[...Array(10)].map((_, i) => (
                <div key={i} className="flex gap-2">
                  {[...Array(5)].map((_, j) => (
                    <Skeleton key={j} className="h-12 flex-1" />
                  ))}
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center p-12">
              <p className="text-red-600 text-lg mb-4">
                {error instanceof Error
                  ? error.message
                  : t('errorLoadingData', {
                      defaultValue: 'Failed to load dataset data',
                    })}
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setOffset(0);
                }}
              >
                {t('tryAgain', { defaultValue: 'Try Again' })}
              </Button>
            </div>
          ) : !data || data.length === 0 ? (
            <div className="flex items-center justify-center p-12">
              <p className="text-gray-500 dark:text-neutral-white/50 text-lg">
                {t('noDataAvailable', { defaultValue: 'No data available' })}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto" dir="ltr">
              <Table>
                <TableHeader>
                  <TableRow>
                    {columns.map((column) => (
                      <TableHead key={column} className="font-bold text-center dark:text-neutral-white">
                        {column}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((row, rowIndex) => (
                    <TableRow key={rowIndex}>
                      {columns.map((column) => (
                        <TableCell key={column} className="text-center">
                          {row[column] !== null && row[column] !== undefined
                            ? String(row[column])
                            : '-'}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        {!isLoading && data && data.length > 0 && (
          <div className="flex items-center justify-center border-t border-neutral-border-grey pt-4 mt-4">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrevious}
                disabled={offset === 0}
              >
                {isRTL ? (
                  <>
                    السابق
                    <ChevronRight className="h-4 w-4 mr-1" />
                  </>
                ) : (
                  <>
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleNext}
                disabled={!hasMore}
              >
                {isRTL ? (
                  <>
                    <ChevronLeft className="h-4 w-4 ml-1" />
                    التالي
                  </>
                ) : (
                  <>
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Footer */}
        {viewDetailsPath && (
          <DialogFooter className="flex-row !justify-center gap-4 mt-4 pt-4 border-t border-neutral-border-grey">
            <Link
              href={viewDetailsPath}
              className="text-brand-steel-blue/80 hover:text-brand-blue underline cursor-pointer"
            >
              {language === 'ar' ? 'عرض التفاصيل' : 'View Details'}
            </Link>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
