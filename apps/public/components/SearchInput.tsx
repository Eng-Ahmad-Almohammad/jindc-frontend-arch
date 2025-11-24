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
  const { i18n } = useTranslation('homepage');
  const language = i18n.language as unknown as 'en' | 'ar';
  return (
    <div className="relative flex border-2 border-gray-200 rounded-full focus:outline-none focus:border-blue-500 bg-white">
      {showIcon && (
        <Search
          className={`absolute ${language === 'ar' ? 'right-4' : 'left-4'} top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-aqua`}
        />
      )}
      <input
        type="text"
        placeholder={placeholder}
        className={`w-full ${showIcon ? 'px-10' : 'px-6'} py-4 h-[56px]  text-right focus:outline-none `}
        aria-label="Search"
      />

      {showButton && (
        <button
          className={`  bg-neutral-aqua text-white m-1 px-8 py-2 rounded-full text-sm font-light`}
        >
          {ButtonText}
        </button>
      )}
    </div>
  );
}
