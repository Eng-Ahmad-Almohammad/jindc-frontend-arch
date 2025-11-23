import { MapPinned, X, MoveRight, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { useGovernorateDetails } from '../lib/hooks/useGovernorateDetails';
import { Skeleton } from '@jindc/ui/components/skeleton';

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
  const governorateDetails = governorateDetailsList?.[0];

  // Get governorate-specific defaults (population and density)
  const govDefaults = GOVERNORATE_DEFAULTS[governorateCode];

  // Generate random defaults for other fields (birth rate, gender percentages)
  const randomDefaults = getRandomDefaults(governorateCode);

  // Use API data if available, otherwise fall back to governorate-specific defaults or static data
  const area = governorateDetails?.area;
  const density = governorateDetails?.density ?? govDefaults?.density ?? 250; // Fallback average if not in defaults

  const birthRate = governorateDetails?.births ?? randomDefaults.birthRate;

  const malePercentage =
    governorateDetails?.males ?? randomDefaults.malePercentage;

  const femalePercentage =
    governorateDetails?.females ?? randomDefaults.femalePercentage;

  // Format total population - priority: API > governorate defaults > calculated
  const totalPopulationValue = governorateDetails?.total_population
    ? governorateDetails.total_population
    : govDefaults?.population
      ? govDefaults.population
      : governorateDetails?.area && governorateDetails?.density
        ? Math.round(governorateDetails.area * governorateDetails.density)
        : (govDefaults?.population ?? 0);

  // Format with commas for display (same format as original component)
  const totalPopulation = totalPopulationValue.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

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
          label: t('totalArea'),
          value: `${area?.toLocaleString('en-US')} ${t('km2')}`,
          delay: '0.1s',
        },
        {
          label: t('populationDensity'),
          value: `${density.toLocaleString('en-US')} ${t('perKm2')}`,
          delay: '0.15s',
        },
        {
          label: t('birthRate'),
          value: `${birthRate.toFixed(1)}%`,
          delay: '0.2s',
        },
        {
          label: t('malePercentage'),
          value: `${malePercentage.toFixed(1)}%`,
          delay: '0.3s',
        },
        {
          label: t('femalePercentage'),
          value: `${femalePercentage.toFixed(1)}%`,
          delay: '0.35s',
        },
      ];

  return (
    <div className="flex-1 lg:flex-[1]  border-2 border-neutral-aqua20  rounded-lg shadow-lg bg-neutral-white/50 p-5  animate-fade-in max-w-[32rem]">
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
            <h2 className="text-lg font-medium text-brand-steel-blue">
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
          <X className="w-10 h-10 stroke-1 text-blue-800 " />
        </button>
      </div>
      <div className="flex items-center   mb-6">
        <Users width={45} height={45} className=" p-3  text-neutral-aqua" />
        <h2 className="text-xl px-2 font-light text-neutral-aqua">
          {t('PopulationClock')}
        </h2>
      </div>

      {/* Total Population */}
      <div
        className="flex items-center justify-center border-b-3 border-neutral-aqua pb-7 gap-1 flex-wrap"
        dir="ltr"
      >
        {isLoading
          ? // Skeleton for population display
            Array.from({ length: 12 }).map((_, index) => (
              <Skeleton
                key={index}
                className="h-[70px] min-w-[50px] rounded-xl"
              />
            ))
          : totalPopulation.split('').map((char: string, index: number) => {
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

      {/* Data Fields */}
      <div className="flex flex-col gap-4 pt-6">
        <span className="text-md text-brand-steel-blue">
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
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-5 w-24" />
                {/* Vertical gradient bar on right edge */}
                <div className="absolute right-0 top-0 bottom-0 w-2 rounded-r-lg bg-gradient-to-r from-brand-blue to-neutral-aqua" />
              </div>
            ))
          : dataFields.map((field, index) => (
              <div
                key={index}
                className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm flex items-center justify-between relative overflow-hidden animate-slide-in hover:shadow-md transition-all"
                style={{ animationDelay: field.delay }}
              >
                <span className="text-neutral-aqua font-medium text-base">
                  {field.label}:
                </span>
                <span className="text-neutral-dark-neutral font-light">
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
  );
}
