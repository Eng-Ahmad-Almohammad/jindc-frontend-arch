'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Eye } from 'lucide-react';
import { useKPIs } from '@/lib/hooks/useKPIs';
import DashboardsSection from '@/components/DashboardsSection';
import HeaderComponent from '@/components/headers';
import { useRouter } from 'next/navigation';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@jindc/ui/components/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@jindc/ui/components/table';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@jindc/ui/components/accordion';
import KpiCard from '@/components/KpiCard';
import EmblaCards from '@jindc/ui/components/slider';

import { useSection } from '@/lib/hooks/useSections';
import { useTopic } from '@/lib/hooks/useTopics';
import { Skeleton } from '@jindc/ui/components/skeleton';
import DatasetDataDialog from '@/components/DatasetDataDialog';
import MetadataDialog from '@/components/MetadataDialog';
import ApiDialog from '@/components/ApiDialog';
import { usePublishedDashboard } from '@/lib/hooks/use-dashboards';
import DashboardViewer from '@/components/DashboardViewer';

// KPI Icons
const DEFAULT_KPI_ICONS = [
  'chart-line',
  'trending-up',
  'bar-chart',
  'pie-chart',
  'activity',
  'target',
  'gauge',
  'arrow-up-right',
  'arrow-down-right',
  'dollar-sign',
  'users',
  'building',
];

// Helper function to get an icon for a KPI based on its ID
const getKpiIcon = (kpiId: string): string => {
  // Use the KPI ID to deterministically select an icon
  const hash = kpiId
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const iconIndex = hash % DEFAULT_KPI_ICONS.length;
  return DEFAULT_KPI_ICONS[iconIndex] || 'chart-line'; // Fallback to first icon
};

export default function SectionPage() {
  const params = useParams();
  const topicId = params.id as string;
  const sectionId = params.sectionId as string;
  const { i18n, t } = useTranslation('sections');
  const language = i18n.language as 'en' | 'ar';

  const [openDatasetDialog, setOpenDatasetDialog] = useState<string | null>(
    null
  );
  const [selectedDashboardId, setSelectedDashboardId] = useState<string | null>(
    null
  );
  const router = useRouter();
  const { data: section, isLoading } = useSection(
    topicId || null,
    sectionId || null
  );
  console.log(section);
  const { data: sectionKpis, isLoading: isLoadingSectionKPIs } = useKPIs(
    'section',
    sectionId
  );
  const { data: topic } = useTopic(topicId);
  const topicName = i18n.language === 'ar' ? topic?.name_ar : topic?.name_en;
  const name = i18n.language === 'ar' ? section?.name_ar : section?.name_en;
  const description =
    i18n.language === 'ar' ? section?.description_ar : section?.description_en;
  const datasetsTableHeader = [
    t('tableName'),
    t('metadata'),
    t('dataInformation'),
    t('viewTable'),
    t('view'),
  ];
  const dashboardsTableHeader = [t('dashboardName'), t('view')];
  const pageslist = [
    { name: t('homepage'), href: '/' },
    { name: t('mainTopics'), href: '/topics' },
    { name: topicName, href: `/topics/${topicId}` },
  ];
  const parseNumericValue = (
    value: string | null | undefined
  ): number | null => {
    if (!value) return null;
    // Remove all non-numeric characters except decimal point and minus sign
    const cleaned = value.toString().replace(/[^\d.-]/g, '');
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? null : parsed;
  };

  const kpiCards = useMemo(() => {
    if (!sectionKpis || sectionKpis.length === 0) return [];

    return sectionKpis.map((kpi) => {
      const label = language === 'ar' ? kpi.name_ar : kpi.name_en;
      const value = (kpi.value || kpi.last_value || 'N/A') as string;
      const lastValue = kpi.last_value;
      // const description =
      //   language === 'ar' ? kpi.description_ar || '' : kpi.description_en || '';
      // Use icon from API, fallback to deterministic icon if not provided
      const icon = kpi.icon || getKpiIcon(kpi.id);

      // Determine trend based on has_arrow and value comparison
      let trend: 'up' | 'down' | null = null;
      if (kpi.has_arrow && kpi.value && kpi.last_value) {
        const currentValue = parseNumericValue(kpi.value);
        const lastValue = parseNumericValue(kpi.last_value);

        if (currentValue !== null && lastValue !== null) {
          const difference = currentValue - lastValue;
          trend = difference > 0 ? 'up' : difference < 0 ? 'down' : null;
        }
      }

      return (
        <KpiCard
          key={kpi.id}
          selectedIcon={icon}
          label={label}
          value={value}
          description={lastValue || ''}
          trend={trend}
        />
      );
    });
  }, [sectionKpis, language]);
  // When a dashboard is opened, scroll to top
  useEffect(() => {
    if (selectedDashboardId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedDashboardId]);

  // If a dashboard is selected, keep the header and replace body with the viewer/loading
  if (selectedDashboardId) {
    return (
      <div>
        <HeaderComponent
          title={name || ''}
          pageslist={pageslist}
          currentPage={name || ''}
        />

        <DashboardViewer
          dashboardId={selectedDashboardId}
          onBack={() => setSelectedDashboardId(null)}
        />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}

      <HeaderComponent
        title={name || ''}
        pageslist={pageslist}
        currentPage={name || ''}
      />

      <div className="p-6 mx-6 py-8">
        <div className="flex flex-col  gap-2 py-10 ">
          <div className="flex flex-col gap-2 pt-10">
            <div className="flex items-center gap-2 h-6">
              <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />
              <span className="text-3xl  font-bold text-brand-steel-blue dark:text-neutral-white">
                {t('mainKpis')}
              </span>
            </div>
            <div className="flex gap-4 ">
              {isLoadingSectionKPIs ? (
                <div className="flex gap-4 w-full overflow-x-auto">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <Skeleton key={index} className="h-32 w-48 flex-shrink-0" />
                  ))}
                </div>
              ) : (
                <EmblaCards data={kpiCards} />
              )}
            </div>
          </div>
          <div className="flex flex-col gap-8 w-full p-10">
            <div className="flex items-center gap-2 h-6">
              <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />
              <span className="text-3xl  font-bold text-brand-steel-blue dark:text-neutral-white">
                {t('overview')}
              </span>
            </div>
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/5" />
              </div>
            ) : (
              <p className="text-brand-steel-blue/80 dark:text-neutral-white leading-7 font-arabic">
                {description}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-8 w-full p-10">
            <div className="flex items-center gap-2 h-6">
              <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />
              <span className="text-3xl  font-bold text-brand-steel-blue dark:text-neutral-white">
                {t('statisticalProducts')}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {isLoading ? (
                <div className="w-full space-y-4">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div
                      key={index}
                      className="border-2 border-neutral-aqua20 rounded-4xl p-4"
                    >
                      <Skeleton className="h-8 w-3/4 mb-4" />
                      <div className="space-y-2">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : !section?.children_hierarchy ||
                section.children_hierarchy.length === 0 ? (
                <div className="w-full p-8 text-center text-gray-500 dark:text-neutral-white">
                  <p className="text-lg">
                    {i18n.language === 'ar'
                      ? 'لا توجد بيانات متاحة'
                      : 'No data available'}
                  </p>
                </div>
              ) : (
                <Accordion
                  type="multiple"
                  className="w-full"
                  defaultValue={['item-1']}
                >
                  {section?.children_hierarchy?.map((product) => (
                    <AccordionItem
                      key={product.id}
                      value={
                        i18n.language === 'ar'
                          ? product.name_ar
                          : product.name_en
                      }
                      className="shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:bg-gradient-dark dark:border-border-primary dark:border-2 dark:shadow-drop-shadow border-2 border-neutral-aqua20 my-4 px-4 py-2 rounded-4xl"
                    >
                      <AccordionTrigger className=" text-brand-steel-blue/80 dark:text-neutral-white font-medium text-lg flex justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-[0.10em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />
                          {i18n.language === 'ar'
                            ? product.name_ar
                            : product.name_en}{' '}
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="flex flex-col gap-4 text-balance">
                        <Tabs
                          dir={language === 'ar' ? 'rtl' : 'ltr'}
                          defaultValue="datasets"
                        >
                          <TabsList>
                            <TabsTrigger value="datasets">
                              {t('datasets')}
                            </TabsTrigger>
                            <TabsTrigger value="dashboards">
                              {t('dashboards')}
                            </TabsTrigger>
                          </TabsList>
                          <TabsContent value="datasets">
                            <Table className="rounded-t-4xl">
                              <TableHeader className="h-[55px]">
                                <TableRow className="bg-brand-steel-blue p-4 divide-x divide-gray-200">
                                  {datasetsTableHeader.map((header) => (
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
                                {!product?.datasets ||
                                product.datasets.length === 0 ? (
                                  <TableRow>
                                    <TableCell
                                      colSpan={datasetsTableHeader.length}
                                      className="text-center py-8 text-gray-500 dark:text-neutral-white"
                                    >
                                      {i18n.language === 'ar'
                                        ? 'لا توجد جداول متاحة'
                                        : 'No datasets available'}
                                    </TableCell>
                                  </TableRow>
                                ) : (
                                  product?.datasets?.map((dataset) => (
                                    <TableRow
                                      key={dataset.id}
                                      className="bg-neutral-white dark:bg-background hover:bg-neutral-aqua20 dark:hover:bg-border-primary30 divide-x divide-gray-200 dark:divide-border-primary30"
                                    >
                                      <TableCell className="text-center break-words w-[20%] text-brand-steel-blue/80 dark:text-neutral-white">
                                        <p key={dataset.id}>
                                          {i18n.language === 'ar'
                                            ? dataset.name_ar
                                            : dataset.name_en}
                                        </p>
                                      </TableCell>
                                      <TableCell className="text-center w-[20%]">
                                        <MetadataDialog
                                          datasetName={dataset.name_en}
                                          datasetNameAr={dataset.name_ar}
                                          language={language}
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
                                          href={`/topics/${topicId}/${sectionId}/${dataset.id}`}
                                          className="text-brand-steel-blue/80 dark:text-neutral-white hover:text-brand-blue  underline cursor-pointer"
                                        >
                                          {t('viewDetails')}
                                        </a>
                                      </TableCell>
                                      <TableCell className="text-center w-[20%]">
                                        <button
                                          onClick={() =>
                                            setOpenDatasetDialog(dataset.id)
                                          }
                                          className="mx-auto flex items-center justify-center hover:opacity-70 transition-opacity"
                                          aria-label={t('viewData', {
                                            defaultValue: 'View Data',
                                          })}
                                        >
                                          <Eye className="w-5 h-5 text-brand-steel-blue/80 dark:text-neutral-white" />
                                        </button>
                                        {openDatasetDialog === dataset.id && (
                                          <DatasetDataDialog
                                            datasetId={dataset.id}
                                            datasetName={
                                              language === 'ar'
                                                ? dataset.name_ar
                                                : dataset.name_en
                                            }
                                            viewDetailsPath={`/${params.locale}/topics/${topicId}/${sectionId}/${dataset.id}`}
                                            language={language}
                                            open={
                                              openDatasetDialog === dataset.id
                                            }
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
                                          datasetId={dataset.id}
                                          datasetName={dataset.name_en}
                                          datasetNameAr={dataset.name_ar}
                                          selectedColumns={
                                            (
                                              dataset as {
                                                selected_columns?: string[];
                                              }
                                            ).selected_columns
                                          }
                                          language={language}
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
                          </TabsContent>
                          <TabsContent value="dashboards">
                            <Table className="rounded-t-4xl">
                              <TableHeader className="h-[55px]">
                                <TableRow className="bg-brand-steel-blue p-4 divide-x divide-gray-200">
                                  {dashboardsTableHeader.map((header) => (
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
                                {!product?.dashboards ||
                                product.dashboards.length === 0 ? (
                                  <TableRow>
                                    <TableCell
                                      colSpan={dashboardsTableHeader.length}
                                      className="text-center py-8 text-gray-500 dark:text-neutral-white"
                                    >
                                      {i18n.language === 'ar'
                                        ? 'لا توجد لوحات معلومات متاحة'
                                        : 'No dashboards available'}
                                    </TableCell>
                                  </TableRow>
                                ) : (
                                  product?.dashboards?.map((dashboard) => (
                                    <TableRow key={dashboard.id}>
                                      <TableCell className="text-center">
                                        {i18n.language === 'ar'
                                          ? dashboard.name_ar
                                          : dashboard.name_en}
                                      </TableCell>
                                      <TableCell className="text-center">
                                        <button
                                          onClick={() =>
                                            router.push(
                                              `/topics/${topicId}/${sectionId}/dashboards/${dashboard.id}`
                                            )
                                          }
                                          className="mx-auto flex items-center justify-center hover:opacity-70 transition-opacity"
                                          aria-label={t('view', {
                                            defaultValue: 'View',
                                          })}
                                        >
                                          <Eye className="w-5 h-5 text-brand-steel-blue/80 dark:text-neutral-white" />
                                        </button>
                                      </TableCell>
                                    </TableRow>
                                  ))
                                )}
                              </TableBody>
                            </Table>
                          </TabsContent>
                        </Tabs>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )}
            </div>
          </div>
          {/* Dashboards Section */}
          <div
            className="flex flex-col gap-8 w-full p-10"
            id="national-statistics"
          >
            <div className="flex items-center gap-2 h-6">
              <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua rounded-2xl h-full" />
              <span className="text-3xl font-bold ">{t('dashboards')}</span>
            </div>
            <DashboardsSection
              place="section"
              entityId={sectionId}
              height="600px"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
