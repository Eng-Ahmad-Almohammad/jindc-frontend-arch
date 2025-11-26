'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from '@jindc/ui/components/dialog';
import { Button } from '@jindc/ui/components/button';
import { Spinner } from '@jindc/ui/components/spinner';
import {
  Field,
  FieldLabel,
  FieldContent,
  FieldError,
} from '@jindc/ui/components/field';
import { Input } from '@jindc/ui/components/input';
import { Textarea } from '@jindc/ui/components/textarea';

export interface EditDashboardDialogData {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string;
  descriptionEn?: string;
}

interface EditDashboardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dashboard: EditDashboardDialogData | null;
  isSubmitting?: boolean;
  onConfirm: (payload: {
    id: string;
    name_en: string;
    name_ar: string;
    description_en?: string;
    description_ar?: string;
  }) => void;
  errors?: {
    name_en?: string[];
    name_ar?: string[];
    description_en?: string[];
    description_ar?: string[];
  };
}

export default function EditDashboardDialog({
  open,
  onOpenChange,
  dashboard,
  isSubmitting = false,
  onConfirm,
  errors,
}: EditDashboardDialogProps): React.ReactElement {
  const { t, i18n } = useTranslation('dashboards');
  const isArabic = i18n.language === 'ar';

  const [nameEn, setNameEn] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descAr, setDescAr] = useState('');

  // Reset form when dialog opens/closes or dashboard changes
  useEffect(() => {
    if (dashboard && open) {
      setNameEn(dashboard.nameEn || '');
      setNameAr(dashboard.nameAr || '');
      setDescEn(dashboard.descriptionEn || '');
      setDescAr(dashboard.descriptionAr || '');
    } else if (!open) {
      // Reset when dialog closes
      setNameEn('');
      setNameAr('');
      setDescEn('');
      setDescAr('');
    }
  }, [dashboard, open]);

  const handleConfirm = () => {
    if (!dashboard) return;
    if (!nameEn.trim() || !nameAr.trim()) return;

    const payload: {
      id: string;
      name_en: string;
      name_ar: string;
      description_en?: string;
      description_ar?: string;
    } = {
      id: dashboard.id,
      name_en: nameEn.trim(),
      name_ar: nameAr.trim(),
    };

    if (descEn.trim()) {
      payload.description_en = descEn.trim();
    }
    if (descAr.trim()) {
      payload.description_ar = descAr.trim();
    }

    onConfirm(payload);
  };

  const isFormValid = nameEn.trim() && nameAr.trim();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex w-full max-w-[600px] flex-col border-0 p-0 shadow-xl"
      >
        <DialogDescription className="sr-only" />
        <DialogHeader className="flex-row items-center justify-between border-b border-neutral-light-silver px-4 py-3 sm:px-6 sm:py-4">
          <DialogTitle className="border-0 p-0 text-[1.5rem] font-semibold text-brand-primary">
            {t('editDialog.title', { defaultValue: 'Edit Dashboard' })}
          </DialogTitle>
          <DialogClose className="text-neutral-dark-neutral hover:text-brand-primary">
            <X className="h-6 w-6" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogHeader>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6">
          <div className="space-y-4">
            {/* Name English */}
            <Field data-invalid={!!errors?.name_en}>
              <FieldLabel htmlFor="edit-name-en" className="text-brand-primary">
                {t('editDialog.nameEn', { defaultValue: 'Name (English)' })}
                <span className="text-red-500">*</span>
              </FieldLabel>
              <FieldContent>
                <Input
                  id="edit-name-en"
                  type="text"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  placeholder={
                    t('editDialog.nameEnPlaceholder', {
                      defaultValue: 'Enter name in English',
                    }) || 'Enter name in English'
                  }
                  className="bg-neutral-white text-neutral-rich-black"
                  aria-invalid={!!errors?.name_en}
                />
                <FieldError
                  errors={errors?.name_en?.map((msg) => ({ message: msg }))}
                />
              </FieldContent>
            </Field>

            {/* Name Arabic */}
            <Field data-invalid={!!errors?.name_ar}>
              <FieldLabel htmlFor="edit-name-ar" className="text-brand-primary">
                {t('editDialog.nameAr', { defaultValue: 'Name (Arabic)' })}
                <span className="text-red-500">*</span>
              </FieldLabel>
              <FieldContent>
                <Input
                  id="edit-name-ar"
                  type="text"
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  placeholder={
                    t('editDialog.nameArPlaceholder', {
                      defaultValue: 'Enter name in Arabic',
                    }) || 'Enter name in Arabic'
                  }
                  className="bg-neutral-white text-neutral-rich-black"
                  dir="rtl"
                  aria-invalid={!!errors?.name_ar}
                />
                <FieldError
                  errors={errors?.name_ar?.map((msg) => ({ message: msg }))}
                />
              </FieldContent>
            </Field>

            {/* Description English */}
            <Field data-invalid={!!errors?.description_en}>
              <FieldLabel
                htmlFor="edit-desc-en"
                className="text-brand-primary"
              >
                {t('editDialog.descEn', {
                  defaultValue: 'Description (English)',
                })}
              </FieldLabel>
              <FieldContent>
                <Textarea
                  id="edit-desc-en"
                  value={descEn}
                  onChange={(e) => setDescEn(e.target.value)}
                  placeholder={
                    t('editDialog.descEnPlaceholder', {
                      defaultValue: 'Enter description in English',
                    }) || 'Enter description in English'
                  }
                  className="bg-neutral-white text-neutral-rich-black min-h-[100px]"
                  rows={4}
                  aria-invalid={!!errors?.description_en}
                />
                <FieldError
                  errors={errors?.description_en?.map((msg) => ({
                    message: msg,
                  }))}
                />
              </FieldContent>
            </Field>

            {/* Description Arabic */}
            <Field data-invalid={!!errors?.description_ar}>
              <FieldLabel
                htmlFor="edit-desc-ar"
                className="text-brand-primary"
              >
                {t('editDialog.descAr', {
                  defaultValue: 'Description (Arabic)',
                })}
              </FieldLabel>
              <FieldContent>
                <Textarea
                  id="edit-desc-ar"
                  value={descAr}
                  onChange={(e) => setDescAr(e.target.value)}
                  placeholder={
                    t('editDialog.descArPlaceholder', {
                      defaultValue: 'Enter description in Arabic',
                    }) || 'Enter description in Arabic'
                  }
                  className="bg-neutral-white text-neutral-rich-black min-h-[100px]"
                  rows={4}
                  dir="rtl"
                  aria-invalid={!!errors?.description_ar}
                />
                <FieldError
                  errors={errors?.description_ar?.map((msg) => ({
                    message: msg,
                  }))}
                />
              </FieldContent>
            </Field>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-neutral-light-silver bg-neutral-white px-4 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
          <div className="flex gap-3">
            <DialogClose asChild>
              <Button
                variant="outline"
                className="h-[2.5rem] min-w-[5rem] rounded-[8px] border-neutral-light-silver bg-neutral-light-grey text-neutral-dark-neutral"
                disabled={isSubmitting}
              >
                {t('editDialog.cancel', { defaultValue: 'Cancel' })}
              </Button>
            </DialogClose>
            <Button
              onClick={handleConfirm}
              disabled={isSubmitting || !isFormValid}
              className="h-[2.5rem] min-w-[5rem] rounded-[8px] bg-brand-primary text-neutral-white hover:bg-brand-primary/80 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <Spinner className="h-4 w-4" />
              ) : (
                t('editDialog.save', { defaultValue: 'Save' })
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

