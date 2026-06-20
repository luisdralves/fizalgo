import { Toast } from '@heroui/react';
import { Comfortaa as FontSans } from 'next/font/google';
import type { Metadata } from 'next/types';
import { Navbar } from '@/components/navbar';
import { TouchProvider } from '@/components/ui/hybrid-tooltip';
import { I18nProvider } from '@/i18n/provider';
import { getDict, getLocale } from '@/i18n/server';
import { cn } from '@/lib/utils';
import './globals.css';

const fontSans = FontSans({
  subsets: ['latin'],
  variable: '--font-sans',
});

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDict();
  return { title: 'fizalgo', description: dict.common.tagline };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locale, dict] = await Promise.all([getLocale(), getDict()]);

  return (
    <html lang={locale} className='dark' data-theme='dark'>
      <body
        className={cn('min-h-screen w-screen overflow-x-hidden bg-background font-sans antialiased', fontSans.variable)}
      >
        <I18nProvider locale={locale}>
          <TouchProvider>
            <Navbar
              className='fixed top-0 left-1/2 max-w-screen-xl -translate-x-1/2 px-2 py-2'
              i18n={dict.common.navigation}
            />
            <main className='m-auto max-w-screen-xl px-4 pt-32 pb-24 sm:px-8'>{children}</main>
          </TouchProvider>
          <Toast.Provider />
        </I18nProvider>
      </body>
    </html>
  );
}
