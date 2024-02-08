import { Navbar } from '@/components/navbar';
import { TouchProvider } from '@/components/ui/hybrid-tooltip';
import { Toaster } from '@/components/ui/toaster';
import i18n from '@/i18n';
import { cn } from '@/lib/utils';
import { Comfortaa as FontSans } from 'next/font/google';
import type { Metadata } from 'next/types';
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
          'dark min-h-screen w-screen overflow-x-hidden bg-background font-sans antialiased',
          fontSans.variable,
        )}
      >
        <TouchProvider>
          <Navbar
            className='-translate-x-1/2 fixed top-0 left-1/2 max-w-screen-xl px-2 py-2'
            i18n={i18n.common.navigation}
          />
          <main className='m-auto max-w-screen-xl px-4 pt-32 pb-24 sm:px-8'>{children}</main>
        </TouchProvider>
        <Toaster />
      </body>
    </html>
  );
}
