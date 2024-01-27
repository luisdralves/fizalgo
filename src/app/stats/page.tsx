import { DivisionBadge } from '@/components/division-badge';
import Scroller from '@/components/scroller';
import { Badge } from '@/components/ui/badge';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ColorBadge } from '@/components/ui/color-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import i18n from '@/i18n';
import { formatDistanceToNow } from '@/lib/date-fns';
import { prisma } from '@/lib/prisma';
import { Span } from '@prisma/client';
import pick from 'lodash.pick';
import { getXpChart } from './actions';
import { StatsClient } from './client';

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

export default async function Stats() {
  const people = await getPeople();
  const initialData = await getXpChart(Span.WEEK);
  const executions = await prisma.execution.findMany({
    include: {
      task: {
        include: {
          division: true,
        },
      },
    },
    take: 20,
    orderBy: {
      date: 'desc',
    },
  });

  return (
    <div className='grid gap-4'>
      <h1 className='scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl text-center mb-8'>
        {i18n.stats.title}
      </h1>

      <StatsClient
        statsPeople={people}
        initialChartData={initialData}
        i18n={{ ...pick(i18n.common.labels, 'span'), ...pick(i18n.stats, 'cards') }}
      />

      <Card className='w-full overflow-hidden'>
        <CardHeader>
          <CardTitle>{i18n.stats.cards.history.title}</CardTitle>
          <CardDescription>{i18n.stats.cards.history.description}</CardDescription>
        </CardHeader>
        <Scroller shadowColor='var(--card)'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='w-max text-center'>Pessoa</TableHead>
                <TableHead className='w-max'>Tarefa</TableHead>
                <TableHead className='w-max text-center'>Divisão</TableHead>
                <TableHead className='w-max'>Data de execução</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {executions.map(({ task, personId, date }) => (
                <TableRow key={task.id}>
                  <TableCell className='text-center'>
                    {(() => {
                      const personIndex = people.findIndex(({ id }) => id === personId);
                      return (
                        <ColorBadge variant={'metal'} metalIndex={personIndex}>
                          {people[personIndex].name}
                        </ColorBadge>
                      );
                    })()}
                  </TableCell>
                  <TableCell>{task.name}</TableCell>
                  <TableCell className='text-center'>
                    <DivisionBadge {...task.division} />
                  </TableCell>
                  <TableCell>{formatDistanceToNow(date, { includeSeconds: true, addSuffix: true })}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Scroller>
      </Card>
    </div>
  );
}
