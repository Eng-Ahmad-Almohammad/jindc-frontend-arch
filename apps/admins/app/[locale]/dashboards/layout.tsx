import i18nConfig from '@/i18nConfig';
import initTranslations from '@/app/i18n';
import TranslationsProvider from '@/components/TranslationsProvider';

export function generateStaticParams() {
  return i18nConfig.locales.map((locale) => ({ locale }));
}

const i18nNamespaces: string[] = ['dashboards', 'common', 'layout'];

export default async function DashboardsLayout({
  children,
  params,
}: Readonly<{
  params: Promise<{ locale: string }>;
  children: React.ReactNode;
}>): Promise<React.ReactElement> {
  const { locale } = await params;
  const { resources } = await initTranslations(locale, i18nNamespaces);

  return (
    <TranslationsProvider
      namespaces={i18nNamespaces}
      locale={locale}
      resources={resources}
    >
      {children}
    </TranslationsProvider>
  );
}

