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
  Search,
  LogIn,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import i18nConfig from '@/i18nConfig';
import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';

import Image from 'next/image';
export default function MainNavbar(): React.ReactElement {
  const router = useRouter();
  const { t, i18n } = useTranslation('layout');
  const currentLocale = i18n.language;
  const currentPathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [fontScale, setFontScale] = useState(1);
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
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
    setTheme('light');
    setIsHighContrast(false);
    setIsGrayscale(false);

    // Clear localStorage values
    localStorage.removeItem('fontScale');
    localStorage.removeItem('isGrayscale');
    localStorage.removeItem('isHighContrast');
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
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const threshold = 100 * 100; // Change background after scrolling 100vh
      setIsScrolled(scrollTop > threshold);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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

  const navList = {
    home: {
      name: t('home'),
      path: '/',
    },
    BoardData: {
      name: t('BoardData'),
      path: '/board-data',
    },
    services: {
      name: t('services'),
      path: '/services',
    },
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
    <div
      className={`border-b h-[114px] flex flex-col border-gray-200 sticky top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        isScrolled ? 'bg-white/95 backdrop-blur-sm shadow-lg' : 'bg-transparent'
      }`}
    >
      <div className="accessibility bg-[var(--accessibility)] px-9 py-2 h-[24px] flex items-center justify-end gap-5  ">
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
            onClick={() => setTheme('light')}
            title="Light mode"
            className={theme === 'light' ? 'opacity-100' : 'opacity-50'}
          >
            <SunMedium width={16} height={16} />
          </button>

          <button
            onClick={() => setTheme('dark')}
            title="Dark mode"
            className={theme === 'dark' ? 'opacity-100' : 'opacity-50'}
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
            {currentLocale === 'en' ? 'العربية' : 'English'}
          </span>
          <Image src="Language.svg" width={16} height={16} alt="Language" />
        </button>
      </div>
      <div className="min-w-7xl h-full px-4 sm:px-6 lg:px-8">
        <div className="flex h-full items-center justify-between ">
          <div className="flex items-center gap-2">
            <div className="flex items-center">
              <Image src="/DOSLogo.png" alt="logo" width={86} height={80} />
            </div>
            <div className="flex items-center gap-4">
              <div className="flex gap-2">
                {Object.values(navList).map((item) => (
                  <button
                    key={item.path}
                    className="px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:text-gray-700"
                    onClick={() => router.push(item.path)}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
              {/* <LanguageChanger /> */}
            </div>
          </div>
          <div className="flex items-center gap-2 ">
            <div className="flex items-center gap-2">
              <span className="px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:text-gray-700">
                البحث
              </span>
              <Search width={16} height={16} className="text-gray-500" />
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:text-gray-700">
                {' '}
                تسجيل دخول
              </span>
              <LogIn width={16} height={16} className="text-gray-500" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
