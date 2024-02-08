'use client';

import type { I18N } from '@/i18n';
import { cn } from '@/lib/utils';
import { ArrowLeft, Home, Menu } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type ComponentPropsWithoutRef, useMemo, useState } from 'react';
import { Button } from './ui/button';

type Props = ComponentPropsWithoutRef<'nav'> & {
  i18n: I18N['common']['navigation'];
};

export const Navbar = ({ i18n, ...props }: Props) => {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const links = useMemo(
    () =>
      i18n.map(({ href, label, emoji }) => (
        <Button
          onClick={() => setActive(false)}
          variant={pathname === href ? 'default' : 'secondary'}
          asChild
          key={href}
          className='ml-auto w-max'
          suppressHydrationWarning
        >
          <Link href={href}>
            {label} {emoji[Math.floor(Math.random() * emoji.length)]}
          </Link>
        </Button>
      )),
    [i18n, pathname],
  );

  if (pathname === '/') {
    return null;
  }

  return (
    <nav {...props} className={cn(props.className, 'fixed z-10 flex w-full justify-between')}>
      <div className='flex gap-2'>
        <Button
          onClick={() => {
            window.history.back();
            setActive(false);
          }}
          variant='secondary'
          size='icon'
        >
          <ArrowLeft />
        </Button>
        <Button onClick={() => setActive(false)} variant='secondary' size='icon' asChild>
          <Link href='/'>
            <Home />
          </Link>
        </Button>
      </div>
      <Button variant={active ? 'default' : 'secondary'} size='icon' onClick={() => setActive(value => !value)}>
        <Menu />
      </Button>

      <div
        className='absolute right-0 bottom-0 left-0 z-[-1] grid h-max content-center gap-4 rounded-b-md border bg-card px-4 pt-[80px] pb-[56px]'
        style={{
          ...(active && { transform: 'translateY(calc(100% - 56px))' }),
          transition: 'transform 300ms cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {links}
      </div>
    </nav>
  );
};
