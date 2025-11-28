import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import * as LucideIcons from 'lucide-react';

interface MainSectorsProps {
  background: string;
  icon: string | 'tree';
  name: string;
  description: string;
  id: string;
}
export default function MainSectors({
  background,
  icon,
  name,
  description,
  id,
}: MainSectorsProps) {
  const router = useRouter();
  const { t } = useTranslation('mainTopics');
  const SelectedIcon = icon
    ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ((LucideIcons as any)[toComponentName(icon)] as
        | React.ComponentType<{ className?: string }>
        | undefined)
    : null;
  function toComponentName(iconKey: string): string {
    return iconKey
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('');
  }

  // Check if background is a URL (starts with http:// or https://)
  const isUrl =
    background.startsWith('http://') || background.startsWith('https://');
  const backgroundImage = isUrl ? background : `/${background}`;

  // Limit name to first 2 words
  const truncatedName = name.split(' ').slice(0, 2).join(' ');

  // Check if name has more than 10 letters (excluding spaces)
  const nameLength = name.replace(/\s/g, '').length;
  const isLongName = nameLength > 20;

  return (
    <div className="w-full group h-full min-h-[290px] ">
      <div className="flex flex-col dark:bg-gradient-dark dark:border-border-primary dark:border-2 dark:shadow-drop-shadow bg-neutral-white/50 h-full justify-between rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.08)] overflow-hidden transition-transform duration-200  ">
        <div className="relative h-44 overflow-hidden ">
          <div
            className="absolute inset-0 bg-cover bg-center  transition-transform duration-500 ease-out group-hover:scale-150"
            style={{ backgroundImage: `url(${backgroundImage})` }}
          />
          <div
            className="absolute inset-0"
            style={{ backgroundColor: 'rgba(0, 191, 255, 0.5)' }}
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-black/10 via-black/10 to-black/10 " />
          {/* Icon - starts in top-right corner, moves to center (slightly above) on hover, hidden if long name */}
          <div
            className={`absolute top-4 right-4 group-hover:top-[40%]  group-hover:right-1/3 group-hover:-translate-x-1/2 group-hover:-translate-y-1/2 transition-all duration-500 ease-out z-10 will-change-transform ${isLongName ? 'group-hover:opacity-0 group-hover:invisible' : ''}`}
          >
            {SelectedIcon && (
              <SelectedIcon className="w-9 h-9 text-neutral-white flex-shrink-0 stroke-2" />
            )}
          </div>
          {/* Name - starts in bottom-left corner, moves to center (slightly below) on hover */}
          <div
            className={`absolute bottom-10 left-4  group-hover:bottom-auto group-hover:left-[53%] group-hover:-translate-x-1/2 group-hover:-translate-y-1/2 transition-all duration-500 ease-out z-10 will-change-transform ${isLongName ? 'group-hover:top-[50%]' : 'group-hover:top-[60%]'}`}
          >
            {/* Show truncated name by default, full name on hover if long */}
            <div
              className={`text-2xl md:text-2xl font-bold text-white drop-shadow-sm font-arabic text-center ${isLongName ? '' : 'whitespace-nowrap'}`}
            >
              <span
                className={`${isLongName ? 'group-hover:hidden transition-opacity duration-300' : ''}`}
              >
                {truncatedName}
              </span>
              {isLongName && (
                <span className="hidden group-hover:inline transition-opacity duration-300">
                  {name}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center text-center px-6 py-8 gap-6">
          <p className="text-brand-steel/80 dark:text-neutral-white word-break leading-7 line-clamp-2">
            {description}
          </p>
          <button
            type="button"
            onClick={() => {
              router.push(`/topics/${id}`);
            }}
            className="inline-flex items-center justify-center  gap-2 rounded-lg bg-neutral-aqua px-6 py-1 text-white font-light shadow-md  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-neutral-aqua group-hover:bg-neutral-aqua/70"
          >
            {t('viewData')}
          </button>
        </div>
      </div>
    </div>
  );
}
