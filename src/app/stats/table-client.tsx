'use client';

import { useAutoAnimate } from '@formkit/auto-animate/react';
import { Button, Modal } from '@heroui/react';
import { Info, Loader2, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode, useCallback, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { DivisionBadge } from '@/components/division-badge';
import { PrefillRow, StopClick } from '@/components/prefill-row';
import { ColorBadge } from '@/components/ui/color-badge';
import { HybridTooltip } from '@/components/ui/hybrid-tooltip';
import { Table, TableBody, TableCell, TableFooter, TableRow } from '@/components/ui/table';
import { timeOfDayFromHours } from '@/config/time-of-day';
import type { I18N } from '@/i18n';
import { dateFnsLocale, format, formatLastExecuted } from '@/lib/date-fns';
import { stringifyFreq } from '@/lib/span';
import { deleteExecution, getTableRows, type TableRows } from './actions';
import type { ContentIds } from './content';

type Props = ContentIds & {
  header: ReactNode;
  i18n: I18N['stats']['modals']['delete'];
  loadMoreLabel: string;
  labels: Pick<I18N['common']['labels'], 'time' | 'by' | 'every' | 'span' | 'lastExecuted' | 'timeOfDay'>;
  initialData: TableRows;
  initialHasMore?: boolean;
  peopleById: Record<string, { name: string; index: number }>;
};

export const StatsTable = ({
  header,
  i18n,
  loadMoreLabel,
  labels,
  initialData,
  initialHasMore,
  peopleById,
  ...contentIds
}: Props) => {
  const { taskId, divisionId } = contentIds;
  const { i18n: i18next } = useTranslation();
  const df = dateFnsLocale(i18next.language);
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
      const nextExecutions = await getTableRows(lastId, { taskId, divisionId });
      setExecutions([...executions, ...nextExecutions.slice(0, 20)]);
      setHasMore(nextExecutions.length > 20);
    });
  }, [executions, taskId, divisionId]);

  return (
    <>
      <Modal.Backdrop
        isOpen={isDeleteModalOpen}
        onOpenChange={isOpen => {
          if (!isOpen) {
            setIsDeleteModalOpen(false);
            setTimeout(() => setDeleteIndex(undefined), 500);
          }
        }}
      >
        {deleteIndex !== undefined && executions[deleteIndex] && (
          <Modal.Container>
            <Modal.Dialog className='sm:max-w-[425px]'>
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>{i18n.title}</Modal.Heading>
              </Modal.Header>
              <Modal.Body>
                <p className='text-muted-foreground text-sm'>{i18n.description}</p>
                <div className='mt-2 block'>
                  <p className='text-muted-foreground text-xs'>{i18n.labels.task}</p>
                  <p className='leading-7'>{executions[deleteIndex].task.name}</p>
                  <p className='mt-4 text-muted-foreground text-xs'>{i18n.labels.division}</p>
                  <p className='leading-7'>{executions[deleteIndex].task.division.name}</p>
                  <p className='mt-4 text-muted-foreground text-xs'>{i18n.labels.who}</p>
                  <p className='leading-7'>{peopleById[executions[deleteIndex].personId].name}</p>
                  <p className='mt-4 text-muted-foreground text-xs'>{i18n.labels.when}</p>
                  <p className='leading-7'>
                    {format(executions[deleteIndex].date, 'yyyy/MM/dd')}{' '}
                    {labels.timeOfDay[timeOfDayFromHours(executions[deleteIndex].date.getHours())]}
                  </p>
                </div>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  isDisabled={isDeleting}
                  variant='danger'
                  onPress={async () => {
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
                  {i18n.action}
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        )}
      </Modal.Backdrop>

      <Table shadowColor='var(--sc-card)'>
        {header}

        <TableBody ref={ref}>
          {executions.map(({ task, personId, date, effort, id }, index) => (
            <PrefillRow key={id} taskId={task.id}>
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
                    <StopClick>
                      <Link href={`/stats/tasks/${task.id}`}>{task.name}</Link>
                    </StopClick>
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
              )}
              {!taskId && !divisionId && (
                <TableCell className='text-center'>
                  <StopClick>
                    <Link href={`/stats/divisions/${task.division.id}`}>
                      <DivisionBadge {...task.division} />
                    </Link>
                  </StopClick>
                </TableCell>
              )}
              <TableCell>
                <div className='flex items-center gap-2'>
                  {formatLastExecuted(date, labels.lastExecuted, df)}
                  <StopClick>
                    <HybridTooltip
                      content={
                        <p>
                          {format(date, 'yyyy/MM/dd', { locale: df })}{' '}
                          {labels.timeOfDay[timeOfDayFromHours(date.getHours())]}
                        </p>
                      }
                    >
                      <Button variant='ghost' isIconOnly className='h-6 w-6 rounded-full p-1 text-muted-foreground'>
                        <Info className='h-4 w-4' />
                      </Button>
                    </HybridTooltip>
                  </StopClick>
                </div>
              </TableCell>
              <TableCell>{stringifyFreq(labels, task)}</TableCell>
              <TableCell>{Number((effort * task.xp).toFixed(2))}</TableCell>
              <TableCell>
                <StopClick>
                  <Button
                    variant='danger'
                    isIconOnly
                    className='rounded-full'
                    onPress={() => {
                      setDeleteIndex(index);
                      setIsDeleteModalOpen(true);
                    }}
                  >
                    <Trash2 className='h-4 w-4' />
                  </Button>
                </StopClick>
              </TableCell>
            </PrefillRow>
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
        <Button onPress={handleLoadMore} className='absolute bottom-3 left-1/2 w-max -translate-x-1/2 px-12'>
          {isPending && <Loader2 className='absolute left-4 h-4 w-4 animate-spin' />}
          {loadMoreLabel}
        </Button>
      )}
    </>
  );
};
