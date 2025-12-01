import { MapPinned, X, MoveRight, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { useGovernorateDetails } from '../lib/hooks/useGovernorateDetails';
import { Skeleton } from '@jindc/ui/components/skeleton';
import { NumberCounter } from './counter';
import Decimal from 'decimal.js';
import { useMemo } from 'react';

interface GovernorateDetailsPanelProps {
  governorateCode: string;
  onClose: () => void;
}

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

// Governorate population calculation data
// D6 = growth rate (per governorate)
// D7 = population at end of 2024 (per governorate)
// This object can be filled with real data from API
const GOVERNORATE_POPULATION_DATA: Record<
  string,
  {
    growthRate: number; // D6: معدل النمو (e.g., 0.019)
    populationEndOf2024: number; // D7: عدد السكان نهاية 2024 (e.g., 4,920,081)
  }
> = {
  // Empty structure - to be filled with real data
  'JO-IR': { growthRate: 0.019, populationEndOf2024: 2173212 },
  'JO-AJ': { growthRate: 0.019, populationEndOf2024: 216230 },
  'JO-JA': { growthRate: 0.019, populationEndOf2024: 291035 },
  'JO-MA': { growthRate: 0.019, populationEndOf2024: 675178 },
  'JO-BA': { growthRate: 0.019, populationEndOf2024: 603670 },
  'JO-AM': { growthRate: 0.019, populationEndOf2024: 4920081 },
  'JO-AZ': { growthRate: 0.019, populationEndOf2024: 1675724 },
  'JO-MD': { growthRate: 0.019, populationEndOf2024: 232259 },
  'JO-KA': { growthRate: 0.019, populationEndOf2024: 388691 },
  'JO-AT': { growthRate: 0.019, populationEndOf2024: 118233 },
  'JO-MN': { growthRate: 0.019, populationEndOf2024: 194516 },
  'JO-AQ': { growthRate: 0.023, populationEndOf2024: 245205 },
};

/**
 * Generate deterministic random values based on governorate code
 * This ensures each governorate gets different default values that are consistent
 */
function getRandomDefaults(code: string) {
  // Simple hash function to generate consistent pseudo-random numbers
  let hash = 0;
  for (let i = 0; i < code.length; i++) {
    const char = code.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }

  // Generate values based on hash
  const seed2 = Math.abs(hash * 7919); // Prime multiplier for variety
  const seed3 = Math.abs(hash * 2659); // Another prime for more variety

  // Birth rate: 1.8-3.2%
  const birthRate = 1.8 + (seed2 % 140) / 100;

  // Male percentage: 50-53%
  const malePercentage = 50 + (seed3 % 300) / 100;
  const femalePercentage = 100 - malePercentage;

  return {
    birthRate: Math.round(birthRate * 10) / 10, // Round to 1 decimal
    malePercentage: Math.round(malePercentage * 10) / 10, // Round to 1 decimal
    femalePercentage: Math.round(femalePercentage * 10) / 10, // Round to 1 decimal
  };
}

export function GovernorateDetailsPanel({
  governorateCode,
  onClose,
}: GovernorateDetailsPanelProps) {
  const { t, i18n } = useTranslation('homepage');
  const router = useRouter();
  const language = i18n.language;

  // Get current year dynamically
  const currentYear = new Date().getFullYear();

  // Fetch governorate details from API
  const { data: governorateDetailsList, isLoading } = useGovernorateDetails(
    governorateCode,
    {
      enabled: !!governorateCode,
    }
  );
  console.log(governorateDetailsList);
  const governorateDataList = {
    'JO-MN': {
      // Ma'an (معان)
      area: 32832,
      population: 191100,
      density: 5.8,
      unemploymentRate: 23.5,
      water: 222.2,
    },
    'JO-KA': {
      // Karak (الكرك)
      area: 3495,
      population: 381900,
      density: 109.3,
      unemploymentRate: 20.7,
      water: 157.8,
    },
    'JO-MD': {
      // Madaba (مادبا)
      area: 940,
      population: 228200,
      density: 242.8,
      unemploymentRate: 21,
      water: 134.5,
    },
    'JO-BA': {
      // Balqa (البلقاء)
      area: 1120,
      population: 593200,
      density: 529.5,
      unemploymentRate: 23.3,
      water: 242.5,
    },
    'JO-JA': {
      // Jerash (جرش)
      area: 410,
      population: 286000,
      density: 697.9,
      unemploymentRate: 22.1,
      water: 84.3,
    },
    'JO-AJ': {
      // Ajloun (عجلون)
      area: 420,
      population: 212500,
      density: 506.4,
      unemploymentRate: 21.4,
      water: 85.1,
    },
    'JO-IR': {
      // Irbid (إربد)
      area: 1572,
      population: 2135400,
      density: 1358.6,
      unemploymentRate: 23.8,
      water: 77.6,
    },
    'JO-MA': {
      // Mafraq (المفرق)
      area: 26551,
      population: 663400,
      density: 25,
      unemploymentRate: 24.3,
      water: 150.3,
    },
    'JO-AT': {
      // Tafilah (الطفيلة)
      area: 2210,
      population: 116200,
      density: 52.6,
      unemploymentRate: 23.3,
      water: 202.8,
    },
    'JO-AQ': {
      // Aqaba (العقبة)
      area: 6905,
      population: 227000,
      density: 32.9,
      unemploymentRate: 18.5,
      water: 302.9,
    },
    'JO-AM': {
      // Amman (عمان)
      area: 7579,
      population: 4834500,
      density: 637.9,
      unemploymentRate: 21.2,
      water: 125.4,
    },
    'JO-AZ': {
      // Zarqa (الزرقاء)
      area: 4761,
      population: 1646600,
      density: 345.8,
      unemploymentRate: 21.1,
      water: 103,
    },
  };

  const governorateDetails = governorateDetailsList?.[0];
  const governorateData =
    governorateDataList[governorateCode as keyof typeof governorateDataList];
  // Get governorate-specific defaults (population and density)
  const govDefaults = GOVERNORATE_DEFAULTS[governorateCode];

  // Generate random defaults for other fields (birth rate, gender percentages)
  const randomDefaults = getRandomDefaults(governorateCode);

  // Use API data if available, otherwise fall back to governorate-specific defaults or static data
  const area = governorateData?.area;
  const density = governorateData?.density ?? govDefaults?.density ?? 250; // Fallback average if not in defaults

  const population = governorateData?.population ?? randomDefaults.birthRate;

  const unemploymentRate = governorateData?.unemploymentRate;

  const water = governorateData?.water;

  // Get governorate population calculation data
  const governoratePopData =
    GOVERNORATE_POPULATION_DATA[
      governorateCode as keyof typeof GOVERNORATE_POPULATION_DATA
    ];

  // Calculate total population using Excel-like formula
  // Formula: MROUND(EXP(INT((-C9+NOW())*24)/(C8*24)*D6)*D7, 1)
  // C9 = 1/1/2025 (start of year)
  // TODAY() = current date
  // C8 = 365 (days in year)
  // D6 = growth rate (per governorate)
  // D7 = population at end of 2024 (per governorate)
  const totalPopulationValue = useMemo(() => {
    // If no governorate population data, fall back to existing logic
    if (!governoratePopData || governoratePopData.populationEndOf2024 === 0) {
      return governorateDetails?.total_population
        ? governorateDetails.total_population
        : govDefaults?.population
          ? govDefaults.population
          : governorateDetails?.area && governorateDetails?.density
            ? Math.round(governorateDetails.area * governorateDetails.density)
            : (govDefaults?.population ?? 0);
    }

    // Configure Decimal.js to use 9 digits precision (to match Excel)
    Decimal.set({ precision: 9, rounding: Decimal.ROUND_HALF_UP });

    const now = new Date();
    const year = now.getFullYear();

    // C9: start of current year (1/1/{year})
    const startOfYear = new Date(year, 0, 1);

    const msPerHour = 60 * 60 * 1000; // milliseconds in one hour

    // Excel formula: INT((-C9 + NOW()) * 24)
    // Calculate hours elapsed from start of year to now
    const hoursElapsed = Math.floor(
      (now.getTime() - startOfYear.getTime()) / msPerHour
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

    // D6: growth rate (per governorate)
    const growthRate = new Decimal(governoratePopData.growthRate);
    // D7: population at end of 2024 (per governorate)
    const basePopulation = new Decimal(governoratePopData.populationEndOf2024);

    // Calculate: EXP(fractionOfYear * growthRate) * basePopulation
    const exponent = fractionOfYear.mul(growthRate);
    const expValue = exponent.exp();
    const population = expValue.mul(basePopulation).round(); // MROUND to nearest integer

    return population.toNumber();
  }, [governoratePopData, governorateDetails, govDefaults]);

  // Prepare data fields with translations (only compute when not loading)
  const dataFields = isLoading
    ? [
        { label: '', value: '', delay: '0.1s' },
        { label: '', value: '', delay: '0.15s' },
        { label: '', value: '', delay: '0.2s' },
        { label: '', value: '', delay: '0.3s' },
        { label: '', value: '', delay: '0.35s' },
      ]
    : [
        {
          label: t('area'),
          value: `${area?.toLocaleString('en-US')} ${t('km2')}`,
          delay: '0.1s',
        },
        {
          label: t('population'),
          value: `${population.toLocaleString('en-US')}`,
          delay: '0.15s',
        },
        {
          label: t('density'),
          value: `${density.toFixed(1)}`,
          delay: '0.2s',
        },
        {
          label: t('unemploymentRate'),
          value: `${unemploymentRate.toFixed(1)}%`,
          delay: '0.3s',
        },
        {
          label: t('water'),
          value: `${water.toFixed(1)}`,
          delay: '0.35s',
        },
      ];

  return (
    <div className="flex-1 lg:flex-[1] dark:bg-gradient-dark dark:border-border-primary dark:border-2 dark:shadow-drop-shadow  border-2 border-neutral-aqua20  rounded-lg shadow-lg bg-neutral-white/50 p-5  animate-fade-in max-w-[32rem]">
      {/* Header with close button */}
      <div className="flex items-center justify-between  mb-6">
        <div className="flex items-center gap-3">
          {/* Location Icon */}

          <MapPinned
            width={60}
            height={60}
            className=" p-3 border-1 border-neutral-aqua bg-neutral-icon-bg10 stroke-1 rounded-xl text-neutral-aqua"
          />
          <div>
            <h2 className="text-lg font-medium text-brand-steel-blue dark:text-neutral-white">
              {language === 'ar'
                ? governorateDetails?.name_ar
                : governorateDetails?.name_en}
            </h2>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Close panel"
        >
          <X className="w-10 h-10 stroke-1 text-neutral-aqua " />
        </button>
      </div>
      <div className="flex items-center   mb-6">
        <Users width={45} height={45} className=" p-3  text-neutral-aqua" />
        <h2 className="text-xl px-2 font-light text-neutral-aqua">
          {t('PopulationClock')}
        </h2>
      </div>

      {/* Total Population */}
      <div className=" pb-7 ">
        {/* {isLoading ? (
          // Skeleton for population display
          Array.from({ length: 8 }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-[70px] min-w-[50px]  p-2 rounded-xl"
            />
          ))
        ) : ( */}
        <div className="mb-6 text-center">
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
        {/* )} */}

        <div className="text-lg font-light text-brand-steel-blue dark:text-neutral-white mx-6 mb-4">
          {t('populationGrowth')}
        </div>

        {/* Data Fields */}
        <div className="flex flex-col gap-4 pt-6">
          <span className="text-md text-brand-steel-blue dark:text-neutral-white">
            {t('data2024', { year: currentYear })}
          </span>

          {/* Data fields with skeleton loading */}
          {isLoading
            ? dataFields.map((field, index) => (
                <div
                  key={index}
                  className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm flex items-center justify-between relative overflow-hidden"
                  style={{ animationDelay: field.delay }}
                >
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-5 w-full" />
                  {/* Vertical gradient bar on right edge */}
                  <div className="absolute right-0 top-0 bottom-0 w-2 rounded-r-lg bg-gradient-to-r from-brand-blue to-neutral-aqua" />
                </div>
              ))
            : dataFields.map((field, index) => (
                <div
                  key={index}
                  className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm flex items-center justify-between relative overflow-hidden animate-slide-in hover:shadow-md transition-all dark:bg-gradient-dark dark:border-border-primary dark:border-2 dark:shadow-drop-shadow"
                  style={{ animationDelay: field.delay }}
                >
                  <span className="text-neutral-aqua font-medium text-base">
                    {field.label}:
                  </span>
                  <span className="text-neutral-dark-neutral font-light dark:text-neutral-white/80">
                    {field.value}
                  </span>
                  {/* Vertical gradient bar on right edge */}
                  <div className="absolute right-0 top-0 bottom-0 w-2 rounded-r-lg bg-gradient-to-r from-brand-blue to-neutral-aqua" />
                </div>
              ))}
        </div>

        {/* View Details Link */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <button
            className="w-full cursor-pointer flex items-center justify-center gap-2  hover:text-neutral-aqua font-medium transition-colors"
            onClick={() => {
              router.push(`/governorate/${governorateCode}`);
            }}
          >
            <MoveRight className="w-5 h-5 " />
            <span>{t('Details')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
