'use client';

import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Eye, X, Copy, Plus } from 'lucide-react';
import SearchInput from '@/components/SearchInput';
import { Checkbox } from '@jindc/ui/components/checkbox';
import { Label } from '@jindc/ui/components/label';
import { useKPIs } from '@/lib/hooks/useKPIs';
import { Input } from '@jindc/ui/components/input';
import DashboardsSection from '@/components/DashboardsSection';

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
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from '@jindc/ui/components/breadcrumb';
import { useSection } from '@/lib/hooks/useSections';
import { useTopic } from '@/lib/hooks/useTopics';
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
import { Skeleton } from '@jindc/ui/components/skeleton';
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
  const [isSaved, setIsSaved] = useState(false);
  const { data: section, isLoading } = useSection(
    topicId || null,
    sectionId || null
  );
  const { data: sectionKpis, isLoading: isLoadingSectionKPIs } = useKPIs(
    'section',
    sectionId
  );

  const { data: topic } = useTopic(topicId);
  const topicName = i18n.language === 'ar' ? topic?.name_ar : topic?.name_en;
  const name = i18n.language === 'ar' ? section?.name_ar : section?.name_en;
  const description =
    i18n.language === 'ar' ? section?.description_ar : section?.description_en;
  const tableHeader = [
    t('tableName'),
    t('metadata'),
    t('dataInformation'),
    t('viewTable'),
    t('view'),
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
          // description={description}
          trend={trend}
        />
      );
    });
  }, [sectionKpis, language]);

  return (
    <div>
      {/* Header */}
      <div className="shadow-lg h-[250px] sm:px-6 border-b bg-gradient-to-r from-brand-blue to-neutral-aqua dark:bg-none dark:bg-background dark:border-border-primary dark:border-b-2 dark:shadow-drop-shadow rounded-b-xl border-[#DBEAFE]">
        <div className="max-w-7xl h-full  px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col gap-6  pt-7 items-start justify-between">
            <Breadcrumb className="relative top-[-20px]">
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink className="text-neutral-white" href="/">
                    {t('homepage')}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="text-neutral-white" />
                <BreadcrumbItem>
                  <BreadcrumbLink className="text-neutral-white" href="/topics">
                    {t('mainTopics')}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="text-neutral-white" />
                <BreadcrumbItem>
                  <BreadcrumbLink
                    className="text-neutral-white"
                    href={`/topics/${topicId}`}
                  >
                    {topicName}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="text-neutral-white" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-neutral-white/70">
                    {name}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <div className="w-1/2 flex flex-col gap-3">
              {isLoading ? (
                <>
                  <Skeleton className="h-12 w-3/4 bg-white/20" />
                  <Skeleton className="h-10 w-full bg-white/20" />
                </>
              ) : (
                <>
                  <h1 className="text-4xl font-bold text-neutral-white">
                    {name}
                  </h1>
                  {/* Search Bar */}
                  <div className="relative">
                    <SearchInput
                      placeholder={t('searchPlaceholder')}
                      showIcon={true}
                      showButton={true}
                      ButtonText={t('search')}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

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
          {/* <div className="flex flex-col gap-8 w-full p-10">
            <div className="flex items-center gap-2 h-6">
              <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />
              <span className="text-3xl  font-bold text-brand-steel-blue">
                {t('popularWords')}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {passedItem?.popularWords?.map((word) => (
                <p
                  key={word.namear}
                  className="text-brand-steel-blue/80 p-2 border-2 border-neutral-aqua20 rounded-md bg-neutral-aqua20/10"
                >
                  {word.namear}
                </p>
              ))}
            </div>
          </div> */}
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
                            {!product?.datasets ||
                            product.datasets.length === 0 ? (
                              <TableRow>
                                <TableCell
                                  colSpan={tableHeader.length}
                                  className="text-center py-8 text-gray-500 dark:text-neutral-white"
                                >
                                  {i18n.language === 'ar'
                                    ? 'لا توجد بيانات متاحة'
                                    : 'No data available'}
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
                                    <Dialog>
                                      <DialogTrigger>
                                        <a
                                          href="#"
                                          className="text-brand-steel-blue/80 dark:text-neutral-white hover:text-brand-blue dark:hover:text-neutral-aqua underline cursor-pointer"
                                        >
                                          {t('view')}
                                        </a>
                                      </DialogTrigger>
                                      <DialogContent
                                        showCloseButton={false}
                                        className="min-w-4xl min-h-[90vh] overflow-y-auto dark:bg-background"
                                      >
                                        <DialogHeader className="flex flex-row h-[3rem] justify-between border-b border-neutral-border-grey dark:border-border-primary30">
                                          <DialogTitle className="text-2xl font-bold text-brand-steel-blue dark:text-neutral-white">
                                            {t('displayMetadata')}
                                          </DialogTitle>
                                          <DialogClose className="flex items-start justify-center cursor-pointer">
                                            <X className="h-6 w-6 dark:text-neutral-white" />
                                          </DialogClose>
                                        </DialogHeader>
                                        <div className="flex flex-col gap-6 mt-4">
                                          {/* Specified Table Section */}
                                          <div className="border-2 border-gray-200 dark:border-border-primary30 rounded-lg p-4 bg-gray-50 dark:bg-card">
                                            <p className="text-sm font-medium text-gray-600 dark:text-neutral-white mb-2">
                                              {t('specifiedTable')}
                                            </p>
                                            <p className="text-base text-brand-steel-blue dark:text-neutral-white font-medium">
                                              {i18n.language === 'ar'
                                                ? dataset.name_ar
                                                : dataset.name_en}
                                            </p>
                                          </div>

                                          {/* Descriptive Data Section */}
                                          <div className="flex flex-col gap-3">
                                            <h3 className="text-xl font-bold text-brand-steel-blue dark:text-neutral-white">
                                              {t('metadata')}
                                            </h3>
                                            <DialogDescription className="text-base text-gray-700 dark:text-neutral-white leading-relaxed">
                                              <p>
                                                تلعب التجارة الخارجية دوراً
                                                مهماً في العلاقات الاقتصادية بين
                                                الدول. تسعى الحكومة الأردنية إلى
                                                تطوير الأساليب العلمية وتحقيق
                                                التقدم في هذا المجال. تقوم دائرة
                                                الإحصاءات العامة والجمارك بتوفير
                                                بيانات التجارة الخارجية
                                                (الواردات، الصادرات، إعادة
                                                التصدير حسب النوع والبلد) وجداول
                                                إحصائية أخرى متعلقة بالعبور
                                                والتجارة الخارجية الأردنية.
                                                يتميز هذا العمل بدقته ووضوحه
                                                لصانعي القرار والباحثين. تُعَدُّ
                                                التجارة الخارجية اللغة الأكثر
                                                وضوحاً التي تعبِّر عن العلاقات
                                                الاقتصادية بين الدول المبنية على
                                                أساس المصالح المشتركة، ولذلك فإن
                                                الحكومات تسعى وبشكل دائم إلى
                                                استحداث أساليب علمية متطورة ذات
                                                قدرة على الرقي نحو مستقبلٍ مشرف
                                                ليبقى شاهداً على مدى اهتمام
                                                الإنسان بكل ما هو أفضل ليخدم
                                                الأسلوب البشرية بالأسلوب الأفضل
                                                والمتميز.لقد سعت الحكومة
                                                الأردنية جاهدة لتطوير الأساليب
                                                المتبعة في المؤسسات والدوائر
                                                التابعة لها لتحقيق أعلى
                                                المنجزات، ومنها دائرة الإحصاءات
                                                العامة ودائرة الجمارك العامة
                                                المرتبطة ارتباطاً وثيقاً مع قسم
                                                التجارة الخارجية في دائرة
                                                الإحصاءات العامة، حيث تمت مجموعة
                                                من الإجراءات الحكومية التي تخدم
                                                هذه العملية وتسهل الإجراءات على
                                                العاملين والمواطنين وتفيد في
                                                عملية التخطيط ودراسة الجدوى
                                                الاقتصادية للمشاريع، وذلك من
                                                خلال توفير قاعدة من البيانات عن
                                                أرقام التجارة الخارجية من
                                                مستوردات وصادرات ومعاد تصدير حسب
                                                الصنف وحسب البلد وجداول إحصائية
                                                أخرى منها ما يتعلق بالترانزيت
                                                والتجارة الخارجية الأردنية لعدة
                                                سنوات وغيرها، ضمن قواعد ترميز
                                                دقيقة وتدقيق معينة وذلك لتزويد
                                                صانعي القرار والباحثين بقاعدة
                                                بيانات شاملة على أعلى درجة من
                                                الدقة والوضوح.
                                              </p>
                                            </DialogDescription>
                                          </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <DialogFooter className="flex-row !justify-between gap-4 mt-6 pt-4 border-t border-gray-200 dark:border-border-primary30">
                                          <Button
                                            variant="default"
                                            className="bg-blue-600 hover:bg-blue-700 text-white"
                                            onClick={() => {
                                              // Handle PDF download
                                              console.log('Download PDF');
                                            }}
                                          >
                                            {t('downloadPdf')}
                                          </Button>
                                          <DialogClose asChild>
                                            <Button
                                              variant="destructive"
                                              className="bg-red-600 hover:bg-red-700 text-white"
                                            >
                                              {t('end')}
                                            </Button>
                                          </DialogClose>
                                        </DialogFooter>
                                      </DialogContent>
                                    </Dialog>
                                  </TableCell>
                                  <TableCell className="text-center w-[20%]">
                                    <a
                                      href={`/topics/${topicId}/${sectionId}/${dataset.id}`}
                                      className="text-brand-steel-blue/80 dark:text-neutral-white hover:text-brand-blue dark:hover:text-neutral-aqua underline cursor-pointer"
                                    >
                                      {t('viewDetails')}
                                    </a>
                                  </TableCell>
                                  <TableCell className="text-center w-[20%]">
                                    <Eye className="w-5 h-5 text-brand-steel-blue/80 dark:text-neutral-white mx-auto" />
                                  </TableCell>
                                  <TableCell className="text-center w-[20%]">
                                    <Dialog>
                                      <DialogTrigger>
                                        <a
                                          href="#"
                                          className="text-brand-steel-blue/80 dark:text-neutral-white hover:text-brand-blue dark:hover:text-neutral-aqua underline cursor-pointer"
                                        >
                                          {t('new')}
                                        </a>
                                      </DialogTrigger>
                                      <DialogContent
                                        showCloseButton={false}
                                        className="min-w-4xl  overflow-y-auto dark:bg-background"
                                      >
                                        <DialogHeader className="flex flex-row h-[3rem] justify-between border-b border-neutral-border-grey dark:border-border-primary30">
                                          <DialogTitle className="text-2xl font-bold text-brand-steel-blue dark:text-neutral-white">
                                            {t('createAPI')}
                                          </DialogTitle>
                                          <DialogClose className="flex items-start justify-center cursor-pointer">
                                            <X className="h-6 w-6 dark:text-neutral-white" />
                                          </DialogClose>
                                        </DialogHeader>
                                        <div className="flex flex-col gap-6 mt-4">
                                          {/* Specified Table Section */}
                                          <div className="border-2 border-gray-200 dark:border-border-primary30 rounded-lg p-4 bg-gray-50 dark:bg-card">
                                            <p className="text-sm font-medium text-gray-600 dark:text-neutral-white mb-2">
                                              {t('specifiedTable')}
                                            </p>
                                            <p className="text-base text-brand-steel-blue dark:text-neutral-white font-medium">
                                              {i18n.language === 'ar'
                                                ? dataset.name_ar
                                                : dataset.name_en}
                                            </p>
                                          </div>

                                          {/* Descriptive Data Section */}
                                          <div className="flex flex-col gap-3">
                                            <h3 className="text-xl font-bold text-brand-steel-blue dark:text-neutral-white">
                                              {t('selectCriteria')}:
                                            </h3>
                                            <DialogDescription className="text-base text-gray-700 dark:text-neutral-white flex flex-col gap-8 leading-relaxed">
                                              <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                  <Checkbox className="w-6 h-6 !data-[state=checked]:border-brand-blue !data-[state=checked]:bg-brand-blue !data-[state=checked]:text-white" />
                                                  <Label className="text-brand-steel-blue/80 dark:text-neutral-white text-lg font-medium">
                                                    {t('Male')}
                                                  </Label>
                                                </div>
                                                <div className="flex items-center gap-2 mb-2">
                                                  <Checkbox className="w-6 h-6 !data-[state=checked]:border-brand-blue !data-[state=checked]:bg-brand-blue !data-[state=checked]:text-white" />
                                                  <Label className="text-brand-steel-blue/80 dark:text-neutral-white text-lg font-medium">
                                                    {t('Female')}
                                                  </Label>
                                                </div>
                                                <div className="flex items-center gap-2 mb-2">
                                                  <Checkbox className="w-6 h-6 !data-[state=checked]:border-brand-blue !data-[state=checked]:bg-brand-blue !data-[state=checked]:text-white" />
                                                  <Label className="text-brand-steel-blue/80 dark:text-neutral-white text-lg font-medium">
                                                    {t('capital')}
                                                  </Label>
                                                </div>
                                              </div>
                                              {isSaved && (
                                                <div className="flex relative  flex-col items-start gap-2 mb-2">
                                                  <Label
                                                    className={`absolute px-2 top-[-12px] bg-background dark:bg-background text-brand-steel-blue/80 dark:text-neutral-white text-lg font-medium ${i18n.language === 'ar' ? 'right-4' : 'left-4'}`}
                                                  >
                                                    {t('callCreatedAPI')}
                                                  </Label>
                                                  <Input
                                                    type="text"
                                                    className="w-full h-14 border-2 border-brand-steel-blue/80"
                                                    value={dataset.id}
                                                  />
                                                </div>
                                              )}
                                            </DialogDescription>
                                          </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <DialogFooter className="flex-row !justify-between gap-4 mt-6 pt-4 border-t border-gray-200 dark:border-border-primary30">
                                          {!isSaved && (
                                            <Button
                                              variant="default"
                                              className="bg-neutral-aqua hover:bg-neutral-aqua/70 text-white"
                                              onClick={() => {
                                                setIsSaved(true);
                                              }}
                                            >
                                              <Plus className="w-5 h-5 text-white" />
                                              {t('new')}
                                            </Button>
                                          )}
                                          {isSaved && (
                                            <Button
                                              variant="default"
                                              className="bg-blue-600 hover:bg-blue-700 text-white"
                                              onClick={() => {
                                                navigator.clipboard.writeText(
                                                  dataset.id
                                                );
                                              }}
                                            >
                                              <Copy className="w-5 h-5 text-white" />
                                              {t('copy')}
                                            </Button>
                                          )}
                                        </DialogFooter>
                                      </DialogContent>
                                    </Dialog>
                                  </TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )}
            </div>
          </div>
          {/* Dashboards Section */}
          <div className="flex flex-col gap-8 w-full p-10">
            <div className="flex items-center gap-2 h-6">
              <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua rounded-2xl h-full" />
              <span className="text-3xl font-bold text-brand-steel-blue">
                {t('dashboards')}
              </span>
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
