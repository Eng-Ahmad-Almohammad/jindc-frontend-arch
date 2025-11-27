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
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@jindc/ui/components/tooltip';
import {
  MoreHorizontal,
  LayoutDashboard,
  Sparkles,
  Send,
  Undo2,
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
import { useState } from 'react';
import ConfirmPublishDialog from './ConfirmPublishDialog';

export interface DashboardCardData {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string;
  descriptionEn?: string;
  supersetDashboardId: string;
  embedUuid: string;
  status: 'unpublished' | 'published';
  entityType: string;
  entityId: string;
  entityNameAr?: string;
  entityNameEn?: string;
  createdAt: string;
  updatedAt: string;
}

interface DashboardCollectionProps {
  dashboards: DashboardCardData[];
  currentPage?: number;
  totalPages?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onEditDashboard?: (dashboardId: string) => void;
  onDeleteDashboard?: (dashboardId: string) => void;
  onTogglePublish?: (dashboardId: string, isPublished: boolean) => void;
  isPublishing?: boolean;
}

const DEFAULT_PAGE = 1;
const DEFAULT_TOTAL_PAGES = 5;

export default function DashboardCollection({
  dashboards,
  currentPage = DEFAULT_PAGE,
  totalPages = DEFAULT_TOTAL_PAGES,
  onPageChange,
  onEditDashboard,
  onDeleteDashboard,
  onTogglePublish,
  isPublishing = false,
}: DashboardCollectionProps): React.ReactElement {
  const { t, i18n } = useTranslation('dashboards');
  const locale = i18n.language;
  const [publishOpen, setPublishOpen] = useState(false);
  const [dashboardToToggle, setDashboardToToggle] = useState<{
    id: string;
    nameAr: string;
    nameEn: string;
    isPublished: boolean;
  } | null>(null);

  const goToPage = (page: number) => {
    if (!onPageChange) return;
    if (page < 1 || page > totalPages) return;
    onPageChange(page);
  };

  if (dashboards.length === 0) {
    return (
      <section className="flex min-h-[320px] flex-col items-center justify-center gap-6 rounded-[24px] border border-neutral-light-silver bg-neutral-white p-10 text-center shadow-md">
        <div className="flex h-[120px] w-[120px] items-center justify-center rounded-full bg-blue-100 text-brand-primary">
          <LayoutDashboard className="h-10 w-10" strokeWidth={1.4} />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-brand-primary">
            {t('emptyState.title', { defaultValue: 'No Dashboards Found' })}
          </h2>
          <p className="text-sm text-neutral-dark-neutral">
            {t('emptyState.subtitle', {
              defaultValue: 'There are no dashboards available.',
            })}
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
          <span>{t('list.heading', { defaultValue: 'Dashboards' })}</span>
        </div>
        <span className="text-sm text-neutral-dark-neutral">
          {t('list.totalLabel', {
            count:
              typeof totalCount === 'number' ? totalCount : dashboards.length,
            defaultValue: `Total: ${
              typeof totalCount === 'number' ? totalCount : dashboards.length
            }`,
          })}
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {dashboards.map((dashboard) => {
          const title = locale === 'ar' ? dashboard.nameAr : dashboard.nameEn;
          const description =
            locale === 'ar' ? dashboard.descriptionAr : dashboard.descriptionEn;
          const entityName =
            locale === 'ar' ? dashboard.entityNameAr : dashboard.entityNameEn;

          return (
            <Card
              key={dashboard.id}
              className="flex flex-col gap-0 rounded-[24px] border border-neutral-light-silver bg-neutral-white p-6 shadow-[0_24px_48px_rgba(32,64,144,0.12)]"
            >
              <CardHeader
                className={cn(
                  'flex flex-row justify-between gap-4 border-0 p-0'
                )}
              >
                <div className={cn('flex flex-col gap-3')}>
                  <div className={cn('space-y-1 flex items-center gap-3')}>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 via-blue-500 to-brand-steel text-neutral-white shadow-[inset_0_2px_8px_rgba(255,255,255,0.25)]">
                      <LayoutDashboard className="h-6 w-6" strokeWidth={1.5} />
                    </div>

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
                  {description && (
                    <p className="text-sm text-brand-primary/80 line-clamp-2">
                      {description}
                    </p>
                  )}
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
                    {onEditDashboard && (
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditDashboard(dashboard.id);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                        <span>
                          {t('list.actions.edit', { defaultValue: 'Edit' })}
                        </span>
                      </DropdownMenuItem>
                    )}
                    {onDeleteDashboard && (
                      <DropdownMenuItem
                        data-variant="destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteDashboard(dashboard.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>
                          {t('list.actions.delete', { defaultValue: 'Delete' })}
                        </span>
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>

              <CardContent className="space-y-4 p-0 pt-5">
                {entityName && (
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className="rounded-md border border-brand-primary/40 bg-blue-100 px-3 py-1 text-xs font-medium text-brand-primary"
                    >
                      {entityName}
                    </Badge>
                  </div>
                )}
                <div className="flex items-center gap-2 text-xs text-neutral-dark-neutral">
                  <span>
                    {t('list.displayPlace', {
                      defaultValue: 'Display Place',
                    })}
                    :{' '}
                    {(() => {
                      // Format entity type for display and translate
                      let placeTypeKey: string;
                      if (dashboard.entityType === 'main') {
                        placeTypeKey = 'mainPage';
                      } else if (dashboard.entityType === 'gov') {
                        placeTypeKey = 'governorate';
                      } else {
                        placeTypeKey = dashboard.entityType;
                      }
                      // Translate the place type
                      return t(`list.placeTypes.${placeTypeKey}`, {
                        defaultValue: placeTypeKey,
                      });
                    })()}
                  </span>
                </div>
              </CardContent>

              <div className="my-5 h-px rounded-full bg-neutral-light-silver" />

              <CardFooter
                className={cn('flex items-center justify-start border-0 p-0')}
              >
                {onTogglePublish && (
                  <Button
                    size="sm"
                    onClick={() => {
                      setDashboardToToggle({
                        id: dashboard.id,
                        nameAr: dashboard.nameAr,
                        nameEn: dashboard.nameEn,
                        isPublished: dashboard.status === 'published',
                      });
                      setPublishOpen(true);
                    }}
                    className={cn(
                      'flex items-center gap-2 rounded-[10px] text-sm font-light text-neutral-white shadow-[0_12px_24px_rgba(0,0,0,0.25)] transition hover:-translate-y-0.5',
                      dashboard.status === 'published'
                        ? 'bg-feedback-error hover:bg-feedback-error/70'
                        : 'bg-brand-primary hover:bg-brand-primary/70'
                    )}
                  >
                    {dashboard.status === 'published' ? (
                      <Undo2 className="h-4 w-4" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    {t(
                      `list.actions.${
                        dashboard.status === 'published'
                          ? 'unpublish'
                          : 'publish'
                      }`,
                      {
                        defaultValue:
                          dashboard.status === 'published'
                            ? 'Unpublish'
                            : 'Publish',
                      }
                    )}
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {onPageChange && (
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
      )}
      <ConfirmPublishDialog
        open={publishOpen}
        onOpenChange={(open) => {
          if (!open) {
            setDashboardToToggle(null);
          }
          setPublishOpen(open);
        }}
        dashboard={dashboardToToggle}
        isProcessing={isPublishing}
        onConfirm={(id, isCurrentlyPublished) => {
          onTogglePublish?.(id, isCurrentlyPublished);
          // Close dialog immediately - success/error will be shown via toasts
          setPublishOpen(false);
          setDashboardToToggle(null);
        }}
      />
    </section>
  );
}
