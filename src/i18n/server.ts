import 'server-only';
import { cookies, headers } from 'next/headers';
import { cache } from 'react';
import { defaultLocale, isLocale, LOCALE_COOKIE, type Locale, resources } from './config';
import type { I18N } from './index';

export const getLocale = cache(async (): Promise<Locale> => {
  const cookie = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(cookie)) {
    return cookie;
  }

  // No cookie → negotiate from Accept-Language (e.g. "en-US,en;q=0.9,pt;q=0.8").
  const accept = (await headers()).get('accept-language') ?? '';
  const preferred = accept.split(',').map(part => part.split(';')[0].trim().split('-')[0].toLowerCase());
  return preferred.find(isLocale) ?? defaultLocale;
});

// Server-first translation source: the typed locale bundle for the current request.
// Server components read it directly and pass slices to client components as props.
export const getDict = cache(async (): Promise<I18N> => resources[await getLocale()].translation as I18N);
