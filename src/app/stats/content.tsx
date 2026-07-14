import { Card, CardDescription, CardHeader, CardTitle } from '@heroui/react';
import { and, eq, inArray } from 'drizzle-orm';
import pick from 'lodash.pick';
import Link from 'next/link';
import { Fragment } from 'react';
import { getRequestDb } from '@/db/request';
import { execution, task } from '@/db/schema';
import { getDict } from '@/i18n/server';
import { Span } from '@/lib/span-enum';
import { getTableRows, getXpChart } from './actions';
import { StatsClient } from './client';
import { StatsTable } from './table-client';
import { StatsTableHeader } from './table-header';

export type ContentIds = {
  taskId?: string;
  divisionId?: string;
};

const getPeople = async ({ taskId, divisionId }: ContentIds = {}) => {
  const db = await getRequestDb();
  return (
    await db.query.person.findMany({
      with: {
        log: {
          where: and(
            taskId ? eq(execution.taskId, taskId) : undefined,
            divisionId
              ? inArray(execution.taskId, db.select({ id: task.id }).from(task).where(eq(task.divisionId, divisionId)))
              : undefined,
          ),
          columns: { date: true, effort: true },
          with: {
            task: { columns: { xp: true, id: true, name: true } },
          },
        },
      },
    })
  )
    .map(({ log, ...person }) => ({
      ...person,
      totalXp: log.reduce((total, entry) => total + entry.effort * entry.task.xp, 0),
    }))
    .sort((a, b) => b.totalXp - a.totalXp);
};

export type StatsPeople = Awaited<ReturnType<typeof getPeople>>;

export default async function StatsContent(props?: ContentIds) {
  const dict = await getDict();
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

    return [{ label: dict.stats.title }];
  })();

  const getHeadingNode = ({ label, href }: (typeof headings)[number]) =>
    href ? <Link href={href}>{label}</Link> : label;

  return (
    <div className='grid justify-items-center gap-4 lg:grid-cols-2'>
      <div className='mb-8 grid gap-4 lg:col-span-2'>
        {headings.map((heading, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed 1–2 item heading list, never reordered
          <Fragment key={index}>
            {index === 0 && (
              <h1 className='scroll-m-20 text-center font-extrabold text-4xl tracking-tight lg:text-5xl'>
                {getHeadingNode(heading)}
              </h1>
            )}

            {index === 1 && (
              <h2 className='scroll-m-20 text-center font-semibold text-3xl tracking-tight'>
                {getHeadingNode(heading)}
              </h2>
            )}
          </Fragment>
        ))}
      </div>

      <StatsClient
        {...props}
        statsPeople={people}
        initialChartData={initialData}
        i18n={{ ...pick(dict.common.labels, 'span'), ...pick(dict.stats, 'cards') }}
      />

      <Card className='relative w-full overflow-hidden lg:col-span-2 lg:w-max lg:max-w-full'>
        <CardHeader>
          <CardTitle>{dict.stats.cards.history.title}</CardTitle>
          <CardDescription>{dict.stats.cards.history.description}</CardDescription>
        </CardHeader>

        <StatsTable
          {...props}
          header={<StatsTableHeader {...props} />}
          i18n={dict.stats.modals.delete}
          loadMoreLabel={dict.stats.loadMore}
          labels={pick(dict.common.labels, ['time', 'by', 'every', 'span', 'lastExecuted', 'timeOfDay'])}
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
