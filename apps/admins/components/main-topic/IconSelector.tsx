'use client';

import { useState } from 'react';
import * as LucideIcons from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogClose,
  DialogTitle,
} from '@jindc/ui/components/dialog';
import { Button } from '@jindc/ui/components/button';
import { Field, FieldLabel } from '@jindc/ui/components/field';
import { CheckCircle2, X } from 'lucide-react';
import { cn } from '@jindc/ui/lib/utils';
import IconPicker from '@/components/IconPicker';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@jindc/ui/components/tooltip';
import { truncateString } from '@/lib/utils/string-utils';

function toComponentName(iconKey: string): string {
  return iconKey
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

interface IconSelectorProps {
  label: string;
  selectedIcon: string | null;
  onIconChange: (iconName: string | null) => void;
  disabled?: boolean;
  isRequired?: boolean;
  error?: string;
}

const ICON_NAME_MAX_LENGTH = 30;

export default function IconSelector({
  label,
  selectedIcon,
  onIconChange,
  disabled = false,
  isRequired = false,
  error,
}: IconSelectorProps) {
  const { t } = useTranslation('common');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleIconSelect = (iconName: string) => {
    onIconChange(iconName);
    setIsDialogOpen(false);
  };

  const handleRemove = () => {
    onIconChange(null);
  };

  const iconComponentName = selectedIcon ? toComponentName(selectedIcon) : null;
  const SelectedIcon =
    iconComponentName && iconComponentName in LucideIcons
      ? (LucideIcons[
          iconComponentName as keyof typeof LucideIcons
        ] as React.ComponentType<{ className?: string }>)
      : null;

  return (
    <Field className="h-full">
      <FieldLabel>
        {label} {isRequired && <span className="text-red-500">*</span>}
      </FieldLabel>
      <div className="flex flex-col gap-2 w-full h-full min-h-[192px]">
        {/* Icon Display/Selector */}
        <div
          className={cn(
            'flex h-full px-6 py-6 rounded-md border-2 border-dashed',
            selectedIcon
              ? 'flex-col items-center justify-center gap-3 border-brand-primary bg-blue-100'
              : 'flex-col justify-between items-center border-neutral-silver-gray bg-neutral-white',
            error ? 'border-red-500 bg-red-50' : ''
          )}
        >
          {selectedIcon ? (
            // Icon selected state: show icon and remove button
            <>
              <div className="flex flex-col items-center justify-center gap-3 w-full">
                {SelectedIcon && (
                  <SelectedIcon className="w-16 h-16 text-brand-primary flex-shrink-0" />
                )}
                <div className="flex items-center gap-2 max-w-[12rem]">
                  <CheckCircle2 className="w-5 h-5 text-brand-primary flex-shrink-0" />
                  {selectedIcon.length > ICON_NAME_MAX_LENGTH ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="font-medium text-brand-primary text-center text-sm truncate">
                          {truncateString(selectedIcon, ICON_NAME_MAX_LENGTH)}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>{selectedIcon}</TooltipContent>
                    </Tooltip>
                  ) : (
                    <span className="font-medium text-brand-primary text-center text-sm truncate">
                      {selectedIcon}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => setIsDialogOpen(true)}
                  disabled={disabled}
                  size="icon"
                  className="flex-1 bg-brand-primary hover:bg-brand-primary/70 text-neutral-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <LucideIcons.SquarePen className="w-5 h-5" />
                </Button>
                <Button
                  onClick={handleRemove}
                  disabled={disabled}
                  size="icon"
                  className="flex-1 bg-brand-primary-danger hover:bg-brand-primary-danger/70 text-neutral-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <LucideIcons.Trash2 className="w-5 h-5" />
                </Button>
              </div>
            </>
          ) : (
            // No icon selected: show placeholder and select button
            <>
              <div className="flex flex-col items-center gap-2">
                <div className="w-16 h-16 rounded-md border-2 border-dashed border-neutral-silver-gray flex items-center justify-center">
                  <span className="text-neutral-silver-gray text-2xl">?</span>
                </div>
                <p className="font-medium text-center text-neutral-rich-black">
                  {t('noIconSelected', { defaultValue: 'No icon selected' })}
                </p>
              </div>
              <Button
                type="button"
                onClick={() => setIsDialogOpen(true)}
                disabled={disabled}
                className="mt-2 px-4 bg-brand-primary rounded-md py-2 text-white text-sm cursor-pointer hover:bg-brand-primary/70 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('selectIcon', { defaultValue: 'Select Icon' })}
              </Button>
            </>
          )}
        </div>

        {/* Error Messages */}
        {error && (
          <span className="text-xs text-red-500 mt-1 flex items-center gap-1">
            {error}
          </span>
        )}

        {/* Icon Picker Dialog */}
        <Dialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          modal={false}
        >
          <DialogContent
            showCloseButton={false}
            className="w-[95vw] max-w-[95vw] sm:max-w-[600px] md:max-w-[700px] lg:max-w-[1200px] max-h-[85vh] sm:max-h-[80vh] md:max-h-[75vh] lg:max-h-[70vh] flex flex-col !fixed !top-[50vh] !left-[50vw] -translate-x-1/2 -translate-y-1/2"
            onInteractOutside={(e) => e.preventDefault()}
          >
            {/* Dialog Header */}
            <DialogHeader className="flex flex-row h-[2rem] justify-between border-b border-neutral-border-grey">
              <DialogTitle className="text-[1.25rem] text-neutral-rich-black border-0 font-medium">
                {t('selectIcon', { defaultValue: 'Select Icon' })}
              </DialogTitle>
              <DialogClose className="flex items-start justify-center cursor-pointer">
                <X className="w-5 h-5 text-neutral-rich-black" />
              </DialogClose>
            </DialogHeader>

            {/* Dialog Content */}
            <div className="py-2 flex-1 overflow-y-auto min-h-0">
              <IconPicker
                onSelect={handleIconSelect}
                defaultSelected={selectedIcon || undefined}
              />
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </Field>
  );
}
