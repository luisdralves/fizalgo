import { Navbar } from '@/components/navbar';
import { Toaster } from '@/components/ui/toaster';
import i18n from '@/i18n';
import { cn } from '@/lib/utils';
import type { Metadata } from 'next/types';
import { Comfortaa as FontSans } from 'next/font/google';
import { TouchProvider } from '@/components/ui/hybrid-tooltip';
import './globals.css';

const fontSans = FontSans({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'fizalgo',
  description: 'Fiz algo de útil',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en'>
      <body
        className={cn(
          'min-h-screen bg-background font-sans antialiased dark overflow-x-hidden w-screen',
          fontSans.variable,
        )}
      >
        <TouchProvider>
          <Navbar
            className='py-2 px-2 fixed top-0 max-w-screen-xl left-1/2 -translate-x-1/2'
            i18n={i18n.common.navigation}
          />
          <main className='m-auto px-4 sm:px-8 pt-32 pb-24 max-w-screen-xl'>{children}</main>
        </TouchProvider>
        <Toaster />
      </body>
    </html>
  );
}
