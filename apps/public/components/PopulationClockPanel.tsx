import { useTranslation } from 'react-i18next';
import Donut3DChart from './Donuts3D';
import { ChevronDown, ChevronUp, Users } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import {
  addYears,
  subYears,
  addMonths,
  subMonths,
  addDays,
  subDays,
  format,
  getYear,
  getDate,
  getMonth,
} from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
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

export function PopulationClockPanel({
  // totalPopulation,
  // malePopulation,
  // femalePopulation,
  // malePercentage,
  // femalePercentage,
  currentDay,
  currentMonth,
  currentYear,
  currentDate,
}: PopulationClockPanelProps) {
  const { t, i18n } = useTranslation('homepage');
  const locale = i18n.language === 'ar' ? ar : enUS;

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
  const displayMonth = isValidDate
    ? format(selectedDate, 'MMMM', { locale })
    : format(new Date(), 'MMMM', { locale });
  const displayDay = isValidDate
    ? format(selectedDate, 'EEEE', { locale })
    : format(new Date(), 'EEEE', { locale });
  const displayDate = isValidDate
    ? getDate(selectedDate)
    : new Date().getDate();

  // Date control handlers
  const handleYearUp = () => {
    setSelectedDate(addYears(selectedDate, 1));
  };

  const handleYearDown = () => {
    setSelectedDate(subYears(selectedDate, 1));
  };

  const handleMonthUp = () => {
    setSelectedDate(addMonths(selectedDate, 1));
  };

  const handleMonthDown = () => {
    setSelectedDate(subMonths(selectedDate, 1));
  };

  const handleDayUp = () => {
    setSelectedDate(addDays(selectedDate, 1));
  };

  const handleDayDown = () => {
    setSelectedDate(subDays(selectedDate, 1));
  };

  // Calculate total population based on selected date
  const totalPopulation = useMemo(() => {
    if (!isValidDate) {
      return '011,911,620';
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
    const newPopulation = basePopulation + variation;

    // Format with commas and leading zeros (9 digits total)
    const formattedNumber = newPopulation.toString().padStart(9, '0');
    // Add commas every 3 digits from right
    return formattedNumber.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }, [selectedDate, isValidDate]);

  // Calculate chart data based on selected date
  const chartData = useMemo(() => {
    if (!isValidDate) {
      return [
        {
          name: 'Male',
          y: 30,
          z: 0,
          color: 'var(--color-brand-blue)',
          value: '50',
        },
        {
          name: 'Female',
          y: 70,
          z: 0,
          color: 'var(--color-neutral-aqua)',
          value: '50',
        },
      ];
    }

    // Calculate dynamic values based on date
    const dayValue = getDate(selectedDate);
    const monthValue = getMonth(selectedDate) + 1;
    const yearValue = getYear(selectedDate);

    // Create more noticeable variation in percentages
    // Using combination of day, month, and year for more variation
    // More dramatic variation: between 20-40% for male, 60-80% for female
    const baseMalePercent = 30;
    // Use multiple factors for more variation
    const dayVariation = (dayValue % 30) * 0.5; // 0-14.5 based on day
    const monthVariation = (monthValue - 1) * 1.5; // 0-16.5 based on month
    const yearVariation = (yearValue % 10) * 0.3; // Small year-based variation
    const totalVariation = dayVariation + monthVariation + yearVariation - 15; // Center around 0

    const malePercent = Math.max(
      20,
      Math.min(40, Math.round(baseMalePercent + totalVariation))
    );
    const femalePercent = 100 - malePercent;

    // Calculate value based on date - more varied calculation
    // Use day * month for more noticeable differences
    const calculatedValue = (dayValue * monthValue).toString();

    return [
      {
        name: 'Male',
        y: malePercent,
        z: 0,
        color: 'var(--color-brand-blue)',
        value: calculatedValue,
      },
      {
        name: 'Female',
        y: femalePercent,
        z: 0,
        color: 'var(--color-neutral-aqua)',
        value: calculatedValue,
      },
    ];
  }, [selectedDate, isValidDate]);

  return (
    <div
      className="flex-1 lg:flex-[1] border-2 border-neutral-aqua20  rounded-lg shadow-lg bg-neutral-white/50 animate-fade-in p-6"
      dir="rtl"
    >
      {/* Header */}
      <div className="flex items-center p-6 gap-3  mb-6">
        <Users
          width={60}
          height={60}
          className=" p-3 border-1 border-neutral-aqua bg-neutral-icon-bg10 rounded-xl text-neutral-aqua"
        />
        <h2 className="text-lg px-2   text-brand-steel-blue">
          {t('PopulationClock')}
        </h2>
      </div>

      {/* Total Population */}
      <div className="mb-6 text-center  ">
        <div className="flex items-center justify-center border-b-3 border-neutral-aqua pb-7 gap-1 flex-wrap">
          {totalPopulation.split('').map((char, index) => {
            if (char === ',') {
              return (
                <span
                  key={index}
                  className="text-neutral-aqua text-4xl font-bold "
                >
                  {char}
                </span>
              );
            }
            return (
              <div
                key={index}
                className="bg-neutral-aqua rounded-xl px-2 py-2  shadow-md flex items-center justify-center min-w-[50px] h-[70px]"
                style={{
                  boxShadow: '0 0 20px 0 rgba(0, 191, 255, 0.4)',
                }}
              >
                <span className="text-white text-4xl font-bold ">{char}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="text-lg font-light text-brand-steel-blue mx-6">
        {t('populationGrowth')}
      </div>
      {/*  Chart */}
      <div className="relative top-[-30px] ">
        <div className="">
          {/* <TrendChart /> */}
          <Donut3DChart data={chartData} />
          {/* Center text */}
          <div className="absolute inset-0 top-10 flex items-center justify-center ">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-900 font-english">
                {displayYear}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Date Controls */}
      <div className="flex items-center justify-around  mb-6 px-4">
        {/* Year Control */}
        <div className="flex flex-col items-center gap-2 min-w-[80px]">
          <button
            onClick={handleYearUp}
            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center hover:bg-gray-700 transition-colors"
            aria-label="Next year"
          >
            <ChevronUp width={16} height={16} className="text-white" />
          </button>
          <span className="font-semibold font-english text-gray-700 text-base">
            {displayYear}
          </span>
          <button
            onClick={handleYearDown}
            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center hover:bg-gray-700 transition-colors"
            aria-label="Previous year"
          >
            <ChevronDown width={16} height={16} className="text-white" />
          </button>
        </div>

        {/* Month Control */}
        <div className="flex flex-col items-center gap-2 min-w-[80px]">
          <button
            onClick={handleMonthUp}
            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center hover:bg-gray-700 transition-colors"
            aria-label="Next month"
          >
            <ChevronUp width={16} height={16} className="text-white" />
          </button>
          <span className="font-semibold text-gray-700 text-base">
            {displayMonth}
          </span>
          <button
            onClick={handleMonthDown}
            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center hover:bg-gray-700 transition-colors"
            aria-label="Previous month"
          >
            <ChevronDown width={16} height={16} className="text-white" />
          </button>
        </div>

        {/* Day Control */}
        <div className="flex flex-col items-center gap-2 min-w-[80px]">
          <button
            onClick={handleDayUp}
            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center hover:bg-gray-700 transition-colors"
            aria-label="Next day"
          >
            <ChevronUp width={16} height={16} className="text-white" />
          </button>
          <span className="font-semibold font-english text-gray-700 text-base">
            {displayDay} {displayDate}
          </span>
          <button
            onClick={handleDayDown}
            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center hover:bg-gray-700 transition-colors"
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
