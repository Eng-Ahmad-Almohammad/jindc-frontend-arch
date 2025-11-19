import { Cloud, Sprout, Network, ShoppingCart, Truck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import * as LucideIcons from 'lucide-react';

interface MainSectorsProps {
  background: string;
  icon: string;
  name: string;
  description: string;
  id: number;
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
    ? ((LucideIcons as any)[toComponentName(icon)] as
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

  return (
    <div className="w-full group ">
      <div className="flex flex-col bg-neutral-white/50 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.08)] overflow-hidden transition-transform duration-200  ">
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
          <div className="absolute top-4 right-4  group-hover:top-20 group-hover:right-19 transition-all duration-400 ease-in-out">
            {SelectedIcon && (
              <SelectedIcon className="w-9 h-9 text-neutral-white flex-shrink-0 stroke-2" />
            )}
          </div>
          <div className="absolute right-35 bottom-10  group-hover:bottom-15 group-hover:right-32 transition-all duration-400 ease-in-out">
            <div className=" text-3xl md:text-4xl font-bold text-white drop-shadow-sm font-arabic">
              {name}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center text-center px-6 py-8 gap-6">
          <p className="text-brand-steel/80 leading-7 font-arabic">
            {description}
          </p>
          <button
            type="button"
            onClick={() => router.push(`/topics/${id}`)}
            className="inline-flex items-center justify-center  gap-2 rounded-lg bg-neutral-aqua px-6 py-1 text-white font-light shadow-md  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-neutral-aqua group-hover:bg-neutral-aqua/70"
          >
            <span className="text-xl">→</span> {t('viewData')}
          </button>
        </div>
      </div>
    </div>
  );
}
