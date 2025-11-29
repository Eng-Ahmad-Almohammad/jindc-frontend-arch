'use client';

import { useMemo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { useTheme } from 'next-themes';
import { MapPinned } from 'lucide-react';
import SearchInput from '@/components/SearchInput';
import Card from '@/components/Card';
import KpiCard from '@/components/KpiCard';
import EmblaCards from '@jindc/ui/components/slider';
import { GovernorateMap } from '@jindc/ui/components/governorate-map';
import { useGovernorateDetails } from '@/lib/hooks/useGovernorateDetails';
// import { useKPIs } from '@/lib/hooks/useKPIs';
import { Skeleton } from '@jindc/ui/components/skeleton';
import DashboardsSection from '@/components/DashboardsSection';
import type {
  District,
  NearestGovernorate,
  Region,
} from '@/lib/types/governorate';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from '@jindc/ui/components/breadcrumb';

// // Default icons for KPIs (since API doesn't return icons)
// const DEFAULT_KPI_ICONS = [
//   'chart-line',
//   'trending-up',
//   'bar-chart',
//   'pie-chart',
//   'activity',
//   'target',
//   'gauge',
//   'arrow-up-right',
//   'arrow-down-right',
//   'dollar-sign',
//   'users',
//   'building',
// ];

// Helper function to get an icon for a KPI based on its ID
// const getKpiIcon = (kpiId: string): string => {
//   // Use the KPI ID to deterministically select an icon
//   const hash = kpiId
//     .split('')
//     .reduce((acc, char) => acc + char.charCodeAt(0), 0);
//   const iconIndex = hash % DEFAULT_KPI_ICONS.length;
//   return DEFAULT_KPI_ICONS[iconIndex] || 'chart-line'; // Fallback to first icon
// };

export default function GovernorateDetail() {
  const { i18n, t } = useTranslation(['governorate']);
  const language = i18n.language as 'en' | 'ar';
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const params = useParams();
  const code = params.code as string;
  const locale = params.locale as string;
  const kpiCards = [
    <KpiCard
      key={1}
      selectedIcon="trash"
      label={
        language === 'ar'
          ? 'حصة الفرد من النفايات الصلبة المجمعة من قبل البلديات'
          : 'Share of individual from solid waste collected by municipalities'
      }
      value={
        code === 'JO-AM'
          ? 0.8 + (language === 'ar' ? ' كغ/يوم' : ' kg/day')
          : 0.3 + (language === 'ar' ? ' كغ/يوم' : ' kg/day')
      }
      // description={'%' + (code === 'JO-AM' ? 0.8 : 0.3)}
      // trend="down"
    />,

    <KpiCard
      key={2}
      selectedIcon="activity"
      label={
        language === 'ar'
          ? 'معدل النشاط الاقتصادي للشباب (15-24)'
          : 'Youth economic activity rate (15-24)'
      }
      value={code === 'JO-AM' ? 12.8 + '%' : 18.5 + '%'}
      // description={'%' + 12.8}
      // trend="up"
    />,
    <KpiCard
      key={3}
      selectedIcon="chart-no-axes-combined"
      label={
        language === 'ar'
          ? 'معدل البطالة للشباب (15-24)'
          : 'Unemployment rate for youth (15-24)'
      }
      value={code === 'JO-AM' ? 50.6 + '%' : 57.05 + '%'}
      // description={'%' + 50.6}
      // trend="up"
    />,
    <KpiCard
      key={4}
      selectedIcon="briefcase-business"
      label={
        language === 'ar'
          ? 'التوزيع النسبي للمشتغلين ممن أعمارهم 15 سنة فأكثر للذكور'
          : 'Relative distribution of Jordanian workers aged 15 years and over for males'
      }
      value={code === 'JO-AM' ? 79.9 + '%' : 78.8 + '%'}
      // description={'%' + 79.9}
      // trend="up"
    />,
  ];
  // Governorate names mapping
  const governorateNames = {
    'JO-AM': language === 'ar' ? 'عمان' : 'Amman',
    'JO-BA': language === 'ar' ? 'البلقاء' : 'Balqa',
    'JO-AZ': language === 'ar' ? 'الزرقاء' : 'Zarqa',
    'JO-MD': language === 'ar' ? 'مادبا' : 'Madaba',
    'JO-IR': language === 'ar' ? 'إربد' : 'Irbid',
    'JO-MA': language === 'ar' ? 'المفرق' : 'Mafraq',
    'JO-JA': language === 'ar' ? 'جرش' : 'Jerash',
    'JO-AJ': language === 'ar' ? 'عجلون' : 'Ajloun',
    'JO-KA': language === 'ar' ? 'الكرك' : 'Karak',
    'JO-AT': language === 'ar' ? 'الطفيلة' : 'Tafilah',
    'JO-MN': language === 'ar' ? 'معان' : "Ma'an",
    'JO-AQ': language === 'ar' ? 'العقبة' : 'Aqaba',
  };

  // Fetch governorate details from API
  const { data: governorateDetailsList, isLoading: isLoadingDetails } =
    useGovernorateDetails(code, {
      enabled: !!code,
    });

  const governorateDetails = governorateDetailsList?.[0];

  // Fetch KPIs for this governorate
  // const { data: kpis, isLoading: isLoadingKPIs } = useKPIs(
  //   'gov',
  //   governorateDetails?.id,
  //   {
  //     enabled: !!code,
  //   }
  // );

  // Generate dataPopulation from API data - includes all fields from populationData2
  const dataPopulation = useMemo(() => {
    if (!governorateDetails) {
      return [];
    }

    // Helper function to format array, string, or object values - always returns a string
    const formatValue = (
      value:
        | string
        | string[]
        | NearestGovernorate
        | NearestGovernorate[]
        | District[]
        | undefined
        | null
    ): string => {
      if (!value || value === null || value === undefined) return '';

      // Handle arrays
      if (Array.isArray(value)) {
        return value
          .map((item) => {
            // If item is an object with name_en/name_ar, extract the name
            if (
              typeof item === 'object' &&
              item !== null &&
              'name_en' in item &&
              'name_ar' in item
            ) {
              return language === 'ar'
                ? String(item.name_ar || '')
                : String(item.name_en || '');
            }
            // Otherwise, it's a string or primitive
            return String(item);
          })
          .filter((str) => str !== '') // Remove empty strings
          .join(', ');
      }

      // Handle single object
      if (typeof value === 'object' && value !== null) {
        if ('name_en' in value && 'name_ar' in value) {
          return language === 'ar'
            ? String(value.name_ar || '')
            : String(value.name_en || '');
        }
        // If it's an object but doesn't have name_en/name_ar, return empty string
        return '';
      }

      // Handle string or primitive
      return String(value);
    };

    // Helper function to format region object
    const formatRegion = (region: Region | undefined): string => {
      if (!region) return '';
      return language === 'ar' ? region.name_ar : region.name_en;
    };

    // Helper function to format neighboring governorates as links
    const formatNeighboringGovernorates = (
      governorates: NearestGovernorate[] | undefined
    ): React.ReactNode => {
      if (!governorates || governorates.length === 0) return '';

      return (
        <div className="flex flex-wrap gap-2">
          {governorates.map((gov, index) => {
            const name = language === 'ar' ? gov.name_ar : gov.name_en;
            return (
              <span key={gov.id || index}>
                <Link
                  href={`/${locale}/governorate/${gov.code}`}
                  className="text-blue-600 dark:text-neutral-aqua hover:text-blue-800 dark:hover:text-neutral-aqua/80 hover:underline transition-colors"
                >
                  {name}
                </Link>
                {index < governorates.length - 1 && (
                  <span className="text-gray-500 dark:text-neutral-white mx-1">
                    ,
                  </span>
                )}
              </span>
            );
          })}
        </div>
      );
    };

    // Map API data to the expected format - matching the structure of populationData2
    const populationArray = [
      {
        name: t('totalArea'),
        value: governorateDetails.area
          ? `${governorateDetails.area.toLocaleString('en-US')} ${t('km2')}`
          : '',
      },
      {
        name: t('neighboringGovernorates'),
        value: formatNeighboringGovernorates(
          governorateDetails.nearest_governorates
        ),
      },
      {
        name: t('mainBrigades'),
        value: formatValue(governorateDetails.districts),
      },
      {
        name: t('region'),
        value: formatRegion(governorateDetails.region),
      },
    ];

    // Filter out empty values (check for both string and ReactNode)
    return populationArray.filter((item) => {
      if (typeof item.value === 'string') {
        return item.value !== '';
      }
      return item.value !== null && item.value !== undefined;
    });
  }, [governorateDetails, t, language, locale]);

  // Helper function to parse numeric value from string (handles formatted numbers like "11,500,000")
  // const parseNumericValue = (
  //   value: string | null | undefined
  // ): number | null => {
  //   if (!value) return null;
  //   // Remove all non-numeric characters except decimal point and minus sign
  //   const cleaned = value.toString().replace(/[^\d.-]/g, '');
  //   const parsed = parseFloat(cleaned);
  //   return isNaN(parsed) ? null : parsed;
  // };

  // Memoize KPI cards to prevent infinite rerenders
  // const kpiCards = useMemo(() => {
  //   if (!kpis || kpis.length === 0) return [];

  //   return kpis.map((kpi) => {
  //     const label = language === 'ar' ? kpi.name_ar : kpi.name_en;
  //     const value = (kpi.value || kpi.last_value || 'N/A') as string;
  //     const description =
  //       language === 'ar' ? kpi.description_ar || '' : kpi.description_en || '';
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
  //         description={description}
  //         trend={trend}
  //       />
  //     );
  //   });
  // }, [kpis, language]);

  // Create skeleton loaders for KPIs
  // const kpiSkeletons = useMemo(
  //   () =>
  //     Array.from({ length: 6 }).map((_, index) => (
  //       <div
  //         key={`kpi-skeleton-${index}`}
  //         className="flex flex-col items-center justify-center h-full gap-2 bg-neutral-white/50 dark:bg-gradient-dark dark:border-border-primary dark:border-2 dark:shadow-drop-shadow rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.08)] p-6 w-full max-w-sm mx-auto"
  //       >
  //         {/* Icon Skeleton */}
  //         <Skeleton className="h-11 w-11 rounded-full" />
  //         {/* Label Skeleton */}
  //         <Skeleton className="h-5 w-32" />
  //         {/* Value Skeleton */}
  //         <Skeleton className="h-10 w-24" />
  //         {/* Description Skeleton */}
  //         <Skeleton className="h-4 w-40" />
  //       </div>
  //     )),
  //   []
  // );

  const governorateName =
    governorateNames[code as keyof typeof governorateNames] || 'Unknown';

  // Governorate-specific default data: population and density
  const GOVERNORATE_DEFAULTS: Record<
    string,
    { population: number; density: number }
  > = {
    'JO-IR': { population: 2050300, density: 1304 },
    'JO-AJ': { population: 204000, density: 485.7 },
    'JO-JA': { population: 274500, density: 669.5 },
    'JO-MA': { population: 637000, density: 23.99 },
    'JO-BA': { population: 569500, density: 508.5 },
    'JO-AM': { population: 4642000, density: 612.5 },
    'JO-AZ': { population: 1581000, density: 332.1 },
    'JO-MD': { population: 219100, density: 233.1 },
    'JO-KA': { population: 366700, density: 104.9 },
    'JO-AT': { population: 111500, density: 50.48 },
    'JO-MN': { population: 183500, density: 5.589 },
    'JO-AQ': { population: 217900, density: 31.56 },
  };

  // Get population from API data or defaults
  const population =
    governorateDetails?.total_population ??
    GOVERNORATE_DEFAULTS[code]?.population ??
    0;

  // Format population with commas
  const formattedPopulation = population.toLocaleString('en-US');
  return (
    <div>
      {/* Header */}
      <div className="shadow-lg h-[250px] border-b bg-gradient-to-r from-brand-blue to-neutral-aqua dark:bg-none dark:bg-background dark:border-border-primary dark:border-b-2 dark:shadow-drop-shadow rounded-b-xl border-[#DBEAFE]">
        <div className="max-w-7xl h-full  px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col gap-6  pt-7 items-start justify-between">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink className="text-neutral-white" href="/">
                    {t('homepage')}
                  </BreadcrumbLink>
                </BreadcrumbItem>

                <BreadcrumbSeparator className="text-neutral-white" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-neutral-white/70">
                    {governorateName}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <div className="w-1/2 flex flex-col gap-3">
              <h1 className="text-4xl font-bold text-neutral-white">
                {t('governorateData')} {governorateName}
              </h1>
              {/* Search Bar */}

              <div className="relative">
                <SearchInput
                  showIcon={true}
                  showButton={true}
                  ButtonText={t('search')}
                  placeholder={t('searchPlaceholder')}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 mx-6 py-8">
        {/* Governorate Map */}
        <div className="flex gap-4  mx-auto">
          <div className="mb-8 w-[70%]">
            <div className="bg-white dark:bg-gradient-dark dark:border-border-primary dark:border-2 dark:shadow-drop-shadow rounded-lg shadow overflow-hidden">
              <div className="relative">
                <GovernorateMap
                  governorateCode={code}
                  height="500px"
                  width="100%"
                  showBorders={true}
                  enableHover={true}
                  language={language}
                  isDark={isDark}
                  className="rounded-b-lg"
                  fillColor={theme === 'dark' ? '#0077B60D' : '#F8F8F8'}
                  borderColor="#000000"
                  fillOpacity={0.8}
                />
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white/90 dark:bg-background/90 backdrop-blur-sm rounded-lg px-3 py-2 shadow-lg z-10">
                  <div className="flex items-center text-sm gap-2">
                    {population > 0 && (
                      <span className="text-gray-600 dark:text-neutral-white">
                        {t('population')}: {formattedPopulation} {t('people')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Key Stats Cards */}
          <div className="grid grid-cols-1 w-[30%]  rounded-lg shadow-lg bg-neutral-white/50 dark:bg-gradient-dark dark:border-border-primary dark:border-2 dark:shadow-drop-shadow p-6 gap-5 mb-8">
            <div>
              <div className="flex gap-2 items-center">
                <MapPinned className="w-6 h-6 text-neutral-aqua" />
                <span className="text-sm font-bold text-brand-steel-blue dark:text-neutral-white">
                  {t('DemographicInformation')}
                </span>
              </div>
            </div>
            {isLoadingDetails
              ? // Skeleton loading state
                Array.from({ length: 5 }).map((_, index) => (
                  <Card
                    key={`skeleton-${index}`}
                    className="dark:bg-gradient-dark dark:border-border-primary dark:border-2 dark:shadow-drop-shadow"
                  >
                    <div className="flex flex-col gap-2 items-start">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </Card>
                ))
              : dataPopulation.map((item) => (
                  <Card
                    key={item.name}
                    className="dark:bg-gradient-dark dark:border-border-primary dark:border-2 dark:shadow-drop-shadow"
                  >
                    <div className="flex flex-col gap-2 items-start ">
                      <span className="text-sm font-bold text-brand-steel-blue dark:text-neutral-white text-bold">
                        {item.name}
                      </span>
                      <div className="text-sm font-light text-brand-steel-blue dark:text-neutral-white">
                        {typeof item.value === 'string'
                          ? item.value
                          : item.value}
                      </div>
                    </div>
                  </Card>
                ))}
          </div>
        </div>
        <div className="flex flex-col  gap-2 py-10 ">
          <div className="flex flex-col gap-2 pt-10">
            <span className="text-2xl font-medium text-brand-steel dark:text-neutral-white">
              {t('mainKpis')}
            </span>
            <div className="flex gap-4 ">
              <EmblaCards data={kpiCards} />
              {/* {isLoadingKPIs ? (
                <EmblaCards data={kpiSkeletons} />
              ) : kpiCards.length > 0 ? (
                <EmblaCards data={kpiCards} />
              ) : null} */}
            </div>
          </div>
          {/* <div className="flex flex-col gap-2 pt-10 ">
            <span className="text-2xl font-medium text-brand-steel">
              {t('mainSectors')}
            </span>
            <div className="flex gap-4 ">
              <EmblaCards data={subData} />
            </div>
          </div> */}
        </div>

        {/* Dashboards Section */}
        {governorateDetails?.id && (
          <div
            className="flex flex-col gap-2 sm:gap-3 pt-6 sm:pt-8 lg:pt-10"
            id="national-statistics"
          >
            <span className="text-xl sm:text-2xl font-medium text-brand-steel">
              {t('NationalStatistics')} - {governorateName}
            </span>
            <div>
              <DashboardsSection place="gov" entityId={governorateDetails.id} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
