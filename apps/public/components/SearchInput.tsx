import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function SearchInput({
  placeholder,
  showIcon,
  showButton = false,
  ButtonText,
}: {
  placeholder: string;
  showIcon?: boolean;
  showButton?: boolean;
  ButtonText?: string;
}) {
  const { t, i18n } = useTranslation('homepage');
  const language = i18n.language as unknown as 'en' | 'ar';
  return (
    <div className="relative">
      {showIcon && (
        <Search
          className={`absolute ${language === 'ar' ? 'right-4' : 'left-4'} top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-aqua`}
        />
      )}
      <input
        type="text"
        placeholder={placeholder}
        className={`w-full ${showIcon ? 'px-10' : 'px-6'} py-4 h-[56px]  text-right border-2 border-gray-200 rounded-full focus:outline-none focus:border-blue-500 bg-white`}
        dir="rtl"
        aria-label="Search"
      />

      {showButton && (
        <button
          className={`absolute ${language === 'ar' ? 'left-3' : 'right-3'} top-1/2 transform -translate-y-1/2 bg-neutral-aqua text-white px-8 py-3 rounded-full text-sm font-light`}
        >
          {ButtonText}
        </button>
      )}
    </div>
  );
}
