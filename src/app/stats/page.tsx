import { getTitle } from '@/i18n/title';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next/types';
import { getAccessState } from '../actions';
import StatsContent from './content';

export const metadata: Metadata = {
  title: getTitle('/stats'),
};

export default async function Stats() {
  if ((await getAccessState()) !== 'GRANTED') {
    return redirect('/');
  }

  return <StatsContent />;
}
