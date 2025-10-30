'use client';
import {
  AArrowDown,
  AArrowUp,
  RotateCw,
  SunMedium,
  Moon,
  Eye,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import Image from 'next/image';

export interface AccessibilityProps {
  /**
   * Current dark mode state
   */
  isDark: boolean;
  /**
   * Function to toggle dark mode
   */
  toggleDark: () => void;
  /**
   * Current locale/language (e.g., 'en', 'ar')
   */
  currentLocale: string;
  /**
   * Current pathname
   */
  currentPathname: string;
  /**
   * Translation function that takes a key and returns the translated string
   */
  t: (key: string) => string;
  /**
   * Callback to handle language change
   * @param newLocale - The new locale to switch to
   * @param currentPathname - The current pathname
   */
  onLanguageChange: (newLocale: string, currentPathname: string) => void;
}

export default function Accessibility({
  isDark,
  toggleDark,
  currentLocale,
  currentPathname,
  t,
  onLanguageChange,
}: AccessibilityProps): React.ReactElement {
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
    onLanguageChange(newLocale, currentPathname);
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

  // Conditionally render content instead of early return to avoid breaking Rules of Hooks
  return (
    <div className="accessibility bg-[var(--accessibility)]  px-9 py-2 h-[24px] flex items-center justify-end gap-5  ">
      {mounted ? (
        <>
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
        </>
      ) : null}
    </div>
  );
}
