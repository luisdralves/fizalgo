'use client';

import { DivisionBadge } from '@/components/division-badge';
import { ColorBadge } from '@/components/ui/color-badge';
import { Table, TableBody, TableCell, TableFooter, TableRow } from '@/components/ui/table';
import { format, formatDistanceToNow } from '@/lib/date-fns';
import { stringifyFreq } from '@/lib/span';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { Info, Loader2, Trash2 } from 'lucide-react';
import { ReactNode, useCallback, useState } from 'react';
import { TableRows, deleteExecution, getTableRows } from './actions';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { HybridTooltip, HybridTooltipTrigger, HybridTooltipContent } from '@/components/ui/hybrid-tooltip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { I18N } from '@/i18n';

type Props = {
  header: ReactNode;
  i18n: I18N['stats']['modals']['delete'];
  initialData: TableRows;
  peopleById: Record<string, { name: string; index: number }>;
};

export const StatsTable = ({ header, i18n, initialData, peopleById }: Props) => {
  const [ref] = useAutoAnimate();
  const [executions, setExecutions] = useState(initialData);
  const [isLoading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [deleteIndex, setDeleteIndex] = useState<number>();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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
              <Label className='text-muted-foreground block mt-4 text-xs'>{i18n.labels.division}</Label>
              <p className='leading-7'>{executions[deleteIndex].task.division.name}</p>
              <Label className='text-muted-foreground block mt-4 text-xs'>{i18n.labels.who}</Label>
              <p className='leading-7'>{peopleById[executions[deleteIndex].personId].name}</p>
              <Label className='text-muted-foreground block mt-4 text-xs'>{i18n.labels.when}</Label>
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
          className='px-12 absolute w-max left-1/2 -translate-x-1/2 bottom-3'
        >
          {isLoading && <Loader2 className='absolute h-4 w-4 left-4 animate-spin' />}
          {'Carregar mais'}
        </Button>
      )}
    </>
  );
};
