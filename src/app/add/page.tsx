import { eq } from 'drizzle-orm';
import pick from 'lodash.pick';
import type { Metadata } from 'next/types';
import { getRequestDb } from '@/db/request';
import { task as taskTable } from '@/db/schema';
import { getDict } from '@/i18n/server';
import { getTitle } from '@/i18n/title';
import { AddForm } from './form';
import { Division } from './form/division';
import { Execution } from './form/execution';
import { Person } from './form/person';
import { Task } from './form/task';

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDict();
  return { title: getTitle(dict.common.navigation, '/add') };
}

type SearchParams = { task?: string; from?: string };

export default async function Add({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [dict, { task, from }] = await Promise.all([getDict(), searchParams]);

  let prefill: { divisionId: string; taskId: string } | undefined;
  if (task) {
    const db = await getRequestDb();
    const [row] = await db
      .select({ divisionId: taskTable.divisionId })
      .from(taskTable)
      .where(eq(taskTable.id, task))
      .limit(1);
    if (row) {
      prefill = { divisionId: row.divisionId, taskId: task };
    }
  }

  return (
    <div className='m-auto grid max-w-screen-sm gap-8'>
      <h1 className='scroll-m-20 text-center font-extrabold text-4xl tracking-tight lg:text-5xl'>{dict.add.title}</h1>

      <AddForm
        sections={[
          <Person key={'person'} />,
          <Division key={'division'} />,
          <Task key={'task'} />,
          <Execution key={'execution'} />,
        ]}
        i18n={{ ...pick(dict.add.form, ['actions', 'messages']), and: dict.common.labels.and }}
        errors={{
          person: dict.add.form.fields.person.error,
          division: dict.add.form.fields.division.error,
          task: dict.add.form.fields.task.empty,
        }}
        prefill={prefill}
        returnTo={from}
      />
    </div>
  );
}
