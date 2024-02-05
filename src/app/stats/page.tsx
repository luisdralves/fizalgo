import { DivisionBadge } from '@/components/division-badge';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ColorBadge } from '@/components/ui/color-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import i18n from '@/i18n';
import { format, formatDistanceToNow } from '@/lib/date-fns';
import { prisma } from '@/lib/prisma';
import { Span } from '@prisma/client';
import pick from 'lodash.pick';
import { getXpChart } from './actions';
import { StatsClient } from './client';
import { stringifyFreq } from '@/lib/span';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { Info } from 'lucide-react';
import { redirect } from 'next/navigation';
import { getAccessState } from '../actions';
import type { Metadata } from 'next/types';
import { getTitle } from '@/i18n/title';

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
    <div className='grid gap-4 lg:grid-cols-2'>
      <h1 className='scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl text-center mb-8 lg:col-span-2'>
        {i18n.stats.title}
      </h1>

      <StatsClient
        statsPeople={people}
        initialChartData={initialData}
        i18n={{ ...pick(i18n.common.labels, 'span'), ...pick(i18n.stats, 'cards') }}
      />

      <Card className='w-full overflow-hidden lg:col-span-2'>
        <CardHeader>
          <CardTitle>{i18n.stats.cards.history.title}</CardTitle>
          <CardDescription>{i18n.stats.cards.history.description}</CardDescription>
        </CardHeader>
        <Table shadowColor='var(--card)'>
          <TableHeader>
            <TableRow>
              <TableHead className='w-max text-center'>{i18n.common.tableHeaders.person}</TableHead>
              <TableHead className='w-64'>{i18n.common.tableHeaders.task}</TableHead>
              <TableHead className='w-max text-center'>{i18n.common.tableHeaders.division}</TableHead>
              <TableHead className='w-max' />
              <TableHead className='w-max'>{i18n.common.tableHeaders.frequency}</TableHead>
              <TableHead className='w-max'>XP</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {executions.map(({ task, personId, date, effort, id }) => (
              <TableRow key={id}>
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
                <TableCell>
                  <div className='flex items-center gap-2'>
                    {task.name}
                    {!!task.description?.length && (
                      <TooltipProvider delayDuration={0}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              type='button'
                              variant={'ghost'}
                              className='p-1 h-6 w-6 rounded-full text-muted-foreground'
                            >
                              <Info className='h-4 w-4' />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{task.description}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </div>
                </TableCell>
                <TableCell className='text-center'>
                  <DivisionBadge {...task.division} />
                </TableCell>
                <TableCell>
                  <div className='flex items-center gap-2'>
                    {formatDistanceToNow(date, { includeSeconds: true, addSuffix: true })}
                    <TooltipProvider delayDuration={0}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type='button'
                            variant={'ghost'}
                            className='p-1 h-6 w-6 rounded-full text-muted-foreground'
                          >
                            <Info className='h-4 w-4' />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{format(date, 'yyyy/MM/dd HH:mm')}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </TableCell>
                <TableCell>{stringifyFreq(task)}</TableCell>
                <TableCell>{effort * task.xp}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
