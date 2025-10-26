import {
  X,
  Info,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import clsx from 'clsx';
import React from 'react';

export type ToastType = 'normal' | 'info' | 'error' | 'warning' | 'success';

interface AlertToastProps {
  type?: ToastType;
  title: string;
  message: string;
  onDismiss?: () => void;
  dir?: 'rtl' | 'ltr';
}

const toastStyles: Record<
  ToastType,
  {
    color: string;
    iconBg: string;
    icon: React.ReactNode;
  }
> = {
  normal: {
    color: 'border-[#E5E7EB] border-opacity-70',
    iconBg: 'bg-[#F9FAFB]',
    icon: <Info className="w-4 h-4 text-[#161616]" />,
  },
  info: {
    color: 'border-[#1570EF] border-opacity-70',
    iconBg: 'bg-[#EFF8FF]',
    icon: <Info className="w-4 h-4 text-[#175CD3]" />,
  },
  error: {
    color: 'border-[#D92D20] border-opacity-70',
    iconBg: 'bg-[#FEF3F2]',
    icon: <AlertTriangle className="w-4 h-4 text-[#D92D20]" />,
  },
  warning: {
    color: 'border-[#DC6803] border-opacity-70',
    iconBg: 'bg-[#FFFAEB]',
    icon: <AlertCircle className="w-4 h-4 text-[#B54708]" />,
  },
  success: {
    color: 'border-[#079455] border-opacity-70',
    iconBg: 'bg-[#ECFDF3]',
    icon: <CheckCircle2 className="w-4 h-4 text-[#067647]" />,
  },
};

const AlertToast = ({
  type = 'normal',
  title,
  message,
  onDismiss,
  dir = 'ltr',
}: AlertToastProps) => {
  const { color, iconBg, icon } = toastStyles[type];
  const rtl = dir === 'rtl';

  return (
    <div
      className={clsx(
        'relative w-[500px] bg-white rounded-xl shadow-md p-5 text-sm',
        'inline-flex gap-3 text-gray-800',
        // Conditional border direction and color
        rtl ? 'border-r-[8px]' : 'border-l-[8px]',
        color
      )}
      dir={dir}
    >
      {/* Icon */}
      <div
        className={clsx(
          'flex-shrink-0 mt-1',
          iconBg,
          'rounded-full w-8 h-8 flex items-center justify-center'
        )}
      >
        {icon}
      </div>
      <div
        className={clsx(
          'flex items-start gap-4 w-full',
          rtl ? 'flex-row-reverse' : 'flex-row'
        )}
      >
        {/* Content */}
        <div className="flex-1 relative">
          <h4
            className={clsx(
              'font-bold text-base mb-1',
              rtl ? 'text-right' : 'text-left'
            )}
          >
            {title}
          </h4>

          {/* Close button */}
          <button
            onClick={onDismiss}
            className={clsx(
              'absolute top-0 text-gray-400 hover:text-gray-700 focus:outline-none',
              rtl ? 'left-0' : 'right-0'
            )}
          >
            <X className="w-4 h-4" />
          </button>

          {/* Message */}
          <p
            className={clsx(
              'leading-relaxed text-sm text-gray-600',
              rtl ? 'text-right' : 'text-left'
            )}
          >
            {message}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AlertToast;
