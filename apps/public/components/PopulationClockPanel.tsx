import { useTranslation } from 'react-i18next';
import Donut3DChart from './Donuts3D';
import { ChevronDown, ChevronUp, Users } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { addDays, subDays, format, getYear, getDate, getMonth } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
import { useTheme } from 'next-themes';
interface PopulationClockPanelProps {
  totalPopulation: number;
  malePopulation: number;
  femalePopulation: number;
  malePercentage: number;
  femalePercentage: number;
  currentYear: number;
  currentMonth: string;
  currentDay: string;
  currentDate: number;
}
import { NumberCounter } from './counter';

// Traditional Arabic month names mapping
const getTraditionalArabicMonth = (monthIndex: number): string => {
  const traditionalMonths = [
    'كانون الثاني',
    'شباط',
    'آذار',
    'نيسان',
    'أيار',
    'حزيران',
    'تموز',
    'آب',
    'أيلول',
    'تشرين الأول',
    'تشرين الثاني',
    'كانون الأول',
  ];
  return traditionalMonths[monthIndex] || '';
};

export function PopulationClockPanel({
  currentMonth,
  currentYear,
  currentDate,
}: PopulationClockPanelProps) {
  const { t, i18n } = useTranslation('homepage');
  const locale = i18n.language === 'ar' ? ar : enUS;
  // const [isChartReady, setIsChartReady] = useState(false);
  const { theme } = useTheme();
  // Initialize date state from props
  const [selectedDate, setSelectedDate] = useState(() => {
    // Default to today's date
    const today = new Date();

    // Try to parse month - could be a number or string
    let monthIndex = today.getMonth();
    if (currentMonth) {
      const parsedMonth = parseInt(currentMonth);
      if (!isNaN(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12) {
        monthIndex = parsedMonth - 1;
      }
    }

    const year =
      currentYear && !isNaN(currentYear) ? currentYear : today.getFullYear();
    const day =
      currentDate &&
      !isNaN(currentDate) &&
      currentDate >= 1 &&
      currentDate <= 31
        ? currentDate
        : today.getDate();

    const date = new Date(year, monthIndex, day);

    // Validate the date
    if (isNaN(date.getTime())) {
      return today;
    }

    return date;
  });

  // Update selectedDate when props change (only if they're valid)
  useEffect(() => {
    const today = new Date();

    let monthIndex = today.getMonth();
    if (currentMonth) {
      const parsedMonth = parseInt(currentMonth);
      if (!isNaN(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12) {
        monthIndex = parsedMonth - 1;
      }
    }

    const year =
      currentYear && !isNaN(currentYear) ? currentYear : today.getFullYear();
    const day =
      currentDate &&
      !isNaN(currentDate) &&
      currentDate >= 1 &&
      currentDate <= 31
        ? currentDate
        : today.getDate();

    const newDate = new Date(year, monthIndex, day);

    // Only update if the date is valid
    if (!isNaN(newDate.getTime())) {
      setSelectedDate(newDate);
    }
  }, [currentYear, currentMonth, currentDate]);

  // Format date values for display (with validation)
  const isValidDate = selectedDate && !isNaN(selectedDate.getTime());
  const displayYear = isValidDate
    ? getYear(selectedDate)
    : new Date().getFullYear();
  const displayMonth = useMemo(() => {
    if (i18n.language === 'ar') {
      // Use traditional Arabic month names
      const monthIndex = isValidDate
        ? getMonth(selectedDate)
        : new Date().getMonth();
      return getTraditionalArabicMonth(monthIndex);
    }
    // Use date-fns formatting for English
    return isValidDate
      ? format(selectedDate, 'MMMM', { locale })
      : format(new Date(), 'MMMM', { locale });
  }, [selectedDate, isValidDate, i18n, locale]);
  const displayDate = isValidDate
    ? getDate(selectedDate)
    : new Date().getDate();

  const handleMonthUp = () => {
    const currentYear = getYear(selectedDate);
    const currentMonth = getMonth(selectedDate);
    const currentDay = getDate(selectedDate);

    // Loop within the same year: December (11) -> January (0)
    const newMonth = (currentMonth + 1) % 12;

    // Ensure day is valid for the new month (e.g., Feb 31 -> Feb 28/29)
    const lastDayOfMonth = new Date(currentYear, newMonth + 1, 0).getDate();
    const validDay = Math.min(currentDay, lastDayOfMonth);

    setSelectedDate(new Date(currentYear, newMonth, validDay));
  };

  const handleMonthDown = () => {
    const currentYear = getYear(selectedDate);
    const currentMonth = getMonth(selectedDate);
    const currentDay = getDate(selectedDate);

    // Loop within the same year: January (0) -> December (11)
    const newMonth = currentMonth === 0 ? 11 : currentMonth - 1;

    // Ensure day is valid for the new month (e.g., Feb 31 -> Feb 28/29)
    const lastDayOfMonth = new Date(currentYear, newMonth + 1, 0).getDate();
    const validDay = Math.min(currentDay, lastDayOfMonth);

    setSelectedDate(new Date(currentYear, newMonth, validDay));
  };

  const handleDayUp = () => {
    setSelectedDate(addDays(selectedDate, 1));
  };

  const handleDayDown = () => {
    setSelectedDate(subDays(selectedDate, 1));
  };

  // Calculate total population numeric value based on selected date
  const totalPopulationValue = useMemo(() => {
    if (!isValidDate) {
      return 11911620;
    }

    const dayValue = getDate(selectedDate);
    const monthValue = getMonth(selectedDate) + 1;
    const yearValue = getYear(selectedDate);

    // Base population
    const basePopulation = 11911620;

    // Calculate variation based on date
    // Use day * month * (year % 100) for noticeable differences
    const dateMultiplier = dayValue * monthValue * ((yearValue % 100) + 1);
    const variation = dateMultiplier * 100; // Multiply by 100 for more noticeable changes

    // Calculate new population
    return basePopulation + variation;
  }, [selectedDate, isValidDate]);

  // Calculate chart data based on selected date
  const chartData = useMemo(() => {
    // Calculate dynamic values based on date
    const dayValue = isValidDate ? getDate(selectedDate) : new Date().getDate();
    const monthValue = isValidDate
      ? getMonth(selectedDate) + 1
      : new Date().getMonth() + 1;
    const yearValue = isValidDate
      ? getYear(selectedDate)
      : new Date().getFullYear();

    // Calculate male percentage based on date
    // Base percentage around 51% (typical male/female ratio)
    // Variation based on date components
    const dayVariation = ((dayValue % 31) / 31) * 4; // 0-4% variation based on day
    const monthVariation = ((monthValue - 1) / 12) * 3; // 0-3% variation based on month
    const yearVariation = ((yearValue % 100) / 100) * 2; // 0-2% variation based on year

    // Base male percentage (typically around 51%)
    const baseMalePercent = 51;
    // Total variation: -2% to +9% from base
    const totalVariation = dayVariation + monthVariation + yearVariation - 2;

    // Calculate male percentage (between 49% and 60% for realistic variation)
    const malePercentage = Math.max(
      49,
      Math.min(60, baseMalePercent + totalVariation)
    );

    // Calculate actual population numbers based on total population
    const malePopulation = Math.round(
      (totalPopulationValue * malePercentage) / 100
    );
    const femalePopulation = totalPopulationValue - malePopulation;

    // Format values for display (rounded to nearest thousand)
    const maleValue = Math.round(malePopulation / 1000).toString();
    const femaleValue = Math.round(femalePopulation / 1000).toString();

    return [
      {
        name: i18n.language === 'ar' ? 'الذكور' : 'Male',
        y: malePopulation,
        z: 0,
        color: `${theme === 'dark' ? 'var(--color-neutral-white-aqua)' : 'var(--color-brand-blue)'}`,
        value: maleValue,
        thickness: 10,
      },
      {
        name: i18n.language === 'ar' ? 'الإناث' : 'Female',
        y: femalePopulation,
        z: 0,
        color: `${theme === 'dark' ? 'var(--color-neutral-dos-bg)' : 'var(--color-neutral-aqua)'}`,
        value: femaleValue,
        thickness: 80,
      },
    ];
  }, [selectedDate, isValidDate, i18n, totalPopulationValue, theme]);

  // // Track when chart is ready to show the year (only on initial page render)
  // useEffect(() => {
  //   // Wait for page and chart to fully render
  //   requestAnimationFrame(() => {
  //     setTimeout(() => {
  //       setIsChartReady(true);
  //     }, 1000);
  //   });
  //   // Empty dependency array - only run once on mount
  // }, []);

  return (
    <div className="flex-1 lg:flex-[1] border-2 border-neutral-aqua20  rounded-lg shadow-lg bg-neutral-white/50 animate-fade-in p-6 dark:!bg-gradient-dark dark:border-border-primary dark:shadow-drop-shadow">
      {/* Header */}
      <div className="flex items-center p-6 gap-3  mb-6">
        <Users
          width={60}
          height={60}
          className=" p-3 border-1 border-neutral-aqua bg-neutral-icon-bg10 rounded-xl text-neutral-aqua"
        />
        <h2 className="text-lg px-2 dark:text-neutral-white  text-brand-steel-blue">
          {t('PopulationClock')}
        </h2>
      </div>

      {/* Total Population */}
      <div className="mb-6 text-center  ">
        <div
          className="flex items-center justify-center border-b-3 border-neutral-aqua pb-7 gap-1 flex-wrap"
          dir="ltr"
        >
          <NumberCounter
            to={totalPopulationValue}
            duration={2}
            from={0}
            renderAsBoxes={true}
          />
        </div>
      </div>
      <div className="text-3xl font-medium text-brand-steel-blue dark:text-neutral-white w-full text-center s">
        {displayYear}
      </div>
      {/*  Chart */}
      <div className="relative  ">
        <div className="min-h-[250px]">
          {/* <TrendChart /> */}
          <Donut3DChart data={chartData} />
          {/* Center text - only show when chart is ready */}
          {/* {isChartReady && (
            <div className="absolute inset-0 top-9 flex items-center justify-center pointer-events-none">
              <div className="text-center animate-fade-in-opacity">
                <div className="text-3xl font-bold text-blue-900 dark:text-neutral-white font-english">
                  {displayYear}
                </div>
              </div>
            </div>
          )} */}
        </div>
      </div>

      {/* Date Controls */}
      <div className="flex items-center justify-around  mb-6 px-4">
        {/* Year Control */}

        {/* Month Control */}
        <div className="flex flex-col items-center gap-2 min-w-[80px]">
          <button
            onClick={handleMonthUp}
            className="w-8 h-8 rounded-full bg-brand-blue  flex items-center justify-center hover:bg-gray-700 transition-colors"
            aria-label="Next month"
          >
            <ChevronUp width={16} height={16} className="text-white" />
          </button>
          <span className="font-semibold text-gray-700 dark:text-neutral-white text-base">
            {displayMonth}
          </span>
          <button
            onClick={handleMonthDown}
            className="w-8 h-8 rounded-full bg-brand-blue flex items-center justify-center hover:bg-gray-700 transition-colors"
            aria-label="Previous month"
          >
            <ChevronDown width={16} height={16} className="text-white" />
          </button>
        </div>

        {/* Day Control */}
        <div className="flex flex-col items-center gap-2 min-w-[80px]">
          <button
            onClick={handleDayUp}
            className="w-8 h-8 rounded-full bg-brand-blue flex items-center justify-center hover:bg-gray-700 transition-colors"
            aria-label="Next day"
          >
            <ChevronUp width={16} height={16} className="text-white" />
          </button>
          <span className="font-semibold font-english text-gray-700 dark:text-neutral-white text-base">
            {displayDate}
          </span>
          <button
            onClick={handleDayDown}
            className="w-8 h-8 rounded-full bg-brand-blue flex items-center justify-center hover:bg-gray-700 transition-colors"
            aria-label="Previous day"
          >
            <ChevronDown width={16} height={16} className="text-white" />
          </button>
        </div>
      </div>

      {/* Auto-update notice */}
      {/* <div className="text-center text-xs text-gray-600  rounded-lg p-3 ">
        تحديث تلقائي كل ثانية بناءً على معدل النمو السكاني
      </div> */}
    </div>
  );
}
