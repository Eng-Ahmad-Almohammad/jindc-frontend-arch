'use client';

import { useTranslation } from 'react-i18next';

export default function ExampleClientComponent(): React.ReactElement {
  const { t } = useTranslation();

  return <h3 className="text-xl text-center mt-4">{t('greeting')}</h3>;
}
