'use client';

import { I18nProvider as AriaI18nProvider } from '@heroui/react';
import { createInstance } from 'i18next';
import { type ReactNode, useEffect, useState } from 'react';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { defaultLocale, type Locale, resources } from './config';

const bcp47: Record<Locale, string> = { pt: 'pt-PT', en: 'en-GB' };

// Makes client-side t() available and drives react-aria's locale (Calendar month/day names, date formatting).
export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const [instance] = useState(() => {
    const i18n = createInstance();
    i18n.use(initReactI18next).init({
      lng: locale,
      fallbackLng: defaultLocale,
      resources,
      defaultNS: 'translation',
      interpolation: { escapeValue: false },
      returnNull: false,
      react: { useSuspense: false },
    });
    return i18n;
  });

  useEffect(() => {
    instance.changeLanguage(locale);
  }, [locale, instance]);

  return (
    <I18nextProvider i18n={instance}>
      <AriaI18nProvider locale={bcp47[locale]}>{children}</AriaI18nProvider>
    </I18nextProvider>
  );
}
