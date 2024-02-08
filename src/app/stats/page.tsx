import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import i18n from '@/i18n';
import { prisma } from '@/lib/prisma';
import { Span } from '@prisma/client';
import pick from 'lodash.pick';
import { getTableRows, getXpChart } from './actions';
import { StatsClient } from './client';
import { redirect } from 'next/navigation';
import { getAccessState } from '../actions';
import type { Metadata } from 'next/types';
import { getTitle } from '@/i18n/title';
import { StatsTable } from './table-client';
import { StatsTableHeader } from './table-header';

const getPeople = async () =>
  (
    await prisma.person.findMany({
      include: {
        log: {
          select: {
            date: true,
            effort: true,
            task: {
              select: {
                xp: true,
                id: true,
                name: true,
              },
            },
          },
        },
      },
    })
  )
    .map(({ log, ...person }) => ({
      ...person,
      totalXp: log.reduce((total, execution) => total + execution.effort * execution.task.xp, 0),
    }))
    .sort((a, b) => b.totalXp - a.totalXp);

export type StatsPeople = Awaited<ReturnType<typeof getPeople>>;

export const metadata: Metadata = {
  title: getTitle('/stats'),
};

export default async function Stats() {
  if ((await getAccessState()) !== 'GRANTED') {
    return redirect('/');
  }

  const people = await getPeople();
  const initialData = await getXpChart(Span.WEEK);
  const tableRows = await getTableRows();

  return (
    <div className='grid gap-4 lg:grid-cols-2'>
      <h1 className='scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl text-center mb-8 lg:col-span-2'>
        {i18n.stats.title}
      </h1>

      <StatsClient
        statsPeople={people}
        initialChartData={initialData}
        i18n={{ ...pick(i18n.common.labels, 'span'), ...pick(i18n.stats, 'cards') }}
      />

      <Card className='w-full overflow-hidden lg:col-span-2 relative'>
        <CardHeader>
          <CardTitle>{i18n.stats.cards.history.title}</CardTitle>
          <CardDescription>{i18n.stats.cards.history.description}</CardDescription>
        </CardHeader>

        <StatsTable
          header={<StatsTableHeader />}
          i18n={i18n.stats.modals.delete}
          initialData={tableRows}
          peopleById={people.reduce(
            (acc, person, index) => {
              acc[person.id] = {
                index,
                name: person.name,
              };
              return acc;
            },
            {} as Record<string, { index: number; name: string }>,
          )}
        />
      </Card>
    </div>
  );
}
