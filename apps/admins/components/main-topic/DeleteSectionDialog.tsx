'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogClose,
  DialogTitle,
} from '@jindc/ui/components/dialog';
import { Button } from '@jindc/ui/components/button';
import type { Section } from '@/lib/actions/section-actions';
import { useDeleteSection } from '@/lib/hooks/sections/useDeleteSection';
import { useLoadingOverlay } from '@jindc/ui/components/loading-overlay-provider';
import { truncateString } from '@/lib/utils/string-utils';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@jindc/ui/components/tooltip';

const SECTION_TOOLTIP_MAX_LENGTH = 30;

interface DeleteSectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  section: Section | null;
  onSuccess?: () => void;
}

export default function DeleteSectionDialog({
  open,
  onOpenChange,
  section,
  onSuccess,
}: DeleteSectionDialogProps) {
  const { t, i18n } = useTranslation('topics');

  const deleteMutation = useDeleteSection({
    onSuccess: () => {
      onSuccess?.();
      onOpenChange(false);
    },
  });

  const { showLoading, hideLoading } = useLoadingOverlay();

  useEffect(() => {
    if (deleteMutation.isPending) {
      showLoading({ spinnerClassName: 'text-brand-primary-danger' });
      return () => {
        hideLoading();
      };
    }

    return undefined;
  }, [deleteMutation.isPending, showLoading, hideLoading]);

  const handleDelete = () => {
    if (!section) return;
    deleteMutation.mutate({
      topicId: section.parent.toString(),
      sectionId: section.id.toString(),
    });
  };

  const displayName =
    section && i18n.language === 'ar'
      ? section.name_ar
      : (section?.name_en ?? '');
  const truncatedName = truncateString(displayName, SECTION_TOOLTIP_MAX_LENGTH);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-full sm:max-w-[600px] md:max-w-[700px] lg:max-w-[800px] p-8 gap-0 border-0"
        showCloseButton={false}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="flex flex-row h-[3rem] justify-between border-b border-neutral-border-grey">
          <DialogTitle className="text-[1.25rem] text-brand-primary-danger border-0 font-medium">
            {t('deleteSectionTitle', { defaultValue: 'Delete Section' })}
          </DialogTitle>
          <DialogClose className="flex items-start justify-center cursor-pointer">
            <X className="h-6 w-6" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogHeader>

        <div className="space-y-4 py-6 border-b border-neutral-border-grey">
          <p className="text-sm text-neutral-rich-black">
            {t('deleteSectionMessage', {
              defaultValue:
                'Are you sure you want to delete this section? This action will permanently delete the section and all its related content. This action cannot be undone.',
              sectionName: truncatedName,
            })}
          </p>
          {displayName && displayName.length > SECTION_TOOLTIP_MAX_LENGTH ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-xs text-brand-primary/80 cursor-default underline decoration-dotted">
                  {truncatedName}
                </span>
              </TooltipTrigger>
              <TooltipContent>{displayName}</TooltipContent>
            </Tooltip>
          ) : null}
        </div>

        <div className="flex flex-row justify-between w-full pt-6">
          <Button
            onClick={handleDelete}
            disabled={deleteMutation.isPending || !section}
            className="h-[2.5rem] w-[5rem] cursor-pointer bg-brand-primary-danger hover:bg-brand-primary-danger/70 text-neutral-white disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {deleteMutation.isPending
              ? t('deleting', { defaultValue: 'Deleting...' })
              : t('confirmDelete', { defaultValue: 'Delete' })}
          </Button>
          <Button
            onClick={() => onOpenChange(false)}
            type="button"
            disabled={deleteMutation.isPending}
            className="h-[2.5rem] w-[5rem] cursor-pointer bg-brand-primary hover:bg-brand-primary/70 text-neutral-white disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {t('cancel', { defaultValue: 'Cancel' })}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
