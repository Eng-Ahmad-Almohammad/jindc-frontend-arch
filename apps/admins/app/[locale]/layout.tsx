import type { Metadata } from 'next';
import '../globals.css';
import { dir } from 'i18next';
import i18nConfig from '@/i18nConfig';
import initTranslations from '@/app/i18n';
import TranslationsProvider from '@/components/TranslationsProvider';
import { ReactQueryProvider } from '@/components/ReactQueryProvider';
import { Toaster } from 'react-hot-toast';
import MainNavbar from '@/components/navigations/MainNav';
import SidebarWrapper from '@/components/navigations/SidebarWrapper';
import { LoadingOverlayProvider } from '@jindc/ui/components/loading-overlay-provider';
import AccessibilityWrapper from '@jindc/ui/components/AccessibilityWrapper';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  description: 'JINDC Admin Dashboard',
};

export function generateStaticParams() {
  return i18nConfig.locales.map((locale) => ({ locale }));
}

const i18nNamespaces = ['common', 'layout'];

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  params: Promise<{ locale: string }>;
  children: React.ReactNode;
}>): Promise<React.ReactElement> {
  const { locale } = await params;
  const { resources } = await initTranslations(locale, i18nNamespaces);

  return (
    <html
      lang={locale}
      dir={dir(locale)}
      className={`${locale === 'ar' ? 'font-arabic' : 'font-english'}`}
    >
      <body className="antialiased min-h-screen overflow-x-hidden bg-main-background">
        <AccessibilityWrapper>
          <TranslationsProvider
            namespaces={i18nNamespaces}
            locale={locale}
            resources={resources}
          >
            <LoadingOverlayProvider>
              <MainNavbar />
              <div className="relative w-full">
                <SidebarWrapper />
                <ReactQueryProvider>
                  <div
                    className={`w-full flex justify-center ${
                      locale === 'ar' ? 'md:pr-[60px]' : 'md:pl-[60px]'
                    }`}
                  >
                    <div className="px-3 sm:px-4 md:px-6 pt-[0.65rem] w-full">
                      {children}
                    </div>
                  </div>
                  <Toaster />
                </ReactQueryProvider>
              </div>
            </LoadingOverlayProvider>
          </TranslationsProvider>
        </AccessibilityWrapper>
      </body>
    </html>
  );
}
