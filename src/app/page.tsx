import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import i18n from '@/i18n';
import { Clock, Send } from 'lucide-react';
import Link from 'next/link';
import { getAccessState, register } from './actions';

export const dynamic = 'force-dynamic';

export default async function Home() {
  switch (await getAccessState()) {
    case 'GRANTED':
      return (
        <div className='flex h-full flex-col items-center justify-center gap-8'>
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
        <div className='m-auto grid max-w-screen-sm gap-8'>
          <h1 className='scroll-m-20 text-center font-extrabold text-4xl tracking-tight lg:text-5xl'>
            {i18n.access.REQUESTED.title}
          </h1>

          <h2 className='scroll-m-20 text-center font-semibold text-3xl tracking-tight'>
            {i18n.access.REQUESTED.subtitle}
          </h2>

          <Clock className='m-auto h-16 w-16' />
        </div>
      );

    default:
      return (
        <div className='m-auto grid max-w-screen-sm gap-8'>
          <h1 className='scroll-m-20 text-center font-extrabold text-4xl tracking-tight lg:text-5xl'>
            {i18n.access.UNKNOWN.title}
          </h1>

          <h2 className='scroll-m-20 text-center font-semibold text-3xl tracking-tight'>
            {i18n.access.UNKNOWN.subtitle}
          </h2>

          <form action={register} className='grid justify-items-start gap-4'>
            <div className={'w-full space-y-2'}>
              <Label className={'text-md'} htmlFor='message'>
                {i18n.access.UNKNOWN.form.fields.message.label}
              </Label>

              <Textarea id={'message'} name={'message'} />

              <p className={'text-muted-foreground text-xs'}>{i18n.access.UNKNOWN.form.fields.message.description}</p>
            </div>

            <Button type='submit'>
              {i18n.access.UNKNOWN.form.actions.submit}

              <Send className='ml-2 h-4 w-4' />
            </Button>
          </form>
        </div>
      );
  }
}
