import { asc, desc, eq, isNull } from 'drizzle-orm';
import pick from 'lodash.pick';
import type { Metadata } from 'next/types';
import { getRequestContext } from '@/db/request';
import { division as divisionTable, person as personTable, taskPeriod, task as taskTable } from '@/db/schema';
import { getDict } from '@/i18n/server';
import { getTitle } from '@/i18n/title';
import { AddForm } from './form';

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDict();
  return { title: getTitle(dict.common.navigation, '/add') };
}

type SearchParams = { task?: string; from?: string };

export default async function Add({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [dict, { task, from }, { db, user }] = await Promise.all([getDict(), searchParams, getRequestContext()]);

  const [people, divisions, taskRows] = await Promise.all([
    db.select().from(personTable).orderBy(asc(personTable.name)),
    db.select().from(divisionTable).orderBy(asc(divisionTable.name)),
    db
      .select({ task: taskTable, division: divisionTable })
      .from(taskTable)
      .innerJoin(divisionTable, eq(divisionTable.id, taskTable.divisionId))
      .leftJoin(taskPeriod, eq(taskPeriod.id, taskTable.id))
      .where(isNull(taskTable.retiredAt))
      .orderBy(desc(taskPeriod.urgency)),
  ]);

  const tasks = taskRows.map(({ task, division }) => ({ ...task, division }));
  const prefillTaskId = task && tasks.some(t => t.id === task) ? task : undefined;

  return (
    <div className='m-auto grid max-w-screen-sm gap-8'>
      <h1 className='scroll-m-20 text-center font-extrabold text-4xl tracking-tight lg:text-5xl'>{dict.add.title}</h1>

      <AddForm
        people={people}
        divisions={divisions}
        tasks={tasks}
        defaultPersonId={user?.personId}
        prefillTaskId={prefillTaskId}
        returnTo={from}
        i18n={{
          ...pick(dict.add.form, ['actions', 'fields', 'messages']),
          labels: pick(dict.common.labels, ['every', 'span', 'time', 'timeOfDay', 'today', 'yesterday', 'and']),
        }}
      />
    </div>
  );
}
