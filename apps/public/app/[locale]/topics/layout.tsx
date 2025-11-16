import '../globals.css';
import { notFound } from 'next/navigation';
import i18nConfig from '@/i18nConfig';
import initTranslations from '@/app/i18n';
import TranslationsProvider from '@/components/TranslationsProvider';
export function generateStaticParams() {
  return i18nConfig.locales.map((locale) => ({ locale }));
}

export default async function TopicsLayout({
  children,
  params,
}: Readonly<{
  params: Promise<{ locale: string }>;
  children: React.ReactNode;
}>): Promise<React.ReactElement> {
  const { locale } = await params;

  if (!i18nConfig.locales.includes(locale)) {
    notFound();
  }
  const { resources } = await initTranslations(
    locale,
    ['mainTopics'],
    null,
    null
  );

  return (
    <div className="flex min-h-screen ">
      <TranslationsProvider
        namespaces={[]}
        locale={locale}
        resources={resources}
      >
        <main className="flex-1 ">{children}</main>
      </TranslationsProvider>
    </div>
  );
}
