import { Navbar } from '@/components/navbar';
import { Toaster } from '@/components/ui/toaster';
import i18n from '@/i18n';
import { cn } from '@/lib/utils';
import type { Metadata } from 'next';
import { Comfortaa as FontSans } from 'next/font/google';
import './globals.css';

const fontSans = FontSans({
  subsets: ['latin'],
  variable: '--font-sans',
});

const maxWidth = 640;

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
        <Navbar
          className='py-2 px-2 fixed top-0'
          i18n={i18n.common.navigation}
          style={{ maxWidth, left: `max(0px, calc(50% - ${maxWidth / 2}px))` }}
        />
        <main className='m-auto px-4 sm:px-8 pt-32 pb-24' style={{ maxWidth }}>
          {children}
        </main>
        <Toaster />
      </body>
    </html>
  );
}
