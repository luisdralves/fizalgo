import en from './en.json';
import pt from './pt.json';

export const locales = ['pt', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'pt';
export const LOCALE_COOKIE = 'NEXT_LOCALE';

// Both locales are small single-namespace bundles, so ship them inline (no backend).
export const resources = {
  pt: { translation: pt },
  en: { translation: en },
} as const;

export const isLocale = (value: unknown): value is Locale => locales.includes(value as Locale);
