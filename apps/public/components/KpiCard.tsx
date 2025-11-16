import React from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';

interface KpiCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  trend?: 'up' | 'down' | null;
  trendColor?: string;
  date?: string | null;
}

export default function KpiCard({
  icon,
  label,
  value,
  trend = null,
  trendColor = '#22C55E',
}: KpiCardProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 bg-neutral-light-grey rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.08)] p-6 w-full max-w-sm mx-auto transition-transform duration-200 hover:shadow-[0_4px_12px_rgba(0,0,0,0.12)] hover:scale-[1.03]">
      {/* Icon Section */}
      <div className="flex items-center justify-center">{icon}</div>

      {/* Label Section */}
      <div className="text-center">
        <p className="text-xs font-medium text-neutral-dark-neutral">{label}</p>
      </div>

      {/* Value and Trend Section */}
      <div className="flex items-center justify-center gap-2">
        <span className="text-2xl font-semibold text-neutral-dark-neutral font-english">
          {value}
        </span>
        {trend && (
          <div className="flex items-center" style={{ color: trendColor }}>
            {trend === 'down' ? (
              <ArrowDown width={20} height={20} strokeWidth={2.5} />
            ) : (
              <ArrowUp width={20} height={20} strokeWidth={2.5} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
