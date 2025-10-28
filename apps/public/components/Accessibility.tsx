'use client';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import {
  AArrowDown,
  AArrowUp,
  RotateCw,
  SunMedium,
  Moon,
  Eye,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import i18nConfig from '@/i18nConfig';
import { useEffect, useState } from 'react';
import { useDarkreaderHook } from '@/lib/hooks/useDarkreader';
import Image from 'next/image';
export default function Accessibility(): React.ReactElement {
  const router = useRouter();
  const { t, i18n } = useTranslation('layout');
  const currentLocale = i18n.language;
  const currentPathname = usePathname();
  const { isDark, toggleDark } = useDarkreaderHook();
  const [mounted, setMounted] = useState(false);
  const [fontScale, setFontScale] = useState(1);
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [isGrayscale, setIsGrayscale] = useState(false);
  useEffect(() => {
    // Apply font scale using CSS zoom for better layout stability
    const style = document.createElement('style');
    style.id = 'font-scale-style';
    style.textContent = `
      html {
        zoom: ${fontScale} !important;
      }
    `;

    // Remove existing style if it exists
    const existingStyle = document.getElementById('font-scale-style');
    if (existingStyle) {
      existingStyle.remove();
    }

    document.head.appendChild(style);
  }, [fontScale]);

  useEffect(() => {
    document.body.style.filter = isHighContrast
      ? 'contrast(1.5)'
      : 'contrast(1)';
  }, [isHighContrast]);

  const resetSettings = () => {
    setFontScale(1);
    // setTheme('light');
    setIsHighContrast(false);
    setIsGrayscale(false);

    // Reset dark reader if it's active
    if (isDark) {
      toggleDark();
    }

    // Clear localStorage values
    localStorage.removeItem('fontScale');
    localStorage.removeItem('isGrayscale');
    localStorage.removeItem('isHighContrast');
    localStorage.removeItem('isDarkMode');
  };

  useEffect(() => setMounted(true), []);

  // Load saved accessibility settings from localStorage on mount
  useEffect(() => {
    if (!mounted) return;

    const savedFontScale = localStorage.getItem('fontScale');
    const savedIsGrayscale = localStorage.getItem('isGrayscale');
    const savedIsHighContrast = localStorage.getItem('isHighContrast');

    if (savedFontScale) {
      setFontScale(parseFloat(savedFontScale));
    }
    if (savedIsGrayscale) {
      setIsGrayscale(savedIsGrayscale === 'true');
    }
    if (savedIsHighContrast) {
      setIsHighContrast(savedIsHighContrast === 'true');
    }
  }, [mounted]);

  // Save font scale to localStorage when it changes
  useEffect(() => {
    if (mounted) {
      localStorage.setItem('fontScale', fontScale.toString());
    }
  }, [fontScale, mounted]);

  // Save grayscale setting to localStorage when it changes
  useEffect(() => {
    if (mounted) {
      localStorage.setItem('isGrayscale', isGrayscale.toString());
    }
  }, [isGrayscale, mounted]);

  // Save high contrast setting to localStorage when it changes
  useEffect(() => {
    if (mounted) {
      localStorage.setItem('isHighContrast', isHighContrast.toString());
    }
  }, [isHighContrast, mounted]);

  // Scroll event listener to change header background

  const handleLanguageChange = () => {
    const newLocale = currentLocale === 'en' ? 'ar' : 'en';

    // set cookie for next-i18n-router
    const days = 30;
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    const expires = date.toUTCString();
    document.cookie = `NEXT_LOCALE=${newLocale};expires=${expires};path=/`;

    // redirect to the new locale path
    if (
      currentLocale === i18nConfig.defaultLocale &&
      !i18nConfig.prefixDefault
    ) {
      router.push('/' + newLocale + currentPathname);
    } else {
      router.push(
        currentPathname.replace(`/${currentLocale}`, `/${newLocale}`)
      );
    }

    router.refresh();
  };

  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    if (isGrayscale) {
      root.style.filter = 'grayscale(1)';
    } else {
      root.style.filter = 'none';
    }

    // تنظيف عند فك المكون
    return () => {
      root.style.filter = 'none';
    };
  }, [isGrayscale, mounted]);
  if (!mounted) return <></>;
  // أضف هذا السطر بدل الكود السابق تبع isHighContrast
  return (
    <div className="accessibility bg-[var(--accessibility)]  px-9 py-2 h-[24px] flex items-center justify-end gap-5  ">
      {/* Accessibility icons */}
      <div className="flex items-center gap-2">
        <button onClick={resetSettings} title="Reset settings">
          <RotateCw width={15} height={15} />
        </button>

        <button
          onClick={() => setFontScale((p) => Math.max(0.8, p - 0.1))}
          title="Decrease font size"
        >
          <AArrowDown width={16} height={16} />
        </button>

        <button
          onClick={() => setFontScale((p) => Math.min(1.5, p + 0.1))}
          title="Increase font size"
        >
          <AArrowUp width={16} height={16} />
        </button>

        <button
          onClick={() => {
            // setTheme('light');
            if (isDark) {
              toggleDark();
            }
          }}
          title="Light mode"
          className={!isDark ? 'opacity-100' : 'opacity-50'}
        >
          <SunMedium width={16} height={16} />
        </button>

        <button
          onClick={() => {
            // setTheme('dark');
            if (!isDark) {
              toggleDark();
            }
          }}
          title="Dark mode"
          className={isDark ? 'opacity-100' : 'opacity-50'}
        >
          <Moon width={13} height={13} />
        </button>

        <button
          onClick={() => setIsGrayscale((p) => !p)}
          title="Grayscale mode"
          className={isGrayscale ? 'opacity-100' : 'opacity-50'}
        >
          <Eye width={16} height={16} strokeWidth={1.5} />
        </button>
      </div>
      {/* Language selector with speech bubble icon */}
      <button
        onClick={handleLanguageChange}
        className="flex items-center gap-2 text-gray-700 hover:bg-gray-200 rounded transition-colors "
      >
        <span className="text-sm font-medium text-[var(--accessibility-foreground)]">
          {t('language')}
        </span>
        <Image
          src="Language.svg"
          width={16}
          height={16}
          alt="Language"
          className="text-black"
        />
      </button>
    </div>
  );
}
