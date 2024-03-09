'use client';

import { DivisionBadge } from '@/components/division-badge';
import { Button } from '@/components/ui/button';
import { ColorBadge } from '@/components/ui/color-badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { HybridTooltip, HybridTooltipContent, HybridTooltipTrigger } from '@/components/ui/hybrid-tooltip';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableFooter, TableRow } from '@/components/ui/table';
import { TooltipProvider } from '@/components/ui/tooltip';
import type { I18N } from '@/i18n';
import { format, formatDistanceToNow } from '@/lib/date-fns';
import { stringifyFreq } from '@/lib/span';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { Info, Loader2, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode, useCallback, useState, useTransition } from 'react';
import { type TableRows, deleteExecution, getTableRows } from './actions';
import type { ContentIds } from './content';

type Props = ContentIds & {
  header: ReactNode;
  i18n: I18N['stats']['modals']['delete'];
  initialData: TableRows;
  initialHasMore?: boolean;
  peopleById: Record<string, { name: string; index: number }>;
};

export const StatsTable = ({ header, i18n, initialData, initialHasMore, peopleById, ...contentIds }: Props) => {
  const { taskId, divisionId } = contentIds;
  const [ref] = useAutoAnimate();
  const [executions, setExecutions] = useState(initialData);
  const [isPending, startTransition] = useTransition();
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [deleteIndex, setDeleteIndex] = useState<number>();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleLoadMore = useCallback(() => {
    const lastId = executions.at(-1)?.id;
    if (!lastId) {
      return;
    }

    startTransition(async () => {
      const nextExecutions = await getTableRows(lastId, contentIds);
      setExecutions([...executions, ...nextExecutions.slice(0, 20)]);
      setHasMore(nextExecutions.length > 20);
    });
  }, [executions, contentIds]);

  return (
    <>
      <Dialog
        open={isDeleteModalOpen}
        onOpenChange={isOpen => {
          if (!isOpen) {
            setIsDeleteModalOpen(false);
            setTimeout(() => setDeleteIndex(undefined), 500);
          }
        }}
      >
        {deleteIndex !== undefined && executions[deleteIndex] && (
          <DialogContent className='sm:max-w-[425px]'>
            <DialogHeader>
              <DialogTitle>{i18n.title}</DialogTitle>
              <DialogDescription>{i18n.description}</DialogDescription>
            </DialogHeader>
            <div className='block'>
              <Label className='text-muted-foreground text-xs'>{i18n.labels.task}</Label>
              <p className='leading-7'>{executions[deleteIndex].task.name}</p>
              <Label className='mt-4 block text-muted-foreground text-xs'>{i18n.labels.division}</Label>
              <p className='leading-7'>{executions[deleteIndex].task.division.name}</p>
              <Label className='mt-4 block text-muted-foreground text-xs'>{i18n.labels.who}</Label>
              <p className='leading-7'>{peopleById[executions[deleteIndex].personId].name}</p>
              <Label className='mt-4 block text-muted-foreground text-xs'>{i18n.labels.when}</Label>
              <p className='leading-7'>{format(executions[deleteIndex].date, 'yyyy/MM/dd HH:mm')}</p>
            </div>
            <DialogFooter>
              <Button
                disabled={isDeleting}
                type='button'
                variant={'destructive'}
                onClick={async () => {
                  setIsDeleting(true);
                  await deleteExecution(executions[deleteIndex].id);
                  setIsDeleteModalOpen(false);
                  setTimeout(async () => {
                    setDeleteIndex(undefined);
                    setExecutions(await getTableRows());
                    setIsDeleting(false);
                  }, 500);
                }}
              >
                {isDeleting && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
                Eliminar
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      <Table shadowColor='var(--card)'>
        {header}

        <TableBody ref={ref}>
          {executions.map(({ task, personId, date, effort, id }, index) => (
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
              {!taskId && (
                <TableCell>
                  <div className='flex items-center gap-2'>
                    <Link href={`/stats/tasks/${task.id}`}>{task.name}</Link>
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
              )}
              {!taskId && !divisionId && (
                <TableCell className='text-center'>
                  <Link href={`/stats/divisions/${task.division.id}`}>
                    <DivisionBadge {...task.division} />
                  </Link>
                </TableCell>
              )}
              <TableCell>
                <div className='flex items-center gap-2'>
                  {formatDistanceToNow(date, { includeSeconds: true, addSuffix: true })}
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
                        <p>{format(date, 'yyyy/MM/dd HH:mm')}</p>
                      </HybridTooltipContent>
                    </HybridTooltip>
                  </TooltipProvider>
                </div>
              </TableCell>
              <TableCell>{stringifyFreq(task)}</TableCell>
              <TableCell>{Number((effort * task.xp).toFixed(2))}</TableCell>
              <TableCell>
                <Button
                  variant='destructive'
                  className='rounded-full'
                  size='icon'
                  type='button'
                  onClick={() => {
                    setDeleteIndex(index);
                    setIsDeleteModalOpen(true);
                  }}
                >
                  <Trash2 className='h-4 w-4' />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>

        {hasMore && (
          <TableFooter>
            <TableRow>
              <TableCell colSpan={7} className='h-16' />
            </TableRow>
          </TableFooter>
        )}
      </Table>

      {hasMore && (
        <Button
          type='button'
          onClick={handleLoadMore}
          className='-translate-x-1/2 absolute bottom-3 left-1/2 w-max px-12'
        >
          {isPending && <Loader2 className='absolute left-4 h-4 w-4 animate-spin' />}
          {'Carregar mais'}
        </Button>
      )}
    </>
  );
};
