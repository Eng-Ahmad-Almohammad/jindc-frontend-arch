'use client';

import { ChangeEvent } from 'react';

import { Input } from '@jindc/ui/components/input';
import {
  FieldSet,
  Field,
  FieldLabel,
  FieldContent,
  FieldError,
} from '@jindc/ui/components/field';
import { cn } from '@jindc/ui/lib/utils';

import type { AddDatasetDialogTranslations } from '../AddDatasetDialog';

interface MetadataStepProps {
  metadata: {
    nameAr: string;
    nameEn: string;
  };
  errors?: {
    nameAr?: string;
    nameEn?: string;
  };
  onChange: (field: 'nameAr' | 'nameEn', value: string) => void;
  translations: AddDatasetDialogTranslations;
}

export default function MetadataStep({
  metadata,
  errors,
  onChange,
  translations,
}: MetadataStepProps): React.ReactElement {
  const handleChange =
    (field: 'nameAr' | 'nameEn') => (event: ChangeEvent<HTMLInputElement>) => {
      onChange(field, event.target.value);
    };

  return (
    <FieldSet className="flex flex-col gap-6">
      <Field data-invalid={errors?.nameAr ? 'true' : undefined}>
        <FieldLabel htmlFor="dataset-metadata-name-ar">
          {translations.metadataStep?.nameArLabel}
          <span className="text-feedback-error"> *</span>
        </FieldLabel>
        <FieldContent>
          <Input
            id="dataset-metadata-name-ar"
            value={metadata.nameAr}
            onChange={handleChange('nameAr')}
            placeholder={translations.metadataStep?.nameArPlaceholder}
            aria-invalid={Boolean(errors?.nameAr)}
            className={cn(
              'h-12 rounded-[12px] border-neutral-light-silver bg-neutral-white',
              errors?.nameAr &&
                'border-feedback-error focus-visible:border-feedback-error focus-visible:ring-1 focus-visible:ring-feedback-error'
            )}
          />
          {errors?.nameAr ? <FieldError>{errors.nameAr}</FieldError> : null}
        </FieldContent>
      </Field>

      <Field data-invalid={errors?.nameEn ? 'true' : undefined}>
        <FieldLabel htmlFor="dataset-metadata-name-en">
          {translations.metadataStep?.nameEnLabel}
          <span className="text-feedback-error"> *</span>
        </FieldLabel>
        <FieldContent>
          <Input
            id="dataset-metadata-name-en"
            value={metadata.nameEn}
            onChange={handleChange('nameEn')}
            placeholder={translations.metadataStep?.nameEnPlaceholder}
            aria-invalid={Boolean(errors?.nameEn)}
            className={cn(
              'h-12 rounded-[12px] border-neutral-light-silver bg-neutral-white',
              errors?.nameEn &&
                'border-feedback-error focus-visible:border-feedback-error focus-visible:ring-1 focus-visible:ring-feedback-error'
            )}
          />
          {errors?.nameEn ? <FieldError>{errors.nameEn}</FieldError> : null}
        </FieldContent>
      </Field>
    </FieldSet>
  );
}

