import { getAccessState } from '@/app/actions';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import i18n from '@/i18n';
import { prisma } from '@/lib/prisma';
import { Span } from '@prisma/client';
import pick from 'lodash.pick';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTableRows, getXpChart } from './actions';
import { StatsClient } from './client';
import { StatsTable } from './table-client';
import { StatsTableHeader } from './table-header';

export type ContentIds = {
  taskId?: string;
  divisionId?: string;
};

const getPeople = async ({ taskId, divisionId }: ContentIds = {}) =>
  (
    await prisma.person.findMany({
      include: {
        log: {
          where: {
            ...(taskId && { taskId }),
            ...(divisionId && { task: { divisionId } }),
          },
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

export default async function StatsContent(props?: ContentIds) {
  if ((await getAccessState()) !== 'GRANTED') {
    return redirect('/');
  }

  const people = await getPeople(props);
  const initialData = await getXpChart(Span.WEEK, props);
  const tableRows = await getTableRows(undefined, props);
  const hasMoreRows = tableRows.length > 20;
  const headings = (() => {
    if (props?.divisionId) {
      return [{ label: tableRows?.[0]?.task?.division?.name }];
    }

    if (props?.taskId) {
      return [
        { label: tableRows?.[0]?.task?.name },
        { href: `/stats/divisions/${tableRows?.[0]?.task?.division?.id}`, label: tableRows?.[0]?.task?.division?.name },
      ];
    }

    return [{ label: i18n.stats.title }];
  })();

  const getHeadingNode = ({ label, href }: (typeof headings)[number]) =>
    href ? <Link href={href}>{label}</Link> : label;

  return (
    <div className='grid justify-items-center gap-4 lg:grid-cols-2'>
      <div className='mb-8 grid gap-4 lg:col-span-2'>
        {headings.map((heading, index) => (
          <>
            {index === 0 && (
              <h1 key={0} className='scroll-m-20 text-center font-extrabold text-4xl tracking-tight lg:text-5xl'>
                {getHeadingNode(heading)}
              </h1>
            )}

            {index === 1 && (
              <h2 key={1} className='scroll-m-20 text-center font-semibold text-3xl tracking-tight'>
                {getHeadingNode(heading)}
              </h2>
            )}
          </>
        ))}
      </div>

      <StatsClient
        {...props}
        statsPeople={people}
        initialChartData={initialData}
        i18n={{ ...pick(i18n.common.labels, 'span'), ...pick(i18n.stats, 'cards') }}
      />

      <Card className='relative w-full overflow-hidden lg:col-span-2 lg:w-max lg:max-w-full'>
        <CardHeader>
          <CardTitle>{i18n.stats.cards.history.title}</CardTitle>
          <CardDescription>{i18n.stats.cards.history.description}</CardDescription>
        </CardHeader>

        <StatsTable
          {...props}
          header={<StatsTableHeader {...props} />}
          i18n={i18n.stats.modals.delete}
          initialData={hasMoreRows ? tableRows.slice(0, -1) : tableRows}
          initialHasMore={hasMoreRows}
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
