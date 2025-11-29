import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@jindc/ui/lib/utils';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function SearchInput({
  placeholder,
  showIcon,
  showButton = false,
  ButtonText,
  className,
}: {
  placeholder?: string;
  showIcon?: boolean;
  showButton?: boolean;
  ButtonText?: string;
  className?: string;
}) {
  const { i18n, t } = useTranslation('homepage');
  const language = i18n.language as unknown as 'en' | 'ar';
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  return (
    <div
      className={cn(
        `relative flex border-2 border-gray-200 dark:border-2 dark:border-border-primary rounded-full focus:outline-none focus:border-blue-500 bg-white dark:bg-background`,
        className
      )}
    >
      {showIcon && (
        <Search
          className={`absolute ${language === 'ar' ? 'right-4' : 'left-4'} top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-aqua`}
        />
      )}
      <input
        type="text"
        placeholder={placeholder || t('searchPlaceholder')}
        className={`w-full ${showIcon ? 'px-10' : 'px-6'} py-4 h-[56px]  text-right focus:outline-none `}
        aria-label="Search"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      {showButton && (
        <button
          className={` cursor-pointer hover:shadow-drop-shadow transition-all duration-300 bg-neutral-aqua dark:bg-neutral-icon text-white m-2 px-8 py-2 rounded-full text-md font-light`}
          onClick={() => {
            router.push(`/search/${searchTerm}`);
          }}
        >
          {ButtonText}
        </button>
      )}
    </div>
  );
}
