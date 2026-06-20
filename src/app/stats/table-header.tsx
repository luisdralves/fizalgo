import { TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getDict } from '@/i18n/server';
import type { ContentIds } from './content';

export const StatsTableHeader = async ({ taskId, divisionId }: ContentIds = {}) => {
  const dict = await getDict();
  return (
    <TableHeader>
      <TableRow>
        <TableHead className='w-max text-center'>{dict.common.tableHeaders.person}</TableHead>
        {!taskId && <TableHead className='w-64'>{dict.common.tableHeaders.task}</TableHead>}
        {!taskId && !divisionId && (
          <TableHead className='w-max text-center'>{dict.common.tableHeaders.division}</TableHead>
        )}
        <TableHead className='w-max' />
        <TableHead className='w-max'>{dict.common.tableHeaders.frequency}</TableHead>
        <TableHead className='w-max'>XP</TableHead>
        <TableHead className='w-max' />
      </TableRow>
    </TableHeader>
  );
};
