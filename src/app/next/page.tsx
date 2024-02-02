import { DivisionBadge } from '@/components/division-badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { UrgencyBadge } from '@/components/urgency-badge';
import { format, formatDistanceToNow } from '@/lib/date-fns';
import { prisma } from '@/lib/prisma';
import { stringifyFreq } from '@/lib/span';
import { Info } from 'lucide-react';
import { redirect } from 'next/navigation';
import { getAccessState } from '../actions';
import { getTitle } from '@/i18n/title';
import type { Metadata } from 'next/types';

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
          <TableHead className='w-max text-right'>Urgência</TableHead>
          <TableHead className='w-max'>Tarefa</TableHead>
          <TableHead className='w-max text-center'>Divisão</TableHead>
          <TableHead className='w-max'>Última execução</TableHead>
          <TableHead className='w-max'>Frequência</TableHead>
          <TableHead className='w-max'>XP base</TableHead>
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
              {latestExecution?.date && (
                <div className='flex items-center gap-2'>
                  {formatDistanceToNow(latestExecution.date, { includeSeconds: true, addSuffix: true })}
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
                        <p>{format(latestExecution.date, 'yyyy/MM/dd HH:mm')}</p>
                      </TooltipContent>
                    </Tooltip>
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
