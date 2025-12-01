import {
  Table,
  TableHeader,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@jindc/ui/components/table';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Eye } from 'lucide-react';
import ApiDialog from './ApiDialog';
import DatasetDataDialog from './DatasetDataDialog';
import MetadataDialog from './MetadataDialog';
export default function TableComponent({
  tableHeader,
  tableData,
  tableId,
  topicId,
  sectionId,
  params,
}: {
  tableHeader: string[];
  tableData: any[];
  tableId: string;
  topicId: string;
  sectionId: string;
  params:  string ;
}) {
  const { i18n, t } = useTranslation('sections');
  const locale = i18n.language as 'en' | 'ar';
  const [openDatasetDialog, setOpenDatasetDialog] = useState<string | null>(
    null
  );
  return (
    <Table className="rounded-t-4xl">
      <TableHeader className="h-[55px]">
        <TableRow className="bg-brand-steel-blue p-4 divide-x divide-gray-200">
          {tableHeader.map((header) => (
            <TableHead
              key={header}
              className="text-center w-[20%] text-neutral-white font-medium"
            >
              {header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {!tableData || tableData.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={tableHeader.length}
              className="text-center py-8 text-gray-500 dark:text-neutral-white"
            >
              {i18n.language === 'ar'
                ? 'لا توجد جداول متاحة'
                : 'No datasets available'}
            </TableCell>
          </TableRow>
        ) : (
          tableData?.map((item) => (
            <TableRow
              key={item.id}
              className="bg-neutral-white dark:bg-background hover:bg-neutral-aqua20 dark:hover:bg-border-primary30 divide-x divide-gray-200 dark:divide-border-primary30"
            >
              <TableCell className="text-center break-words w-[20%] text-brand-steel-blue/80 dark:text-neutral-white">
                <p key={item.id}>
                  {i18n.language === 'ar' ? item.name_ar : item.name_en}
                </p>
              </TableCell>
              <TableCell className="text-center w-[20%]">
                <MetadataDialog
                  datasetName={item.name_en}
                  datasetNameAr={item.name_ar}
                  language={locale}
                  trigger={
                    <button
                      type="button"
                      className="text-brand-steel-blue/80 dark:text-neutral-white hover:text-brand-blue underline cursor-pointer bg-transparent border-none p-0"
                    >
                      {t('view')}
                    </button>
                  }
                />
              </TableCell>
              <TableCell className="text-center w-[20%]">
                <a
                  href={`/topics/${topicId}/${sectionId}/${item.id}`}
                  className="text-brand-steel-blue/80 dark:text-neutral-white hover:text-brand-blue  underline cursor-pointer"
                >
                  {t('viewDetails')}
                </a>
              </TableCell>
              <TableCell className="text-center w-[20%]">
                <button
                  onClick={() => setOpenDatasetDialog(item.id)}
                  className="mx-auto flex items-center justify-center hover:opacity-70 transition-opacity"
                  aria-label={t('viewData', {
                    defaultValue: 'View Data',
                  })}
                >
                  <Eye className="w-5 h-5 text-brand-steel-blue/80 dark:text-neutral-white" />
                </button>
                {openDatasetDialog === item.id && (
                  <DatasetDataDialog
                    datasetId={item.id}
                    datasetName={
                      locale === 'ar' ? item.name_ar : item.name_en
                    }
                    viewDetailsPath={`/topics/${topicId}/${sectionId}/${item.id}`}
                    language={locale}
                    open={openDatasetDialog === item.id}
                    onOpenChange={(open) => {
                      if (!open) {
                        setOpenDatasetDialog(null);
                      }
                    }}
                  />
                )}
              </TableCell>
              <TableCell className="text-center w-[20%]">
                <ApiDialog
                  datasetId={item.id}
                  datasetName={item.name_en}
                  datasetNameAr={item.name_ar}
                  selectedColumns={
                    (
                      item as {
                        selected_columns?: string[];
                      }
                    ).selected_columns
                  }
                  language={locale}
                  trigger={
                    <button
                      type="button"
                      className=" hover:text-brand-blue underline cursor-pointer dark:text-neutral-white bg-transparent border-none p-0"
                    >
                      {t('newAPI')}
                    </button>
                  }
                />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
