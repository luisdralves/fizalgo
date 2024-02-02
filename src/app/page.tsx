import { Button } from '@/components/ui/button';
import i18n from '@/i18n.json';
import Link from 'next/link';
import { getAccessState, register } from './actions';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Clock, Send } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function Home() {
  switch (await getAccessState()) {
    case 'GRANTED':
      return (
        <div className='h-full flex flex-col items-center justify-center gap-8'>
          {i18n.common.navigation.map(({ href, label, emoji }) => (
            <Button asChild key={href} suppressHydrationWarning>
              <Link href={href}>
                {label} {emoji[Math.floor(Math.random() * emoji.length)]}
              </Link>
            </Button>
          ))}
        </div>
      );

    case 'REQUESTED':
      return (
        <div className='grid gap-8 max-w-screen-sm m-auto'>
          <h1 className='scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl text-center'>
            {i18n.access.REQUESTED.title}
          </h1>

          <h2 className='scroll-m-20 text-3xl font-semibold tracking-tight text-center'>
            {i18n.access.REQUESTED.subtitle}
          </h2>

          <Clock className='h-16 w-16 m-auto' />
        </div>
      );

    default:
      return (
        <div className='grid gap-8 max-w-screen-sm m-auto'>
          <h1 className='scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl text-center'>
            {i18n.access.UNKWOWN.title}
          </h1>

          <h2 className='scroll-m-20 text-3xl font-semibold tracking-tight text-center'>
            {i18n.access.UNKWOWN.subtitle}
          </h2>

          <form action={register} className='grid gap-4 justify-items-start'>
            <div className={'space-y-2 w-full'}>
              <Label className={'text-md'} htmlFor='message'>
                {i18n.access.UNKWOWN.form.fields.message.label}
              </Label>

              <Textarea id={'message'} name={'message'} />

              <p className={'text-xs text-muted-foreground'}>{i18n.access.UNKWOWN.form.fields.message.description}</p>
            </div>

            <Button type='submit'>
              {i18n.access.UNKWOWN.form.actions.submit}

              <Send className='ml-2 h-4 w-4' />
            </Button>
          </form>
        </div>
      );
  }
}
