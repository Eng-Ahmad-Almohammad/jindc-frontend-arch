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

export interface DeleteDashboardDialogData {
  id: string;
  nameAr: string;
  nameEn: string;
}

interface DeleteDashboardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dashboard: DeleteDashboardDialogData | null;
  onConfirm?: (dashboardId: string) => void;
  isDeleting?: boolean;
}

export default function DeleteDashboardDialog({
  open,
  onOpenChange,
  dashboard,
  onConfirm,
  isDeleting = false,
}: DeleteDashboardDialogProps): React.ReactElement {
  const { t, i18n } = useTranslation('dashboards');
  const displayName =
    dashboard && i18n.language === 'ar' ? dashboard.nameAr : dashboard?.nameEn;

  const handleDelete = () => {
    if (!dashboard) return;
    onConfirm?.(dashboard.id);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-full gap-0 border-0 p-8 sm:max-w-[600px] md:max-w-[700px] lg:max-w-[800px]"
        showCloseButton={false}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="flex h-[3rem] flex-row justify-between border-b border-neutral-border-grey">
          <DialogTitle className="border-0 text-[1.25rem] font-medium text-brand-primary-danger">
            {t('deleteDialog.title', { defaultValue: 'Delete Dashboard' })}
          </DialogTitle>
          <DialogClose className="flex cursor-pointer items-start justify-center">
            <X className="h-6 w-6" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogHeader>

        <div className="space-y-4 border-b border-neutral-border-grey py-6">
          <p className="text-sm text-neutral-rich-black">
            {t('deleteDialog.message', {
              defaultValue:
                'Are you sure you want to delete this dashboard? This action will permanently delete the dashboard and related data. This action cannot be undone.',
              dashboardName: displayName ?? '',
            })}
          </p>
        </div>

        <div className="flex w-full flex-row justify-between pt-6">
          <Button
            onClick={handleDelete}
            disabled={isDeleting}
            className="h-[2.5rem] w-[5rem] cursor-pointer bg-brand-primary-danger text-neutral-white hover:bg-brand-primary-danger/70 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting
              ? t('deleteDialog.deleting', { defaultValue: 'Deleting...' })
              : t('deleteDialog.confirm', { defaultValue: 'Delete' })}
          </Button>
          <Button
            onClick={() => onOpenChange(false)}
            type="button"
            disabled={isDeleting}
            className="h-[2.5rem] w-[5rem] cursor-pointer bg-brand-primary text-neutral-white hover:bg-brand-primary/70 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {t('deleteDialog.cancel', { defaultValue: 'Cancel' })}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

