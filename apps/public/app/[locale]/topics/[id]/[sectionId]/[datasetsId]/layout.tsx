import '../../../../globals.css';
import { notFound } from 'next/navigation';
import i18nConfig from '@/i18nConfig';
import initTranslations from '@/app/i18n';
import TranslationsProvider from '@/components/TranslationsProvider';
export function generateStaticParams() {
  return i18nConfig.locales.map((locale) => ({ locale }));
}
export default async function datasetsLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{
    locale: string;
    id: string;
    sectionId: string;
    datasetsId: string;
  }>;
    }) {
    
  const { locale } = await params;
  if (!i18nConfig.locales.includes(locale)) {
    notFound();
  }
  const { resources } = await initTranslations(
    locale,
    ['datasets'],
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
        <div className="flex-1  w-[95%] ">{children}</div>
      </TranslationsProvider>
    </div>
  );
}
