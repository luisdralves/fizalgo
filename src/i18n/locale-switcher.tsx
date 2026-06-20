'use client';

import { Button } from '@heroui/react';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { setLocale } from './actions';
import { locales } from './config';

// Interactive control that reflects the active language and flips the cookie,
// then refreshes so the server re-renders in it.
export function LocaleSwitcher({ onSelect }: { onSelect?: () => void }) {
  const router = useRouter();
  const { i18n } = useTranslation();
  const [isPending, startTransition] = useTransition();

  return (
    <div className='flex gap-1'>
      {locales.map(locale => (
        <Button
          key={locale}
          size='sm'
          variant={i18n.language === locale ? 'primary' : 'secondary'}
          isDisabled={isPending}
          onPress={() =>
            startTransition(async () => {
              await setLocale(locale);
              onSelect?.();
              router.refresh();
            })
          }
        >
          {locale.toUpperCase()}
        </Button>
      ))}
    </div>
  );
}
