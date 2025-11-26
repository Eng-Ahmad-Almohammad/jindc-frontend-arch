'use client';

import { useEffect, useState, useRef, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import * as echarts from 'echarts';
import { useTranslation } from 'react-i18next';
import { MapPinned } from 'lucide-react';
import SearchInput from '@/components/SearchInput';
import Card from '@/components/Card';
import KpiCard from '@/components/KpiCard';
import EmblaCards from '@jindc/ui/components/slider';
import { GovernorateMap } from '@jindc/ui/components/governorate-map';
import { useGovernorateDetails } from '@/lib/hooks/useGovernorateDetails';
import { useKPIs } from '@/lib/hooks/useKPIs';
import { Skeleton } from '@jindc/ui/components/skeleton';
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
// Population data (same as in map page)
const populationData = {
  'JO-AM': {
    Male: 2643500,
    Female: 2276600,
    Total: 4920100,
    TotalPct: 41.93,
  },
  'JO-BA': { Male: 324400, Female: 279300, Total: 603700, TotalPct: 5.14 },
  'JO-AZ': { Male: 886600, Female: 789100, Total: 1675700, TotalPct: 14.28 },
  'JO-MD': { Male: 122900, Female: 109400, Total: 232300, TotalPct: 1.98 },
  'JO-IR': {
    Male: 1123700,
    Female: 1049500,
    Total: 2173200,
    TotalPct: 18.52,
  },
  'JO-MA': { Male: 151400, Female: 139600, Total: 291000, TotalPct: 2.48 },
  'JO-JA': { Male: 151400, Female: 139600, Total: 291000, TotalPct: 2.48 },
  'JO-AJ': { Male: 111400, Female: 104800, Total: 216200, TotalPct: 1.84 },
  'JO-KA': { Male: 203200, Female: 185500, Total: 388700, TotalPct: 3.31 },
  'JO-AT': { Male: 61900, Female: 56300, Total: 118200, TotalPct: 1.01 },
  'JO-MN': { Male: 133500, Female: 111700, Total: 245200, TotalPct: 2.09 },
  'JO-AQ': { Male: 133500, Female: 111700, Total: 245200, TotalPct: 2.09 },
};

// Fake additional data for charts

// Default icons for KPIs (since API doesn't return icons)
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

export default function GovernorateDetail() {
  const { i18n, t } = useTranslation(['governorate']);
  const language = i18n.language as 'en' | 'ar';

  const generateFakeData = (code: string) => {
    const baseData = populationData[code as keyof typeof populationData];
    if (!baseData) return null;

    return {
      // Age distribution (fake data)
      ageDistribution: [
        {
          age: '0-14',
          male: Math.floor(baseData.Male * 0.25),
          female: Math.floor(baseData.Female * 0.24),
        },
        {
          age: '15-29',
          male: Math.floor(baseData.Male * 0.3),
          female: Math.floor(baseData.Female * 0.32),
        },
        {
          age: '30-44',
          male: Math.floor(baseData.Male * 0.25),
          female: Math.floor(baseData.Female * 0.26),
        },
        {
          age: '45-59',
          male: Math.floor(baseData.Male * 0.15),
          female: Math.floor(baseData.Female * 0.14),
        },
        {
          age: '60+',
          male: Math.floor(baseData.Male * 0.05),
          female: Math.floor(baseData.Female * 0.04),
        },
      ],
      // Economic indicators (fake data)
      economicData: {
        unemploymentRate: Math.random() * 15 + 10, // 10-25%
        averageIncome: Math.floor(Math.random() * 20000 + 15000), // 15k-35k JOD
        employmentSectors: [
          { sector: 'Agriculture', percentage: Math.random() * 20 + 5 },
          { sector: 'Industry', percentage: Math.random() * 25 + 10 },
          { sector: 'Services', percentage: Math.random() * 40 + 30 },
          { sector: 'Government', percentage: Math.random() * 20 + 15 },
          { sector: 'Other', percentage: Math.random() * 10 + 5 },
        ],
      },
      // Education levels (fake data)
      educationLevels: [
        { level: 'No Education', percentage: Math.random() * 10 + 5 },
        { level: 'Primary', percentage: Math.random() * 15 + 10 },
        { level: 'Secondary', percentage: Math.random() * 25 + 20 },
        { level: 'University', percentage: Math.random() * 20 + 15 },
        { level: 'Postgraduate', percentage: Math.random() * 8 + 2 },
      ],
      // Population growth (fake historical data)
      populationGrowth: [
        { year: 2015, population: Math.floor(baseData.Total * 0.85) },
        { year: 2016, population: Math.floor(baseData.Total * 0.87) },
        { year: 2017, population: Math.floor(baseData.Total * 0.89) },
        { year: 2018, population: Math.floor(baseData.Total * 0.91) },
        { year: 2019, population: Math.floor(baseData.Total * 0.93) },
        { year: 2020, population: Math.floor(baseData.Total * 0.95) },
        { year: 2021, population: Math.floor(baseData.Total * 0.97) },
        { year: 2022, population: Math.floor(baseData.Total * 0.99) },
        { year: 2023, population: baseData.Total },
      ],
    };
  };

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
  const params = useParams();
  const code = params.code as string;
  const locale = params.locale as string;

  // Fetch governorate details from API
  const { data: governorateDetailsList, isLoading: isLoadingDetails } =
    useGovernorateDetails(code, {
      enabled: !!code,
    });

  const governorateDetails = governorateDetailsList?.[0];

  // Fetch KPIs for this governorate
  const { data: kpis, isLoading: isLoadingKPIs } = useKPIs(
    'gov',
    governorateDetails?.id,
    {
      enabled: !!code,
    }
  );
  console.log(kpis);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [fakeData, setFakeData] = useState<any>(null);

  // Chart refs
  const genderChartRef = useRef<HTMLDivElement>(null);
  const ageChartRef = useRef<HTMLDivElement>(null);
  const employmentChartRef = useRef<HTMLDivElement>(null);
  const educationChartRef = useRef<HTMLDivElement>(null);
  const growthChartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const population = populationData[code as keyof typeof populationData];
    const additionalData = generateFakeData(code);
    if (population) {
      setData(population);
      setFakeData(additionalData);
    }
  }, [code]);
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
                  className="text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                >
                  {name}
                </Link>
                {index < governorates.length - 1 && (
                  <span className="text-gray-500 mx-1">,</span>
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
  const parseNumericValue = (
    value: string | null | undefined
  ): number | null => {
    if (!value) return null;
    // Remove all non-numeric characters except decimal point and minus sign
    const cleaned = value.toString().replace(/[^\d.-]/g, '');
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? null : parsed;
  };

  // Memoize KPI cards to prevent infinite rerenders
  const kpiCards = useMemo(() => {
    if (!kpis || kpis.length === 0) return [];

    return kpis.map((kpi) => {
      const label = language === 'ar' ? kpi.name_ar : kpi.name_en;
      const value = (kpi.value || kpi.last_value || 'N/A') as string;
      const description =
        language === 'ar' ? kpi.description_ar || '' : kpi.description_en || '';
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
          description={description}
          trend={trend}
        />
      );
    });
  }, [kpis, language]);

  // Create skeleton loaders for KPIs
  const kpiSkeletons = useMemo(
    () =>
      Array.from({ length: 6 }).map((_, index) => (
        <div
          key={`kpi-skeleton-${index}`}
          className="flex flex-col items-center justify-center h-full gap-2 bg-neutral-white/50 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.08)] p-6 w-full max-w-sm mx-auto"
        >
          {/* Icon Skeleton */}
          <Skeleton className="h-11 w-11 rounded-full" />
          {/* Label Skeleton */}
          <Skeleton className="h-5 w-32" />
          {/* Value Skeleton */}
          <Skeleton className="h-10 w-24" />
          {/* Description Skeleton */}
          <Skeleton className="h-4 w-40" />
        </div>
      )),
    []
  );
  // Initialize charts when data is available
  useEffect(() => {
    if (!data || !fakeData) return;

    // Gender Distribution Pie Chart
    if (genderChartRef.current) {
      const genderChart = echarts.init(genderChartRef.current);
      const genderOption = {
        title: {
          text: 'Population by Gender',
          left: 'center',
          textStyle: { fontSize: 16, fontWeight: 'bold' },
        },
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)',
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          top: 'middle',
        },
        series: [
          {
            name: 'Population',
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['60%', '50%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 10,
              borderColor: '#fff',
              borderWidth: 2,
            },
            label: {
              show: false,
              position: 'center',
            },
            emphasis: {
              label: {
                show: true,
                fontSize: '20',
                fontWeight: 'bold',
              },
            },
            labelLine: {
              show: false,
            },
            data: [
              {
                value: data.Male,
                name: 'Male',
                itemStyle: { color: '#3498db' },
              },
              {
                value: data.Female,
                name: 'Female',
                itemStyle: { color: '#e74c3c' },
              },
            ],
          },
        ],
      };
      genderChart.setOption(genderOption);
    }

    // Age Distribution Bar Chart
    if (ageChartRef.current) {
      const ageChart = echarts.init(ageChartRef.current);
      const ageOption = {
        title: {
          text: 'Age Distribution',
          left: 'center',
          textStyle: { fontSize: 16, fontWeight: 'bold' },
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
        },
        legend: {
          data: ['Male', 'Female'],
          top: 'bottom',
        },
        xAxis: {
          type: 'category',
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          data: fakeData.ageDistribution.map((item: any) => item.age),
        },
        yAxis: {
          type: 'value',
          name: 'Population',
        },
        series: [
          {
            name: 'Male',
            type: 'bar',
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            data: fakeData.ageDistribution.map((item: any) => item.male),
            itemStyle: { color: '#3498db' },
          },
          {
            name: 'Female',
            type: 'bar',
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            data: fakeData.ageDistribution.map((item: any) => item.female),
            itemStyle: { color: '#e74c3c' },
          },
        ],
      };
      ageChart.setOption(ageOption);
    }

    // Employment Sectors Doughnut Chart
    if (employmentChartRef.current) {
      const employmentChart = echarts.init(employmentChartRef.current);
      const employmentOption = {
        title: {
          text: 'Employment Sectors',
          left: 'center',
          textStyle: { fontSize: 16, fontWeight: 'bold' },
        },
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c}%',
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          top: 'middle',
        },
        series: [
          {
            name: 'Employment',
            type: 'pie',
            radius: ['30%', '70%'],
            center: ['60%', '50%'],
            data: fakeData.economicData.employmentSectors.map(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (sector: any) => ({
                value: sector.percentage,
                name: sector.sector,
              })
            ),
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)',
              },
            },
          },
        ],
      };
      employmentChart.setOption(employmentOption);
    }

    // Education Levels Horizontal Bar Chart
    if (educationChartRef.current) {
      const educationChart = echarts.init(educationChartRef.current);
      const educationOption = {
        title: {
          text: 'Education Levels',
          left: 'center',
          textStyle: { fontSize: 16, fontWeight: 'bold' },
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
        },
        xAxis: {
          type: 'value',
          name: 'Percentage (%)',
        },
        yAxis: {
          type: 'category',
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          data: fakeData.educationLevels.map((level: any) => level.level),
        },
        series: [
          {
            type: 'bar',
            data: fakeData.educationLevels.map(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (level: any) => level.percentage
            ),
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                { offset: 0, color: '#ffecd2' },
                { offset: 1, color: '#fcb69f' },
              ]),
            },
          },
        ],
      };
      educationChart.setOption(educationOption);
    }

    // Population Growth Line Chart
    if (growthChartRef.current) {
      const growthChart = echarts.init(growthChartRef.current);
      const growthOption = {
        title: {
          text: 'Population Growth Trend (2015-2023)',
          left: 'center',
          textStyle: { fontSize: 16, fontWeight: 'bold' },
        },
        tooltip: {
          trigger: 'axis',
          formatter: 'Year: {b}<br/>Population: {c}',
        },
        xAxis: {
          type: 'category',
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          data: fakeData.populationGrowth.map((year: any) => year.year),
        },
        yAxis: {
          type: 'value',
          name: 'Population',
        },
        series: [
          {
            name: 'Population',
            type: 'line',
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            data: fakeData.populationGrowth.map((year: any) => year.population),
            smooth: true,
            lineStyle: {
              color: '#667eea',
              width: 3,
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(102, 126, 234, 0.3)' },
                { offset: 1, color: 'rgba(102, 126, 234, 0.1)' },
              ]),
            },
            itemStyle: {
              color: '#667eea',
            },
          },
        ],
      };
      growthChart.setOption(growthOption);
    }

    // Cleanup function
    return () => {
      [
        genderChartRef,
        ageChartRef,
        employmentChartRef,
        educationChartRef,
        growthChartRef,
      ].forEach((ref) => {
        if (ref.current) {
          echarts.dispose(ref.current);
        }
      });
    };
  }, [data, fakeData]);

  if (!data || !fakeData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading governorate data...</p>
        </div>
      </div>
    );
  }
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
      <div className="shadow-lg h-[250px] border-b bg-gradient-to-r from-brand-blue to-neutral-aqua rounded-b-xl border-[#DBEAFE]">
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
                  placeholder={t('searchPlaceholder')}
                  showIcon={true}
                  showButton={true}
                  ButtonText={t('search')}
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
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="relative">
                <GovernorateMap
                  governorateCode={code}
                  height="500px"
                  width="100%"
                  showBorders={true}
                  enableHover={true}
                  language={language}
                  isDark={false}
                  className="rounded-b-lg"
                  fillColor="#F8F8F8"
                  borderColor="#000000"
                  fillOpacity={0.8}
                />
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 shadow-lg z-10">
                  <div className="flex items-center text-sm gap-2">
                    {population > 0 && (
                      <span className="text-gray-600">
                        {t('population')}: {formattedPopulation} {t('people')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Key Stats Cards */}
          <div className="grid grid-cols-1 w-[30%]  rounded-lg shadow-lg bg-neutral-white/50 p-6 gap-5 mb-8">
            <div>
              <div className="flex gap-2 items-center">
                <MapPinned className="w-6 h-6 text-neutral-aqua" />
                <span className="text-sm font-bold text-brand-steel-blue">
                  {t('DemographicInformation')}
                </span>
              </div>
            </div>
            {isLoadingDetails
              ? // Skeleton loading state
                Array.from({ length: 5 }).map((_, index) => (
                  <Card key={`skeleton-${index}`}>
                    <div className="flex flex-col gap-2 items-start">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </Card>
                ))
              : dataPopulation.map((item) => (
                  <Card key={item.name}>
                    <div className="flex flex-col gap-2 items-start">
                      <span className="text-sm font-bold text-brand-steel-blue text-bold">
                        {item.name}
                      </span>
                      <div className="text-sm font-light text-brand-steel-blue">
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
            <span className="text-2xl font-medium text-brand-steel">
              {t('mainKpis')}
            </span>
            <div className="flex gap-4 ">
              {isLoadingKPIs ? (
                <EmblaCards data={kpiSkeletons} />
              ) : kpiCards.length > 0 ? (
                <EmblaCards data={kpiCards} />
              ) : null}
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
        {/* Charts Grid */}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Population by Gender - ECharts Pie Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <div
              ref={genderChartRef}
              style={{ height: '400px', width: '100%' }}
            ></div>
          </div>

          {/* Age Distribution - ECharts Bar Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <div
              ref={ageChartRef}
              style={{ height: '400px', width: '100%' }}
            ></div>
          </div>

          {/* Employment Sectors - ECharts Doughnut Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <div
              ref={employmentChartRef}
              style={{ height: '400px', width: '100%' }}
            ></div>
          </div>

          {/* Education Levels - ECharts Horizontal Bar Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <div
              ref={educationChartRef}
              style={{ height: '400px', width: '100%' }}
            ></div>
          </div>

          {/* Population Growth Trend - ECharts Line Chart */}
          <div className="bg-white rounded-lg shadow p-6 lg:col-span-2">
            <div
              ref={growthChartRef}
              style={{ height: '400px', width: '100%' }}
            ></div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Key Insights
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Demographics</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>
                  • Gender ratio: {((data.Male / data.Female) * 100).toFixed(1)}{' '}
                  males per 100 females
                </li>
                <li>
                  • Largest age group:{' '}
                  {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    fakeData.ageDistribution.reduce((max: any, group: any) =>
                      group.male + group.female > max.male + max.female
                        ? group
                        : max
                    ).age
                  }{' '}
                  years
                </li>
                <li>
                  • Population density:{' '}
                  {(data.Total / (Math.random() * 5000 + 1000)).toFixed(0)}{' '}
                  people/km²
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">
                Economic Profile
              </h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>
                  • Dominant sector:{' '}
                  {
                    fakeData.economicData.employmentSectors.reduce(
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      (max: any, sector: any) =>
                        sector.percentage > max.percentage ? sector : max
                    ).sector
                  }
                </li>
                <li>
                  • Education level:{' '}
                  {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    fakeData.educationLevels.reduce((max: any, level: any) =>
                      level.percentage > max.percentage ? level : max
                    ).level
                  }{' '}
                  most common
                </li>
                <li>
                  • Economic growth: {(Math.random() * 4 + 2).toFixed(1)}%
                  annual growth rate
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
