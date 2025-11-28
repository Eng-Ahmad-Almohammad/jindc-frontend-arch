'use client';
import { useTranslation } from 'react-i18next';
import { useRouter, usePathname } from 'next/navigation';
import AccessibilityBase from '@jindc/ui/components/Accessibility';
import i18nConfig from '@/i18nConfig';
import { useTheme } from 'next-themes';

/**
 * Accessibility wrapper component for the public app
 * This wrapper connects the base Accessibility component from the UI package
 * with the public app's i18n, routing, and dark mode implementations
 */
export default function Accessibility(): React.ReactElement {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const toggleDark = () => setTheme(isDark ? 'light' : 'dark');

  const router = useRouter();
  const { t, i18n } = useTranslation('layout');
  const currentLocale = i18n.language;
  const currentPathname = usePathname();

  const handleLanguageChange = (newLocale: string, currentPathname: string) => {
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

  return (
    <AccessibilityBase
      isDark={isDark}
      toggleDark={toggleDark}
      currentLocale={currentLocale}
      currentPathname={currentPathname}
      t={t}
      onLanguageChange={handleLanguageChange}
    />
  );
}
