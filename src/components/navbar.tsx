'use client';

import { Button, buttonVariants } from '@heroui/react';
import { ArrowLeft, Home, Menu } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type ComponentPropsWithoutRef, useEffect, useMemo, useRef, useState } from 'react';
import type { I18N } from '@/i18n';
import { LocaleSwitcher } from '@/i18n/locale-switcher';
import { cn } from '@/lib/utils';

type Props = ComponentPropsWithoutRef<'nav'> & {
  i18n: I18N['common']['navigation'];
};

export const Navbar = ({ i18n, ...props }: Props) => {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!active) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setActive(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [active]);

  const links = useMemo(
    () =>
      i18n.map(({ href, label, emoji }) => (
        <Link
          key={href}
          href={href}
          onClick={() => setActive(false)}
          suppressHydrationWarning
          className={cn(buttonVariants({ variant: pathname === href ? 'primary' : 'secondary' }), 'ml-auto w-max')}
        >
          {label} {emoji[Math.floor(Math.random() * emoji.length)]}
        </Link>
      )),
    [i18n, pathname],
  );

  if (pathname === '/') {
    return null;
  }

  return (
    <nav ref={navRef} {...props} className={cn(props.className, 'fixed z-10 flex w-full justify-between')}>
      <div className='flex gap-2'>
        <Button
          variant='secondary'
          isIconOnly
          onPress={() => {
            window.history.back();
            setActive(false);
          }}
        >
          <ArrowLeft />
        </Button>
        <Link
          href='/'
          onClick={() => setActive(false)}
          className={buttonVariants({ variant: 'secondary', isIconOnly: true })}
        >
          <Home />
        </Link>
      </div>
      <Button variant={active ? 'primary' : 'secondary'} isIconOnly onPress={() => setActive(value => !value)}>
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
        <div className='mt-2 flex justify-end'>
          <LocaleSwitcher onSelect={() => setActive(false)} />
        </div>
      </div>
    </nav>
  );
};
