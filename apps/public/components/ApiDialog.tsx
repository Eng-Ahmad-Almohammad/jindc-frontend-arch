'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Plus, Copy } from 'lucide-react';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@jindc/ui/components/dialog';
import { Button } from '@jindc/ui/components/button';
import { Checkbox } from '@jindc/ui/components/checkbox';
import { Label } from '@jindc/ui/components/label';
import { Input } from '@jindc/ui/components/input';
import { useCreateDatasetConfiguration } from '@/lib/hooks/useCreateDatasetConfiguration';

interface ApiDialogProps {
  datasetId: string;
  datasetName: string;
  datasetNameAr?: string;
  selectedColumns?: string[];
  language?: 'en' | 'ar';
  trigger: React.ReactNode;
}

export default function ApiDialog({
  datasetId,
  datasetName,
  datasetNameAr,
  selectedColumns = [],
  language = 'en',
  trigger,
}: ApiDialogProps) {
  const { t, i18n } = useTranslation('sections');
  const [apiUrl, setApiUrl] = useState<string | null>(null);
  const [selectedCheckboxes, setSelectedCheckboxes] = useState<Set<string>>(
    new Set()
  );
  const currentLanguage = language || (i18n.language as 'en' | 'ar');
  const displayName =
    currentLanguage === 'ar' && datasetNameAr ? datasetNameAr : datasetName;

  const { mutate: createConfiguration, isPending } =
    useCreateDatasetConfiguration({
      onSuccess: (_, url) => {
        setApiUrl(url);
      },
    });

  const handleCheckboxChange = (column: string, checked: boolean) => {
    setSelectedCheckboxes((prev) => {
      const newSet = new Set(prev);
      if (checked) {
        newSet.add(column);
      } else {
        newSet.delete(column);
      }
      return newSet;
    });
  };

  const handleCreate = () => {
    const selectedColumnsArray = Array.from(selectedCheckboxes);
    if (selectedColumnsArray.length > 0) {
      createConfiguration({
        datasetId,
        columns: selectedColumnsArray,
      });
    }
  };

  const handleCopy = () => {
    if (apiUrl) {
      navigator.clipboard.writeText(apiUrl);
    }
  };

  const hasSelectedColumns = selectedCheckboxes.size > 0;
  const allSelected =
    selectedColumns.length > 0 &&
    selectedCheckboxes.size === selectedColumns.length;

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedCheckboxes(new Set(selectedColumns));
    } else {
      setSelectedCheckboxes(new Set());
    }
  };

  // Reset state when dialog closes
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setApiUrl(null);
      setSelectedCheckboxes(new Set());
    }
  };

  return (
    <Dialog onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="min-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        <DialogHeader className="flex flex-row h-[3rem] justify-between border-b border-neutral-border-grey">
          <DialogTitle className="text-2xl font-bold text-brand-steel-blue">
            {t('createAPI')}
          </DialogTitle>
          <DialogClose className="flex items-start justify-center cursor-pointer">
            <X className="h-6 w-6" />
          </DialogClose>
        </DialogHeader>
        <div className="flex flex-col gap-6 mt-4">
          {/* Specified Table Section */}
          <div className="border-2 border-gray-200 rounded-lg p-4 bg-gray-50 dark:border-border-primary dark:bg-background dark:shadow-drop-shadow">
            <p className="text-sm font-medium text-gray-600 dark:text-neutral-white/50 mb-2">
              {t('specifiedTable')}
            </p>
            <p className="text-base text-brand-steel-blue dark:text-neutral-white font-medium">
              {displayName}
            </p>
          </div>

          {/* Descriptive Data Section */}
          <div className="flex flex-col gap-3">
            <h3 className="text-xl font-bold  ">{t('selectCriteria')}:</h3>
            <DialogDescription className="text-base text-gray-700 flex flex-col gap-8 leading-relaxed">
              <div className="max-h-[40vh] overflow-y-auto">
                {selectedColumns.length > 0 ? (
                  <>
                    {/* Select All Checkbox */}
                    <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-200 dark:border-border-primary">
                      <Checkbox
                        className="w-6 h-6 !data-[state=checked]:border-brand-blue  !data-[state=checked]:bg-brand-blue !data-[state=checked]:text-white"
                        checked={allSelected}
                        onCheckedChange={(checked) =>
                          handleSelectAll(checked === true)
                        }
                      />
                      <Label className="text-brand-steel-blue/80 dark:text-neutral-white/80 text-lg font-bold">
                        {t('selectAll', { defaultValue: 'Select All' })}
                      </Label>
                    </div>
                    {/* Individual Column Checkboxes */}
                    {selectedColumns.map((column) => (
                      <div
                        key={column}
                        className="flex items-center gap-2 mb-2"
                      >
                        <Checkbox
                          className="w-6 h-6 !data-[state=checked]:border-brand-blue dark:text-neutral-aqua !data-[state=checked]:bg-brand-blue !data-[state=checked]:text-white"
                          checked={selectedCheckboxes.has(column)}
                          onCheckedChange={(checked) =>
                            handleCheckboxChange(column, checked === true)
                          }
                        />
                        <Label className="text-brand-steel-blue/80 dark:text-neutral-white/80 text-lg font-medium">
                          {column}
                        </Label>
                      </div>
                    ))}
                  </>
                ) : (
                  <p className="text-gray-500 text-sm">
                    {t('noColumnsAvailable', {
                      defaultValue: 'No columns available',
                    })}
                  </p>
                )}
              </div>
              {apiUrl && (
                <div className="flex relative  flex-col items-start gap-2 mb-2">
                  <Label
                    className={`absolute px-2 top-[-12px] bg-background dark:text-neutral-white text-brand-steel-blue/80 text-lg font-medium ${currentLanguage === 'ar' ? 'right-4' : 'left-4'}`}
                  >
                    {t('apiUrl', { defaultValue: 'API URL' })}
                  </Label>
                  <div className="flex items-center gap-2 w-full">
                    <Input
                      type="text"
                      className="w-full h-14 border-2 border-brand-steel-blue/80 dark:text-neutral-white/50 dark:border-border-primary"
                      value={apiUrl}
                      readOnly
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-14 w-14 border-2 border-brand-steel-blue/80 dark:text-neutral-aqua dark:border-border-primary"
                      onClick={handleCopy}
                      title={t('copy', { defaultValue: 'Copy URL' })}
                    >
                      <Copy className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              )}
            </DialogDescription>
          </div>
        </div>

        {/* Action Buttons */}
        <DialogFooter className="flex-row !justify-between gap-4 mt-6 pt-4 border-t border-gray-200">
          {!apiUrl && (
            <Button
              variant="default"
              className="bg-neutral-aqua hover:bg-neutral-aqua/70 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleCreate}
              disabled={!hasSelectedColumns || isPending}
            >
              <Plus className="w-5 h-5 text-white" />
              {isPending
                ? t('creating', { defaultValue: 'Creating...' })
                : t('new', { defaultValue: 'Create' })}
            </Button>
          )}
          {apiUrl && (
            <Button
              variant="default"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleCopy}
            >
              <Copy className="w-5 h-5 text-white" />
              {t('copy', { defaultValue: 'Copy URL' })}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
