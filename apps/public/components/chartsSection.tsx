'use client';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import { eachYearOfInterval } from 'date-fns';
import { Button } from '@jindc/ui/components/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@jindc/ui/components/dropdown-menu';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDown, ChevronDown } from 'lucide-react';
export default function ChartsSection() {
  const { t } = useTranslation('homepage');
  const cities: {
    arName: string;
    enName: string;
  }[] = [
    {
      arName: 'عمان',
      enName: 'Amman',
    },
    {
      arName: 'إربد',
      enName: 'Irbid',
    },
    {
      arName: 'المفرق',
      enName: 'Mafraq',
    },
    {
      arName: 'الزرقاء',
      enName: 'Zarqa',
    },
    {
      arName: 'البلقاء',
      enName: 'Balqa',
    },
    {
      arName: 'مادبا',
      enName: 'Madaba',
    },
    {
      arName: 'جرش',
      enName: 'Jerash',
    },
    {
      arName: 'عجلون',
      enName: 'Ajloun',
    },
    {
      arName: 'الكرك',
      enName: 'Karak',
    },
    {
      arName: 'الطفيلة',
      enName: 'Tafilah',
    },
    {
      arName: 'معان',
      enName: "Ma'an",
    },
    {
      arName: 'العقبة',
      enName: 'Aqaba',
    },
  ];
  const data = [2.2, 1.5, 2.6, 1.9, 0.8, 2.5]; // القيم الافتراضية
  const categories = eachYearOfInterval({
    start: new Date(2019, 0, 1),
    end: new Date(2024, 0, 1),
  }).map((date) => date.getFullYear());
  const animationDuration = 1000; // بالملّي ثانية
  const years = eachYearOfInterval({
    start: new Date(2000, 0, 1),
    end: new Date(2025, 0, 1),
  }).map((date) => date.getFullYear());
  const [selectedYear, setSelectedYear] = useState(years[0]);
  const [selectedCityA, setSelectedCityA] = useState(cities[0]);
  const [selectedCity, setSelectedCity] = useState(cities[0]);
  const [selectedYearA, setSelectedYearA] = useState(years[0]);

  const options: Highcharts.Options = {
    chart: {
      type: 'column',
      backgroundColor: '',
      spacing: [10, 10, 20, 10],
      height: 400,
    },
    title: { text: '' },
    credits: { enabled: false },
    xAxis: {
      categories: categories.map((year) => year.toString()),
      lineWidth: 0,
      tickLength: 0,
      labels: { style: { color: '#6B7280', fontSize: '13px' } },
    },
    yAxis: {
      title: { text: 'Growth Rate (%)' },
      gridLineDashStyle: 'Dot',
      gridLineColor: 'rgba(0,0,0,0.06)',
      labels: {
        formatter: function () {
          // يعرض 0.7 -> 0.7% أو لو تحب قيمة مضروبة ×100 غيرها
          return (this.value as number) + '%';
        },
        style: { color: 'var(--color-neutral-rich-black)' },
      },
      min: 0,
      tickAmount: 5,
    },
    tooltip: {
      pointFormat: '<b>{point.y}%</b>',
    },
    legend: {
      enabled: false,
    },
    plotOptions: {
      series: {
        animation: { duration: animationDuration },
        states: { hover: { enabled: true } },
      },
      column: {
        borderWidth: 0,
        borderRadius: 8, // ✅ يجعل رؤوس الأعمدة مدوّرة
        pointPadding: 0.15,
        groupPadding: 0.12,
        pointWidth: undefined,
      },
    },
    series: [
      {
        name: '',
        type: 'column',
        data,
        color: 'var(--color-neutral-aqua)',
      },
    ],
  };
  const options2: Highcharts.Options = {
    chart: {
      type: 'line',
      backgroundColor: '',
      height: 400,
    },
    title: {
      text: '',
      style: {
        fontSize: '18px',
        fontWeight: 'bold',
        fontFamily: 'Arial, sans-serif',
        color: '#1e293b',
      },
    },
    subtitle: {
      text: '',
      style: {
        fontSize: '14px',
        fontFamily: 'Arial, sans-serif',
        color: '#475569',
      },
    },
    xAxis: {
      categories: ['2019', '2020', '2021', '2022', '2023', '2024'],
      title: {
        text: '',
        style: {
          color: '#1e293b',
        },
      },
      labels: {
        style: {
          color: '#1e293b',
        },
      },
    },
    yAxis: {
      title: {
        text: t('Population'),
        style: {
          color: '#1e293b',
        },
      },
      min: 10,
      max: 12,
      tickInterval: 0.5,
      gridLineDashStyle: 'Dash',
      gridLineColor: 'rgba(0, 0, 0, 0.1)',
      labels: {
        style: {
          color: '#1e293b',
        },
      },
    },
    series: [
      {
        type: 'line',
        name: t('people'),
        data: [10.5, 10.7, 10.95, 11.2, 11.25, 11.5],
        color: 'var(--color-neutral-light-blue)',
        lineWidth: 2,
        marker: {
          enabled: true,
          radius: 4,
          fillColor: 'var(--color-neutral-aqua)',
          lineColor: 'var(--color-neutral-aqua)',
          lineWidth: 2,
        },
      },
    ],
    credits: {
      enabled: false,
    },
    legend: {
      enabled: false,
    },
    tooltip: {
      pointFormat: t('people') + ': <b>{point.y} ' + t('Population') + '</b>',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e2e8f0',
      borderRadius: 4,
    },
    plotOptions: {
      line: {
        lineWidth: 2,
      },
    },
  };

  return (
    <div className="w-full flex gap-15 h-full">
      <div className="bg-neutral-white/50 rounded-2xl w-[50%] h-full p-6">
        <div className="flex items-center mb-6 gap-6 justify-start">
          <span className="text-lg font-light text-brand-steel">
            {t('Unemployment')}
          </span>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button
                className=" px-1 py-0 bg-neutral-white rounded-full flex items-center gap-1 font-light"
                aria-label="Open menu"
              >
                <ChevronDown className="w-4 h-4" />
                {t('years')}({selectedYearA})
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="" align="end">
              <DropdownMenuLabel>{t('years')}</DropdownMenuLabel>
              <DropdownMenuGroup className="max-h-[400px] overflow-y-auto">
                {years.map((year) => (
                  <DropdownMenuItem
                    onClick={() => setSelectedYearA(year)}
                    key={year}
                  >
                    {year}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button
                className="font-light px-1 py-0 bg-neutral-white rounded-md  flex items-center gap-1"
                aria-label="Open menu"
              >
                <ChevronDown className="w-4 h-4" />
                {selectedCityA?.arName}{' '}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-40" align="end">
              <DropdownMenuLabel>City</DropdownMenuLabel>
              <DropdownMenuGroup className="max-h-[400px] overflow-y-auto">
                {cities.map((city) => (
                  <DropdownMenuItem
                    onClick={() => setSelectedCityA(city)}
                    key={city.enName}
                  >
                    {city.arName}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <HighchartsReact
          highcharts={Highcharts}
          className="h-full"
          options={options2}
        />
      </div>
      <div className="bg-neutral-white/50 rounded-2xl w-[50%] h-full p-6">
        <div className="flex items-center mb-6 gap-6 justify-start">
          <span className="text-lg font-light text-brand-steel">
            {t('kpis')}
          </span>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button
                className=" px-1 py-0 bg-neutral-white rounded-md flex items-center gap-1 font-light"
                aria-label="Open menu"
              >
                <ChevronDown className="w-4 h-4" />
                {t('years')}({selectedYear})
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="" align="end">
              <DropdownMenuLabel>{t('years')}</DropdownMenuLabel>
              <DropdownMenuGroup className="max-h-[400px] overflow-y-auto">
                {years.map((year) => (
                  <DropdownMenuItem
                    onClick={() => setSelectedYear(year)}
                    key={year}
                  >
                    {year}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button
                className="font-light bg-neutral-white rounded-md  px-1 py-0 flex items-center gap-1"
                aria-label="Open menu"
              >
                <ChevronDown className="w-4 h-4" />
                {selectedCity?.arName}{' '}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-40" align="end">
              <DropdownMenuLabel>City</DropdownMenuLabel>
              <DropdownMenuGroup className="max-h-[200px] overflow-y-auto">
                {cities.map((city) => (
                  <DropdownMenuItem
                    onClick={() => setSelectedCity(city)}
                    key={city.enName}
                  >
                    {city.arName}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <HighchartsReact
          highcharts={Highcharts}
          className="h-full"
          options={options}
        />
      </div>
    </div>
  );
}
