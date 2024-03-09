import { TableHead, TableHeader, TableRow } from '@/components/ui/table';
import i18n from '@/i18n';
import type { ContentIds } from './content';

export const StatsTableHeader = ({ taskId, divisionId }: ContentIds = {}) => {
  return (
    <TableHeader>
      <TableRow>
        <TableHead className='w-max text-center'>{i18n.common.tableHeaders.person}</TableHead>
        {!taskId && <TableHead className='w-64'>{i18n.common.tableHeaders.task}</TableHead>}
        {!taskId && !divisionId && (
          <TableHead className='w-max text-center'>{i18n.common.tableHeaders.division}</TableHead>
        )}
        <TableHead className='w-max' />
        <TableHead className='w-max'>{i18n.common.tableHeaders.frequency}</TableHead>
        <TableHead className='w-max'>XP</TableHead>
        <TableHead className='w-max' />
      </TableRow>
    </TableHeader>
  );
};
