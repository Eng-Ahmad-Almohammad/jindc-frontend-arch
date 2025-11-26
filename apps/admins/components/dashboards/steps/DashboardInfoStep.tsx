'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Field,
  FieldLabel,
  FieldContent,
  FieldError,
} from '@jindc/ui/components/field';
import { Input } from '@jindc/ui/components/input';
import { Textarea } from '@jindc/ui/components/textarea';

interface DashboardInfoStepProps {
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  onNameEnChange: (value: string) => void;
  onNameArChange: (value: string) => void;
  onDescEnChange: (value: string) => void;
  onDescArChange: (value: string) => void;
  translations?: {
    nameEn?: string;
    nameAr?: string;
    descEn?: string;
    descAr?: string;
    nameEnPlaceholder?: string;
    nameArPlaceholder?: string;
    descEnPlaceholder?: string;
    descArPlaceholder?: string;
  };
  errors?: {
    name_en?: string[];
    name_ar?: string[];
    description_en?: string[];
    description_ar?: string[];
  };
}

export default function DashboardInfoStep({
  nameEn,
  nameAr,
  descEn,
  descAr,
  onNameEnChange,
  onNameArChange,
  onDescEnChange,
  onDescArChange,
  translations = {},
  errors,
}: DashboardInfoStepProps): React.ReactElement {
  const { i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';

  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-4">
        {/* Name English */}
        <Field data-invalid={!!errors?.name_en}>
          <FieldLabel htmlFor="name-en" className="text-brand-primary">
            {translations.nameEn || (isArabic ? 'الاسم بالإنجليزية' : 'Name (English)')}
            <span className="text-red-500">*</span>
          </FieldLabel>
          <FieldContent>
            <Input
              id="name-en"
              type="text"
              value={nameEn}
              onChange={(e) => onNameEnChange(e.target.value)}
              placeholder={
                translations.nameEnPlaceholder ||
                (isArabic ? 'أدخل الاسم بالإنجليزية' : 'Enter name in English')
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
          <FieldLabel htmlFor="name-ar" className="text-brand-primary">
            {translations.nameAr || (isArabic ? 'الاسم بالعربية' : 'Name (Arabic)')}
            <span className="text-red-500">*</span>
          </FieldLabel>
          <FieldContent>
            <Input
              id="name-ar"
              type="text"
              value={nameAr}
              onChange={(e) => onNameArChange(e.target.value)}
              placeholder={
                translations.nameArPlaceholder ||
                (isArabic ? 'أدخل الاسم بالعربية' : 'Enter name in Arabic')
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
          <FieldLabel htmlFor="desc-en" className="text-brand-primary">
            {translations.descEn || (isArabic ? 'الوصف بالإنجليزية' : 'Description (English)')}
          </FieldLabel>
          <FieldContent>
            <Textarea
              id="desc-en"
              value={descEn}
              onChange={(e) => onDescEnChange(e.target.value)}
              placeholder={
                translations.descEnPlaceholder ||
                (isArabic ? 'أدخل الوصف بالإنجليزية' : 'Enter description in English')
              }
              className="bg-neutral-white text-neutral-rich-black min-h-[100px]"
              rows={4}
              aria-invalid={!!errors?.description_en}
            />
            <FieldError
              errors={errors?.description_en?.map((msg) => ({ message: msg }))}
            />
          </FieldContent>
        </Field>

        {/* Description Arabic */}
        <Field data-invalid={!!errors?.description_ar}>
          <FieldLabel htmlFor="desc-ar" className="text-brand-primary">
            {translations.descAr || (isArabic ? 'الوصف بالعربية' : 'Description (Arabic)')}
          </FieldLabel>
          <FieldContent>
            <Textarea
              id="desc-ar"
              value={descAr}
              onChange={(e) => onDescArChange(e.target.value)}
              placeholder={
                translations.descArPlaceholder ||
                (isArabic ? 'أدخل الوصف بالعربية' : 'Enter description in Arabic')
              }
              className="bg-neutral-white text-neutral-rich-black min-h-[100px]"
              rows={4}
              dir="rtl"
              aria-invalid={!!errors?.description_ar}
            />
            <FieldError
              errors={errors?.description_ar?.map((msg) => ({ message: msg }))}
            />
          </FieldContent>
        </Field>
      </div>
    </div>
  );
}

