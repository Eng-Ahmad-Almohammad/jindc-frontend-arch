'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import * as echarts from 'echarts';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useTranslation } from 'react-i18next';
import { MoveRight, ChartBarIcon, ChevronLeft, MapPinned } from 'lucide-react';
import SearchInput from '@/components/SearchInput';
import Card from '@/components/Card';
import MainSectors from '@/components/mainSectors';
import KpiCard from '@/components/KpiCard';
import EmblaCards from '@jindc/ui/components/slider';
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

export default function GovernorateDetail() {
  console.log('GovernorateDetail component rendering');
  const { i18n, t } = useTranslation('governorate');
  const language = i18n.language as 'en' | 'ar';
  const kpis = [
    // <KpiCard
    //   key="kpi-1"
    //   selectedIcon={'chart-line'}
    //   label={'الصناعة'}
    //   value={'1234'}
    //   description={'القيمة السابقة 10.9M السنه 2024'}
    //   trend={'up'}
    // />,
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
  ];
  const subData = [
    <MainSectors
      key="main-sector-1"
      background="https://backend.royanews.tv/storage/images/tags/66bce13e5bbc31723654462.jpg"
      icon={'cloud'}
      name="الطقس"
      description="بيانات ودراسات حول المناخ والظروف الجوية في المملكة"
      id={1}
    />,
    <MainSectors
      key="main-sector-2"
      background="https://cdn.alweb.com/thumbs/planting/article/fit710x532/%D9%83%D9%84-%D9%85%D8%A7-%D8%B9%D9%84%D9%8A%D9%83-%D9%85%D8%B9%D8%B1%D9%81%D8%AA%D9%87-%D8%B9%D9%86-%D8%A7%D9%84%D8%B2%D8%B1%D8%A7%D8%B9%D8%A9-%D9%81%D9%8A-%D8%A7%D9%84%D9%85%D9%86%D8%B2%D9%84-%D9%84%D9%84%D9%85%D8%A8%D8%AA%D8%AF%D8%A6%D9%8A%D9%86.jpg"
      icon={'sprout'}
      name="الزراعه"
      description="بيانات ودراسات حول الزراعة والمحاصيل الغذائية في المملكة"
      id={2}
    />,
    <MainSectors
      key="main-sector-3"
      background="https://thegulfconsultant.com/wp-content/uploads/2023/11/industry-1827884_1280.jpg"
      icon={'network'}
      name="الصناعه"
      description="بيانات ودراسات حول الصناعة والإنتاج في المملكة"
      id={3}
    />,
    <MainSectors
      key="main-sector-4"
      background="https://vid.alarabiya.net/images/2024/12/29/475d758a-dd54-4706-bf21-8d17eacd8007/475d758a-dd54-4706-bf21-8d17eacd8007_16x9_1200x676.jpg?width=555&format=jpg"
      icon={'shopping-cart'}
      name="الاقتصاد"
      description="بيانات ودراسات حول الاقتصاد والمالية في المملكة"
      id={4}
    />,
    <MainSectors
      key="main-sector-5"
      background="sky.jpg"
      icon={'truck'}
      name="النقل"
      description="بيانات ودراسات حول النقل والمواصلات في المملكة"
      id={5}
    />,
    <MainSectors
      key="main-sector-5"
      background="sky.jpg"
      icon={'truck'}
      name="النقل"
      description="بيانات ودراسات حول النقل والمواصلات في المملكة"
      id={5}
    />,
    <MainSectors
      key="main-sector-5"
      background="sky.jpg"
      icon={'truck'}
      name="النقل"
      description="بيانات ودراسات حول النقل والمواصلات في المملكة"
      id={5}
    />,
  ];
  const populationData2 = {
    'JO-AM': [
      { name: t('totalArea'), value: 32.832 },
      {
        name: t('neighboringGovernorates'),
        value: 'الكرك , الطفيلة ,العقبة ',
      },
      { name: t('mainBrigades'), value: 'معان,الحسا,الجفر' },
      { name: 'اقليم', value: 'شمال' },
    ],
    'JO-BA': [
      { name: t('totalArea'), value: 32.832 },
      {
        name: t('neighboringGovernorates'),
        value: 'الكرك , الطفيلة ,العقبة ',
      },
      { name: t('mainBrigades'), value: 'معان,الحسا,الجفر' },
      { name: 'اقليم', value: 'شمال' },
    ],
    'JO-AZ': [
      { name: t('totalArea'), value: 32.832 },
      {
        name: t('neighboringGovernorates'),
        value: 'الكرك , الطفيلة ,العقبة ',
      },
      { name: t('mainBrigades'), value: 'معان,الحسا,الجفر' },

      { name: 'اقليم', value: 'شمال' },
    ],
    'JO-MD': [
      { name: t('totalArea'), value: '32.832 ' + t('km2') },
      {
        name: t('neighboringGovernorates'),
        value: 'الكرك , الطفيلة ,العقبة ',
      },
      { name: t('mainBrigades'), value: 'معان,الحسا,الجفر' },

      { name: 'اقليم', value: 'شمال' },
    ],
    'JO-IR': [
      { name: t('totalArea'), value: 32.832 },
      {
        name: t('neighboringGovernorates'),
        value: ['الكرك ', 'الطفيلة', 'العقبة'],
      },
      { name: t('mainBrigades'), value: ['معان', 'الحسا', 'الجفر'] },
      { name: 'اقليم', value: 'شمال' },
    ],
    'JO-MA': [
      { name: t('totalArea'), value: 32.832 },
      {
        name: t('neighboringGovernorates'),
        value: ['الكرك ', 'الطفيلة', 'العقبة'],
      },
      { name: t('mainBrigades'), value: ['معان', 'الحسا', 'الجفر'] },
      { name: 'اقليم', value: 'شمال' },
    ],
    'JO-JA': [
      { name: t('totalArea'), value: 32.832 },
      {
        name: t('neighboringGovernorates'),
        value: 'الكرك , الطفيلة ,العقبة ',
      },
      { name: t('mainBrigades'), value: 'معان,الحسا,الجفر' },
      { name: 'اقليم', value: 'شمال' },
    ],
    'JO-AJ': [
      { name: t('totalArea'), value: 32.832 },
      {
        name: t('neighboringGovernorates'),
        value: ['الكرك ', 'الطفيلة', 'العقبة'],
      },
      { name: t('mainBrigades'), value: 'معان,الحسا,الجفر' },
      { name: 'اقليم', value: 'شمال' },
    ],
    'JO-KA': [
      { name: t('totalArea'), value: 32.832 },
      {
        name: t('neighboringGovernorates'),
        value: 'الكرك , الطفيلة ,العقبة ',
      },
      { name: t('mainBrigades'), value: 'معان,الحسا,الجفر' },
      { name: 'اقليم', value: 'جنوب' },
    ],
    'JO-AT': [
      { name: t('totalArea'), value: 32.832 },
      {
        name: t('neighboringGovernorates'),
        value: 'الكرك , الطفيلة ,العقبة ',
      },
      { name: t('mainBrigades'), value: 'معان,الحسا,الجفر' },
      { name: 'اقليم', value: 'شمال' },
    ],
    'JO-MN': [
      { name: t('totalArea'), value: 32.832 },
      {
        name: t('neighboringGovernorates'),
        value: 'الكرك , الطفيلة ,العقبة ',
      },
      { name: t('mainBrigades'), value: 'معان,الحسا,الجفر' },
      { name: 'اقليم', value: 'شمال' },
    ],
    'JO-AQ': [
      { name: t('totalArea'), value: 32.832 },
      {
        name: t('neighboringGovernorates'),
        value: 'الكرك , الطفيلة ,العقبة ',
      },
      { name: t('mainBrigades'), value: 'معان,الحسا,الجفر' },
      { name: 'اقليم', value: 'جنوب' },
    ],
  };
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
  console.log('Governorate code:', code);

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

  // Map refs
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    const population = populationData[code as keyof typeof populationData];
    const additionalData = generateFakeData(code);
    console.log('population', population);
    console.log('code', code);
    console.log('populationData', populationData);
    if (population) {
      setData(population);
      setFakeData(additionalData);
    }
  }, [code]);
  const dataPopulation = populationData2[code as keyof typeof populationData];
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

  // Initialize map - with proper timing
  useEffect(() => {
    console.log('Map useEffect triggered, code:', code);
    console.log('Map container ref:', mapContainer.current);
    console.log('Map ref current:', mapRef.current);

    if (mapRef.current) {
      console.log('Map already initialized');
      return;
    }

    // Wait for container to be available
    const initMap = () => {
      if (!mapContainer.current) {
        console.log('No map container found, retrying...');
        setTimeout(initMap, 100);
        return;
      }

      console.log('Container found, initializing map...');

      try {
        mapRef.current = new maplibregl.Map({
          container: mapContainer.current,
          style: '/mapstyles/darkmatter/style.json',
          center: [36.0, 31.0],
          zoom: 6,
        });

        console.log('Map created successfully');

        mapRef.current.addControl(
          new maplibregl.NavigationControl(),
          'top-right'
        );

        mapRef.current.on('load', async () => {
          console.log('Map load event triggered');
          try {
            const response = await fetch('/data/jo.geojson');
            const geojson = await response.json();

            const currentGovernorate = geojson.features.find(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (feature: any) => feature.properties.shapeISO === code
            );

            if (currentGovernorate) {
              console.log(
                'Found current governorate:',
                currentGovernorate.properties.shapeName
              );

              // Add the current governorate
              mapRef.current!.addSource('current-governorate', {
                type: 'geojson',
                data: {
                  type: 'FeatureCollection',
                  features: [currentGovernorate],
                },
              });

              mapRef.current!.addLayer({
                id: 'current-governorate-fill',
                type: 'fill',
                source: 'current-governorate',
                paint: {
                  'fill-color': '#667eea',
                  'fill-opacity': 0.4,
                },
              });

              mapRef.current!.addLayer({
                id: 'current-governorate-border',
                type: 'line',
                source: 'current-governorate',
                paint: {
                  'line-color': '#667eea',
                  'line-width': 4,
                },
              });

              // Don't add other governorates - show only the selected one

              // Fit to bounds
              const bounds = new maplibregl.LngLatBounds();
              currentGovernorate.geometry.coordinates[0].forEach(
                (coord: number[]) => {
                  if (
                    coord &&
                    coord.length >= 2 &&
                    coord[0] !== undefined &&
                    coord[1] !== undefined
                  ) {
                    bounds.extend([coord[0], coord[1]]);
                  }
                }
              );

              mapRef.current!.fitBounds(bounds, {
                padding: 50,
                maxZoom: 10,
              });

              // Set zoom constraints to prevent losing the geometry
              mapRef.current!.setMaxZoom(15); // Allow zooming in for detail
              mapRef.current!.setMinZoom(6); // Prevent zooming out too far

              console.log('Map layers added successfully');
            }
          } catch (error) {
            console.error('Error loading map data:', error);
          }
        });
      } catch (error) {
        console.error('Error creating map:', error);
      }
    };

    // Start the initialization process
    initMap();

    return () => {
      if (mapRef.current) {
        console.log('Cleaning up map');
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [code]);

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
  const keyData = [
    {
      name: 'معدل بطالة الاردنيين',
      value: fakeData.economicData.unemploymentRate.toFixed(1),
      icon: <ChartBarIcon className="w-4 h-4" />,
    },
    {
      name: 'معدل بطالة الاردنيين',
      value: fakeData.economicData.unemploymentRate.toFixed(1),
      icon: <ChartBarIcon className="w-4 h-4" />,
    },
    {
      name: 'معدل بطالة الاردنيين',
      value: fakeData.economicData.unemploymentRate.toFixed(1),
      icon: <ChartBarIcon className="w-4 h-4" />,
    },
  ];
  const governorateName =
    governorateNames[code as keyof typeof governorateNames] || 'Unknown';
  return (
    <div>
      {/* Header */}
      <div className="shadow-lg h-[250px] border-b bg-gradient-to-r from-brand-blue to-neutral-aqua rounded-b-xl border-[#DBEAFE]">
        <div className="max-w-7xl h-full  px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col gap-6  pt-7 items-start justify-between">
            <div className="flex items-center gap-2">
              <MoveRight className="w-6 h-6 text-neutral-white stroke-2 hover:text-neutral-white/50" />
              <span className="text-md font-light text-neutral-white hover:text-neutral-white/50">
                <Link href="/"> {t('homepage')}</Link>
              </span>
              <ChevronLeft className="w-4 h-4 text-neutral-white" />
              <span className="text-md font-light text-neutral-white hover:text-neutral-white/50">
                <Link href="/">{t('Governorate')}</Link>
              </span>
              <ChevronLeft className="w-4 h-4 text-neutral-white" />
              <span className="text-md font-light text-neutral-white/50">
                {governorateName}
              </span>
            </div>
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
                <div
                  ref={mapContainer}
                  style={{
                    height: '500px',
                    width: '100%',
                    minHeight: '500px',
                    position: 'relative',
                    backgroundColor: '#f0f0f0',
                    border: '2px dashed #ccc',
                  }}
                  className="rounded-b-lg"
                >
                  <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                    Loading map...
                  </div>
                </div>
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 shadow-lg">
                  <div className="flex items-center text-sm">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                      <span className="font-medium">
                        {governorateName} Governorate
                      </span>
                    </div>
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
            {dataPopulation.map((item) => (
              <Card key={item.name}>
                <div className="flex flex-col gap-2 items-start">
                  <span className="text-sm font-light text-brand-steel-blue">
                    {item.name}
                  </span>
                  <span className="text-sm before:content-['•'] font-light text-brand-steel-blue">
                    {item.value}
                  </span>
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
              <EmblaCards data={kpis} />
            </div>
          </div>
          <div className="flex flex-col gap-2 pt-10 ">
            <span className="text-2xl font-medium text-brand-steel">
              {t('mainSectors')}
            </span>
            <div className="flex gap-4 ">
              <EmblaCards data={subData} />
            </div>
          </div>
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
