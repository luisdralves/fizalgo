import type { Metadata } from 'next/types';
import { getDict } from '@/i18n/server';
import { getTitle } from '@/i18n/title';
import StatsContent from '../../content';

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDict();
  return { title: getTitle(dict.common.navigation, '/stats') };
}

export default async function DivisionStats({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StatsContent divisionId={id} />;
}
