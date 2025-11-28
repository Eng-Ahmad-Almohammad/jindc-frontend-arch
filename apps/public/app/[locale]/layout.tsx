import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { dir } from 'i18next';
import i18nConfig from '@/i18nConfig';
import initTranslations from '@/app/i18n';
import TranslationsProvider from '@/components/TranslationsProvider';
import { ReactQueryProvider } from '@/components/ReactQueryProvider';
import { Toaster } from 'react-hot-toast';
import MainNavbar from '@/components/MainNavbar';
import Footer from '@/components/Footer';
import SidebarWrapper from '@/components/SidebarWrapper';
import AccessibilityWrapper from '@jindc/ui/components/AccessibilityWrapper';
import { ThemeProvider } from 'next-themes';
const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'JINDC Public',
  description: 'JINDC Public App with internationalization',
};

export function generateStaticParams() {
  return i18nConfig.locales.map((locale) => ({ locale }));
}

const i18nNamespaces = ['common', 'layout', 'homepage'];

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
      suppressHydrationWarning
    >
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-main-background dark:bg-main-background min-h-screen overflow-x-hidden transition-colors duration-300`}
      >
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <ReactQueryProvider>
            <AccessibilityWrapper>
              <TranslationsProvider
                namespaces={i18nNamespaces}
                locale={locale}
                resources={resources}
              >
                <MainNavbar />
                <div className="relative w-full flex">
                  <SidebarWrapper />
                  <main
                    className={`${
                      locale === 'ar' ? 'md:pr-[60px]' : 'md:pl-[60px]'
                    } flex-1 w-[95%]`}
                  >
                    {children}
                  </main>
                </div>
                <Footer />
                <Toaster />
              </TranslationsProvider>
            </AccessibilityWrapper>
          </ReactQueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
