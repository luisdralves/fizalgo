import { Button } from '@heroui/react';
import { desc, eq, isNull } from 'drizzle-orm';
import { Info } from 'lucide-react';
import type { Metadata } from 'next/types';
import { DivisionBadge } from '@/components/division-badge';
import { PrefillRow, StopClick } from '@/components/prefill-row';
import { HybridTooltip } from '@/components/ui/hybrid-tooltip';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { UrgencyBadge } from '@/components/urgency-badge';
import { timeOfDayFromHours } from '@/config/time-of-day';
import { getRequestDb } from '@/db/request';
import { division, execution, task, taskPeriod } from '@/db/schema';
import { getDict, getLocale } from '@/i18n/server';
import { getTitle } from '@/i18n/title';
import { dateFnsLocale, format, formatLastExecuted } from '@/lib/date-fns';
import { stringifyFreq } from '@/lib/span';

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDict();
  return { title: getTitle(dict.common.navigation, '/next') };
}

export default async function NextTasks() {
  const db = await getRequestDb();
  const [dict, locale] = await Promise.all([getDict(), getLocale()]);
  const df = dateFnsLocale(locale);

  // TaskPeriod is a view with no Drizzle relations, so join explicitly and reshape to the
  // shape the table expects: { task: { ...task, division }, latestExecution, urgency }.
  const nextTasks = (
    await db
      .select({ urgency: taskPeriod.urgency, task, division, latestExecution: execution })
      .from(taskPeriod)
      .innerJoin(task, eq(task.id, taskPeriod.id))
      .innerJoin(division, eq(division.id, task.divisionId))
      .leftJoin(execution, eq(execution.id, taskPeriod.latestExecutionId))
      .where(isNull(task.retiredAt))
      .orderBy(desc(taskPeriod.urgency))
  ).map(row => ({
    task: { ...row.task, division: row.division },
    latestExecution: row.latestExecution,
    urgency: row.urgency,
  }));

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className='w-max text-right'>{dict.common.tableHeaders.urgency}</TableHead>
          <TableHead className='w-64'>{dict.common.tableHeaders.task}</TableHead>
          <TableHead className='w-max text-center'>{dict.common.tableHeaders.division}</TableHead>
          <TableHead className='w-max'>{dict.common.tableHeaders.lastExecutedAt}</TableHead>
          <TableHead className='w-max'>{dict.common.tableHeaders.frequency}</TableHead>
          <TableHead className='w-max'>{dict.common.tableHeaders.baseXP}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {nextTasks.map(({ task, latestExecution, urgency }) => (
          <PrefillRow key={task.id} taskId={task.id}>
            <TableCell className='text-right'>
              <UrgencyBadge urgency={urgency ?? 0} />
            </TableCell>
            <TableCell>
              <div className='flex items-center gap-2'>
                {task.name}
                {!!task.description?.length && (
                  <StopClick>
                    <HybridTooltip content={<p className='break-normal'>{task.description}</p>}>
                      <Button variant='ghost' isIconOnly className='h-6 w-6 rounded-full p-1 text-muted-foreground'>
                        <Info className='h-4 w-4' />
                      </Button>
                    </HybridTooltip>
                  </StopClick>
                )}
              </div>
            </TableCell>
            <TableCell className='text-center'>
              <DivisionBadge {...task.division} />
            </TableCell>
            <TableCell>
              {latestExecution?.date && (
                <div className='flex items-center gap-2'>
                  {formatLastExecuted(latestExecution.date, dict.common.labels.lastExecuted, df)}
                  <StopClick>
                    <HybridTooltip
                      content={
                        <p>
                          {format(latestExecution.date, 'yyyy/MM/dd', { locale: df })}{' '}
                          {dict.common.labels.timeOfDay[timeOfDayFromHours(latestExecution.date.getHours())]}
                        </p>
                      }
                    >
                      <Button variant='ghost' isIconOnly className='h-6 w-6 rounded-full p-1 text-muted-foreground'>
                        <Info className='h-4 w-4' />
                      </Button>
                    </HybridTooltip>
                  </StopClick>
                </div>
              )}
            </TableCell>
            <TableCell>{stringifyFreq(dict.common.labels, task)}</TableCell>
            <TableCell>{task.xp}</TableCell>
          </PrefillRow>
        ))}
      </TableBody>
    </Table>
  );
}
