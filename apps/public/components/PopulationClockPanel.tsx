import { useTranslation } from 'react-i18next';
import Donut3DChart from './Donuts3D';
import { ChevronDown, ChevronUp, Users } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { addDays, subDays, format, getYear, getDate, getMonth } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
import { useTheme } from 'next-themes';
import Decimal from 'decimal.js';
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
  totalPopulationJordan: 8151989;
  totalPopulationJordanPercentage: 0.019;
  totalPopulationNonJordan: 3582046;
  totalPopulationNonJordanPercentage: 0.018;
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

  // Calculate total population numeric value based on selected date & current hour (Excel-like formula)
  const totalPopulationValue = useMemo(() => {
    // Excel analogue:
    // = MROUND(
    //     EXP(INT((-C9+NOW())*24)/(C8*24)*D6)*D7, 1
    //   ) +
    //   MROUND(
    //     EXP(INT((-C9+NOW())*24)/(C8*24)*C6)*C7, 1
    //   )
    //
    // C6 = 0.019 (Jordan growth rate)
    // D6 = 0.018 (Non‑Jordan growth rate)
    // C7 = 8,151,989 (Jordan population end of 2024)
    // D7 = 3,582,046 (Non‑Jordan population end of 2024)
    // C8 = 365 (days in year)
    // C9 = start of year (1/1/{year})

    // Configure Decimal.js to use 9 digits precision (to match Excel)
    Decimal.set({ precision: 9, rounding: Decimal.ROUND_HALF_UP });

    // Use selected date with current hour of the day
    const now = new Date();
    const selectedDateWithTime = new Date(selectedDate);
    selectedDateWithTime.setHours(
      now.getHours(),
      now.getMinutes(),
      now.getSeconds(),
      now.getMilliseconds()
    );

    const year = selectedDateWithTime.getFullYear();

    // C9: start of selected year
    const startOfYear = new Date(year, 0, 1);

    const msPerHour = 60 * 60 * 1000; // milliseconds in one hour

    // Excel formula: INT((-C9 + NOW()) * 24)
    // Step-by-step explanation:
    // 1. (-C9 + NOW()) = NOW() - C9 = time difference in DAYS (decimal)
    //    Example: If selected date is Jan 15, 2025 at 3:30 PM, and C9 is Jan 1, 2025 at 00:00,
    //    then (-C9 + NOW()) = 14.6458 days (14 days + 15.5 hours = 14.6458 days)
    //
    // 2. (-C9 + NOW()) * 24 = converts days to HOURS (still decimal)
    //    Example: 14.6458 days * 24 = 351.5 hours (351 hours + 30 minutes)
    //
    // 3. INT(...) = rounds DOWN to nearest integer (removes minutes/seconds)
    //    Example: INT(351.5) = 351 (only full hours count)
    //
    // JavaScript equivalent:
    // - selectedDateWithTime.getTime() - startOfYear.getTime() = difference in MILLISECONDS
    // - Dividing by msPerHour converts to hours (decimal)
    // - Math.floor() = JavaScript equivalent of Excel's INT() function
    const hoursElapsed = Math.floor(
      (selectedDateWithTime.getTime() - startOfYear.getTime()) / msPerHour
    );

    // C8: days in year (handle leap years)
    const daysInYear =
      (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;

    const totalHoursInYear = daysInYear * 24; // C8 * 24

    // Convert to Decimal for precise calculations
    const hoursElapsedDecimal = new Decimal(hoursElapsed);
    const totalHoursInYearDecimal = new Decimal(totalHoursInYear);

    // Fraction of year elapsed (up to the current hour)
    const fractionOfYear = hoursElapsedDecimal.div(totalHoursInYearDecimal);
    // Constants from your Excel mapping (using Decimal for precision)
    const jordanGrowthRate = new Decimal(0.019); // C6
    const nonJordanGrowthRate = new Decimal(0.018); // D6
    const jordanBasePopulation = new Decimal(8151989); // C7
    const nonJordanBasePopulation = new Decimal(3582046); // D7

    // First term: non‑Jordan population
    // EXP(fractionOfYear * nonJordanGrowthRate) * nonJordanBasePopulation
    const nonJordanExponent = fractionOfYear.mul(nonJordanGrowthRate);
    const nonJordanExpValue = nonJordanExponent.exp();
    const nonJordanPopulation = nonJordanExpValue
      .mul(nonJordanBasePopulation)
      .round(); // MROUND to nearest integer

    // Second term: Jordan population
    // EXP(fractionOfYear * jordanGrowthRate) * jordanBasePopulation
    const jordanExponent = fractionOfYear.mul(jordanGrowthRate);
    const jordanExpValue = jordanExponent.exp();
    const jordanPopulation = jordanExpValue.mul(jordanBasePopulation).round(); // MROUND to nearest integer

    // Return the sum as a number
    return nonJordanPopulation.plus(jordanPopulation).toNumber();
  }, [selectedDate]);

  // Calculate chart data based on selected date
  const chartData = useMemo(() => {
    // Configure Decimal.js to use 9 digits precision (to match Excel)
    Decimal.set({ precision: 9, rounding: Decimal.ROUND_HALF_UP });

    // Convert total population to Decimal for precise calculations
    const totalPopulationDecimal = new Decimal(totalPopulationValue);

    // Male percentage: 0.529 (52.9%)
    const malePercentage = new Decimal(0.529);
    // Female percentage: 0.471 (47.1%)
    const femalePercentage = new Decimal(0.471);

    // Calculate male and female populations using Decimal.js for precision
    // Male = total * 0.529, rounded to nearest integer
    const malePopulation = totalPopulationDecimal
      .mul(malePercentage)
      .round()
      .toNumber();

    // Female = total * 0.471, rounded to nearest integer
    const femalePopulation = totalPopulationDecimal
      .mul(femalePercentage)
      .round()
      .toNumber();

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
  }, [i18n, totalPopulationValue, theme]);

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
