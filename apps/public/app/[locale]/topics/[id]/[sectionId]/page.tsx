'use client';

import { useEffect, useRef, useMemo } from 'react';
import { useParams } from 'next/navigation';
import * as echarts from 'echarts';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useTranslation } from 'react-i18next';
import { Eye, X, Copy } from 'lucide-react';
import SearchInput from '@/components/SearchInput';
import { Checkbox } from '@jindc/ui/components/checkbox';
import { Label } from '@jindc/ui/components/label';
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
// Population data (same as in map page)

// Demo data for charts
const generateDemoData = () => {
  // Sample population data
  const data = {
    Male: 2643500,
    Female: 2276600,
    Total: 4920100,
  };

  // Age distribution data
  const ageDistribution = [
    { age: '0-14', male: 450000, female: 420000 },
    { age: '15-24', male: 380000, female: 360000 },
    { age: '25-34', male: 420000, female: 400000 },
    { age: '35-44', male: 380000, female: 350000 },
    { age: '45-54', male: 320000, female: 300000 },
    { age: '55-64', male: 250000, female: 240000 },
    { age: '65+', male: 180000, female: 200000 },
  ];

  // Employment sectors
  const employmentSectors = [
    { sector: 'Agriculture', percentage: 12.5 },
    { sector: 'Manufacturing', percentage: 18.3 },
    { sector: 'Services', percentage: 35.2 },
    { sector: 'Construction', percentage: 15.8 },
    { sector: 'Education', percentage: 10.5 },
    { sector: 'Healthcare', percentage: 7.7 },
  ];

  // Education levels
  const educationLevels = [
    { level: 'Primary', percentage: 25.3 },
    { level: 'Secondary', percentage: 32.1 },
    { level: 'Bachelor', percentage: 28.5 },
    { level: 'Master', percentage: 10.2 },
    { level: 'PhD', percentage: 3.9 },
  ];

  // Population growth trend (last 10 years)
  const growthTrend = [
    { year: '2015', population: 4200000 },
    { year: '2016', population: 4320000 },
    { year: '2017', population: 4440000 },
    { year: '2018', population: 4560000 },
    { year: '2019', population: 4680000 },
    { year: '2020', population: 4750000 },
    { year: '2021', population: 4800000 },
    { year: '2022', population: 4850000 },
    { year: '2023', population: 4900000 },
    { year: '2024', population: 4920100 },
  ];

  return {
    data,
    ageDistribution,
    employmentSectors,
    educationLevels,
    growthTrend,
  };
};

export default function SectionPage() {
  const params = useParams();
  const topicId = params.id as string;
  const sectionId = params.sectionId as string;
  const { i18n, t } = useTranslation('sections');
  const { data: section, isLoading } = useSection(
    topicId || null,
    sectionId || null
  );
  const { data: topic } = useTopic(topicId);
  const topicName = i18n.language === 'ar' ? topic?.name_ar : topic?.name_en;
  const name = i18n.language === 'ar' ? section?.name_ar : section?.name_en;
  const description =
    i18n.language === 'ar' ? section?.description_ar : section?.description_en;
  console.log('section', section);
  // Chart refs
  const genderChartRef = useRef<HTMLDivElement>(null);
  const ageChartRef = useRef<HTMLDivElement>(null);
  const employmentChartRef = useRef<HTMLDivElement>(null);
  const educationChartRef = useRef<HTMLDivElement>(null);
  const growthChartRef = useRef<HTMLDivElement>(null);

  // Demo data (memoized to prevent unnecessary re-renders)
  const fakeData = useMemo(() => generateDemoData(), []);
  const tableHeader = [
    t('tableName'),
    t('metadata'),
    t('dataInformation'),
    t('viewTable'),
    t('view'),
  ];
  const subTopics = [
    {
      id: 1,
      name: 'الثروة الحيوانيه ',
      overview:
        'تعتبر التجارة الخارجية اللغة الأكثر وضوحاً التي تعبر عن العلاقات الاقتصادية بين الدول المبنية على أساس المصالح المشتركة ولذلك فإن الحكومات تسعى وبشكل دائم إلى استحداث أساليب علمية متطورة ذات قدرة على الرقي نحو مستقبل مشرف ليبقى شاهدا على مدى اهتمام الإنسان بكل ما هو أفضل ليخدم البشرية بالأسلوب الأفضل والمتميز.لقد سعت الحكومة الأردنية جاهدة لتطوير الأساليب المتبعة في المؤسسات والدوائر التابعة لها لتحقيق أعلى المنجزات ومنها دائرة الإحصاءات العامة ودائرة الجمارك العامة المرتبطة ارتباطا وثيقا مع قسم التجارة الخارجية في دائرة الإحصاءات العامة حيث تمت مجموعة من الإجراءات الحكومية التي تخدم هذه العملية وتسهل الإجراءات على العاملين والمواطنين وتفيد في عملية التخطيط ودراسة الجدوى الاقتصادية للمشاريع وذلك من خلال توفير قاعدة من البيانات عن أرقام التجارة الخارجية من مستوردات وصادرات ومعاد تصديره حسب الصنف وحسب البلد وجداول إحصائيه أخرى منها ما يتعلق بالترانزيت والتجارة الخارجية الأردنية لعدة سنوات وغيرها، ضمن قواعد ترميز وتدقيق معينة وذلك لتزويد صانعي القرار والباحثين بقاعدة بيانات شاملة على أعلى درجة من الدقة والوضوح.',
      kpis: [
        <KpiCard
          key="kpi-2"
          selectedIcon={'settings'}
          label={'الزراعة'}
          value={'5215'}
          description={'القيمة السابقة 10.9M السنه 2024'}
          trend={'up'}
        />,
        <KpiCard
          key="kpi-4"
          selectedIcon={'building-2'}
          label={'التجارة'}
          value={'3654'}
          description={'القيمة السابقة 10.9M السنه 2024'}
          trend={'down'}
        />,
        <KpiCard
          key="kpi-5"
          selectedIcon={'box'}
          label={'الاقتصاد'}
          value={'5285'}
          description={'القيمة السابقة 10.9M السنه 2024'}
          trend={'down'}
        />,
        <KpiCard
          key="kpi-6"
          selectedIcon={'box'}
          label={'البطالة'}
          value={'5252'}
          description={'القيمة السابقة 10.9M السنه 2024'}
          trend={'up'}
        />,
        <KpiCard
          key="kpi-6"
          selectedIcon={'box'}
          label={'البطالة'}
          value={'5252'}
          description={'القيمة السابقة 10.9M السنه 2024'}
          trend={'up'}
        />,
        <KpiCard
          key="kpi-6"
          selectedIcon={'box'}
          label={'البطالة'}
          value={'5252'}
          description={'القيمة السابقة 10.9M السنه 2024'}
          trend={'up'}
        />,
        <KpiCard
          key="kpi-6"
          selectedIcon={'box'}
          label={'البطالة'}
          value={'5252'}
          description={'القيمة السابقة 10.9M السنه 2024'}
          trend={'up'}
        />,
      ],
      popularWords: [
        {
          namear: 'اقتصاد',
          nameen: 'Economy',
        },
        {
          namear: 'تجارة',
          nameen: 'Trade',
        },
        {
          namear: 'صادرات',
          nameen: 'Exports',
        },
        {
          namear: 'مستوردات',
          nameen: 'Imports',
        },
        {
          namear: 'معاد تصديره',
          nameen: 'Re-exports',
        },
      ],
      StatisticalProducts: [
        {
          name: 'الجداول الاحصائية ما قبل 2009',
          datasets: [
            {
              name: 'الناتج المحلي  للربع الثاني من عام 2025',
            },
            {
              name: 'الناتج المحلي الإجمالي للربع الاول من عام 2025',
            },
            {
              name: 'نشرة الحسابات القومية السنوية لعام 2023',
            },
          ],
        },
        {
          name: '  التكاليف التسويقية وأسعار البيع في الأسواق المركزية وأسعار باب المزرعة للكميات المباعة حسب الأشهر ',
          datasets: [
            {
              name: 'الناتج المحلي الإجمالي للربع الثاني من عام 2025',
            },
            {
              name: 'الناتج المحلي الإجمالي للربع الاول من عام 2025',
            },
            {
              name: 'نشرة الحسابات القومية السنوية لعام 2023',
            },
          ],
        },
        {
          name: ' النسبة المئوية للكميات الشهرية المباعة الى إجمالي الكمية المباعة حسب منطقة الإنتاج',
          datasets: [
            {
              name: 'الناتج المحلي الإجمالي للربع الثاني من عام 2025',
            },
            {
              name: 'الناتج المحلي الإجمالي للربع الاول من عام 2025',
            },
            {
              name: 'نشرة الحسابات القومية السنوية لعام 2023',
            },
          ],
        },
        {
          name: ' التحليلات الإحصائية للبيانات المجمعة بعد 2009.. ',
          datasets: [
            {
              name: 'الناتج المحلي الإجمالي للربع الثاني من عام 2025',
            },
            {
              name: 'الناتج المحلي الإجمالي للربع الاول من عام 2025',
            },
            {
              name: 'نشرة الحسابات القومية السنوية لعام 2023',
            },
          ],
        },
      ],
    },
    {
      id: 2,
      name: 'الإنتاج الحيواني ',
      kpis: [],
    },
    {
      id: 3,
      name: 'اسعار زراعية - نباتية',
      kpis: [],
    },
    {
      id: 4,
      name: 'الميزانية الغذائية',
      kpis: [],
    },
    {
      id: 5,
      name: 'الاستراتيجية الزراعية',
      kpis: [],
    },
    {
      id: 6,
      name: 'اسعار زراعية - نباتية',
      kpis: [],
    },
  ];
  const passedItem = subTopics.find((item) => item.id === parseInt(sectionId));

  // Initialize charts
  useEffect(() => {
    if (
      !genderChartRef.current ||
      !ageChartRef.current ||
      !employmentChartRef.current ||
      !educationChartRef.current ||
      !growthChartRef.current
    ) {
      return;
    }

    // Gender Pie Chart
    const genderChart = echarts.init(genderChartRef.current);
    genderChart.setOption({
      title: {
        text: 'Population by Gender',
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
        },
      },
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)',
      },
      legend: {
        orient: 'vertical',
        left: 'left',
      },
      series: [
        {
          name: 'Gender',
          type: 'pie',
          radius: '50%',
          data: [
            { value: fakeData.data.Male, name: 'Male' },
            { value: fakeData.data.Female, name: 'Female' },
          ],
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        },
      ],
    });

    // Age Distribution Bar Chart
    const ageChart = echarts.init(ageChartRef.current);
    ageChart.setOption({
      title: {
        text: 'Age Distribution',
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
        },
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      legend: {
        data: ['Male', 'Female'],
        top: 30,
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: fakeData.ageDistribution.map((item) => item.age),
      },
      yAxis: {
        type: 'value',
      },
      series: [
        {
          name: 'Male',
          type: 'bar',
          data: fakeData.ageDistribution.map((item) => item.male),
        },
        {
          name: 'Female',
          type: 'bar',
          data: fakeData.ageDistribution.map((item) => item.female),
        },
      ],
    });

    // Employment Sectors Doughnut Chart
    const employmentChart = echarts.init(employmentChartRef.current);
    employmentChart.setOption({
      title: {
        text: 'Employment Sectors',
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
        },
      },
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c}% ({d}%)',
      },
      legend: {
        orient: 'vertical',
        left: 'left',
      },
      series: [
        {
          name: 'Employment',
          type: 'pie',
          radius: ['40%', '70%'],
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
              fontSize: 20,
              fontWeight: 'bold',
            },
          },
          labelLine: {
            show: false,
          },
          data: fakeData.employmentSectors.map((item) => ({
            value: item.percentage,
            name: item.sector,
          })),
        },
      ],
    });

    // Education Levels Horizontal Bar Chart
    const educationChart = echarts.init(educationChartRef.current);
    educationChart.setOption({
      title: {
        text: 'Education Levels',
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
        },
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'value',
      },
      yAxis: {
        type: 'category',
        data: fakeData.educationLevels.map((item) => item.level),
      },
      series: [
        {
          type: 'bar',
          data: fakeData.educationLevels.map((item) => item.percentage),
          label: {
            show: true,
            position: 'right',
            formatter: '{c}%',
          },
        },
      ],
    });

    // Population Growth Trend Line Chart
    const growthChart = echarts.init(growthChartRef.current);
    growthChart.setOption({
      title: {
        text: 'Population Growth Trend',
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
        },
      },
      tooltip: {
        trigger: 'axis',
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: fakeData.growthTrend.map((item) => item.year),
      },
      yAxis: {
        type: 'value',
      },
      series: [
        {
          name: 'Population',
          type: 'line',
          smooth: true,
          data: fakeData.growthTrend.map((item) => item.population),
          areaStyle: {},
        },
      ],
    });

    // Handle window resize
    const handleResize = () => {
      genderChart.resize();
      ageChart.resize();
      employmentChart.resize();
      educationChart.resize();
      growthChart.resize();
    };

    window.addEventListener('resize', handleResize);

    // Cleanup function
    return () => {
      window.removeEventListener('resize', handleResize);
      genderChart.dispose();
      ageChart.dispose();
      employmentChart.dispose();
      educationChart.dispose();
      growthChart.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="shadow-lg h-[250px] sm:px-6 border-b bg-gradient-to-r from-brand-blue to-neutral-aqua rounded-b-xl border-[#DBEAFE]">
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
              <span className="text-3xl  font-bold text-brand-steel-blue">
                {t('mainKpis')}
              </span>
            </div>
            <div className="flex gap-4 ">
              {isLoading ? (
                <div className="flex gap-4 w-full overflow-x-auto">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <Skeleton key={index} className="h-32 w-48 flex-shrink-0" />
                  ))}
                </div>
              ) : (
                <EmblaCards data={passedItem?.kpis || []} />
              )}
            </div>
          </div>
          <div className="flex flex-col gap-8 w-full p-10">
            <div className="flex items-center gap-2 h-6">
              <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />
              <span className="text-3xl  font-bold text-brand-steel-blue">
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
              <p className="text-brand-steel-blue/80 leading-7 font-arabic">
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
              <span className="text-3xl  font-bold text-brand-steel-blue">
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
                      className="shadow-[0_10px_30px_rgba(0,0,0,0.08)] border-2 border-neutral-aqua20 my-4 px-4 py-2 rounded-4xl"
                    >
                      <AccordionTrigger className=" text-brand-steel-blue/80 font-medium text-lg flex justify-between">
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
                            {product?.datasets?.map((dataset) => (
                              <TableRow
                                key={dataset.id}
                                className="bg-neutral-white hover:bg-neutral-aqua20 divide-x divide-gray-200"
                              >
                                <TableCell className="text-center break-words w-[20%] text-brand-steel-blue/80">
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
                                        className="text-brand-steel-blue/80 hover:text-brand-blue underline cursor-pointer"
                                      >
                                        {t('view')}
                                      </a>
                                    </DialogTrigger>
                                    <DialogContent
                                      showCloseButton={false}
                                      className="min-w-4xl min-h-[90vh] overflow-y-auto"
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
                                        <div className="border-2 border-gray-200 rounded-lg p-4 bg-gray-50">
                                          <p className="text-sm font-medium text-gray-600 mb-2">
                                            {t('specifiedTable')}
                                          </p>
                                          <p className="text-base text-brand-steel-blue font-medium">
                                            {i18n.language === 'ar'
                                              ? dataset.name_ar
                                              : dataset.name_en}
                                          </p>
                                        </div>

                                        {/* Descriptive Data Section */}
                                        <div className="flex flex-col gap-3">
                                          <h3 className="text-xl font-bold text-brand-steel-blue">
                                            {t('metadata')}
                                          </h3>
                                          <DialogDescription className="text-base text-gray-700 leading-relaxed">
                                            <p>
                                              تلعب التجارة الخارجية دوراً مهماً
                                              في العلاقات الاقتصادية بين الدول.
                                              تسعى الحكومة الأردنية إلى تطوير
                                              الأساليب العلمية وتحقيق التقدم في
                                              هذا المجال. تقوم دائرة الإحصاءات
                                              العامة والجمارك بتوفير بيانات
                                              التجارة الخارجية (الواردات،
                                              الصادرات، إعادة التصدير حسب النوع
                                              والبلد) وجداول إحصائية أخرى متعلقة
                                              بالعبور والتجارة الخارجية
                                              الأردنية. يتميز هذا العمل بدقته
                                              ووضوحه لصانعي القرار والباحثين.
                                              تُعَدُّ التجارة الخارجية اللغة
                                              الأكثر وضوحاً التي تعبِّر عن
                                              العلاقات الاقتصادية بين الدول
                                              المبنية على أساس المصالح المشتركة،
                                              ولذلك فإن الحكومات تسعى وبشكل دائم
                                              إلى استحداث أساليب علمية متطورة
                                              ذات قدرة على الرقي نحو مستقبلٍ
                                              مشرف ليبقى شاهداً على مدى اهتمام
                                              الإنسان بكل ما هو أفضل ليخدم
                                              الأسلوب البشرية بالأسلوب الأفضل
                                              والمتميز.لقد سعت الحكومة الأردنية
                                              جاهدة لتطوير الأساليب المتبعة في
                                              المؤسسات والدوائر التابعة لها
                                              لتحقيق أعلى المنجزات، ومنها دائرة
                                              الإحصاءات العامة ودائرة الجمارك
                                              العامة المرتبطة ارتباطاً وثيقاً مع
                                              قسم التجارة الخارجية في دائرة
                                              الإحصاءات العامة، حيث تمت مجموعة
                                              من الإجراءات الحكومية التي تخدم
                                              هذه العملية وتسهل الإجراءات على
                                              العاملين والمواطنين وتفيد في عملية
                                              التخطيط ودراسة الجدوى الاقتصادية
                                              للمشاريع، وذلك من خلال توفير قاعدة
                                              من البيانات عن أرقام التجارة
                                              الخارجية من مستوردات وصادرات ومعاد
                                              تصدير حسب الصنف وحسب البلد وجداول
                                              إحصائية أخرى منها ما يتعلق
                                              بالترانزيت والتجارة الخارجية
                                              الأردنية لعدة سنوات وغيرها، ضمن
                                              قواعد ترميز دقيقة وتدقيق معينة
                                              وذلك لتزويد صانعي القرار والباحثين
                                              بقاعدة بيانات شاملة على أعلى درجة
                                              من الدقة والوضوح.
                                            </p>
                                          </DialogDescription>
                                        </div>
                                      </div>

                                      {/* Action Buttons */}
                                      <DialogFooter className="flex-row !justify-between gap-4 mt-6 pt-4 border-t border-gray-200">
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
                                    href="#"
                                    className="text-brand-steel-blue/80 hover:text-brand-blue underline cursor-pointer"
                                  >
                                    {t('viewDetails')}
                                  </a>
                                </TableCell>
                                <TableCell className="text-center w-[20%]">
                                  <Eye className="w-5 h-5 text-brand-steel-blue/80 mx-auto" />
                                </TableCell>
                                <TableCell className="text-center w-[20%]">
                                  <Dialog>
                                    <DialogTrigger>
                                      <a
                                        href="#"
                                        className="text-brand-steel-blue/80 hover:text-brand-blue underline cursor-pointer"
                                      >
                                        {t('new')}
                                      </a>
                                    </DialogTrigger>
                                    <DialogContent
                                      showCloseButton={false}
                                      className="min-w-4xl  overflow-y-auto"
                                    >
                                      <DialogHeader className="flex flex-row h-[3rem] justify-between border-b border-neutral-border-grey">
                                        <DialogTitle className="text-2xl font-bold text-brand-steel-blue">
                                          {t('displayMetadata')}
                                        </DialogTitle>
                                        <DialogClose className="flex items-start justify-center cursor-pointer">
                                          <X className="h-6 w-6" />
                                        </DialogClose>
                                      </DialogHeader>
                                      <div className="flex flex-col gap-6 mt-4">
                                        {/* Specified Table Section */}
                                        <div className="border-2 border-gray-200 rounded-lg p-4 bg-gray-50">
                                          <p className="text-sm font-medium text-gray-600 mb-2">
                                            {t('specifiedTable')}
                                          </p>
                                          <p className="text-base text-brand-steel-blue font-medium">
                                            {i18n.language === 'ar'
                                              ? dataset.name_ar
                                              : dataset.name_en}
                                          </p>
                                        </div>

                                        {/* Descriptive Data Section */}
                                        <div className="flex flex-col gap-3">
                                          <h3 className="text-xl font-bold text-brand-steel-blue">
                                            {t('selectCriteria')}:
                                          </h3>
                                          <DialogDescription className="text-base text-gray-700 leading-relaxed">
                                            <div className="flex items-center gap-2 mb-2">
                                              <Checkbox className="w-6 h-6 !data-[state=checked]:border-brand-blue !data-[state=checked]:bg-brand-blue !data-[state=checked]:text-white" />
                                              <Label className="text-brand-steel-blue/80 text-lg font-medium">
                                                {t('Male')}
                                              </Label>
                                            </div>
                                            <div className="flex items-center gap-2 mb-2">
                                              <Checkbox className="w-6 h-6 !data-[state=checked]:border-brand-blue !data-[state=checked]:bg-brand-blue !data-[state=checked]:text-white" />
                                              <Label className="text-brand-steel-blue/80 text-lg font-medium">
                                                {t('Female')}
                                              </Label>
                                            </div>
                                            <div className="flex items-center gap-2 mb-2">
                                              <Checkbox className="w-6 h-6 !data-[state=checked]:border-brand-blue !data-[state=checked]:bg-brand-blue !data-[state=checked]:text-white" />
                                              <Label className="text-brand-steel-blue/80 text-lg font-medium">
                                                {t('capital')}
                                              </Label>
                                            </div>
                                          </DialogDescription>
                                        </div>
                                      </div>

                                      {/* Action Buttons */}
                                      <DialogFooter className="flex-row !justify-between gap-4 mt-6 pt-4 border-t border-gray-200">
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
                                      </DialogFooter>
                                    </DialogContent>
                                  </Dialog>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )}
            </div>
          </div>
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
                {/* Education Levels - ECharts Horizontal Bar Chart */}

                <div className="bg-white rounded-lg shadow p-6 lg:col-span-2">
                  <div
                    ref={educationChartRef}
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
                {/* Population Growth Trend - ECharts Line Chart */}

                <div className="bg-white rounded-lg shadow p-6">
                  <div
                    ref={growthChartRef}
                    style={{ height: '400px', width: '100%' }}
                  ></div>
                </div>    
          </div>
        </div>
      </div>
    </div>
  );
}
