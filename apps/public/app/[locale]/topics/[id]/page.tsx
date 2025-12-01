'use client';
import { useParams, useRouter } from 'next/navigation';
import { Download } from 'lucide-react';
import KpiCard from '../../../../components/KpiCard';
import EmblaCards from '@jindc/ui/components/slider';
import { useTranslation } from 'react-i18next';
import Card from '@/components/Card';
import { useContentSubtree } from '@/lib/hooks/useContentTree';
import { Skeleton } from '@jindc/ui/components/skeleton';
// import { useKPIs } from '@/lib/hooks/useKPIs';
// import { useMemo } from 'react';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@jindc/ui/components/breadcrumb';
export default function ViewTopicPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { t, i18n } = useTranslation('mainTopics');
  const language = i18n.language as 'en' | 'ar';

  // const { data: topicKpis, isLoading: isLoadingTopicKPIs } = useKPIs(
  //   'topic',
  //   id
  // );

  const apiURL = process.env.NEXT_PUBLIC_BASE_BACKEND_API;
  const { data: topic, isLoading } = useContentSubtree(id);
  const name = language === 'ar' ? topic?.name_ar : topic?.name_en;
  const description =
    language === 'ar' ? topic?.description_ar : topic?.description_en;
  const background = `${apiURL}${topic?.metadata?.banner}`;
  const sections = topic?.sections;
  // const getKpiIcon = (kpiId: string): string => {
  //   // Use the KPI ID to deterministically select an icon
  //   const DEFAULT_KPI_ICONS = [
  //     'chart-line',
  //     'trending-up',
  //     'bar-chart',
  //     'pie-chart',
  //     'activity',
  //     'target',
  //     'gauge',
  //     'arrow-up-right',
  //     'arrow-down-right',
  //     'dollar-sign',
  //     'users',
  //     'building',
  //   ];
  //   const hash = kpiId
  //     .split('')
  //     .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  //   const iconIndex = hash % DEFAULT_KPI_ICONS.length;
  //   return DEFAULT_KPI_ICONS[iconIndex] || 'chart-line'; // Fallback to first icon
  // };
  // const parseNumericValue = (
  //   value: string | null | undefined
  // ): number | null => {
  //   if (!value) return null;
  //   // Remove all non-numeric characters except decimal point and minus sign
  //   const cleaned = value.toString().replace(/[^\d.-]/g, '');
  //   const parsed = parseFloat(cleaned);
  //   return isNaN(parsed) ? null : parsed;
  // };
  // const kpiCards = useMemo(() => {
  //   if (!topicKpis || topicKpis.length === 0) return [];

  //   return topicKpis.map((kpi) => {
  //     const label = language === 'ar' ? kpi.name_ar : kpi.name_en;
  //     const value = (kpi.value || kpi.last_value || 'N/A') as string;
  //     // const description =
  //     //   language === 'ar' ? kpi.description_ar || '' : kpi.description_en || '';
  //     // Use icon from API, fallback to deterministic icon if not provided
  //     const icon = kpi.icon || getKpiIcon(kpi.id);

  //     // Determine trend based on has_arrow and value comparison
  //     let trend: 'up' | 'down' | null = null;
  //     if (kpi.has_arrow && kpi.value && kpi.last_value) {
  //       const currentValue = parseNumericValue(kpi.value);
  //       const lastValue = parseNumericValue(kpi.last_value);

  //       if (currentValue !== null && lastValue !== null) {
  //         const difference = currentValue - lastValue;
  //         trend = difference > 0 ? 'up' : difference < 0 ? 'down' : null;
  //       }
  //     }

  //     return (
  //       <KpiCard
  //         key={kpi.id}
  //         selectedIcon={icon}
  //         label={label}
  //         value={value}
  //         // description={description}
  //         trend={trend}
  //       />
  //     );
  //   });
  // }, [topicKpis, language]);
  const kpiCards = [
    <KpiCard
      key={1}
      selectedIcon="chart-no-axes-combined"
      label={language === 'ar' ? 'معدل البطالة' : 'Unemployment rate'}
      value={21.3 + '%'}
      description={'%' + 21.4}
      trend="down"
    />,
    <KpiCard
      key={2}
      selectedIcon="hand-coins"
      label={
        language === 'ar'
          ? 'نمو الناتج المحلي الاجمالي بالأسعار الثابتة'
          : 'GDP growth at constant prices'
      }
      value={2.8 + '%'}
      description={'%' + 2.7}
      trend="up"
    />,
    <KpiCard
      key={3}
      selectedIcon="scale"
      label={
        language === 'ar'
          ? 'الميزان التجاري- تراكمي'
          : 'Trade balance- cumulative'
      }
      value={language === 'ar' ? '7.2' + ' م.د' : '7.2' + ' BD'}
      description={language === 'ar' ? '7.0' + ' م.د' : '7.0' + ' BD'}
      trend="up"
    />,
    <KpiCard
      key={3}
      selectedIcon="shopping-cart"
      label={language === 'ar' ? 'معدل التضخم' : 'Inflation rate'}
      value={1.87 + '%'}
      description={'%' + 1.86}
      trend="down"
    />,
  ];
  return (
    <div className="min-h-screen w-[90%] py-15 mx-auto">
      <Breadcrumb className="relative top-[-20px]">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">{t('homepage')}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/topics">{t('mainTopics')}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex flex-col gap-4 w-full rounded-t-xl bg-white dark:bg-gradient-dark dark:border-border-primary dark:border-2 dark:shadow-drop-shadow rounded-2xl">
        {isLoading ? (
          <Skeleton className="w-full h-[349px] rounded-2xl" />
        ) : (
          <div
            className="flex flex-col gap-4 bg-white dark:bg-none dark:bg-background items-start justify-ceter w-full  pt-15 px-15 md:min-h-[349px] rounded-2xl  mx-auto"
            style={{
              backgroundImage: `url(${background})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <span className="text-7xl font-medium text-white drop-shadow-sm w-[90%] bg-gray-500/50 dark:bg-gray-800/70 p-7 rounded-2xl">
              {name}
            </span>
          </div>
        )}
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
            </div>
          ) : (
            <p className="text-brand-steel-blue/80 dark:text-neutral-white leading-7 font-arabic">
              {description}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-8 w-full p-10">
          <div className="flex items-center gap-2 h-6">
            <div className="p-[0.20em]  bg-gradient-to-b from-brand-blue to-neutral-aqua rounded-2xl h-full" />{' '}
            <span className="text-3xl  font-bold text-brand-steel-blue dark:text-neutral-white">
              {t('kpis')}
            </span>
          </div>
          <div className="flex flex-wrap gap-4 w-full">
            <EmblaCards data={kpiCards} />
            {/* {isLoadingTopicKPIs ? (
              <div className="flex gap-4 w-full overflow-x-auto">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-32 w-48 flex-shrink-0" />
                ))}
              </div>
            ) : (
              <EmblaCards data={kpiCards} />
            )} */}
          </div>
        </div>
        <div className="flex flex-col gap-8 w-full p-10">
          <div className="flex items-center gap-2 h-6">
            <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />{' '}
            <span className="text-3xl  font-bold text-brand-steel-blue dark:text-neutral-white">
              {t('subTopics')}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <Card key={index} className="group">
                  <div className="p-10 text-center">
                    <Skeleton className="h-6 w-3/4 mx-auto" />
                  </div>
                </Card>
              ))
            ) : sections && sections.length > 0 ? (
              sections.map((item) => (
                <Card
                  onClick={() => {
                    router.push(`/topics/${id}/${item.id}`);
                  }}
                  className=" group hover:border-neutral-white-aqua dark:bg-gradient-dark dark:border-border-primary dark:border-2 dark:shadow-drop-shadow dark"
                  key={item.id}
                >
                  <div className="  p-10  text-center    transition-all duration-300 cursor-pointer">
                    <span className="text-xl  font-medium   group-hover:underline">
                      {language === 'ar' ? item.name_ar : item.name_en}
                    </span>
                  </div>
                </Card>
              ))
            ) : (
              <div className="col-span-3 flex items-center justify-center py-10">
                <p className="text-xl font-medium text-brand-steel-blue/60 dark:text-neutral-white">
                  {t('noDataAvailable')}
                </p>
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-8 w-full p-10">
          <div className="flex items-center gap-2 h-6 ">
            <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />{' '}
            <span className="text-3xl  font-bold text-brand-steel-blue dark:text-neutral-white">
              {t('qa')}
            </span>
          </div>
          <div className="flex items-center gap-2 px-5 h-6">
            <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />{' '}
            {isLoading ? (
              <Skeleton className="h-6 w-64" />
            ) : (
              topic?.metadata?.quality_standards_file && (
                <a
                  className="flex items-center gap-2 text-lg font-medium text-black dark:text-neutral-white underline cursor-pointer hover:text-brand-blue dark:hover:text-neutral-aqua transition-colors"
                  href={`${apiURL}${topic.metadata.quality_standards_file}`}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="w-5 h-5" />
                  {(() => {
                    const filePath = topic.metadata.quality_standards_file;
                    // Find the position after "api/v1/files/topics/quality" (handles both "quality_standards" and "quality standards")
                    const prefixPattern =
                      /api\/v1\/files\/topics\/quality[\s_]standards\//;
                    const match = filePath.match(prefixPattern);

                    if (match && match.index !== undefined) {
                      // Get the substring after the prefix
                      const prefixEnd = match.index + match[0].length;
                      const afterPrefix = filePath.substring(prefixEnd);
                      // Find the position of "--" followed by UUID pattern (-- followed by alphanumeric)
                      const dashMatch = afterPrefix.match(/^([^--]+)--/);

                      if (dashMatch && dashMatch[1]) {
                        // Extract the folder name between prefix and --
                        return dashMatch[1].trim();
                      }
                    }

                    // Fallback: return the original path or empty string
                    return filePath;
                  })()}
                </a>
              )
            )}
          </div>
        </div>
        {/* <div className="flex flex-col gap-8 w-full p-10">
          <div className="flex items-center  gap-2 h-6">
            <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />{' '}
            <span className="text-3xl font-bold text-brand-steel-blue">
              {t('calendar')} - {passedItem?.name}
            </span>
          </div>
          <div className="relative max-h-[500px] overflow-y-auto overflow-x-hidden pr-2">
            {/* Vertical timeline line connecting all date blocks */}
        {/* {passedItem?.calendar && passedItem.calendar.length > 0 && (
              <div className="absolute right-[50px] top-0 bottom-0 w-0.5 bg-blue-300"></div>
            )}

            <div className="flex flex-col gap-4">
              {passedItem?.calendar?.map((item) => {
                const dateObj = new Date(item.date);
                const day = dateObj.getDate();
                const monthNames = [
                  'يناير',
                  'فبراير',
                  'مارس',
                  'أبريل',
                  'مايو',
                  'يونيو',
                  'يوليو',
                  'أغسطس',
                  'سبتمبر',
                  'أكتوبر',
                  'نوفمبر',
                  'ديسمبر',
                ];
                const month = monthNames[dateObj.getMonth()];
                const year = dateObj.getFullYear();

                return (
                  <div key={item.id} className="relative flex items-center "> */}
        {/* Date block on right with vertical gradient */}
        {/* <div
                      className="flex flex-col items-center justify-center px-3 py-3 rounded-3xl shadow-md min-w-[85px] min-h-[85px]"
                      style={{
                        background:
                          'linear-gradient(90deg, #52c6f9 10%, #91b0f4 90%)',
                      }}
                    >
                      <span className="text-md font-bold text-white  text-center">
                        {day}
                      </span>
                      <span className="text-sm font-light text-white leading-tight text-center">
                        {month}
                      </span>
                      <span className="text-sm font-light text-white leading-tight text-center ">
                        {year}
                      </span>
                    </div> */}
        {/* Connecting circle */}
        {/* <div className="w-5 h-5 border-4 border-blue-300 rounded-full flex-shrink-0 z-10 relative"></div> */}
        {/* Content block on left with horizontal gradient */}
        {/* <div
                      className="flex-1 flex items-center gap-4 p-6 backdrop-blur-[12px] rounded-2xl shadow-md"
                      style={{
                        background:
                          'linear-gradient(90deg, #52c6f9 10%, #91b0f4 90%)',
                      }}
                    >
                      <CalendarRange className="w-8 h-8 text-white flex-shrink-0" />
                      <span className="text-md font-medium text-white  flex-1 text-start">
                        {item.description}
                      </span>
                    </div>
                  </div> */}
        {/* );
              })} */}
        {/* </div> */}
        {/* </div> */}
        {/* </div> */}
      </div>
    </div>
  );
}
