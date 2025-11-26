'use client';

import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogClose,
  DialogTitle,
} from '@jindc/ui/components/dialog';
import { Button } from '@jindc/ui/components/button';

interface ConfirmPublishDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dashboard: {
    id: string;
    nameAr: string;
    nameEn: string;
    isPublished: boolean;
  } | null;
  onConfirm?: (dashboardId: string, isCurrentlyPublished: boolean) => void;
  isProcessing?: boolean;
}

export default function ConfirmPublishDialog({
  open,
  onOpenChange,
  dashboard,
  onConfirm,
  isProcessing = false,
}: ConfirmPublishDialogProps): React.ReactElement {
  const { t, i18n } = useTranslation('dashboards');
  const isPublished = !!dashboard?.isPublished;
  const displayName =
    dashboard && i18n.language === 'ar' ? dashboard.nameAr : dashboard?.nameEn;

  const handleConfirm = () => {
    if (!dashboard) return;
    onConfirm?.(dashboard.id, dashboard.isPublished);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-full gap-0 border-0 p-8 sm:max-w-[600px] md:max-w-[700px] lg:max-w-[800px]"
        showCloseButton={false}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="flex h-[3rem] flex-row justify-between border-b border-neutral-border-grey">
          <DialogTitle className="border-0 text-[1.25rem] font-medium text-brand-primary">
            {isPublished
              ? t('confirmUnpublishTitle', {
                  defaultValue: 'Unpublish Dashboard',
                })
              : t('confirmPublishTitle', { defaultValue: 'Publish Dashboard' })}
          </DialogTitle>
          <DialogClose className="flex cursor-pointer items-start justify-center">
            <X className="h-6 w-6" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogHeader>

        <div className="space-y-4 border-b border-neutral-border-grey py-6">
          <p className="text-sm text-neutral-rich-black">
            {isPublished
              ? t('confirmUnpublishMessage', {
                  defaultValue:
                    'Are you sure you want to unpublish this dashboard? It will no longer be visible to the public.',
                  dashboardName: displayName ?? '',
                })
              : t('confirmPublishMessage', {
                  defaultValue:
                    'Are you sure you want to publish this dashboard? It will become visible to the public.',
                  dashboardName: displayName ?? '',
                })}
          </p>
        </div>

        <div className="flex w-full flex-row justify-between pt-6">
          <Button
            onClick={handleConfirm}
            disabled={isProcessing}
            className="h-[2.5rem] w-[7rem] cursor-pointer bg-brand-primary text-neutral-white hover:bg-brand-primary/70 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPublished
              ? t('list.actions.unpublish', { defaultValue: 'Cancel publish' })
              : t('list.actions.publish', { defaultValue: 'Publish' })}
          </Button>
          <Button
            onClick={() => onOpenChange(false)}
            type="button"
            disabled={isProcessing}
            className="h-[2.5rem] w-[7rem] cursor-pointer bg-brand-primary-danger text-neutral-white hover:bg-brand-primary-danger/70 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {t('cancel', { defaultValue: 'Cancel' })}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

