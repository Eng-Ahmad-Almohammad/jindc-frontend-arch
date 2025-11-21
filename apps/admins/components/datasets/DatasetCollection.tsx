'use client';

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@jindc/ui/components/card';
import { Button } from '@jindc/ui/components/button';
import { Badge } from '@jindc/ui/components/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@jindc/ui/components/popover';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@jindc/ui/components/tooltip';
import {
  MoreHorizontal,
  Package,
  Sparkles,
  Send,
  Undo2,
  ChartNoAxesColumn,
} from 'lucide-react';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@jindc/ui/components/pagination';
import { useTranslation } from 'react-i18next';
import { cn } from '@jindc/ui/lib/utils';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@jindc/ui/components/dropdown-menu';
import { Pencil, Trash2 } from 'lucide-react';
import DeleteDatasetDialog from './DeleteDatasetDialog';
import ConfirmPublishDialog from './ConfirmPublishDialog';
import { useState } from 'react';

export interface DatasetCardData {
  id: string;
  titleAr: string;
  titleEn: string;
  mainTopicAr: string;
  mainTopicEn: string;
  subTopicAr: string;
  subTopicEn: string;
  folderAr: string;
  folderEn: string;
  /** list of selected column names coming from API (selected_columns) */
  columnsUsed: string[];
  status: 'unpublished' | 'published';
}

interface DatasetCollectionProps {
  datasets: DatasetCardData[];
  currentPage?: number;
  totalPages?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onEditDataset?: (datasetId: string) => void;
  onDeleteDataset?: (datasetId: string) => void;
  onTogglePublish?: (datasetId: string, isPublished: boolean) => void;
}

const DEFAULT_PAGE = 1;
const DEFAULT_TOTAL_PAGES = 5;

export default function DatasetCollection({
  datasets,
  currentPage = DEFAULT_PAGE,
  totalPages = DEFAULT_TOTAL_PAGES,
  totalCount,
  onPageChange,
  onEditDataset,
  onDeleteDataset,
  onTogglePublish,
}: DatasetCollectionProps): React.ReactElement {
  const { t, i18n } = useTranslation('datasets');
  const locale = i18n.language;
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [datasetToDelete, setDatasetToDelete] = useState<{
    id: string;
    titleAr: string;
    titleEn: string;
  } | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [datasetToToggle, setDatasetToToggle] = useState<{
    id: string;
    titleAr: string;
    titleEn: string;
    isPublished: boolean;
  } | null>(null);

  const goToPage = (page: number) => {
    if (!onPageChange) return;
    if (page < 1 || page > totalPages) return;
    onPageChange(page);
  };

  if (datasets.length === 0) {
    return (
      <section className="flex min-h-[320px] flex-col items-center justify-center gap-6 rounded-[24px] border border-neutral-light-silver bg-neutral-white p-10 text-center shadow-md">
        <div className="flex h-[120px] w-[120px] items-center justify-center rounded-full bg-blue-100 text-brand-primary">
          <Package className="h-10 w-10" strokeWidth={1.4} />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-brand-primary">
            {t('emptyState.title')}
          </h2>
          <p className="text-sm text-neutral-dark-neutral">
            {t('emptyState.subtitle')}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-[24px] border border-neutral-light-silver bg-neutral-white p-6 shadow-md">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-medium text-brand-primary">
          <Sparkles className="h-4 w-4 text-brand-primary" />
          <span>{t('list.heading')}</span>
        </div>
        <span className="text-sm text-neutral-dark-neutral">
          {t('list.totalLabel', {
            count:
              typeof totalCount === 'number' ? totalCount : datasets.length,
          })}
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {datasets.map((dataset) => {
          const usedCount = Array.isArray(dataset.columnsUsed)
            ? dataset.columnsUsed.length
            : 0;
          const visibleTags = (dataset.columnsUsed ?? []).slice(0, 4);
          const remainingTags = (dataset.columnsUsed ?? []).slice(4);
          const extraTagCount = remainingTags.length;
          const title = locale === 'ar' ? dataset.titleAr : dataset.titleEn;
          const folderTitle =
            locale === 'ar' ? dataset.folderAr : dataset.folderEn;
          const subTopicRaw =
            locale === 'ar'
              ? dataset.subTopicAr || dataset.folderAr
              : dataset.subTopicEn || dataset.folderEn;
          const subTopic = subTopicRaw ?? '';

          return (
            <Card
              key={dataset.id}
              className="flex flex-col gap-0 rounded-[24px] border border-neutral-light-silver bg-neutral-white p-6 shadow-[0_24px_48px_rgba(32,64,144,0.12)]"
            >
              <CardHeader
                className={cn(
                  'flex flex-row justify-between gap-4 border-0 p-0'
                )}
              >
                <div className={cn('flex flex-col  gap-3')}>
                  <div className={cn('space-y-1 flex items-center gap-3')}>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 via-blue-500 to-brand-steel text-neutral-white shadow-[inset_0_2px_8px_rgba(255,255,255,0.25)]">
                      <Package className="h-6 w-6" strokeWidth={1.5} />
                    </div>

                    {/* Dataset title with truncation + tooltip */}
                    {(() => {
                      const maxChars = 25;
                      const isLong = title && title.length > maxChars;
                      const display = isLong
                        ? `${title.slice(0, maxChars)}…`
                        : title;
                      const labelEl = (
                        <h3 className="text-lg font-semibold text-brand-primary max-w-[320px] overflow-hidden text-ellipsis whitespace-nowrap">
                          {display}
                        </h3>
                      );
                      return isLong ? (
                        <Tooltip>
                          <TooltipTrigger asChild>{labelEl}</TooltipTrigger>
                          <TooltipContent className="max-w-[520px] whitespace-pre-wrap">
                            {title}
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        labelEl
                      );
                    })()}
                  </div>
                  <p className="text-sm font-medium text-brand-primary/80">
                    {t('list.columnsCount', {
                      // We only have selected columns; until total is exposed, show used/used.
                      used: usedCount,
                      total: usedCount,
                    })}
                  </p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-transparent bg-neutral-light-grey text-neutral-dark-neutral transition hover:bg-neutral-light-silver focus:outline-none"
                      aria-label={t('list.actions.more', {
                        defaultValue: 'More actions',
                      })}
                      type="button"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    side="bottom"
                    align={locale === 'ar' ? 'end' : 'start'}
                    sideOffset={8}
                    className="min-w-[160px]"
                  >
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditDataset?.(dataset.id);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                      <span>
                        {t('list.actions.edit', { defaultValue: 'Edit' })}
                      </span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      data-variant="destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDatasetToDelete({
                          id: dataset.id,
                          titleAr: dataset.titleAr,
                          titleEn: dataset.titleEn,
                        });
                        setDeleteOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>
                        {t('list.actions.delete', { defaultValue: 'Delete' })}
                      </span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>

              <CardContent className="space-y-4 p-0 pt-5">
                {/* Folder / Section with truncation + tooltip on overflow */}
                <TooltipProvider>
                  <div className="flex flex-wrap items-center gap-1 text-sm text-brand-primary">
                    {(() => {
                      const maxChars = 20;
                      const isLong =
                        folderTitle && folderTitle.length > maxChars;
                      const display = isLong
                        ? `${folderTitle.slice(0, maxChars)}…`
                        : folderTitle || '';
                      const labelEl = (
                        <span className="max-w-[260px] overflow-hidden text-ellipsis whitespace-nowrap">
                          {display}
                        </span>
                      );
                      return isLong ? (
                        <Tooltip>
                          <TooltipTrigger asChild>{labelEl}</TooltipTrigger>
                          <TooltipContent className="max-w-[420px] whitespace-pre-wrap">
                            {folderTitle}
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        labelEl
                      );
                    })()}
                    <span className="opacity-60">/</span>
                    {(() => {
                      const maxChars = 20;
                      const isLong = subTopic && subTopic.length > maxChars;
                      const display = isLong
                        ? `${subTopic.slice(0, maxChars)}…`
                        : subTopic || '';
                      const labelEl = (
                        <span className="max-w-[260px] overflow-hidden text-ellipsis whitespace-nowrap">
                          {display}
                        </span>
                      );
                      return isLong ? (
                        <Tooltip>
                          <TooltipTrigger asChild>{labelEl}</TooltipTrigger>
                          <TooltipContent className="max-w-[420px] whitespace-pre-wrap">
                            {subTopic}
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        labelEl
                      );
                    })()}
                  </div>
                </TooltipProvider>
                <div className=" flex flex-col gap-2 ">
                  <div className={cn('flex flex-wrap gap-2')}>
                    {visibleTags.map((tag) => {
                      const maxChars = 10;
                      const isLong =
                        typeof tag === 'string' && tag.length > maxChars;
                      const display = isLong
                        ? `${tag.slice(0, maxChars)}…`
                        : tag;
                      const badgeEl = (
                        <Badge
                          key={tag}
                          variant="outline"
                          className="rounded-md border border-brand-primary/40 bg-blue-100 px-3 py-1 text-xs font-medium text-brand-primary"
                        >
                          <span className="inline-block max-w-[120px] overflow-hidden text-ellipsis whitespace-nowrap">
                            {display}
                          </span>
                        </Badge>
                      );
                      return isLong ? (
                        <Tooltip key={`${dataset.id}-v-${tag}`}>
                          <TooltipTrigger asChild>{badgeEl}</TooltipTrigger>
                          <TooltipContent className="max-w-[420px] whitespace-pre-wrap">
                            {tag}
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        badgeEl
                      );
                    })}
                    {remainingTags.length > 0 ? (
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            className={cn(
                              'w-fit cursor-pointer focus:outline-none'
                            )}
                            variant="ghost"
                            size="icon"
                          >
                            <Badge
                              variant="outline"
                              className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700"
                            >
                              {t('list.moreTags', { count: extraTagCount })}
                            </Badge>
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent
                          className={cn(
                            'w-[300px] rounded-[20px] border border-neutral-light-silver bg-neutral-white p-5 text-sm shadow-[0_24px_48px_rgba(32,64,144,0.18)]'
                          )}
                          sideOffset={12}
                        >
                          <div className="flex items-center justify-start gap-2">
                            <span className="rounded-full bg-gradient-to-br from-blue-100 via-blue-500 to-brand-steel p-2">
                              <ChartNoAxesColumn className="h-4 w-4" />
                            </span>
                            <span className="text-sm font-semibold text-brand-primary">
                              {t('list.selectedColumnsTitle', {
                                count: usedCount,
                              })}
                            </span>
                          </div>
                          <div className="mt-4 flex flex-wrap gap-2">
                            {remainingTags.map((tag) => {
                              const maxChars = 10;
                              const isLong =
                                typeof tag === 'string' &&
                                tag.length > maxChars;
                              const display = isLong
                                ? `${tag.slice(0, maxChars)}…`
                                : tag;
                              const chipEl = (
                                <span
                                  key={`${dataset.id}-extra-${tag}`}
                                  className="rounded-md border border-brand-primary/30 bg-blue-50 px-3 py-1 text-xs font-medium text-brand-primary"
                                >
                                  <span className="inline-block max-w-[120px] overflow-hidden text-ellipsis whitespace-nowrap">
                                    {display}
                                  </span>
                                </span>
                              );
                              return isLong ? (
                                <Tooltip key={`${dataset.id}-extra-tip-${tag}`}>
                                  <TooltipTrigger asChild>
                                    {chipEl}
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-[420px] whitespace-pre-wrap">
                                    {tag}
                                  </TooltipContent>
                                </Tooltip>
                              ) : (
                                chipEl
                              );
                            })}
                          </div>
                        </PopoverContent>
                      </Popover>
                    ) : null}
                  </div>
                </div>
              </CardContent>

              <div className="my-5 h-px rounded-full bg-neutral-light-silver" />

              <CardFooter
                className={cn('flex items-center justify-start border-0 p-0')}
              >
                <Button
                  size="sm"
                  onClick={() => {
                    setDatasetToToggle({
                      id: dataset.id,
                      titleAr: dataset.titleAr,
                      titleEn: dataset.titleEn,
                      isPublished: dataset.status === 'published',
                    });
                    setPublishOpen(true);
                  }}
                  className={cn(
                    'flex items-center gap-2 rounded-[10px]  text-sm font-light text-neutral-white shadow-[0_12px_24px_rgba(0,0,0,0.25)] transition hover:-translate-y-0.5',
                    dataset.status === 'published'
                      ? 'bg-feedback-error hover:bg-feedback-error/70'
                      : 'bg-brand-primary hover:bg-brand-primary/70'
                  )}
                >
                  {dataset.status === 'published' ? (
                    <Undo2 className="h-4 w-4" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {t(
                    `list.actions.${
                      dataset.status === 'published' ? 'unpublish' : 'publish'
                    }`
                  )}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <div className="mt-8 flex justify-center">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                locale={locale}
                size="default"
                href="#"
                aria-disabled={currentPage <= 1}
                className={
                  currentPage <= 1
                    ? 'pointer-events-none opacity-50'
                    : undefined
                }
                onClick={(event) => {
                  event.preventDefault();
                  goToPage(currentPage - 1);
                }}
              />
            </PaginationItem>
            {Array.from({ length: totalPages }).map((_, index) => {
              const pageNumber = index + 1;
              const isActive = pageNumber === currentPage;
              return (
                <PaginationItem key={pageNumber}>
                  <PaginationLink
                    href="#"
                    size="default"
                    isActive={isActive}
                    onClick={(event) => {
                      event.preventDefault();
                      goToPage(pageNumber);
                    }}
                  >
                    {pageNumber}
                  </PaginationLink>
                </PaginationItem>
              );
            })}
            <PaginationItem>
              <PaginationNext
                locale={locale}
                size="default"
                href="#"
                aria-disabled={currentPage >= totalPages}
                className={
                  currentPage >= totalPages
                    ? 'pointer-events-none opacity-50'
                    : undefined
                }
                onClick={(event) => {
                  event.preventDefault();
                  goToPage(currentPage + 1);
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
      <DeleteDatasetDialog
        open={deleteOpen}
        onOpenChange={(open) => {
          if (!open) {
            setDatasetToDelete(null);
          }
          setDeleteOpen(open);
        }}
        dataset={datasetToDelete}
        onConfirm={(id) => {
          onDeleteDataset?.(id);
          setDeleteOpen(false);
          setDatasetToDelete(null);
        }}
      />
      <ConfirmPublishDialog
        open={publishOpen}
        onOpenChange={(open) => {
          if (!open) {
            setDatasetToToggle(null);
          }
          setPublishOpen(open);
        }}
        dataset={datasetToToggle}
        onConfirm={(id, isCurrentlyPublished) => {
          onTogglePublish?.(id, isCurrentlyPublished);
          setPublishOpen(false);
          setDatasetToToggle(null);
        }}
      />
    </section>
  );
}
