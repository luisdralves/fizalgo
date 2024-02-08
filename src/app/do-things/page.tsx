import { Button } from '@/components/ui/button';
import i18n from '@/i18n';
import { getTitle } from '@/i18n/title';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next/types';
import { doThings } from './actions';

export const metadata: Metadata = {
  title: getTitle('/add'),
};

export default function Add() {
  if (process.env.DISABLE_AUTHENTICATION !== 'true') {
    return notFound();
  }

  return (
    <div className='m-auto grid max-w-screen-sm gap-8'>
      <h1 className='scroll-m-20 text-center font-extrabold text-4xl tracking-tight lg:text-5xl'>
        {i18n.doThings.title}
      </h1>

      <form action={doThings} className='m-auto'>
        <Button>{i18n.doThings.button}</Button>
      </form>
    </div>
  );
}
