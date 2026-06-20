import pick from 'lodash.pick';
import { getRequestContext } from '@/db/request';
import { person } from '@/db/schema';
import { getDict } from '@/i18n/server';
import { PersonClient } from './person-client';

export async function Person() {
  const { db, user } = await getRequestContext();
  const dict = await getDict();
  const people = await db.select().from(person);
  return (
    <PersonClient
      people={people}
      defaultPersonId={user?.personId}
      i18n={pick(dict.add.form.fields, ['person', 'newPerson'])}
    />
  );
}
