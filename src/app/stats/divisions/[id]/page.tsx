import { getAccessState } from '@/app/actions';
import { getTitle } from '@/i18n/title';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next/types';
import StatsContent from '../../content';

export const metadata: Metadata = {
  title: getTitle('/stats'),
};

export default async function DivisionStats({ params }: { params: { id: string } }) {
  if ((await getAccessState()) !== 'GRANTED') {
    return redirect('/');
  }

  return <StatsContent divisionId={params.id} />;
}
