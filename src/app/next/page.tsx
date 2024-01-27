import { DivisionBadge } from '@/components/division-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { UrgencyBadge } from '@/components/urgency-badge';
import { formatDistanceToNow } from '@/lib/date-fns';
import { prisma } from '@/lib/prisma';
import Scroller from '../../components/scroller';

export default async function NextTasks() {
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
    <Scroller>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className='w-max text-right'>Urgência</TableHead>
            <TableHead className='w-64'>Tarefa</TableHead>
            <TableHead className='w-max text-center'>Divisão</TableHead>
            <TableHead className='w-48'>Última execução</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {nextTasks.map(({ task, latestExecution, urgency }) => (
            <TableRow key={task.id}>
              <TableCell className='text-right'>
                <UrgencyBadge urgency={urgency ?? 0} />
              </TableCell>
              <TableCell>{task.name}</TableCell>
              <TableCell className='text-center'>
                <DivisionBadge {...task.division} />
              </TableCell>
              <TableCell>
                {latestExecution?.date &&
                  formatDistanceToNow(latestExecution?.date, { includeSeconds: true, addSuffix: true })}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Scroller>
  );
}
