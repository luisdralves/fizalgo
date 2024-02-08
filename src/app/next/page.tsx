import { DivisionBadge } from '@/components/division-badge';
import { Button } from '@/components/ui/button';
import { HybridTooltip, HybridTooltipContent, HybridTooltipTrigger } from '@/components/ui/hybrid-tooltip';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TooltipProvider } from '@/components/ui/tooltip';
import { UrgencyBadge } from '@/components/urgency-badge';
import i18n from '@/i18n';
import { getTitle } from '@/i18n/title';
import { format, formatDistanceToNow } from '@/lib/date-fns';
import { prisma } from '@/lib/prisma';
import { stringifyFreq } from '@/lib/span';
import { Info } from 'lucide-react';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next/types';
import { getAccessState } from '../actions';

export const metadata: Metadata = {
  title: getTitle('/next'),
};

export default async function NextTasks() {
  if ((await getAccessState()) !== 'GRANTED') {
    return redirect('/');
  }

  const nextTasks = await prisma.taskPeriod.findMany({
    include: {
      task: {
        include: {
          division: true,
        },
      },
      latestExecution: true,
    },
    orderBy: {
      urgency: 'desc',
    },
  });

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className='w-max text-right'>{i18n.common.tableHeaders.urgency}</TableHead>
          <TableHead className='w-64'>{i18n.common.tableHeaders.task}</TableHead>
          <TableHead className='w-max text-center'>{i18n.common.tableHeaders.division}</TableHead>
          <TableHead className='w-max'>{i18n.common.tableHeaders.lastExecutedAt}</TableHead>
          <TableHead className='w-max'>{i18n.common.tableHeaders.frequency}</TableHead>
          <TableHead className='w-max'>XP {i18n.common.tableHeaders.baseXP}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {nextTasks.map(({ task, latestExecution, urgency }) => (
          <TableRow key={task.id}>
            <TableCell className='text-right'>
              <UrgencyBadge urgency={urgency ?? 0} />
            </TableCell>
            <TableCell>
              <div className='flex items-center gap-2'>
                {task.name}
                {!!task.description?.length && (
                  <TooltipProvider delayDuration={0}>
                    <HybridTooltip>
                      <HybridTooltipTrigger asChild>
                        <Button
                          type='button'
                          variant={'ghost'}
                          className='h-6 w-6 rounded-full p-1 text-muted-foreground'
                        >
                          <Info className='h-4 w-4' />
                        </Button>
                      </HybridTooltipTrigger>
                      <HybridTooltipContent>
                        <p>{task.description}</p>
                      </HybridTooltipContent>
                    </HybridTooltip>
                  </TooltipProvider>
                )}
              </div>
            </TableCell>
            <TableCell className='text-center'>
              <DivisionBadge {...task.division} />
            </TableCell>
            <TableCell>
              {latestExecution?.date && (
                <div className='flex items-center gap-2'>
                  {formatDistanceToNow(latestExecution.date, { includeSeconds: true, addSuffix: true })}
                  <TooltipProvider delayDuration={0}>
                    <HybridTooltip>
                      <HybridTooltipTrigger asChild>
                        <Button
                          type='button'
                          variant={'ghost'}
                          className='h-6 w-6 rounded-full p-1 text-muted-foreground'
                        >
                          <Info className='h-4 w-4' />
                        </Button>
                      </HybridTooltipTrigger>
                      <HybridTooltipContent>
                        <p>{format(latestExecution.date, 'yyyy/MM/dd HH:mm')}</p>
                      </HybridTooltipContent>
                    </HybridTooltip>
                  </TooltipProvider>
                </div>
              )}
            </TableCell>
            <TableCell>{stringifyFreq(task)}</TableCell>
            <TableCell>{task.xp}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
