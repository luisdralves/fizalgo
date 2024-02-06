'use client';

import { DivisionBadge } from '@/components/division-badge';
import { ColorBadge } from '@/components/ui/color-badge';
import { Table, TableBody, TableCell, TableFooter, TableRow } from '@/components/ui/table';
import { format, formatDistanceToNow } from '@/lib/date-fns';
import { stringifyFreq } from '@/lib/span';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { Info, Loader2 } from 'lucide-react';
import { ReactNode, useCallback, useState } from 'react';
import { TableRows, getTableRows } from './actions';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { HybridTooltip, HybridTooltipTrigger, HybridTooltipContent } from '@/components/ui/hybrid-tooltip';

type Props = {
  header: ReactNode;
  initialData: TableRows;
  peopleById: Record<string, { name: string; index: number }>;
};

export const StatsTable = ({ header, initialData, peopleById }: Props) => {
  const [ref] = useAutoAnimate();
  const [executions, setExecutions] = useState(initialData);
  const [isLoading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const handleLoadMore = useCallback(async () => {
    const lastId = executions.at(-1)?.id;
    if (!lastId) {
      return;
    }

    setLoading(true);
    const nextExecutions = await getTableRows(lastId);
    setExecutions([...executions, ...nextExecutions.slice(0, 20)]);
    setLoading(false);
    setHasMore(nextExecutions.length > 20);
  }, [executions]);

  return (
    <>
      <Table shadowColor='var(--card)'>
        {header}

        <TableBody ref={ref}>
          {executions.map(({ task, personId, date, effort, id }) => (
            <TableRow key={id}>
              <TableCell className='text-center'>
                {(() => {
                  const person = peopleById[personId];
                  return (
                    <ColorBadge variant={'metal'} metalIndex={person.index}>
                      {person.name}
                    </ColorBadge>
                  );
                })()}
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
                            className='p-1 h-6 w-6 rounded-full text-muted-foreground'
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
                <div className='flex items-center gap-2'>
                  {formatDistanceToNow(date, { includeSeconds: true, addSuffix: true })}
                  <TooltipProvider delayDuration={0}>
                    <HybridTooltip>
                      <HybridTooltipTrigger asChild>
                        <Button
                          type='button'
                          variant={'ghost'}
                          className='p-1 h-6 w-6 rounded-full text-muted-foreground'
                        >
                          <Info className='h-4 w-4' />
                        </Button>
                      </HybridTooltipTrigger>
                      <HybridTooltipContent>
                        <p>{format(date, 'yyyy/MM/dd HH:mm')}</p>
                      </HybridTooltipContent>
                    </HybridTooltip>
                  </TooltipProvider>
                </div>
              </TableCell>
              <TableCell>{stringifyFreq(task)}</TableCell>
              <TableCell>{Number((effort * task.xp).toFixed(2))}</TableCell>
            </TableRow>
          ))}
        </TableBody>

        {hasMore && (
          <TableFooter>
            <TableRow>
              <TableCell colSpan={6} className='h-16' />
            </TableRow>
          </TableFooter>
        )}
      </Table>

      {hasMore && (
        <Button
          type='button'
          onClick={handleLoadMore}
          className='px-12 absolute w-max left-1/2 -translate-x-1/2 bottom-3'
        >
          {isLoading && <Loader2 className='absolute h-4 w-4 left-4 animate-spin' />}
          {'Carregar mais'}
        </Button>
      )}
    </>
  );
};
