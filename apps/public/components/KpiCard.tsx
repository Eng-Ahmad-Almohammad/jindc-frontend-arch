import React from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface KpiCardProps {
  selectedIcon: string;
  label: string;
  value: string | number;
  trend?: 'up' | 'down' | null;
  trendColor?: string;
  date?: string | null;
  description?: string | number;
}

export default function KpiCard({
  selectedIcon,
  label,
  value,
  trend = null,
  description,
  date = null,
}: KpiCardProps) {
  const { i18n } = useTranslation('common');
  const SelectedIcon = selectedIcon
    ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ((LucideIcons as any)[toComponentName(selectedIcon)] as
        | React.ComponentType<{ className?: string }>
        | undefined)
    : null;
  function toComponentName(iconKey: string): string {
    return iconKey
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('');
  }

  return (
    <div
      className="
  flex flex-col items-center dark:!bg-none
  dark:!bg-gradient-dark dark:border-border-primary dark:border-2   dark:hover:shadow-drop-shadow
  justify-between h-full gap-2 
  bg-neutral-white/50 rounded-2xl  
  p-6 w-full max-w-sm mx-auto
shadow-[0_2px_8px_rgba(0,0,0,0.08)]  transition-all duration-300 ease-in-out
  bg-gradient-to-r from-gray-200 to-gray-50
  hover:bg-gradient-to-l
  
"
    >
      {' '}
      {/* Icon Section */}
      <div className="flex items-center p-2 border-2 border-neutral-aqua bg-neutral-icon-bg10 rounded-full justify-center">
        {SelectedIcon && (
          <SelectedIcon className="w-7 h-7 text-neutral-aqua flex-shrink-0 stroke-2" />
        )}
      </div>
      {/* Label Section */}
      <div className="text-center">
        <p className="text-md font-medium dark:text-neutral-white text-brand-steel-blue">
          {label}
        </p>
      </div>
      {date && (
        <span className="text-lg dark:text-neutral-white text-brand-steel-blue">
          {date}
        </span>
      )}
      {/* Value and Trend Section */}
      <div className="flex items-center justify-center gap-2">
        {trend && (
          <div className="flex items-center dark:text-neutral-white text-brand-steel-blue">
            {trend === 'down' ? (
              <TrendingDown width={30} height={30} strokeWidth={2} />
            ) : (
              <TrendingUp width={30} height={30} strokeWidth={2} />
            )}
          </div>
        )}
        <span className="text-3xl  font-medium tracking-widest   dark:text-neutral-white text-brand-steel-blue ">
          {value}
        </span>
      </div>
      {description && (
        <div className="border-t border-neutral-rich-black/20 w-full justify-center items-center flex dark:border-border-primary">
          <span className="text-md text-brand-steel-blue dark:text-neutral-white/50">
            {i18n.language === 'ar' ? 'القيمة السابقة' : 'Last Value'}:{' '}
            {description}
          </span>
        </div>
      )}
    </div>
  );
}
