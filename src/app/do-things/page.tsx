import i18n from '@/i18n';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next/types';
import { getTitle } from '@/i18n/title';
import { Button } from '@/components/ui/button';
import { doThings } from './actions';

export const metadata: Metadata = {
  title: getTitle('/add'),
};

export default async function Add() {
  if (process.env.DISABLE_AUTHENTICATION !== 'true') {
    return notFound();
  }

  return (
    <div className='grid gap-8 max-w-screen-sm m-auto'>
      <h1 className='scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl text-center'>
        {i18n.doThings.title}
      </h1>

      <form action={doThings} className='m-auto'>
        <Button>{i18n.doThings.button}</Button>
      </form>
    </div>
  );
}
